import { displayPainter } from './display.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

// Model units are centimetres at 1:3 scale. All shells are built around the XY plane.
function texture(w, h, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function plastic(color, roughness = 0.38, metalness = 0.06) {
  return new T.MeshStandardMaterial({ color, roughness, metalness })
}
const ink = (map) => new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
function mesh(parent, geo, material, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(geo, material)
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
function box(parent, mat, w, h, d, r, x, y, z) {
  return mesh(parent, new RoundedBoxGeometry(w, h, d, r < 0.02 ? 1 : 2, r), mat, x, y, z)
}
function cyl(parent, mat, r, h, x, y, z) {
  const g = new T.CylinderGeometry(r, r, h, 48)
  return mesh(parent, g.rotateX(Math.PI / 2), mat, x, y, z)
}
function rect(w, h, r) {
  const path = new T.Shape(),
    x = w / 2,
    y = h / 2
  path.moveTo(-x + r, -y)
  path.lineTo(x - r, -y)
  path.absarc(x - r, -y + r, r, -Math.PI / 2, 0)
  path.lineTo(x, y - r)
  path.absarc(x - r, y - r, r, 0, Math.PI / 2)
  path.lineTo(-x + r, y)
  path.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI)
  path.lineTo(-x, -y + r)
  path.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5)
  return path
}
function solid(parent, shape, depth, bevel, mat, x, y, z) {
  const g = new T.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 12,
  })
  g.translate(0, 0, bevel - depth / 2)
  const geo = toCreasedNormals(g, Math.PI / 3)
  g.dispose()
  return mesh(parent, geo, mat, x, y, z)
}
function shell(parent, mat, w, h, d, r, b, x, y, z, printMaterial) {
  // Rounded rectangular rings with analytic normals, avoiding path tessellation
  // and a second vertex matching pass for every bevel.
  const arc = r > 0.1 ? 14 : 6
  const steps = b > 0.03 ? 6 : 3
  const count = 4 * (arc + 1)
  const pos = [],
    normal = [],
    uv = [],
    indices = []
  const point = (px, py, pz, nx, ny, nz) => {
    pos.push(px, py, pz)
    normal.push(nx, ny, nz)
    uv.push(px, py)
  }
  for (let ring = 0; ring <= 2 * steps + 1; ring++) {
    const front = ring > steps
    const a = ((ring - steps - Number(front)) * Math.PI) / (2 * steps)
    const side = Math.cos(a),
      radius = r - b + b * side
    const depth = (front ? 1 : -1) * (d / 2 - b) + b * Math.sin(a)
    for (let corner = 0; corner < 4; corner++) {
      const cx = (corner === 0 || corner === 3 ? 1 : -1) * (w / 2 - r)
      const cy = (corner < 2 ? 1 : -1) * (h / 2 - r)
      for (let i = 0; i <= arc; i++) {
        const angle = ((corner + i / arc) * Math.PI) / 2
        const dx = Math.cos(angle),
          dy = Math.sin(angle)
        point(cx + radius * dx, cy + radius * dy, depth, side * dx, side * dy, Math.sin(a))
      }
    }
    if (!ring) continue
    const base = (ring - 1) * count
    for (let i = 0; i < count; i++) {
      const u = base + i,
        v = base + ((i + 1) % count)
      indices.push(u, v, u + count, v, v + count, u + count)
    }
  }
  const top = (2 * steps + 1) * count,
    center = top + count
  point(0, 0, -d / 2, 0, 0, -1)
  point(0, 0, d / 2, 0, 0, 1)
  for (let i = 0; i < count; i++) indices.push(center, (i + 1) % count, i)
  const frontStart = indices.length
  for (let i = 0; i < count; i++) indices.push(center + 1, top + i, top + ((i + 1) % count))
  const g = new T.BufferGeometry()
  if (printMaterial) {
    // Print directly on the front triangles. No second surface competes for depth.
    for (let i = top; i <= center + 1; i++) {
      uv[2 * i] = 0.5 + pos[3 * i] / (w - 2 * b)
      uv[2 * i + 1] = 0.5 + pos[3 * i + 1] / (h - 2 * b)
    }
    g.addGroup(0, frontStart, 0)
    g.addGroup(frontStart, indices.length - frontStart, 1)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  return mesh(parent, g, printMaterial ? [mat, printMaterial] : mat, x, y, z)
}
function face(parent, mat, w, h, r, x, y, z) {
  const g = new T.ShapeGeometry(rect(w, h, r), 12)
  const uv = g.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h + 0.5)
  return mesh(parent, g, mat, x, y, z)
}
function label(parent, value, width, x, y, z, color = '#271913', size = 54) {
  const map = texture(768, 128, (c, w, h) => {
    c.fillStyle = color
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold ' + size + 'px Arial'
    c.fillText(value, w / 2, h / 2)
  })
  return mesh(parent, new T.PlaneGeometry(width, width / 6), ink(map), x, y, z)
}

