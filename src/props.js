import * as T from 'three'
import { mesh, texture, face, shell, plastic, batch, box } from './console'

const ink = 0x171719
const paper = 0xfff8e8
const orange = 0xff4007
const steel = () =>
  new T.MeshStandardMaterial({
    color: 0xe4e8ed,
    roughness: 0.16,
    metalness: 1,
    envMapIntensity: 2.3,
  })
const ring = (r, w) => new T.TorusGeometry(r, w, 12, 56)
const tau = Math.PI * 2

// A reversible animation, parented to the console so the cartridge follows the slot.
export function cartridge(model) {
  const body = new T.Group()
  model.add(body)
  const grey = plastic(0x353439)
  shell(body, grey, 2.01, 1.94, 0.28, 0.105, 0.04, 0, 0, 0)
  const ribs = plastic(ink)
  for (let i = 0; i < 4; i++)
    box(body, ribs, 1.95, 0.036, 0.034, 0.012, 0, 0.865 - 0.073 * i, 0.142)
  shell(body, ribs, 1.79, 1.2, 0.035, 0.08, 0.014, 0, -0.08, 0.147)
  batch(body)
  const tape = texture(640, 416, () => {})
  face(body, new T.MeshBasicMaterial({ map: tape }), 1.7, 1.1, 0.055, 0, -0.08, 0.169)
  const pins = plastic(0xf3b561, 0.24, 0.6)
  for (let i = -9; i <= 9; i++) box(body, pins, 0.058, 0.17, 0.04, 0.006, i * 0.082, -0.875, 0.13)
  batch(body)
  let last = ''
  return (k, number, title, pulse) => {
    body.visible = k > 0.01
    if (!body.visible) return
    body.position.set(0, 1.18 + k * (1.04 + pulse * 1.34), -0.08)
    const id = number + title
    if (id === last) return
    last = id
    const c = tape.image.getContext('2d')
    c.fillStyle = '#fff6dc'
    c.fillRect(0, 0, 640, 416)
    c.fillStyle = '#161615'
    c.font = 'bold 67px Arial'
    c.fillText(String(number).padStart(2, '0'), 22, 85)
    c.font = 'bold 53px Arial'
    c.fillText(title, 141, 81, 472)
    c.fillStyle = '#ff4b16'
    c.fillRect(0, 120, 640, 296)
    c.fillStyle = '#151515'
    for (let i = 0; i < 18; i++) c.fillRect(i * 38, 120, 18, i % 2 ? 218 : 164)
    tape.needsUpdate = true
  }
}

// A conical sequence of illuminated rings with an independent stream of sparks.
export function tunnel(scene, light) {
  const group = new T.Group()
  scene.add(group)
  const points = []
  for (let j = 0; j < 30; j += light ? 2 : 1) {
    const z = -j * 0.16
    for (let i = 0; i < 144; i++) {
      const angle = (tau * i) / 144
      const point = (a) => [(3.05 + z * 0.31) * Math.cos(a), (3.05 + z * 0.31) * Math.sin(a), z]
      points.push(...point(angle), ...point(angle + 0.043))
    }
  }
  const lines = new T.BufferGeometry()
  lines.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time: { value: 0 }, power: { value: 0 } },
    vertexShader: `varying vec3 v; void main(){ v=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 v; uniform float time,power;void main(){
      float s=.5+.5*cos(atan(v.y,v.x)*3.+2.4*v.z-time);
      float k=pow(s,7.);
      gl_FragColor=vec4(1.,.135+.32*k,.025+.15*k,power*(.09+.58*k)*smoothstep(-4.8,-1.,v.z));
    }`,
  })
  group.add(new T.LineSegments(lines, mat))
  const spark = new T.BufferGeometry()
  const v = []
  for (let i = 0; i < (light ? 120 : 310); i++) {
    const r = 2 + ((i * 71) % 110) * 0.015
    v.push(Math.sin(i * 6.13) * r, Math.cos(i * 6.13) * r, Math.cos(i * 4.7) * 1.1)
  }
  spark.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  const dust = new T.Points(
    spark,
    new T.PointsMaterial({ size: 0.024, transparent: true, color: 0xffc58e }),
  )
  group.add(dust)
  return (k, t, pulse) => {
    group.visible = k > 0.01
    if (!group.visible) return
    group.rotation.set(0.12 + 0.15 * Math.sin(t * 0.45), -0.21 + 0.16 * Math.cos(t * 0.32), -0.38)
    group.position.z = -1.4
    dust.rotation.z = t * 0.2
    dust.material.opacity = k * 0.87
    mat.uniforms.time.value = t * 1.4
    mat.uniforms.power.value = k * (0.75 + pulse * 0.5)
    group.scale.setScalar((0.7 + 0.3 * k) * (1 + pulse * 0.1))
  }
}

