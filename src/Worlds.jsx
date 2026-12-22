import { useEffect, useRef } from 'react'

// The project id survives changes to the copy and gallery order in Studio.
const worlds = {
  dailyCare: ['#acf1ca', 'breath'],
  machine: ['#f8d48b', 'gears'],
  spaceTourism: ['#a9c9ff', 'orbit'],
  where: ['#8bfff8', 'fireflies'],
  findy: ['#ff97bb', 'network'],
  anubis: ['#f8b34b', 'pyramid'],
  flightApp: ['#82dbff', 'routes'],
  invacion: ['#ff664b', 'radar'],
  motion: ['#bef67b', 'wave'],
  bilbo: ['#f4d66d', 'leaves'],
  commissions: ['#ebacff', 'ink'],
  cena: ['#ff9371', 'reel'],
}
const defaults = {
  web: 'dailyCare',
  games: 'where',
  '3d': 'machine',
  motion: 'motion',
  pixel: 'anubis',
  illustration: 'commissions',
}
export const themeFor = (p) => worlds[p.id] || worlds[defaults[p.category]] || worlds.machine
const tau = 2 * Math.PI
export function Backdrop({ motif, tone, paused, index }) {
  const canvas = useRef()
  useEffect(() => {
    const el = canvas.current,
      c = el.getContext('2d')
    let frame,
      w,
      h,
      r,
      t = 0,
      last = 0,
      x = 0,
      y = 0,
      dx = 0,
      dy = 0
    function resize() {
      w = el.clientWidth
      h = el.clientHeight
      r = Math.max(w, h)
      const d = Math.min(devicePixelRatio, 1.5)
      el.width = w * d
      el.height = h * d
      c.scale(d, d)
      if (paused) paint(0)
    }
    function move(e) {
      dx = e.clientX / w - 0.5
      dy = e.clientY / h - 0.5
    }
    function paint(now) {
      t += Math.min(50, now - last) * 0.001
      last = now
      x += (dx - x) * 0.06
      y += (dy - y) * 0.06
      c.clearRect(0, 0, w, h)
      c.save()
      c.strokeStyle = c.fillStyle = tone
      c.translate(w * (0.31 + x * 0.07), h * (0.46 + y * 0.08))
      const angle = t * 0.2 + index * 0.42
      function dot(a, b, size) {
        c.beginPath()
        c.arc(a, b, size, 0, tau)
        c.fill()
      }
      function ring(rad, start = 0, end = tau) {
        c.beginPath()
        c.arc(0, 0, rad, start, end)
        c.stroke()
      }
      c.globalAlpha = 0.24
      if (['radar', 'gears', 'orbit', 'breath'].includes(motif)) {
        if (motif === 'orbit') {
          c.rotate(-0.4)
          c.scale(1, 0.57)
        }
        for (let i = 1; i <= 16; i++) {
          const rad = r * i * 0.049
          c.save()
          c.rotate(angle * (i % 2 ? 1 : -1) + i * 2)
          if (motif === 'gears') {
            c.setLineDash([2, i % 2 ? 10 : 4])
            c.lineWidth = i % 3 ? 3 : 14
            ring(rad, 0, 5)
          } else if (motif === 'breath') {
            c.globalAlpha = 0.16
            c.scale(1 + 0.13 * Math.cos(t + i * 0.24), 1 + 0.19 * Math.sin(t + i * 0.27))
            ring(rad)
          } else {
            ring(rad)
            if (motif === 'orbit') dot(rad, 0, 3 + (i % 6))
          }
          c.restore()
        }
        if (motif === 'radar') {
          c.rotate(angle * 4)
          for (let i = 0; i < 50; i++) {
            c.globalAlpha = 0.5 - i * 0.01
            c.fillRect(0, 0, r, 0.9)
            c.rotate(-0.004)
          }
        }
      } else if (['wave', 'ink', 'routes'].includes(motif)) {
        for (let i = 0; i < 27; i++) {
          c.beginPath()
          const a = Math.sin(angle + i * 0.13) * r
          c.moveTo(-r * 0.6, i * 9)
          c.bezierCurveTo(
            -r * 0.06,
            -r * 0.9 + a * 0.3,
            r * 0.31,
            r * 0.87 + a * 0.25,
            r * 0.8,
            -r * 0.43 + i * 16,
          )
          if (motif === 'routes') {
            if (i % 5) continue
            c.setLineDash([6, 8])
            c.lineDashOffset = -t * 35
          }
          if (motif === 'ink') {
            c.lineWidth = i % 5 === 0 ? 5 : 0.6
            c.rotate(0.047)
          }
          if (motif === 'wave') c.translate(0, Math.sin(t + i * 0.08) * 11)
          c.stroke()
        }
      } else if (motif === 'pyramid') {
        for (let i = 0; i < 22; i++) {
          const size = r * ((i / 22 + angle * 0.08) % 1)
          c.beginPath()
          c.moveTo(0, -size)
          c.lineTo(size, size * 0.67)
          c.lineTo(-size, size * 0.67)
          c.closePath()
          c.stroke()
        }
      } else if (motif === 'reel') {
        c.rotate(-0.19)
        for (const side of [-1, 1])
          for (let i = -4; i < 35; i++)
            c.fillRect(i * 64 + ((t * 42) % 64) - r * 0.62, side * h * 0.36, 34, 18)
      }
      let prev
      for (let i = 0; i < 105; i++) {
        const a = (((i * 0.618) % 1) - 0.33) * w * 1.13 + Math.sin(angle + i) * 30
        const b = (((i * 0.347 + t * (motif === 'leaves' ? 0.062 : 0.015)) % 1) - 0.5) * h * 1.2
        c.globalAlpha = 0.29 + 0.22 * Math.sin(t * 1.6 + i)
        if (motif === 'network' && prev && i % 2) {
          c.globalAlpha = 0.09
          c.beginPath()
          c.moveTo(...prev)
          c.lineTo(a, b)
          c.stroke()
        }
        prev = [a, b]
        if (motif === 'fireflies') {
          c.shadowBlur = 12
          c.shadowColor = tone
          dot(a, b, 2 + (i % 3))
        } else if (motif === 'leaves') {
          c.save()
          c.translate(a, b)
          c.rotate((Math.round(Math.sin(t + i) * 3) * Math.PI) / 4)
          c.fillRect(0, 0, 8, 4)
          c.fillRect(4, 4, 7, 4)
          c.restore()
        } else dot(a, b, motif === 'network' ? 3 : 1.3)
      }
      c.restore()
      if (!paused) frame = requestAnimationFrame(paint)
    }
    resize()
    if (!paused) frame = requestAnimationFrame(paint)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    }
  }, [motif, index, paused, tone])
  return <canvas className='world' aria-hidden ref={canvas} />
}
