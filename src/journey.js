import * as T from 'three'
import { bits, cartridge, identity, post, tunnel } from './props'
import { video } from './shared'
import { lcdCover, lite } from './device'

const { lerp, smoothstep: ease, damp } = T.MathUtils
const shellOrange = new T.Color(0xff460c),
  rimOrange = new T.Color(0xc73308)
const shellIvory = new T.Color(0xfff9e7),
  rimIvory = new T.Color(0xb3ada3)

function projectSlide(p, num, pulse, wake, light) {
  const src = p.media[0]
  const visual = src && document.querySelector('.project[data-loaded=true] .cover :is(img,video)')
  const movie = src && video(src)
  const width = movie ? visual?.videoWidth : visual?.naturalWidth
  const height = movie ? visual?.videoHeight : visual?.naturalHeight
  let ready =
    width &&
    height &&
    (!movie || visual.readyState >= 2) &&
    new URL(src, location.href).origin === location.origin
  const source = ready && !movie ? lcdCover(visual, wake) : visual
  if (!source) ready = false
  // Every scan step uploads the screen again, so touch devices skip the sweep.
  const scan = light ? 0 : Math.floor(pulse * 12)
  return {
    key: ['work', p.id, num, !!ready, scan].join(),
    paint(c) {
      if (ready) {
        if (source !== visual) c.drawImage(source, 0, 0, 640, 432)
        else {
          const scale = Math.max(640 / width, 432 / height)
          c.drawImage(
            visual,
            (640 - width * scale) / 2,
            (432 - height * scale) / 2,
            width * scale,
            height * scale,
          )
        }
      } else {
        c.fillStyle = '#f74b16'
        c.font = 'bold 208px monospace'
        c.textAlign = 'center'
        c.fillText(String(num).padStart(2, '0'), 320, 247)
        c.fillStyle = '#fff8e3'
        c.font = 'bold 54px Arial'
        c.fillText(p.title, 320, 336, 555)
      }
      if (scan) {
        c.fillStyle = '#101012'
        c.fillRect(0, 0, 640, scan * 36)
        c.fillStyle = '#ffeedb'
        c.fillRect(0, scan * 36 - 9, 640, 9)
      }
    },
  }
}
function playerSlide(skill, t) {
  const n = Math.floor(t * 3) % 4
  return {
    key: 'profile' + skill + n,
    paint(c, pixels) {
      c.fillStyle = '#ff5322'
      c.font = 'bold 48px monospace'
      c.textAlign = 'center'
      c.fillText(skill ? 'TOOL' : 'PLAYER', 320, 108)
      c.fillStyle = '#fff6df'
      c.font = 'bold ' + (skill ? '107' : '139') + 'px Arial'
      c.fillText(skill || '01', 320, 278, 565)
      for (let i = 0; i < 4; i++)
        pixels(176 + i * 76, 346, ['111'], 18, i <= n ? '#ff5322' : '#423027')
    },
  }
}
function mailSlide(sent, t) {
  const tick = Math.floor(t * 4) % 8
  return {
    key: 'mail' + sent + tick,
    paint(c, pixels) {
      if (sent) {
        pixels(
          144,
          108,
          [
            '00000000001',
            '00000000011',
            '00000000110',
            '11000001100',
            '01100011000',
            '00110110000',
            '00011100000',
          ],
          32,
          '#b4ff66',
        )
        return
      }
      pixels(
        122,
        97,
        [
          '111111111111111111',
          '110000000000000011',
          '101000000000000101',
          '100100000000001001',
          '100010000000010001',
          '100001000000100001',
          '100000100001000001',
          '100001011110100001',
          '100010000000010001',
          '100100000000001001',
          '101000000000000101',
          '111111111111111111',
        ],
        22,
        '#fff9df',
      )
      const s = tick < 2 ? 24 : 21
      const heart = ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000']
      c.fillStyle = '#101012'
      c.fillRect(216, 158, 208, 164)
      pixels(320 - 4 * s, 240 - 3 * s, heart, s, '#ff4b16')
    },
  }
}

