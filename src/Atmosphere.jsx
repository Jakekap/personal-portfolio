import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

// A field of embers with depth, wind and a local current around the pointer.
export function Embers({ scene, paused }) {
  const canvas = useRef()
  useEffect(() => {
    if (paused) return
    const el = canvas.current,
      ctx = el.getContext('2d')
    if (!ctx) return
    let w,
      h,
      particles,
      frame,
      last,
      active = false
    const pointer = { x: -500, y: -500 }
    function resize() {
      const dpr = Math.min(1.5, devicePixelRatio)
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * dpr
      el.height = h * dpr
      ctx.scale(dpr, dpr)
      particles = Array.from({ length: Math.min(170, Math.ceil((w * h) / 9500)) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: 0.12 + Math.random() ** 2,
        phase: Math.random() * 6.28,
        vx: 0,
        vy: 0,
      }))
    }
    function draw(ms) {
      const dt = Math.min(0.045, (ms - (last || ms)) / 1000),
        t = ms / 1000
      last = ms
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const p of particles) {
        const dx = p.x - pointer.x,
          dy = p.y - pointer.y
        const f = Math.max(0, 1 - Math.hypot(dx, dy) / 155) ** 2
        p.vx = (p.vx + dt * f * (dx - dy) * 9) * Math.exp(-3 * dt)
        p.vy = (p.vy + dt * f * (dy + dx) * 9) * Math.exp(-3 * dt)
        p.y -= dt * (p.z * 17 - p.vy + 4 * Math.sin(p.phase + t))
        p.x += dt * (p.vx + p.z * 12 + 9 * Math.cos(p.phase + t * 0.6))
        if (p.y < 0) p.y = h
        if (p.x > w) p.x = 0
        if (p.x < 0) p.x = w
        const r = p.z * 1.5
        ctx.globalAlpha =
          (0.38 + 0.27 * Math.sin(p.phase + t * 1.5) + f * 0.3) *
          Math.min(1, p.y / 60, (h - p.y) / 60)
        ctx.fillStyle = scene === 2 ? '#a2fffc' : p.z > 0.5 ? '#ff8a40' : '#fff1cb'
        ctx.beginPath()
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha *= 0.14
        ctx.beginPath()
        ctx.arc(p.x, p.y, r * 3, 0, Math.PI * 2)
        ctx.fill()
      }
      frame = requestAnimationFrame(draw)
    }
    function move(e) {
      const box = el.getBoundingClientRect()
      pointer.x = e.clientX - box.left
      pointer.y = e.clientY - box.top
    }
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting
      cancelAnimationFrame(frame)
      if (active) frame = requestAnimationFrame(draw)
    })
    const size = new ResizeObserver(resize)
    resize()
    size.observe(el)
    observer.observe(el)
    window.addEventListener('pointermove', move)
    return () => {
      observer.disconnect()
      size.disconnect()
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(frame)
      ctx.clearRect(0, 0, w, h)
    }
  }, [paused, scene])
  return <canvas className='embers' ref={canvas} aria-hidden='true' />
}

// Quiet, slowly detuned chords. No media requests or sound until opted in.
function soundscape() {
  const context = new AudioContext(),
    output = context.createGain()
  output.gain.value = 0
  output.connect(context.destination)
  const voices = [0, 1, 2, 3, 4].map((i) => {
    const osc = context.createOscillator(),
      gain = context.createGain()
    const mod = context.createOscillator(),
      depth = context.createGain()
    mod.frequency.value = 0.045 + i * 0.017
    depth.gain.value = 0.018 / (i + 1)
    mod.connect(depth).connect(gain.gain)
    mod.start()
    gain.gain.value = 0.028 / (i + 1)
    osc.connect(gain).connect(output)
    osc.start()
    return osc
  })
  return {
    set(scene, on) {
      const chord = [
        [110, 164.81, 220.4, 329.63, 493.88],
        [98, 146.83, 196.3, 293.66, 369.99],
        [130.81, 196, 261.9, 392, 587.33],
      ][scene % 3]
      voices.forEach((v, i) => v.frequency.setTargetAtTime(chord[i], context.currentTime, 0.45))
      output.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, 0.16)
    },
    close: () => context.close(),
  }
}
export function AtmosphereControls({ scene, es, paused, toggle }) {
  const [sound, setSound] = useState(false)
  const audio = useRef()
  useEffect(
    () => () => {
      audio.current?.close()
    },
    [],
  )
  useEffect(() => {
    const sync = () => audio.current?.set(scene, sound && !document.hidden)
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [scene, sound])
  const label = paused
    ? es
      ? 'Activar movimiento'
      : 'Enable motion'
    : es
      ? 'Pausar movimiento'
      : 'Pause motion'
  return (
    <div className='atmosphere'>
      {typeof AudioContext !== 'undefined' && (
        <button
          className='sound mono'
          aria-pressed={sound}
          onClick={() => {
            audio.current ??= soundscape()
            setSound(!sound)
          }}
        >
          <span aria-hidden='true' className='wave'>
            {[6, 13, 21, 10, 16, 7].map((h, i) => (
              <i key={i} style={{ height: h, animationDelay: -i * 0.16 + 's' }} />
            ))}
          </span>
          {es ? 'Sonido' : 'Sound'} <span>{sound ? 'On' : 'Off'}</span>
        </button>
      )}
      <button className='pause' aria-label={label} title={label} onClick={toggle}>
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </div>
  )
}