function print(data) {
  const map = texture(800, 1040, () => {})
  const c = map.image.getContext('2d')
  const photo = new Image()
  function draw() {
    c.fillStyle = '#fffcf2'
    c.fillRect(0, 0, 800, 1040)
    c.fillStyle = '#161615'
    c.font = 'bold 32px monospace'
    c.fillText('PLAYER  01', 46, 87)
    for (let i = 0; i < 50; i++) {
      c.fillRect(519 + i * 4.7, 39, i % 3 === 0 ? 4 : 1.5, 59)
    }
    c.fillStyle = '#ff561d'
    c.fillRect(46, 139, 708, 714)
    if (photo.naturalWidth) {
      const scale = Math.max(708 / photo.width, 714 / photo.height)
      c.save()
      c.beginPath()
      c.rect(46, 139, 708, 714)
      c.clip()
      c.filter = 'grayscale(1) contrast(1.13)'
      c.drawImage(
        photo,
        400 - (photo.width * scale) / 2,
        496 - (photo.height * scale) / 2,
        photo.width * scale,
        photo.height * scale,
      )
      c.restore()
    }
    c.fillStyle = '#161615'
    c.font = 'bold 58px Arial'
    c.fillText(data.given + ' ' + data.family, 45, 946, 593)
    c.fillStyle = '#ff4b16'
    c.fillRect(691, 900, 54, 54)
    map.needsUpdate = true
  }
  draw()
  photo.crossOrigin = 'anonymous'
  photo.onload = draw
  photo.src = data.portrait
  return map
}

export function identity(scene, data) {
  const group = new T.Group(),
    badge = new T.Group()
  scene.add(group)
  group.add(badge)
  const silver = steel()
  const portrait = new T.MeshBasicMaterial({ map: print(data) })
  shell(badge, plastic(paper), 2.76, 3.59, 0.074, 0.12, 0.029, 0, 0, 0, portrait)
  box(badge, plastic(ink), 0.63, 0.125, 0.035, 0.017, 0, 1.56, 0.049)
  box(badge, silver, 0.34, 0.46, 0.18, 0.052, 0, 1.756, 0.05)
  mesh(badge, ring(0.213, 0.056), silver, 0, 2.1, 0.06)
  const gems = [
    mesh(group, new T.IcosahedronGeometry(0.39, 0), silver),
    mesh(group, ring(0.27, 0.093), plastic(orange)),
    mesh(group, new T.OctahedronGeometry(0.3), plastic(ink)),
    box(group, silver, 0.36, 0.36, 0.36, 0.055, 0, 0, 0),
  ]
  const wire = mesh(
    group,
    new T.SphereGeometry(2.84, 26, 15),
    new T.MeshBasicMaterial({
      color: 0x453326,
      wireframe: true,
      transparent: true,
      depthWrite: false,
      opacity: 0.115,
    }),
    0,
    0,
    -4,
  )
  return (k, t, focus, turn) => {
    group.visible = k > 0.001
    if (!group.visible) return
    group.scale.setScalar(k)
    badge.position.set(-1.1 + focus * 1.1, 0.11 + 0.14 * Math.sin(t * 1.31), 0.85 + focus * 1.1)
    badge.scale.setScalar(1.03 + focus * 0.19)
    badge.rotation.set(
      -0.16 + 0.1 * Math.cos(t),
      (0.29 + turn * 0.26) * (1 - focus) + 1 - k,
      0.17 * (1 - focus) + 0.038 * Math.cos(t * 0.9),
    )
    wire.rotation.set(0.2, t * 0.18, -0.5)
    gems.forEach((gem, i) => {
      const a = [0.95, 2.25, 4.2, 5.64][i] + 0.16 * Math.sin(t * 0.7 + i)
      gem.position.set(3.12 * Math.cos(a), 2.72 * Math.sin(a), 0.89 * Math.sin(t + i))
      gem.rotation.set(a + t * 0.3, t * 0.65 + i, t * 0.45)
    })
  }
}

