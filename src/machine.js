import { journey } from './journey'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { buildConsole, batch } from './console'
import { inSlices, lite } from './device'

const clamp = (x, l = 0, h = 1) => Math.max(l, Math.min(h, x))
function ease(x, start, end) {
  const p = clamp((x - start) / (end - start))
  return p * p * (3 - 2 * p)
}

// A small virtual photo studio. Reflections are baked once into a roughness mip chain.
export function lighting(renderer, scene) {
  const env = new T.Scene()
  env.background = new T.Color(0x302e33)
  const panel = (x, y, z, w, h, intensity) => {
    const light = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color().setScalar(intensity), side: T.DoubleSide }),
    )
    light.position.set(x, y, z)
    light.lookAt(0, 0, 0)
    env.add(light)
  }
  panel(-4, 4, 3, 4, 7, 3.5)
  panel(4, 1, 1, 1, 6, 1.8)
  panel(0, 4, -3, 7, 3, 4)
  panel(1, -4, 1, 5, 1, 0.75)
  const gen = new T.PMREMGenerator(renderer),
    target = gen.fromScene(env, 0, 0.1, 20, { size: 128 })
  scene.environment = target.texture
  scene.environmentIntensity = 0.42
  gen.dispose()
  env.children.forEach((m) => {
    m.geometry.dispose()
    m.material.dispose()
  })
  const key = new T.DirectionalLight(0xfff8ed, 2.08)
  key.position.set(-5, 8, 6)
  const rim = new T.DirectionalLight(0xdbeaff, 2.6)
  rim.position.set(3, 2, -4)
  scene.add(key, rim, new T.HemisphereLight(0xfffaff, 0xffd0c0, 0.82))
  return target
}

