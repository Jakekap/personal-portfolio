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
    curveSegments: 24,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.038,
    bevelThickness: 0.02,
  })
  geo.translate(-0.5, -0.5, -0.09)
  return geo
}

const pi = Math.PI,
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
  const canvas = mark.querySelector('canvas')
  const renderer = new T.WebGLRenderer({ canvas, alpha: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1.16, 1.16, 1.16, -1.16, 0.1, 20)
  camera.position.z = 10

  // Resolve each display pixel from a 4x4 footprint. Interpolate premultiplied
  // samples so empty pixels at the silhouette can't create a dark fringe.
  const target = new T.WebGLRenderTarget(1, 1, { samples: 4, colorSpace: T.SRGBColorSpace })
  const resolve = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { source: { value: target.texture }, stroke: { value: 1 } },
      vertexShader: `void main(){gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `uniform sampler2D source;
    uniform float stroke;
    void main(){
      vec2 pixel=1./vec2(textureSize(source,0));
      vec2 uv=gl_FragCoord.xy*4.*pixel;
      vec4 c=(texture2D(source,uv+pixel)+texture2D(source,uv-pixel)
        +texture2D(source,uv+vec2(pixel.x,-pixel.y))
        +texture2D(source,uv+vec2(-pixel.x,pixel.y)))*.25;
      gl_FragColor=vec4(c.rgb/max(c.a,.0001),c.a);
      #include <colorspace_fragment>
      // A subpixel ink contour keeps bright bevels distinct on the paper background.
      vec2 stepUV=pixel*stroke;
      float mask=0.;
      for(int i=0;i<8;i++){
        float angle=float(i)*.78539816;
        vec2 q=uv+stepUV*vec2(cos(angle),sin(angle));
        float coverage=(texture2D(source,q+pixel).a+texture2D(source,q-pixel).a+
          texture2D(source,q+vec2(pixel.x,-pixel.y)).a+texture2D(source,q+vec2(-pixel.x,pixel.y)).a)*.25;
        mask=max(mask,coverage);
      }
      float rim=max(mask-c.a,0.)*.97;
      gl_FragColor=vec4(gl_FragColor.rgb*c.a+vec3(.09)*rim,c.a+rim);
    }`,
      depthTest: false,
      depthWrite: false,
    }),
  )
  resolve.frustumCulled = false
  const light = new T.DirectionalLight(0xffffff, 1.85)
  light.position.set(-3, 6, 5)
  scene.add(light, new T.AmbientLight(0xffffff, 2.12))
  const home = new T.Quaternion().setFromEuler(new T.Euler(pi / 6, -pi / 4, 0))
  const geometries = new Map()
  const letters = Array.from('JAKEKAP', (char, i) => {
    if (!geometries.has(char)) geometries.set(char, outline(char))
    const face = new T.MeshLambertMaterial(),
      edge = new T.MeshBasicMaterial()
    const mesh = new T.Mesh(geometries.get(char), [face, edge])
    scene.add(mesh)
    const [x, y, z, rx, ry] = orientations[i]
    const origin = new T.Vector3(x, y * 0.82, z)
      .multiplyScalar(i === 1 ? 0.475 : 0.462)
      .applyQuaternion(home)
    const rotation = home.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0)))
    return { mesh, origin, rotation, face, edge }
  })
  const axis = new T.Euler()
  const turn = new T.Quaternion()
  const clock = { t: 0 }
  function render() {
    for (const [i, { mesh, origin, rotation, face, edge }] of letters.entries()) {
      const front = i < 3
      const t = clock.t - [0.025, 0, 0.05, 0.04, 0.02, 0.06, 0][i]
      const out = smooth(t, 0, 0.33)
      const back = smooth(t, 1, 1.45)
      const spread = out * (1 - back)
      const spin = smooth(t, 0.22, 1.16)
      const settle = smooth(t, 1.1, 1.48)
      const recoil = 0.14 * Math.sin(2 * pi * settle) * (1 - settle)
      // Preserve the cube's centre. Each glyph moves along its original
      // radius, then turns in its own coordinate system about its midpoint.
      mesh.position.copy(origin).multiplyScalar(1 + spread * (front ? 0.53 : 0.24))
      const scale = (i === 6 ? 0.64 : i > 2 ? 0.87 : 1) * (1 - spread * (front ? 0.22 : 0.33))
      mesh.scale.set(scale, scale * (i === 1 || i === 5 ? 1 : 0.82), 0.67)
      const tilt = 0.8 * Math.sin(spin * pi)
      axis.set(
        tilt * (i === 1 ? 0.45 : -0.12),
        tilt * (i === 0 ? 0.45 : i === 2 ? -0.45 : 0),
        (i % 2 ? -1 : 1) * (spin * 2 * pi + recoil),
      )
      mesh.quaternion.copy(rotation).multiply(turn.setFromEuler(axis))
      face.color.copy(ivory).lerp(ink, front ? 0 : spread * 0.88)
      edge.color.copy(ink).lerp(orange, front ? spread * 0.87 : 0)
    }
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(resolve, camera)
  }
  function size() {
    const pixels = Math.max(1, Math.round(canvas.clientWidth * window.devicePixelRatio))
    resolve.material.uniforms.stroke.value = 2.55 * window.devicePixelRatio
    renderer.setSize(pixels, pixels, false)
    target.setSize(pixels * 4, pixels * 4)
    render()
    mark.classList.add('ready')
  }
  const tween = gsap.to(clock, {
    t: 1.55,
    duration: 1.55,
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
  }
  const resize = new ResizeObserver(size)
  size()
  resize.observe(canvas)
  window.addEventListener('resize', size)
  link.addEventListener('pointerenter', play)
  link.addEventListener('focus', focus)
  canvas.addEventListener('webglcontextlost', reset)
  canvas.addEventListener('webglcontextrestored', size)
  return () => {
    resize.disconnect()
    window.removeEventListener('resize', size)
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
    resolve.material.dispose()
    resolve.geometry.dispose()
    target.dispose()
    renderer.dispose()
  }
}