function plane(group) {
  const paperPlane = new T.Group()
  group.add(paperPlane)
  const nose = [0.92, 0.02, 0],
    fold = [-0.46, -0.22, 0]
  for (const sign of [-1, 1]) {
    const tip = [-0.74, 0.08, sign * 0.58],
      seam = [-0.53, 0.02, 0.035 * sign]
    for (const [a, b, color] of [
      [tip, seam, sign === 1 ? 0xfff9e8 : 0xdad8d1],
      [seam, fold, 0x8c8c91],
    ]) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute([...nose, ...a, ...b], 3))
      g.computeVertexNormals()
      const m = plastic(color)
      m.side = T.DoubleSide
      mesh(paperPlane, g, m)
    }
  }
  batch(paperPlane)
  return paperPlane
}
export function post(scene) {
  const flight = new T.Group()
  scene.add(flight)
  const path = new T.EllipseCurve(0, 0, 3.05, 2.87)
  const track = new T.BufferGeometry().setFromPoints(path.getPoints(196))
  const line = new T.Line(
    track,
    new T.LineDashedMaterial({
      color: 0x481100,
      dashSize: 0.1,
      gapSize: 0.079,
      transparent: true,
      opacity: 0.65,
    }),
  )
  line.computeLineDistances()
  flight.add(line)
  const fleet = [plane(flight), plane(flight)]
  const tangent = new T.Vector3()
  const bank = new T.Quaternion()
  const attitude = new T.Euler(0, 0, 0, 'ZXY')
  return (k, t, boost) => {
    flight.visible = k > 0.001
    if (!flight.visible) return
    flight.scale.setScalar(k)
    flight.rotation.set(-0.88 + 0.1 * Math.cos(t * 0.8), 0.16, 0.47, 'ZXY')
    fleet.forEach((obj, i) => {
      const a = t + i * Math.PI
      obj.position.set(3.05 * Math.cos(a), 2.87 * Math.sin(a), 0)
      tangent.set(-3.05 * Math.sin(a), 2.87 * Math.cos(a), 0).applyQuaternion(flight.quaternion)
      attitude.set(
        -0.79 + 0.17 * Math.sin(a * 2) + boost * 0.22,
        0.25 * Math.cos(a),
        Math.atan2(tangent.y, tangent.x),
      )
      obj.quaternion.copy(flight.quaternion).invert().multiply(bank.setFromEuler(attitude))
      obj.scale.setScalar((i ? 0.52 : 0.8) * (1 + boost * 0.17))
    })
  }
}

// Instanced bits lift off the console and fan out while it crosses between sections.
export function bits(parent, light) {
  const count = light ? 48 : 108
  const geometry = new T.BoxGeometry(1, 1, 1)
  const pieces = new T.InstancedMesh(geometry, plastic(0xfff7ea, 0.33, 0.2), count)
  pieces.frustumCulled = false
  const dummy = new T.Object3D()
  const color = new T.Color()
  for (let i = 0; i < count; i++)
    pieces.setColorAt(i, color.set([0x272120, 0xff460c, 0xf2efdd][i % 3]))
  parent.add(pieces)
  return (t, k, crossing, boost) => {
    pieces.visible = k > 0.01
    if (!pieces.visible) return
    for (let i = 0; i < count; i++) {
      const speed = 0.08 + (0.13 * (i % 11)) / 11
      const angle = i * 5.22 + t * speed + crossing * 1.6
      const spread = 2.24 + (i % 21) * 0.071
      const radius = spread * (1 + crossing * 0.35 + 0.117 * Math.sin(2 * angle + 4.6 * i))
      dummy.position.set(
        radius * Math.cos(angle),
        radius * 0.82 * Math.sin(angle),
        0.87 * Math.sin(5 * i + t * speed) - 0.66,
      )
      dummy.rotation.set(angle * 2, angle * 3, t * speed)
      const blink = 0.62 + 0.36 * Math.sin(3 * i + t * 1.17)
      dummy.scale.setScalar(
        (0.017 + (i % 8) * 0.007) * blink * k * (1 + crossing * 2.8 + boost * 0.84),
      )
      dummy.updateMatrix()
      pieces.setMatrixAt(i, dummy.matrix)
    }
    pieces.instanceMatrix.needsUpdate = true
  }
}