export function satellites(scene) {
  const silver = new T.MeshStandardMaterial({
    color: 0xf0f2fa,
    roughness: 0.17,
    metalness: 1,
    envMapIntensity: 2.1,
  })
  const graphite = new T.MeshStandardMaterial({ color: 0x191a1c, roughness: 0.24, metalness: 0.32 })
  const hot = new T.MeshStandardMaterial({ color: 0xff460c, roughness: 0.29, metalness: 0.08 })
  const cube = new RoundedBoxGeometry(1, 1, 1, 3, 0.1)
  const group = new T.Group()
  for (const [j, row] of [
    '01100110',
    '11111111',
    '11111111',
    '01111110',
    '00111100',
    '00011000',
  ].entries()) {
    for (const [i, bit] of row.split('').entries())
      if (bit === '1') {
        const m = new T.Mesh(cube, hot)
        m.position.set((i - 3.5) * 0.126, (2.5 - j) * 0.126, 0)
        m.scale.set(0.127, 0.127, 0.28)
        group.add(m)
      }
  }
  batch(group)
  const plus = new T.Group()
  for (const a of [0, Math.PI / 2]) {
    const m = new T.Mesh(new RoundedBoxGeometry(0.34, 1, 0.34, 4, 0.06), graphite)
    m.rotation.z = a
    plus.add(m)
  }
  const geo = new T.SphereGeometry(0.5, 32, 20)
  const items = [
    [group, 0.234, 0.603, 0.093, -0.23],
    [plus, 0.762, 0.638, 0.088, 0.44],
    [new T.Mesh(new T.TorusGeometry(0.37, 0.124, 20, 56), silver), 0.693, 0.134, 0.095, 0.47],
    [new T.Mesh(geo, silver), 0.343, 0.791, 0.048, 0],
    [new T.Mesh(cube, hot), 0.823, 0.754, 0.028, 0.5],
    [new T.Mesh(cube, graphite), 0.285, 0.159, 0.038, 0.21],
    [new T.Mesh(geo, silver), 0.142, 0.536, 0.031, 0],
  ]
  items.forEach(([m]) => scene.add(m))
  return (t, p, w, h, zoom, mx, my, mobile) => {
    items.forEach(([m, sx, sy, size, a], i) => {
      const k = mobile && i === 4 ? 0 : 1 - ease(p, 0.01, 0.39),
        s = h * size * (mobile ? 0.54 : 1) * k
      m.visible = s > 0.001
      if (!m.visible) return
      const x = mobile ? clamp(0.5 + (sx - 0.5) * 1.56, 0.107, 0.893) : sx,
        y = mobile ? (i === 6 ? 0.33 : i >= 2 ? 0.04 + sy * 0.81 : sy - 0.012) : sy
      m.position.set(
        (((x - 0.5) * w) / zoom) * (1 + 2 * p) +
          (mobile ? 0.039 : 0.09) * Math.sin(t * 0.68 + i * 0.91) +
          mx * size * 1.8,
        ((0.5 - y) * h) / zoom + 0.075 * Math.sin(t * 1.07 + i * 1.65) + my * size * 1.6,
        -0.45 + i * 0.12,
      )
      m.scale.setScalar(s / zoom)
      m.rotation.set(
        0.24 + 0.33 * Math.cos(t + i),
        -0.31 - 0.29 * Math.sin(i + 0.5 * t) + p * 9,
        a + 0.18 * Math.cos(t * 0.6 + i) + p * 4,
      )
    })
  }
}
function particles(scene) {
  const count = 400,
    geometry = new T.BufferGeometry(),
    coords = new Float32Array(count * 3),
    colors = new Float32Array(count * 3)
  let seed = 42
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < count; i++) {
    coords.set([rand() - 0.5, rand() - 0.5, rand()], 3 * i)
    colors.set(rand() > 0.65 ? [1, 0.23, 0.018] : [0.07, 0.07, 0.07], 3 * i)
  }
  geometry.setAttribute('position', new T.BufferAttribute(coords, 3))
  geometry.setAttribute('tint', new T.BufferAttribute(colors, 3))
  const uniforms = {
    clock: { value: 0 },
    p: { value: 0 },
    pixel: { value: 1 },
    pointer: { value: new T.Vector2() },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec3 tint;varying vec4 color;uniform float clock,p,pixel;uniform vec2 pointer;
 void main(){
 float depth=position.z;
 vec2 xy=position.xy*2.22;
 xy.y=mod(xy.y+clock*(depth+.08)*.035+1.1,2.2)-1.1;
 xy.x+=.035*sin(clock*.5+depth*67.);
 vec2 delta=xy-pointer;
 xy+=.15*normalize(delta+0.001)*exp(-12.*length(delta));
 float spin=p*(2.+depth*5.);
 xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*xy;
 float launch=smoothstep(.62,1.,p);
 xy*=1.+launch*depth*4.;
 gl_Position=vec4(xy,0.999,1.);
 gl_PointSize=pixel*(1.+depth*depth*3.+launch*depth*18.);
 color=vec4(tint,(.16+depth*.5)*(.56+.44*sin(depth*650.+clock*.9))*(1.-smoothstep(.8,1.,p)));
 }`,
    fragmentShader: `varying vec4 color; void main(){gl_FragColor=color;}`,
  })
  const points = new T.Points(geometry, mat)
  points.frustumCulled = false
  scene.add(points)
  return uniforms
}

export async function mount(canvas, stage, data, control, pad, pending, signal) {
  const light = lite()
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  // Reading shader logs forces the driver to finish compiling on the main thread.
  renderer.debug.checkShaderErrors = !!import.meta.env?.DEV
  renderer.setClearColor(0, 0)
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(29, 1, 0.05, 100)
  let reflections, machine, position, accents, dust
  function* assemble() {
    reflections = lighting(renderer, scene)
    yield
    machine = yield* buildConsole(scene, data.brand)
    if (light) machine.red.bumpMap = null
    yield
    accents = satellites(scene)
    yield
    dust = particles(scene)
    // Touch devices prepare the accessories now. Elsewhere they wait until
    // the visitor leaves the intro.
    if (light) position = yield* journey(scene, machine, control, data)
  }
  try {
    await inSlices(assemble(), signal)
    await renderer.compileAsync(scene, cam)
    signal?.throwIfAborted()
  } catch (error) {
    release3d()
    throw error
  }
  const { model, parts, keys } = machine
  const shadow = stage.querySelector('.floor')
  const target = new T.Vector2(),
    cursor = new T.Vector2()
  const ray = new T.Raycaster(),
    pointer = new T.Vector2()
  let down = null,
    yaw = 0,
    pitch = 0,
    vy = 0,
    vx = 0,
    pressed = 0,
    elapsed = 0,
    last = 0,
    frame = 0,
    active = 0,
    slow = 0,
    quality = 1
  let W, H, dpr, mobile, modelScale
  let hovered = -1
  stage.onpointerover = (e) => {
    hovered = Number(e.target.closest('.pin')?.dataset.part ?? -1)
  }
  stage.onpointerout = () => {
    hovered = -1
  }
  control.resumeDrag = (gesture) => {
    down = gesture
    target.set((2 * down.x) / W - 1, 1 - (2 * down.y) / H)
  }
  control.focus = (i) => (hovered = i)
  function resize() {
    W = stage.clientWidth
    H = stage.clientHeight
    mobile = W / H < 0.85
    dpr = Math.min(devicePixelRatio, light ? 1.5 : 1.75, Math.sqrt(2600000 / (W * H))) * quality
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    cam.aspect = W / H
    cam.updateProjectionMatrix()
    modelScale = mobile ? Math.min(0.69, (W / H) * 1.36) : Math.min(0.915, cam.aspect * 0.79)
    wake()
  }
  function move(e) {
    if (control.locked) return
    target.set((2 * e.clientX) / W - 1, 1 - (2 * e.clientY) / H)
    if (down && !pad.playing) {
      const dx = e.clientX - down.x,
        dy = e.clientY - down.y
      down.distance += Math.abs(dx) + Math.abs(dy)
      vx = clamp(dx * 0.011, -0.14, 0.14)
      vy = clamp(dy * 0.009, -0.09, 0.09)
      yaw += dx * 0.011
      pitch = clamp(pitch + dy * 0.009, -1.35, 1.35)
      down.x = e.clientX
      down.y = e.clientY
    }
  }
  function start(e) {
    if (e.target.closest('a,button') || e.button !== 0 || !e.isPrimary || control.progress > 0.16)
      return
    move(e)
    stage.setPointerCapture(e.pointerId)
    if (pad.playing) {
      interact()
      return
    }
    down = { x: e.clientX, y: e.clientY, distance: 0 }
    vx = vy = 0
  }
  function interact() {
    ray.setFromCamera(target, cam)
    const hit = ray
      .intersectObject(model, true)
      .find((h) => h.object.visible && h.object.parent.visible)
    if (hit) {
      const local = model.worldToLocal(hit.point)
      pad.hit(local.x, local.y)
    }
  }
  function release(e) {
    if (!down) return
    if (down.distance < 6 && e.type === 'pointerup') {
      if (canvas.classList.contains('ready')) interact()
      else pending.push({ clientX: e.clientX, clientY: e.clientY, distance: 0 })
    }
    down = null
  }
  control.tap = () => {
    if (!control.paused) pressed = 0.34
    wake()
  }
  // Orbit around the physical LCD, then dolly in until the image covers both axes.
  const lcd = new T.Vector3(),
    arm = new T.Vector3(),
    normal = new T.Quaternion()
  function enterDisplay(u, base) {
    model.updateMatrixWorld()
    lcd.set(0, 1, 0.508).applyMatrix4(model.matrixWorld)
    const align = ease(u, 0, 0.72)
    normal.identity().slerp(model.quaternion, align)
    cam.quaternion.copy(normal)
    const distance =
      (model.scale.x * Math.min(1.39, 2.1 / cam.aspect)) /
      (2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2)))
    const z = base - lcd.z
    arm
      .set(-lcd.x * (1 - align), -lcd.y * (1 - align), z * Math.pow(distance / z, u))
      .applyQuaternion(normal)
    cam.position.copy(lcd).add(arm)
    const v = cam.view
    if (v?.enabled) cam.setViewOffset(W, H, v.offsetX * (1 - align), v.offsetY * (1 - align), W, H)
  }
  function draw(time) {
    frame = 0
    if (document.hidden) return
    const gap = time - last
    if (light) {
      if (control.scrolledAt > active) active = control.scrolledAt
      if (down || pressed || (control.fly > 0 && control.fly < 1)) active = time
      // 60 fps is enough while something moves, 30 for the idle float.
      if (gap < (time - active < 600 ? 13 : 30)) {
        wake()
        return
      }
      // Trade sharpness for smoothness on phones that cannot keep up.
      slow = time - active < 300 && gap < 200 ? slow * 0.92 + gap * 0.08 : 0
      if (slow > 25 && quality > 0.65) {
        quality -= 0.17
        slow = 0
        resize()
      }
    }
    const dt = Math.min(gap / 1000, 0.06) || 0.016
    last = time
    const paused = control.paused
    if (paused) {
      yaw = pitch = vx = vy = 0
      cursor.set(0, 0)
    }
    const t = (elapsed += paused ? 0 : dt)
    const pastHero =
      !paused && scrollY > H && stage.parentElement.getBoundingClientRect().bottom <= H + 1
    const p = paused ? Number(scrollY >= H * 0.5) : pastHero ? 1 : control.progress
    const open = ease(p, 0.06, 0.36) * (1 - ease(p, 0.62, 0.834))
    const zoom = ease(p, 0.715, 0.83) * (1 - ease(p, 0.83, 1)) * 0.22
    if (!down) {
      yaw += vx
      pitch += vy
      vx *= Math.exp(-12 * dt)
      vy *= Math.exp(-12 * dt)
      yaw = T.MathUtils.damp(yaw, Math.round(yaw / (Math.PI * 2)) * Math.PI * 2, 5, dt)
      pitch = T.MathUtils.damp(pitch, 0, 6, dt)
    }
    cursor.lerp(paused ? pointer.set(0, 0) : target, 1 - Math.exp(-6 * dt))
    const mx = cursor.x,
      my = cursor.y
    const base = 13.8
    const view = 2 * base * Math.tan(T.MathUtils.degToRad(cam.fov / 2))
    cam.position.set(0, 0, base * (1 - zoom * 0.896))
    cam.quaternion.identity()
    const intro = 1 - ease(p, 0, 0.3)
    const amp = intro * (1 - zoom)
    model.rotation.set(
      (-0.195 + my * 0.16 + Math.sin(t * 0.81) * 0.026 + pitch) * amp - 0.19 * open,
      (-0.42 + mx * 0.285 + 0.06 * Math.sin(t * 0.68) + yaw) * amp +
        open * (1.06 + 0.2 * Math.sin(t * 0.75)),
      (0.218 + Math.sin(0.97 * t) * 0.047) * amp - 0.19 * open,
      'YXZ',
    )
    model.scale.setScalar(
      T.MathUtils.lerp(
        modelScale,
        mobile ? modelScale * 0.66 : Math.min(0.82, cam.aspect * 0.463),
        open,
      ) *
        (1 + zoom * 0.7),
    )
    model.position.x = model.position.z = 0
    model.position.y =
      -view * (mobile ? 0.013 : 0.087) * intro +
      view * (mobile ? 0.096 : 0) * open +
      0.055 * Math.sin(t * 1.65) * amp -
      zoom * model.scale.x
    parts[1].visible = open > 0.015 || Math.abs(yaw) > 0.2
    parts.forEach((part, i) => {
      part.position.z = [-2.38, -1.18, 0, 1.3, 2.27][i] * open
      part.rotation.y = T.MathUtils.damp(part.rotation.y, hovered === i ? -0.53 * open : 0, 8, dt)
      part.position.x = T.MathUtils.damp(part.position.x, hovered === i ? -0.24 * open : 0, 8, dt)
      part.position.y = [-0.12, 0.04, 0, 0.23, -0.12][i] * open
    })
    keys.forEach((key, i) => {
      key.position.z =
        0.517 - Math.min(1, pressed * 5) * 0.076 * (pad.button === (i ? 'a' : 'b') ? 1 : 0.05)
    })
    const tilt = pressed * 0.5
    machine.cross.rotation.x = pad.button === 'up' ? -tilt : pad.button === 'down' ? tilt : 0
    machine.cross.rotation.y = pad.button === 'left' ? -tilt : pad.button === 'right' ? tilt : 0
    const cover = pad.update(dt, scrollY < 40 && !control.locked, model, view, cam.aspect)
    if (!position && (p > 0.08 || scrollY > 80 || control.locked)) {
      const steps = journey(scene, machine, control, data)
      let step
      while (!(step = steps.next()).done);
      position = step.value
    }
    const screen = position?.(cam, t, dt, p, W, H, view, mx, my)
    machine.update(t, mx, my, pressed, screen || cover)
    pressed = Math.max(0, pressed - dt)
    if (p < 1)
      shadow.style.transform =
        'translate(-50%,0) scale(' + (0.97 + 0.04 * Math.sin(t * 1.65) + open * 0.5) + ')'
    shadow.style.opacity = 0.32 * (1 - zoom) * (mobile ? 1 - open : 1)
    dust.p.value = p
    dust.clock.value = t
    dust.pixel.value = dpr * (mobile ? 0.65 : 0.9)
    dust.pointer.value.copy(cursor)
    accents(t, p, view * cam.aspect, view, base / cam.position.z, mx, my, mobile)
    if (control.fly > 0) enterDisplay(control.fly, cam.position.z)
    renderer.render(scene, cam)
    if (!canvas.classList.contains('ready')) {
      for (const gesture of pending) {
        if (gesture.distance < 6) {
          move(gesture)
          interact()
        } else {
          yaw += gesture.dx * 0.011
          pitch = clamp(pitch + gesture.dy * 0.009, -1.35, 1.35)
        }
      }
      if (pending.length) wake()
      pending.length = 0
      canvas.classList.add('ready')
      stage.classList.add('live')
    }

    if ((!paused || pressed > 0) && control.fly !== 1) wake()
  }
  function wake() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw)
  }
  const ro = new ResizeObserver(() => {
    if (stage.clientWidth !== W || stage.clientHeight !== H) resize()
  })
  control.wake = wake
  window.addEventListener('pointermove', move)

  stage.addEventListener('pointerdown', start)
  stage.addEventListener('pointerup', release)
  stage.addEventListener('pointercancel', release)
  document.addEventListener('visibilitychange', wake)

  function scrolled() {
    control.scrolledAt = performance.now()
    wake()
  }
  window.addEventListener('scroll', scrolled, { passive: true })
  document.addEventListener('load', wake, true)
  ro.observe(stage)
  resize()
  return () => {
    control.wake = null
    stage.onpointerover = stage.onpointerout = null
    cancelAnimationFrame(frame)

    window.removeEventListener('scroll', scrolled)
    document.removeEventListener('load', wake, true)
    ro.disconnect()

    window.removeEventListener('pointermove', move)
    document.removeEventListener('visibilitychange', wake)
    stage.removeEventListener('pointerdown', start)
    stage.removeEventListener('pointerup', release)
    stage.removeEventListener('pointercancel', release)
    release3d()
  }
  function release3d() {
    const cleanup = new Set()
    scene.traverse((obj) => {
      if (obj.isInstancedMesh) cleanup.add(obj)
      if (obj.geometry) cleanup.add(obj.geometry)
      if (obj.material) {
        const materials = Array.isArray(obj.material) ? obj.material : [obj.material]
        for (const material of materials) {
          cleanup.add(material)
          for (const m of Object.values(material)) if (m?.isTexture) cleanup.add(m)
        }
      }
    })
    cleanup.forEach((item) => item.dispose())
    reflections?.dispose()
    renderer.dispose()
  }
}
