import * as T from 'three'
import gsap from 'gsap'

// Each outline lives in a unit square. The A and P have real counters
// so the other letters are visible through them during the turn.
function outline(letter) {
  const s = new T.Shape()
  const polygon = (path, pts) => {
    pts.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
    path.closePath()
    return path
  }
  if (letter === 'J') {
    s.moveTo(0.66, 1)
    s.lineTo(1, 1)
    s.lineTo(1, 0.43)
    s.bezierCurveTo(1, 0.1, 0.8, 0, 0.5, 0)
    s.bezierCurveTo(0.2, 0, 0, 0.15, 0, 0.5)
    s.lineTo(0.32, 0.5)
    s.bezierCurveTo(0.32, 0.33, 0.39, 0.27, 0.5, 0.27)
    s.bezierCurveTo(0.61, 0.27, 0.66, 0.33, 0.66, 0.47)
    s.closePath()
  } else if (letter === 'K') {
    polygon(s, [
      [0, 0],
      [0.31, 0],
      [0.31, 0.32],
      [0.55, 0],
      [1, 0],
      [0.52, 0.52],
      [0.98, 1],
      [0.57, 1],
      [0.31, 0.65],
      [0.31, 1],
      [0, 1],
    ])
  } else if (letter === 'A') {
    polygon(s, [
      [0, 0],
      [0.32, 1],
      [0.68, 1],
      [1, 0],
      [0.67, 0],
      [0.62, 0.18],
      [0.38, 0.18],
      [0.33, 0],
    ])
    s.holes.push(
      polygon(new T.Path(), [
        [0.4, 0.4],
        [0.6, 0.4],
        [0.5, 0.79],
      ]),
    )
  } else if (letter === 'E') {
    polygon(s, [
      [0, 0],
      [0.96, 0],
      [0.96, 0.24],
      [0.32, 0.24],
      [0.32, 0.4],
      [0.81, 0.4],
      [0.81, 0.61],
      [0.32, 0.61],
      [0.32, 0.76],
      [0.96, 0.76],
      [0.96, 1],
      [0, 1],
    ])
  } else {
    s.moveTo(0, 0)
    s.lineTo(0.32, 0)
    s.lineTo(0.32, 0.29)
    s.lineTo(0.61, 0.29)
    s.bezierCurveTo(1.11, 0.29, 1.11, 1, 0.61, 1)
    s.lineTo(0, 1)
    s.closePath()
    const hole = new T.Path()
    hole.moveTo(0.32, 0.53)
    hole.lineTo(0.57, 0.53)
    hole.bezierCurveTo(0.76, 0.53, 0.76, 0.77, 0.57, 0.77)
    hole.lineTo(0.32, 0.77)
    hole.closePath()
    s.holes.push(hole)
  }
  const geo = new T.ExtrudeGeometry(s, {
    depth: 0.18,
    curveSegments: 12,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.031,
    bevelThickness: 0.02,
  })
  geo.translate(-0.5, -0.5, -0.09)
  return geo
}

const pi = Math.PI,
  mix = T.MathUtils.lerp,
  smooth = T.MathUtils.smoothstep
const orientations = [
  [0, 0, 1, 0, 0],
  [0, 1, 0, -pi / 2, 0],
  [1, 0, 0, 0, pi / 2],
  [0, 0, -1, 0, pi],
  [-1, 0, 0, 0, -pi / 2],
  [0, -1, 0, pi / 2, 0],
  [0, 0, 0, 0, 0],
]
const ivory = new T.Color('#fffdf4'),
  ink = new T.Color('#171715'),
  orange = new T.Color('#ff4b16')