// Use the same projection and WebGL context throughout. The slots are real DOM
// controls so keyboard focus, scroll, language and responsive layout agree.
export function* journey(scene, machine, control, data) {
  const light = lite()
  const gallery = document.querySelector('#work')
  const about = document.querySelector('#about')
  const contact = document.querySelector('#contact')
  const slots = ['.deckSlot', '.bioSlot', '.sendSlot'].map((sel) => document.querySelector(sel))
  const { model, red, deep } = machine
  const root = new T.Group()
  scene.add(root)
  const cart = cartridge(model)
  yield
  const spiral = tunnel(root, light)
  yield
  const badge = identity(root, data)
  yield
  const fly = post(root),
    sparks = bits(root, light)
  yield
  let small = false
  let measured = 0
  let item,
    changed = -1,
    focus = 0,
    air = 0,
    boost = 0
  return function position(cam, t, dt, p, W, H, view, mx, my) {
    const paused = control.paused
    const start = paused || p > 0.73 ? gallery.getBoundingClientRect() : null
    const dock = paused ? Number(start.top <= H * 0.5) : ease(p, 0.73, 1)
    root.visible = dock > 0
    if (!dock) {
      if (cam.view?.enabled) cam.clearViewOffset()
      cart(0)
      red.color.copy(shellOrange)
      deep.color.copy(rimOrange)
      if (paused) cam.setViewOffset(W, H, 0, H - start.top, W, H)
      return
    }
    // The breakpoint only changes with the window, not with every frame.
    if (measured !== W * 1e4 + H) {
      measured = W * 1e4 + H
      small = getComputedStyle(gallery).display === 'block'
    }
    const top = about.getBoundingClientRect().top
    const end = contact.getBoundingClientRect().top
    const progress = (pos) =>
      paused
        ? Number(pos <= H * (small ? 0.33 : 0.5))
        : 1 - ease(pos / H, small ? 0.06 : 0.12, small ? 0.46 : 0.89)
    const retreat = 1 - ease(control.fly, 0, 0.32)
    const bio = progress(top) * retreat
    const mail = progress(end) * retreat
    const work = 1 - bio
    const profile = bio - mail
    const mix = (one, two, three) => one * work + two * profile + three * mail
    const [deck, id, send] = slots.map((el) => el.getBoundingClientRect())
    const cx = (r) => r.left + r.width / 2
    const cy = (r) => r.top + r.height / 2
    const fit = (r, width, height) => Math.min(r.width / width, r.height / height)
    const scale = (mix(fit(deck, 6.93, 6.8), fit(id, 7.8, 7.85), fit(send, 7.8, 7.62)) * view) / H
    // Transition on a shallow arc, keeping the console clear of the incoming copy.
    const offset = 68 + deck.height * 0.54
    const center = (r) =>
      paused
        ? cy(r)
        : small
          ? Math.min(offset + 44, Math.max(offset - 24, cy(r)))
          : Math.max(H * 0.41, Math.min(H * 0.63, cy(r)))
    const x = mix(cx(deck), cx(id), cx(send))
    const y = mix(center(deck), center(id), small || paused ? cy(send) : center(send))
    const crossing = 4 * (work * bio + mail * (1 - mail))
    cam.setViewOffset(W, H, (W / 2 - x) * dock, (H / 2 - y) * dock, W, H)
    root.scale.setScalar(scale)
    const project = control.project
    if (item !== project) {
      item = project
      changed = t
    }
    const pulse = paused || control.fly > 0 ? 0 : Math.sin(Math.PI * ease(t - changed, 0, 0.49))
    const slot = work * dock
    const opened = control.inspect ? 1 : 0
    focus = paused ? opened : damp(focus, opened, 9, dt)
    const sending =
      mail > 0 &&
      (control.copied || contact.querySelector('a[href^="mailto:"]:is(:hover,:focus-visible)'))
    boost = paused ? 0 : damp(boost, sending ? 1 : 0, 5, dt)
    air += paused ? 0 : dt * (0.55 + boost * 2.6)
    const scroll = paused ? 0 : start.top / H
    const roll = Math.sin(scroll * 2.7) * 0.15
    root.position.y = scale * 0.058 * Math.sin(t * 1.72)
    model.position.x = scale * dock * profile * (1.22 + focus * 0.32)
    model.position.y = lerp(
      model.position.y,
      root.position.y + scale * mix(-0.41 - pulse * 0.18, -0.35, 0),
      dock,
    )
    model.position.z = -profile * 0.55 * scale
    model.scale.setScalar(
      lerp(
        model.scale.x,
        scale * mix(1.02, 0.93 - focus * 0.14, 1.1) * (1 - 0.34 * crossing),
        dock,
      ),
    )
    model.rotation.set(
      lerp(model.rotation.x, -0.17 + my * 0.15 + 0.042 * Math.sin(t) + crossing * 0.42, dock),
      lerp(
        model.rotation.y,
        -Math.PI * 2 * (1 - dock) +
          mix(-0.29 + roll, -0.46, 0.42) +
          mx * 0.28 +
          Math.sin(t * 0.83) * 0.08 +
          Math.PI * 2 * (bio - mail),
        dock,
      ),
      lerp(
        model.rotation.z,
        mix(-0.17 + roll * 0.64, -0.21, 0.24) +
          Math.sin(t) * 0.047 +
          pulse * 0.092 +
          crossing * 0.42,
        dock,
      ),
      'YXZ',
    )
    red.color.copy(shellOrange).lerp(shellIvory, mail)
    deep.color.copy(rimOrange).lerp(rimIvory, mail)
    cart(project ? slot : 0, control.number, project?.title, pulse)
    spiral(slot, t - scroll * 0.95, pulse)
    badge(profile, t, focus, mx)
    fly(mail, air, boost)
    sparks(t, bio, crossing, boost)
    if (mail > 0.5) return mailSlide(control.copied, t)
    if (profile > 0.5) return playerSlide(control.skill, t)
    if (project && dock > 0.42)
      return projectSlide(project, control.number, pulse, control.wake, light)
  }
}
