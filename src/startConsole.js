import { handheld } from './handheld'
import { displayPainter } from './display'
import { lite } from './device'
import { loadScenes } from './sceneLoader'

// The pre-rendered shell and WebGL use the same LCD, controls and carousel state.
export function startConsole(el, stage, data, control, fail) {
  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  let loading = false,
    cleanup,
    down,
    timer,
    last = performance.now(),
    time = 0
  const pending = []
  const paint = displayPainter(stage.querySelector('.introLCD').getContext('2d'))
  const pad = handheld(data, control, () => control.wake?.())
  function draw() {
    if (document.hidden || cleanup) return
    const now = performance.now()
    const dt = control.paused ? 0 : Math.min((now - last) / 1000, 0.18)
    last = now
    time += dt
    const slide = pad.update(dt, scrollY < 40 && !control.locked, null, 0, 0)
    paint(time, 0, 0, 0, slide)
  }
  function dispose() {
    if (events.signal.aborted) return
    events.abort()
    clearInterval(timer)
    cleanup?.()
    control.wake = null
    control.press = null
    control.tap = null
    control.resumeDrag = null
    pad.dispose()
  }
  function fallback() {
    if (events.signal.aborted) return
    dispose()
    fail(true)
  }
  function activate() {
    if (loading || events.signal.aborted) return
    loading = true
    import('./machine')
      .then(async ({ mount }) => {
        if (events.signal.aborted) return
        const ready = await mount(el, stage, data, control, pad, pending, events.signal)
        if (events.signal.aborted) return ready()
        clearInterval(timer)
        cleanup = ready
        if (down) control.resumeDrag(down)
      })
      .catch((error) => {
        if (events.signal.aborted) return
        console.warn('WebGL:', error)
        fallback()
      })
  }
  control.tap = activate
  control.wake = draw
  control.press = (direction) => pad.press(direction === 1 ? 'next' : direction)
  if (!window.WebGL2RenderingContext) {
    fallback()
    return
  }
  el.addEventListener('webglcontextlost', fallback, options)
  for (const event of ['pointermove', 'scroll', 'wheel', 'touchstart']) {
    window.addEventListener(event, activate, { ...options, once: true })
  }
  // Keep the first tap or drag while the renderer is downloading.
  stage.addEventListener(
    'pointerdown',
    (e) => {
      if (
        cleanup ||
        e.target.closest('a,button') ||
        e.button !== 0 ||
        !e.isPrimary ||
        control.progress > 0.16
      )
        return
      activate()
      stage.setPointerCapture(e.pointerId)
      down = { x: e.clientX, y: e.clientY, distance: 0 }
    },
    options,
  )
  stage.addEventListener(
    'pointerup',
    (e) => {
      if (!down || cleanup) return
      const dx = e.clientX - down.x,
        dy = e.clientY - down.y
      pending.push({ clientX: e.clientX, clientY: e.clientY, dx, dy, distance: Math.hypot(dx, dy) })
      down = null
    },
    options,
  )
  stage.addEventListener(
    'pointercancel',
    () => {
      down = null
    },
    options,
  )
  window.addEventListener(
    'keydown',
    (event) => {
      if (
        scrollY > 40 ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        control.locked ||
        control.progress > 0.1 ||
        document.querySelector('dialog[open]') ||
        event.target.closest('input,textarea,select')
      )
        return
      activate()
      pad.key(event)
    },
    { signal: events.signal },
  )
  timer = setInterval(draw, 100)
  draw()
  if (scrollY > 0 || location.hash || control.locked) activate()
  else if (lite()) {
    // Have everything assembled before the first swipe instead of during it.
    const warm = () => {
      const timer = setTimeout(() => {
        activate()
        loadScenes().catch(() => {})
      }, 1600)
      events.signal.addEventListener('abort', () => clearTimeout(timer))
    }
    if (document.readyState === 'complete') warm()
    else window.addEventListener('load', warm, { ...options, once: true })
  }
  return dispose
}