export function mountLetters(mark, link) {
  const canvas = mark.querySelector('canvas'),
    label = link.querySelector('.brandName')
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
  camera.position.z = 10
  const light = new T.DirectionalLight(0xffffff, 1.85)
  light.position.set(-3, 6, 5)
  scene.add(light, new T.AmbientLight(0xffffff, 2.12))
  const home = new T.Quaternion().setFromEuler(new T.Euler(pi / 6, -pi / 4, 0))
  const geometries = new Map()
  const letters = Array.from('JAKEKAP', (char, i) => {
    if (!geometries.has(char)) geometries.set(char, outline(char))
    const face = new T.MeshLambertMaterial(),
      edge = new T.MeshLambertMaterial()
    const mesh = new T.Mesh(geometries.get(char), [face, edge])
    scene.add(mesh)
    const [x, y, z, rx, ry] = orientations[i]
    const origin = new T.Vector3(x, y * 0.82, z)
      .multiplyScalar(i === 1 ? 0.475 : 0.462)
      .applyQuaternion(home)
    const rotation = home.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0)))
    return { mesh, origin, rotation, face, edge }
  })
  const axis = new T.Euler(),
    flat = new T.Quaternion(),
    turn = new T.Quaternion()
  let span = 0
  const clock = { t: 0 }
  function render() {
    const t = clock.t
    label.style.opacity = 1 - smooth(t, 0, 0.19) + smooth(t, 2.23, 2.46)
    for (const [i, { mesh, origin, rotation, face, edge }] of letters.entries()) {
      // Lead with the farthest letter so trajectories stay in order.
      // A second wave starts at the J and passes through the open word.
      const u = t - (6 - i) * 0.034
      const out = smooth(u, 0.03, 0.52)
      const back = smooth(t - i * 0.029, 1.77, 2.28)
      const spread = out * (1 - back)
      const spin = smooth(t - i * 0.069, 0.46, 1.22)
      const arc = Math.sin(spread * pi)
      const lift = Math.sin(spin * pi)
      const settle = smooth(t - i * 0.069, 1.18, 1.53)
      const recoil = Math.sin(settle * 2 * pi) * (1 - settle) * 0.14
      const bounce = Math.sin(back * pi) * Math.sin(2 * pi * back) * 0.08
      const width = span / 7
      const target = (i + 0.5) * width - 0.71
      mesh.position.set(
        mix(origin.x, target, spread) + arc * (i - 3) * 0.047,
        mix(origin.y, 0, spread) +
          arc * (i % 2 === 0 ? 0.21 : -0.16) +
          lift * 0.21 +
          bounce -
          recoil * 0.27,
        origin.z * (1 - spread) + 0.25 * lift,
      )
      const scale = i === 6 ? 0.64 : i > 2 ? 0.87 : 1
      const size = mix(scale, Math.min(1.1, width * 1.28), spread)
      mesh.scale.set(
        mix(scale, width * 0.81, spread),
        size * (1 - recoil * 0.48) * mix(i === 1 || i === 5 ? 1 : 0.82, 1, spread),
        mix(0.67, 1.24, spread),
      )
      axis.set(
        0.28 * lift,
        spin * 2 * pi + recoil,
        arc * (i - 3) * 0.09 + bounce + 0.12 * Math.sin(spin * 2 * pi),
      )
      mesh.quaternion.copy(rotation).slerp(flat, spread).premultiply(turn.setFromEuler(axis))
      face.color.copy(ivory).lerp(ink, smooth(spread, 0.07, 0.95))
      edge.color.copy(ink).lerp(orange, smooth(spread, 0, 0.63))
    }
    renderer.render(scene, camera)
  }
  function size() {
    const unit = parseFloat(getComputedStyle(mark).fontSize)
    span = link.clientWidth / unit
    const width = span + 0.76
    canvas.style.width = width + 'em'
    camera.left = -1.09
    camera.right = width - 1.09
    camera.top = 1.12
    camera.bottom = -1.12
    camera.updateProjectionMatrix()
    renderer.setSize(Math.ceil(width * unit * 3), Math.ceil(2.24 * unit * 3), false)
    render()
    mark.classList.add('ready')
  }
  const tween = gsap.to(clock, {
    t: 2.47,
    duration: 2.47,
    paused: true,
    ease: 'none',
    onUpdate: render,
  })
  function play() {
    if (!tween.isActive()) tween.restart()
  }
  function focus() {
    if (link.matches(':focus-visible')) play()
  }
  function reset() {
    tween.pause(0)
    mark.classList.remove('ready')
    label.style.opacity = ''
  }
  const resize = new ResizeObserver(size)
  size()
  resize.observe(link)
  link.addEventListener('pointerenter', play)
  link.addEventListener('focus', focus)
  canvas.addEventListener('webglcontextlost', reset)
  canvas.addEventListener('webglcontextrestored', size)
  return () => {
    resize.disconnect()
    link.removeEventListener('pointerenter', play)
    link.removeEventListener('focus', focus)
    canvas.removeEventListener('webglcontextlost', reset)
    canvas.removeEventListener('webglcontextrestored', size)
    reset()
    tween.kill()
    geometries.forEach((geo) => geo.dispose())
    letters.forEach(({ face, edge }) => {
      face.dispose()
      edge.dispose()
    })
    renderer.dispose()
  }
}
