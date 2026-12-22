import { cartridge } from './snake'
import { video } from './shared'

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
  const end = projects.length + 1
  const game = cartridge(wake)
  let index = 0,
    age = 0,
    source,
    previous = '',
    focus = 0,
    button = ''
  const picked = () => index === end
  const playing = () => picked() && game.state !== 'title'
  function change(dir) {
    index = (index + dir + end + 1) % (end + 1)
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
    button = key
    if (picked()) {
      if (game.state === 'title' && (key === 'left' || key === 'right'))
        change(key === 'left' ? -1 : 1)
      else if (game.press(key)) change(1)
      if (key === 'select') control.mute?.(game.muted)
    } else {
      change(key === 'left' || key === 'b' ? -1 : 1)
      window.dispatchEvent(new Event('console-press'))
    }
    control.tap()
  }
  function pause() {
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
      if (!key || (!picked() && !['a', 'b', 'left', 'right'].includes(key))) return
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
      else if (!playing()) press('a')
    },
    update(dt, home, model, view, aspect) {
      if (!home && game.state === 'run') pause()
      else if (home && !control.paused && !picked() && (age += dt) > 4) change(1)
      const status = home && picked() ? game.state : ''
      if (status !== previous) {
        control.onGame?.(status)
        previous = status
      }
      const goal = Number(home && playing())
      focus = control.paused || !home ? goal : focus + (goal - focus) * (1 - Math.exp(-11 * dt))
      if (Math.abs(focus - goal) < 0.002) focus = goal
      if (focus) {
        model.rotation.x *= 1 - focus
        model.rotation.y *= 1 - focus
        model.rotation.z *= 1 - focus
        const size = Math.min((0.765 * view) / 4.4, (aspect * 0.88 * view) / 3)
        model.scale.setScalar(model.scale.x + (size - model.scale.x) * focus)
        model.position.y += (-0.01 * view - model.position.y) * focus
      }
      if (picked()) return game.slide(document.documentElement.lang === 'es')
      if (!source) return
      const w = source.naturalWidth || source.videoWidth,
        h = source.naturalHeight || source.videoHeight
      const ready = w && h && (source.readyState === undefined || source.readyState >= 2)
      return {
        key: 'cover' + index + !!ready,
        paint(c) {
          if (ready) {
            const k = Math.max(640 / w, 432 / h)
            c.drawImage(source, (640 - w * k) / 2, (432 - h * k) / 2, w * k, h * k)
          } else {
            c.fillStyle = '#fff6df'
            c.font = 'bold 55px Arial'
            c.textAlign = 'center'
            c.fillText(projects[index - 1].title, 320, 233, 570)
          }
        },
      }
    },
    dispose() {
      game.dispose()
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', pause)
    },
  }
}
