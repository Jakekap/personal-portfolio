import { cartridge } from './snake.js'
import { video } from './shared.js'
import { lcdCover } from './device.js'

const code = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a']
const keys = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyA: 'a',
  KeyB: 'b',
  Enter: 'start',
  Space: 'start',
  Escape: 'exit',
  KeyM: 'select',
}
export function handheld(data, control, wake) {
  const projects = data.projects.filter((p) => !p.hidden && p.media.length)
  let unlocked = false,
    sequence = []
  const game = cartridge(wake)
  let index = 0,
    age = 0,
    source,
    lastCover,
    previous = '',
    focus = 0,
    button = ''
  const playing = () => unlocked && game.state !== 'title'
  function change(dir) {
    const length = projects.length + 1
    index = (index + dir + length) % length
    age = 0
    source = null
    const project = projects[index - 1]
    if (project) {
      const src = project.media.find((url) => !video(url)) || project.media[0]
      if (video(src)) {
        source = document.createElement('video')
        source.muted = true
        source.playsInline = true
        source.onloadeddata = wake
        source.onseeked = wake
        source.crossOrigin = 'anonymous'
        source.src = src + '#t=0.1'
      } else {
        source = new Image()
        source.crossOrigin = 'anonymous'
        source.onload = wake
        source.src = src
      }
    }
    wake()
  }
  function press(key) {
    button = key === 'next' ? 'a' : key
    control.tap()
    if (unlocked) {
      if (game.press(key)) {
        unlocked = false
        age = 0
      }
      if (key === 'select') control.mute?.(game.muted)
      return
    }
    // Keep the longest valid prefix, including repeated attempts starting with Up.
    sequence.push(key)
    while (sequence.length && !sequence.every((value, i) => code[i] === value)) sequence.shift()
    if (sequence.length === code.length) {
      sequence = []
      unlocked = true
      game.unlock()
    } else {
      if (!sequence.length && key !== 'down') change(key === 'left' || key === 'b' ? -1 : 1)
      window.dispatchEvent(new Event('console-press'))
    }
  }
  function pause() {
    sequence = []
    game.pause()
  }
  window.addEventListener('blur', pause)
  document.addEventListener('visibilitychange', pause)
  return {
    press,
    get playing() {
      return playing()
    },
    get button() {
      return button
    },
    key(e) {
      const key = keys[e.code]
      if (!key || (!unlocked && ['start', 'exit', 'select'].includes(key))) {
        if (!e.repeat) sequence = []
        return
      }
      if (!unlocked && key === 'down' && !sequence.length) return
      if (key === 'start' && e.target.closest('button,a')) return
      e.preventDefault()
      if (!e.repeat) press(key)
    },
    hit(x, y) {
      const dx = x + 0.78,
        dy = y + 0.85
      if (Math.hypot(dx, dy) < 0.63) {
        press(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy > 0 ? 'up' : 'down')
      } else if (Math.hypot(x - 0.505, y + 0.975) < 0.335) press('b')
      else if (Math.hypot(x - 1.043, y + 0.687) < 0.39) press('a')
      else if (Math.abs(y + 1.635) < 0.23 && x > -0.74 && x < 0.31)
        press(x < -0.205 ? 'select' : 'start')
      else if (!playing()) press(unlocked ? 'a' : 'next')
    },
    update(dt, home, model, view, aspect) {
      if (!home && (sequence.length || game.state === 'run')) pause()
      else if (home && !control.paused && !unlocked && (age += dt) > 4) change(1)
      const status = home && unlocked ? game.state : ''
      if (status !== previous) {
        control.onGame?.(status)
        previous = status
      }
      const goal = Number(home && playing())
      focus = control.paused || !home ? goal : focus + (goal - focus) * (1 - Math.exp(-11 * dt))
      if (Math.abs(focus - goal) < 0.002) focus = goal
      if (focus && model) {
        model.rotation.x *= 1 - focus
        model.rotation.y *= 1 - focus
        model.rotation.z *= 1 - focus
        const size = Math.min((0.765 * view) / 4.4, (aspect * 0.88 * view) / 3)
        model.scale.setScalar(model.scale.x + (size - model.scale.x) * focus)
        model.position.y += (-0.01 * view - model.position.y) * focus
      }
      if (unlocked) return game.slide(document.documentElement.lang === 'es')
      if (!source) {
        lastCover = undefined
        return
      }
      const w = source.naturalWidth || source.videoWidth,
        h = source.naturalHeight || source.videoHeight
      const ready = w && h && (source.readyState === undefined || source.readyState >= 2)
      if (!ready) return lastCover
      const key = 'cover' + index
      if (lastCover?.key === key) return lastCover
      const image = source.naturalWidth ? lcdCover(source, wake) : source
      if (!image) return lastCover
      const k = Math.max(640 / w, 432 / h)
      lastCover = {
        key,
        paint(c) {
          if (image !== source && image.width === 640) c.drawImage(image, 0, 0)
          else c.drawImage(image, (640 - w * k) / 2, (432 - h * k) / 2, w * k, h * k)
        },
      }
      return lastCover
    },
    dispose() {
      game.dispose()
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', pause)
    },
  }
}