function display() {
  const map = texture(640, 432, () => {})
  const c = map.image.getContext('2d')
  const paint = displayPainter(c)
  function update(...args) {
    if (paint(...args)) map.needsUpdate = true
  }
  update(0, 0, 0, 0)
  return { map, update }
}
function circuit() {
  return texture(768, 1152, (c, w, h) => {
    c.fillStyle = '#0e5551'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 80; i++) {
      const x = (i * 137) % w,
        y = (i * 77) % h
      c.strokeStyle = i % 5 ? '#469182' : '#c9944f'
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x, y - 111)
      c.lineTo(x + 47, y - 158)
      c.lineTo(x + 47, y - 268)
      c.stroke()
      c.fillStyle = '#d4bb89'
      c.fillRect(x - 4, y - 4, 8, 8)
    }
    for (let i = 0; i < 16; i++) {
      const x = ((i * 287) % 660) + 22,
        y = ((i * 145) % 1030) + 30
      c.fillStyle = '#181e20'
      c.fillRect(x, y, 70, 48)
      c.fillStyle = '#adbeb8'
      for (let j = 0; j < 6; j++) {
        c.fillRect(x + j * 12, y - 6, 6, 10)
        c.fillRect(x + j * 12, y + 45, 6, 10)
      }
    }
  })
}
// Batch opaque surfaces sharing a material within each separable part.
export function batch(group) {
  const batches = new Map()
  for (const m of group.children) {
    if (!m.isMesh || Array.isArray(m.material) || m.material.transparent) continue
    const same = batches.get(m.material) ?? []
    same.push(m)
    batches.set(m.material, same)
  }
  for (const [mat, items] of batches) {
    if (items.length < 2) continue
    const buffers = items.map((m) => {
      m.updateMatrix()
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      return geo.applyMatrix4(m.matrix)
    })
    const geom = mergeGeometries(buffers)
    buffers.forEach((g) => g.dispose())
    if (!geom) continue
    items.forEach((m) => {
      group.remove(m)
      m.geometry.dispose()
    })
    mesh(group, geom, mat)
  }
}
// A generator: the caller decides how much to assemble before yielding to the browser.
export function* buildConsole(scene, brand) {
  const model = new T.Group()
  scene.add(model)
  const parts = Array.from({ length: 5 }, () => {
    const g = new T.Group()
    model.add(g)
    return g
  })
  const [back, board, front, glass, buttons] = parts
  const red = plastic(0xff460c, 0.32),
    deep = plastic(0xc73308),
    trim = plastic(0x55190d),
    rubber = plastic(0x17171a, 0.55),
    black = plastic(0x08090b, 0.27),
    key = plastic(0x26252a, 0.31),
    metal = plastic(0xaeb1b8, 0.21, 0.93),
    white = plastic(0xfff7e4, 0.3)
  const grain = texture(512, 512, (c) => {
    const raw = c.createImageData(512, 512)
    for (let i = 0; i < raw.data.length; i += 4) {
      const n = Math.random() * 255
      raw.data[i] = raw.data[i + 1] = raw.data[i + 2] = n
      raw.data[i + 3] = 255
    }
    c.putImageData(raw, 0, 0)
  })
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.repeat.set(1.5, 1.5)
  red.bumpMap = grain
  red.bumpScale = 0.0016
  yield
  const shade = ink(
    texture(256, 256, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
      g.addColorStop(0, '#320600c0')
      g.addColorStop(0.58, '#32060098')
      g.addColorStop(0.76, '#4b130048')
      g.addColorStop(1, '#53090000')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }),
  )
  function ao(parent, x, y, z, w, h = w) {
    mesh(parent, new T.PlaneGeometry(w, h), shade, x, y, z)
  }
  yield
  // Mould line, curved back, cartridge door, regulatory print, recessed fasteners.
  shell(back, deep, 2.92, 4.38, 0.365, 0.275, 0.124, 0, 0, -0.198)
  shell(back, trim, 2.89, 4.35, 0.05, 0.26, 0.015, 0, 0, -0.004)
  shell(back, trim, 2.3, 1.52, 0.034, 0.15, 0.01, 0, -1, -0.382)
  shell(back, red, 2.26, 1.48, 0.047, 0.13, 0.02, 0, -1, -0.389)
  box(back, rubber, 0.41, 0.12, 0.028, 0.01, 0, -0.34, -0.42)
  for (let i = 0; i < 4; i++) box(back, deep, 0.62, 0.035, 0.03, 0.01, 0, -1.38 + i * 0.08, -0.41)
  yield
  shell(back, rubber, 2.02, 1.02, 0.04, 0.1, 0.01, 0, 0.89, -0.384)
  for (const [str, y, size] of [
    [brand.toUpperCase(), 1.1, 92],
    ['DIGITAL ENTERTAINMENT', 0.84, 39],
    ['JK—01   /   5V     1A', 0.65, 40],
  ]) {
    label(back, str, 2.36, 0, y, -0.409, '#faf2dd', size).rotation.y = Math.PI
  }
  yield
  for (const x of [-1.2, 1.2])
    for (const y of [-1.9, 0, 1.9]) {
      cyl(back, trim, 0.083, 0.012, x, y, -0.381)
      cyl(back, metal, 0.056, 0.018, x, y, -0.383)
      for (const a of [0, Math.PI / 2])
        box(back, black, 0.07, 0.014, 0.008, 0.002, x, y, -0.394).rotation.z = a + 0.5
    }
  yield
  const pcb = plastic(0x124434)
  shell(board, pcb, 2.75, 4.18, 0.07, 0.21, 0.02, 0, 0, 0.026)
  const boardMat = new T.MeshStandardMaterial({ map: circuit(), roughness: 0.52 })
  face(board, boardMat, 2.72, 4.13, 0.19, 0, 0, 0.065)
  yield
  for (const [x, y, w] of [
    [-0.45, 0.76, 0.79],
    [0.64, 1, 0.44],
    [0.39, 0.16, 0.42],
    [-0.62, -1.32, 0.58],
  ]) {
    box(board, rubber, w, w, 0.095, 0.025, x, y, 0.107)
    yield
    label(board, 'JK-ASIC', w * 1.35, x, y, 0.158, '#e2e2d3', 72)
    for (let i = 0; i < 9; i++)
      for (const s of [-1, 1])
        mesh(
          board,
          new T.BoxGeometry(0.089, 0.022, 0.03),
          metal,
          x + (s * w) / 2,
          y + (w * (i - 4)) / 10,
          0.09,
        )
  }
  for (const x of [-1.12, 1.12])
    for (const y of [-1.83, 1.83]) cyl(board, metal, 0.085, 0.09, x, y, 0.051)
  yield
  shell(front, red, 2.94, 4.4, 0.36, 0.28, 0.09, 0, 0, 0.199)
  // Knurled thumbwheel, edge switches, audio jack and vents.
  box(front, trim, 0.046, 0.82, 0.18, 0.023, 1.458, 0.94, 0.197)
  box(front, black, 0.1, 0.68, 0.144, 0.042, 1.485, 0.94, 0.197)
  for (let i = 0; i < 13; i++)
    box(front, key, 0.035, 0.022, 0.122, 0.008, 1.533, 0.645 + i * 0.049, 0.2)
  for (let i = 0; i < 5; i++)
    box(front, trim, 0.024, 0.031, 0.174, 0.01, 1.467, -1.49 + i * 0.078, 0.19)
  for (const y of [0.4, 0.88]) box(front, rubber, 0.125, 0.37, 0.165, 0.042, -1.46, y, 0.187)
  box(front, trim, 0.55, 0.05, 0.17, 0.025, -0.8, 2.19, 0.19)
  box(front, rubber, 0.3, 0.12, 0.13, 0.04, -0.88, 2.207, 0.19)
  for (const [r, h, m] of [
    [0.11, 0.046, metal],
    [0.078, 0.054, black],
  ])
    cyl(back, m, r, h, 0.92, 2.18, -0.157).rotation.x = Math.PI / 2
  yield
  // LCD stack with printed bezel, LED and a canvas-driven pixel expression.
  shell(front, deep, 2.66, 2.17, 0.033, 0.17, 0.014, 0, 0.92, 0.379)
  shell(glass, rubber, 2.615, 2.123, 0.104, 0.158, 0.041, 0, 0.94, 0.424)
  shell(glass, black, 2.57, 2.077, 0.047, 0.15, 0.02, 0, 0.94, 0.467)
  shell(glass, key, 2.29, 1.577, 0.032, 0.08, 0.014, 0, 1, 0.49)
  yield
  const lcd = display()
  face(glass, new T.MeshBasicMaterial({ map: lcd.map }), 2.235, 1.51, 0.052, 0, 1, 0.508)
  label(glass, brand.toUpperCase(), 1.22, 0, 0.07, 0.497, '#fff8e8', 78)
  yield
  label(glass, 'JK—01', 0.86, -0.94, 0.07, 0.497, '#9d9fa3', 63)
  cyl(glass, new T.MeshBasicMaterial({ color: 0xb4ff66 }), 0.025, 0.012, 1.062, 0.079, 0.493)
  for (let i = 0; i < 3; i++)
    box(glass, metal, 0.028, 0.079, 0.009, 0.003, 0.76 + 0.065 * i, 0.075, 0.494).rotation.z = -0.4
  yield
  // A floating rubber membrane, precision bevelled D-pad and two concave keys.
  const dpad = new T.Shape(),
    a = 0.118,
    l = 0.438
  const corners = [
    [-a, l],
    [a, l],
    [a, a],
    [l, a],
    [l, -a],
    [a, -a],
    [a, -l],
    [-a, -l],
    [-a, -a],
    [-l, -a],
    [-l, a],
    [-a, a],
  ]
  corners.forEach(([x, y], i) => (i ? dpad.lineTo(x, y) : dpad.moveTo(x, y)))
  dpad.closePath()
  ao(front, -0.78, -0.89, 0.383, 1.32)
  cyl(front, deep, 0.536, 0.018, -0.78, -0.85, 0.386)
  cyl(front, trim, 0.508, 0.026, -0.78, -0.85, 0.389)
  cyl(front, rubber, 0.478, 0.033, -0.78, -0.85, 0.395)
  const cross = new T.Group()
  buttons.add(cross)
  cross.position.set(-0.78, -0.85, 0.49)
  yield
  solid(cross, dpad, 0.181, 0.034, key, 0, 0, 0)
  cyl(cross, rubber, 0.1, 0.008, 0, 0, 0.091)
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2
    const mark = new T.Shape()
    mark.moveTo(0, 0.038)
    mark.lineTo(-0.052, -0.024)
    mark.lineTo(0.052, -0.024)
    mark.closePath()
    mesh(
      cross,
      new T.ShapeGeometry(mark),
      rubber,
      -Math.sin(ang) * 0.317,
      Math.cos(ang) * 0.317,
      0.092,
    ).rotation.z = ang
  }
  yield
  const keys = []
  for (const [x, y, letter] of [
    [0.505, -0.975, 'B'],
    [1.043, -0.687, 'A'],
  ]) {
    ao(front, x, y - 0.067, 0.386, 0.884)
    cyl(front, deep, 0.307, 0.023, x, y, 0.39)
    cyl(front, trim, 0.27, 0.03, x, y, 0.399)
    cyl(front, black, 0.239, 0.04, x, y, 0.42)
    const cap = new T.Group()
    buttons.add(cap)
    cap.position.set(x, y, 0.517)
    const profile = [
      new T.Vector2(0, -0.102),
      new T.Vector2(0.217, -0.102),
      new T.Vector2(0.217, 0.049),
      new T.Vector2(0.214, 0.073),
      new T.Vector2(0.205, 0.088),
      new T.Vector2(0.186, 0.097),
      new T.Vector2(0.155, 0.096),
      new T.Vector2(0.086, 0.088),
      new T.Vector2(0, 0.084),
    ]
    mesh(cap, new T.LatheGeometry(profile, 56).rotateX(Math.PI / 2), key)
    label(cap, letter, 1.155, 0, 0, 0.092, '#ffffff', 102)
    keys.push(cap)
    yield
  }
  yield
  for (const x of [-0.424, 0.015]) {
    ao(front, x, -1.7, 0.382, 0.61, 0.236)
    shell(front, trim, 0.363, 0.114, 0.032, 0.056, 0.012, x, -1.638, 0.39)
    shell(buttons, key, 0.322, 0.089, 0.091, 0.044, 0.024, x, -1.635, 0.441)
    label(front, x < 0 ? 'SELECT' : 'START', 0.8, x, -1.793, 0.387, '#4a190a', 59)
  }
  yield
  for (let i = 0; i < 6; i++) {
    const x = 0.603 + i * 0.115,
      y = -1.799 + i * 0.043
    shell(front, deep, 0.069, 0.49, 0.016, 0.032, 0.006, x, y, 0.38).rotation.z = 0.32
    shell(front, trim, 0.047, 0.458, 0.017, 0.022, 0.006, x + 0.004, y + 0.012, 0.384).rotation.z =
      0.32
  }
  for (let i = 0; i < 3; i++)
    box(front, white, 0.029, 0.122, 0.01, 0.004, -1.154 + i * 0.061, -1.83, 0.381).rotation.z = -0.4
  for (const part of parts) {
    yield
    batch(part)
  }
  return { model, parts, keys, cross, red, deep, update: lcd.update }
}

export { box, mesh, plastic, texture, face, shell, label }
