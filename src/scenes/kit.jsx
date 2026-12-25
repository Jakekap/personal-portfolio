import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { translated, video } from '../shared'

export const SceneContext = createContext(null)
// { p, es, t, m, zoom, paused, used, root }
export const useScene = () => useContext(SceneContext)

// Scenes ask for media by file name. A file removed in Studio simply disappears.
export function finder(p, used) {
  return (name) => {
    const src = p.media.find((url) => url.slice(url.lastIndexOf('/') + 1).split('.')[0] === name)
    if (src) used.add(src)
    return src
  }
}
export function Pic({ n, alt = '', className = '', eager, plain, width = 1600, height = 900 }) {
  const { m, zoom, es, p } = useScene()
  const src = m(n)
  if (!src) return null
  const img = (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      decoding='async'
      className={plain ? className : undefined}
    />
  )
  if (plain) return img
  return (
    <button
      className={'pic ' + className}
      onClick={() => zoom(src)}
      aria-label={(es ? 'Ampliar: ' : 'Enlarge: ') + (alt || p.title)}
    >
      {img}
    </button>
  )
}
// Silent loops only run while visible. Clicking pauses them.
export function Loop({ n, label, className = '', style, wide }) {
  const { m, paused, es } = useScene()
  const src = m(n)
  const el = useRef()
  const [stopped, stop] = useState(false)
  useEffect(() => {
    const movie = el.current
    if (!movie) return
    if (paused || stopped) {
      movie.pause()
      if (paused) movie.preload = 'metadata'
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) movie.play().catch(() => {})
        else movie.pause()
      },
      { threshold: 0.05 },
    )
    observer.observe(movie)
    return () => observer.disconnect()
  }, [src, paused, stopped])
  if (!src) return null
  return (
    <button
      type='button'
      className={'loop ' + className}
      style={style}
      aria-label={
        label + '. ' + (stopped || paused ? (es ? 'Reproducir' : 'Play') : es ? 'Pausar' : 'Pause')
      }
      onClick={() => {
        if (paused) {
          const v = el.current
          if (v.paused) v.play().catch(() => {})
          else v.pause()
        } else stop(!stopped)
      }}
    >
      <video
        key={src}
        ref={el}
        src={src + '#t=0.1'}
        width={wide ? 640 : 406}
        height={wide ? 360 : 722}
        muted
        loop
        playsInline
        preload={'none'}
      />
    </button>
  )
}
// Writes the scroll progress of the dialog, 0 to 1, into --k without rendering again.
export function useProgress() {
  const { root } = useScene()
  const target = useRef()
  useEffect(() => {
    const el = root.current
    if (!el) return
    let frame = 0
    const write = () => {
      frame = 0
      const k = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)
      target.current?.style.setProperty('--k', k.toFixed(4))
    }
    const read = () => (frame ||= requestAnimationFrame(write))
    el.addEventListener('scroll', read, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('scroll', read)
    }
  }, [root])
  return target
}
export function Out({ href, children, className = '' }) {
  return (
    <a href={href} className={'out ' + className} target='_blank' rel='noopener noreferrer'>
      {children}
      <ArrowUpRight size={18} />
    </a>
  )
}
const studyLabels = {
  problem: ['El problema', 'The problem'],
  decision: ['Lo que decidí', 'What I decided'],
  result: ['El resultado', 'The result'],
}
// Who did what, and why. The words come from content.json so Studio can edit them.
function Made() {
  const { p, es } = useScene()
  const t = (value) => translated(value, es ? 'es' : 'en')
  const parts = Object.entries(studyLabels).filter(([key]) => p.study?.[key] && t(p.study[key]))
  if (!p.credit && !parts.length) return null
  return (
    <section className='made'>
      {parts.length > 0 && (
        <div className='study'>
          {parts.map(([key, label]) => (
            <div key={key}>
              <h3>{label[es ? 0 : 1]}</h3>
              <p>{t(p.study[key])}</p>
            </div>
          ))}
        </div>
      )}
      {p.credit && t(p.credit) && (
        <div className='credit'>
          <h3>{es ? 'Quién hizo qué' : 'Who did what'}</h3>
          <p>{t(p.credit)}</p>
        </div>
      )}
    </section>
  )
}
export function Foot({ email, home, next, nextTitle }) {
  const { p, es, used, zoom } = useScene()
  // Anything added in Studio that the scene does not place still gets shown.
  const rest = p.media.filter((src) => !used.has(src))
  return (
    <footer className='foot'>
      {rest.length > 0 && (
        <div className='rest'>
          {rest.map((src) => (
            <button key={src} onClick={() => zoom(src)} aria-label={es ? 'Ampliar' : 'Enlarge'}>
              {video(src) ? (
                <video src={src + '#t=0.1'} muted playsInline preload='metadata' />
              ) : (
                <img src={src} alt='' loading='lazy' />
              )}
            </button>
          ))}
        </div>
      )}
      <Made />
      {p.tools && <p className='footTools'>{p.tools}</p>}
      <div className='footLinks'>
        {p.demo && (
          <Out href={p.demo} className='main'>
            {/youtu\.?be/.test(p.demo)
              ? es
                ? 'Ver en YouTube'
                : 'Watch on YouTube'
              : es
                ? 'Visitar proyecto'
                : 'Visit project'}
          </Out>
        )}
        {p.repo && <Out href={p.repo}>{es ? 'Código' : 'Source'}</Out>}
        <a
          className='out'
          href={
            'mailto:' +
            email +
            '?subject=' +
            encodeURIComponent((es ? 'Consulta sobre ' : 'Inquiry about ') + p.title)
          }
        >
          {es ? 'Hablemos de tu proyecto' : 'Discuss a project'}
        </a>
        <noscript>
          <a href={home}>{es ? 'Ver portafolio' : 'View portfolio'}</a>
        </noscript>
      </div>
      {next && (
        <button className='nextProject' onClick={next}>
          <span>{es ? 'Siguiente proyecto' : 'Next project'}</span>
          <strong>
            {nextTitle} <ArrowRight />
          </strong>
        </button>
      )}
    </footer>
  )
}
