import { pathFor, routeFor, updateHead } from './seo.js'
import { memo, useEffect, useMemo, useState, useRef, useLayoutEffect } from 'react'
import {
  ArrowUpRight,
  ArrowRight,
  ArrowUp,
  ArrowLeft,
  Check,
  Copy,
  X,
  LayoutGrid,
  List,
  Play,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import Hero, { Header } from './Hero'
import { categories, inView, video, translated } from './shared'
import './style.css'
import { Backdrop, themeFor } from './Worlds'
import { useEngine } from './useEngine'
import './project.css'
import { useMotion, tilt, untilt } from './Motion'
import { loadScenes, sceneFor } from './sceneLoader'
import { Foot, SceneContext, finder } from './scenes/kit'

function Link({ href, children, className }) {
  return (
    <a href={href} className={className} target='_blank' rel='noopener noreferrer'>
      {children}
      <ArrowUpRight size={18} />
    </a>
  )
}
function Visual({ src, title, full = false }) {
  const movie = useRef(null)
  useEffect(() => {
    const el = movie.current
    if (!el || full) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.preload = 'metadata'
          el.load()
          observer.disconnect()
        }
      },
      { rootMargin: '480px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [src, full])
  if (!src)
    return (
      <span className='coverType'>
        <Play />
        {title}
      </span>
    )
  if (video(src))
    return (
      <video
        src={src + '#t=0.1'}
        controls={full}
        muted={!full}
        ref={movie}
        preload={full ? 'metadata' : 'none'}
        playsInline
        aria-label={title}
      />
    )
  return (
    <img
      width={640}
      height={405}
      decoding='async'
      src={src}
      alt={full ? title : ''}
      loading={full ? 'eager' : 'lazy'}
    />
  )
}
// Every project with its own scene shares this frame: the camera flight, closing and enlarging.
function Scene({ view: View, p, es, paused, email, home, next, nextTitle, close, zoom, root }) {
  const kit = useMemo(() => {
    const used = new Set()
    return { p, es, paused, used, m: finder(p, used), zoom, root }
  }, [p, es, paused])
  return (
    <SceneContext.Provider value={kit}>
      <button
        className='sceneClose'
        data-close
        onClick={close}
        aria-label={es ? 'Cerrar proyecto' : 'Close project'}
      >
        <X />
      </button>
      <View />
      <Foot email={email} home={home} next={next} nextTitle={nextTitle} />
    </SceneContext.Provider>
  )
}
function Lightbox({ p, src, es, show }) {
  const i = p.media.indexOf(src)
  const step = (dir) => show(p.media[(i + dir + p.media.length) % p.media.length])
  return (
    <div className='lightbox' role='group' aria-label={es ? 'Imagen ampliada' : 'Enlarged image'}>
      <Visual src={src} title={p.title} full key={src} />
      <button autoFocus onClick={() => show('')} aria-label={es ? 'Cerrar imagen' : 'Close image'}>
        <X />
      </button>
      {p.media.length > 1 && (
        <>
          <button onClick={() => step(-1)} aria-label={es ? 'Anterior' : 'Previous'}>
            <ArrowLeft />
          </button>
          <button onClick={() => step(1)} aria-label={es ? 'Siguiente' : 'Next'}>
            <ArrowRight />
          </button>
        </>
      )}
    </div>
  )
}
function Project({
  engine,
  email,
  home,
  p,
  es,
  next,
  nextTitle,
  close,
  controller,
  paused,
  leaving,
  finish,
}) {
  const modal = useRef()
  const [view, setView] = useState(() => sceneFor(p.id))
  const [shown, setShown] = useState('')
  const opener = useRef(null)
  function show(src) {
    if (src && !shown) opener.current = document.activeElement
    setShown(src)
    if (!src) requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }
  useEffect(() => {
    if (view !== undefined) return
    let active = true
    loadScenes()
      .then(() => active && setView(() => sceneFor(p.id)))
      .catch((error) => {
        console.warn('Project scene', error)
        if (active) setView(null)
      })
    return () => {
      active = false
    }
  }, [view, p.id])
  const [index, select] = useState(0),
    [large, zoom] = useState(false)
  const len = p.media.length
  const step = (offset) => select((i) => (i + offset + len) % len)
  const [tone, motif] = themeFor(p)
  const film = useRef(),
    swipe = useRef()
  useLayoutEffect(() => {
    const el = modal.current
    el.showModal()
    return () => el.close()
  }, [])
  useLayoutEffect(() => {
    const el = modal.current,
      rig = controller.current
    rig.load?.(p)
    if (!engine) {
      rig.fly = leaving ? 0 : 1
      if (leaving) finish()
      else {
        el.classList.add('arrived')
        el.querySelector('[data-close]')?.focus({ preventScroll: true })
      }
      return
    }
    const { gsap } = engine
    el.inert = true
    if (leaving) el.querySelectorAll('video').forEach((movie) => movie.pause())
    const backdrop = document.querySelector('main')
    const update = () => {
      const alpha = gsap.utils.clamp(0, 1, (rig.fly - 0.9) / 0.1)
      el.style.opacity = alpha
      backdrop.classList.toggle('immersed', rig.fly > 0.07)
      el.classList.toggle('arrived', alpha > 0)
      rig.wake?.()
    }
    update()
    const tween = gsap.to(rig, {
      fly: leaving ? 0 : 1,
      duration:
        paused || !rig.wake ? 0 : Math.abs((leaving ? 0 : 1) - rig.fly) * (leaving ? 0.87 : 1.08),
      ease: 'power2.inOut',
      onUpdate: update,
      onComplete: () => {
        if (leaving) finish()
        else {
          el.inert = false
          el.querySelector('[data-close]')?.focus({ preventScroll: true })
        }
      },
    })
    return () => {
      tween.kill()
      backdrop.classList.remove('immersed')
    }
  }, [leaving, paused, engine])
  useLayoutEffect(() => {
    film.current?.children[index]?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'instant',
    })
  }, [index, large])
  if (view !== null)
    return (
      <dialog
        className={'scene s-' + p.id}
        ref={modal}
        aria-label={p.title}
        onCancel={(e) => {
          e.preventDefault()
          if (shown) show('')
          else close()
        }}
        onKeyDown={(e) => {
          if (!shown || p.media.length < 2 || e.target.tagName === 'VIDEO') return
          const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
          if (dir) show(p.media[(p.media.indexOf(shown) + dir + p.media.length) % p.media.length])
        }}
      >
        {view ? (
          <Scene
            view={view}
            root={modal}
            {...{ p, es, paused, email, home, next, nextTitle, close }}
            zoom={show}
          />
        ) : (
          <button
            className='sceneClose'
            data-close
            onClick={close}
            aria-label={es ? 'Cerrar proyecto' : 'Close project'}
          >
            <X />
          </button>
        )}
        {shown && <Lightbox p={p} src={shown} es={es} show={show} />}
      </dialog>
    )
  return (
    <dialog
      style={{ '--tone': tone }}
      data-motif={motif}
      className={large ? 'expanded' : ''}
      ref={modal}
      aria-label={p.title}
      onCancel={(e) => {
        e.preventDefault()
        if (large) zoom(false)
        else close()
      }}
      onClick={(e) => {
        if (e.target === modal.current) close()
      }}
      onKeyDown={(e) => {
        if (e.target.tagName === 'VIDEO' || len < 2) return
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      <Backdrop motif={motif} tone={tone} paused={paused} index={index} />
      <article>
        <div className='dialogHead'>
          <span className='mono'>
            {categories[p.category][es ? 0 : 1]} / {p.year}
          </span>
          <button
            className='circle'
            data-close
            onClick={close}
            aria-label={es ? 'Cerrar' : 'Close'}
          >
            <X />
          </button>
        </div>
        {len > 0 ? (
          <div className='viewer'>
            <div
              className='stage'
              key={index}
              onTouchStart={(e) => {
                swipe.current = e.touches.length === 1 ? e.touches[0] : null
              }}
              onTouchEnd={(e) => {
                const a = swipe.current,
                  b = e.changedTouches[0]
                if (!a || len < 2 || e.target.tagName === 'VIDEO') return
                const dx = b.clientX - a.clientX
                if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(b.clientY - a.clientY) * 1.7)
                  step(dx < 0 ? 1 : -1)
              }}
            >
              <Visual
                src={p.media[index]}
                title={p.title + ' · ' + categories[p.category][es ? 0 : 1] + ' · ' + (index + 1)}
                full
                key={index}
              />
            </div>
            <div className='viewerBar'>
              <button
                className='circle'
                onClick={() => zoom(!large)}
                aria-label={large ? (es ? 'Reducir' : 'Shrink') : es ? 'Ampliar' : 'Enlarge'}
              >
                {large ? <Minimize2 /> : <Maximize2 />}
              </button>
              {len > 1 && (
                <>
                  {!large && (
                    <div className='film' ref={film}>
                      {p.media.map((src, i) => (
                        <button
                          key={i}
                          onClick={() => select(i)}
                          aria-pressed={index === i}
                          aria-label={(es ? 'Ver archivo ' : 'Show media ') + (i + 1)}
                        >
                          <Visual src={src} title={p.title} />
                        </button>
                      ))}
                    </div>
                  )}
                  <span className='mono' aria-live='polite'>
                    {index + 1} / {len}
                  </span>
                  <button
                    className='circle'
                    aria-label={es ? 'Anterior' : 'Previous'}
                    onClick={() => step(-1)}
                  >
                    <ArrowLeft />
                  </button>
                  <button
                    className='circle'
                    aria-label={es ? 'Siguiente' : 'Next'}
                    onClick={() => step(1)}
                  >
                    <ArrowRight />
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <a
            className='cinema'
            href={p.demo || p.repo || undefined}
            target='_blank'
            rel='noopener noreferrer'
          >
            <span>{p.title}</span>
            {(p.demo || p.repo) && <Play size={54} />}
          </a>
        )}
        {!large && (
          <div className='details'>
            <h1>{p.title}</h1>
            <p>{translated(p.description, es ? 'es' : 'en')}</p>
            {p.credit && <p className='tools'>{translated(p.credit, es ? 'es' : 'en')}</p>}
            {p.tools && <p className='tools'>{p.tools}</p>}
            <div className='projectLinks'>
              <a
                href={
                  'mailto:' +
                  email +
                  '?subject=' +
                  encodeURIComponent((es ? 'Consulta sobre ' : 'Inquiry about ') + p.title)
                }
              >
                {es ? 'Hablemos de tu proyecto' : 'Discuss a project'} <ArrowUpRight size={17} />
              </a>
              <noscript>
                <a href={home}>{es ? 'Ver portafolio' : 'View portfolio'}</a>
              </noscript>
              {p.demo && (
                <Link className='cta' href={p.demo}>
                  {/youtu\.be|youtube\.com/.test(p.demo)
                    ? es
                      ? 'Ver vídeo'
                      : 'Watch video'
                    : es
                      ? 'Visitar proyecto'
                      : 'Visit project'}
                </Link>
              )}
              {p.repo && <Link href={p.repo}>{es ? 'Código' : 'Source'}</Link>}
              {next && (
                <button onClick={next}>
                  {es ? 'Siguiente proyecto' : 'Next project'} <ArrowRight size={17} />
                </button>
              )}
            </div>
          </div>
        )}
      </article>
    </dialog>
  )
}
// Only the two cards that change re-render when the console loads another project.
const Card = memo(function Card({ p, i, es, href, loaded, act }) {
  return (
    <a
      href={href}
      onPointerMove={tilt}
      onPointerLeave={untilt}
      className='project'
      data-loaded={loaded}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') act.current.select(i)
      }}
      onFocus={() => act.current.select(i)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        act.current.open(p)
      }}
      style={{ '--order': i }}
    >
      <span className='cover'>
        <Visual src={p.media[0]} title={p.title} />
        <i className='peek' aria-hidden='true'>
          <ArrowUpRight />
        </i>
      </span>
      <span className='projectName'>
        <small className='mono'>{String(i + 1).padStart(2, '0')}</small>
        {p.title}
      </span>
      <span className='info mono'>
        {categories[p.category][es ? 0 : 1]} <span>/</span> {p.year}
      </span>
      <ArrowUpRight />
    </a>
  )
})
function Work({ engine, data, projects, es, category, setCategory, open, paused, controller }) {
  const [list, view] = useState(false)
  useMotion(category, list, paused, engine)
  const items = projects.filter((p) => inView(p, category))
  const archived = projects.filter((p) => p.archived).length
  const filters = Object.entries(categories).filter(([k]) => projects.some((p) => p.category === k))
  const gallery = useRef(),
    stops = useRef([])
  const [current, select] = useState(0)
  const index = Math.min(current, items.length - 1)
  const act = useRef({})
  act.current = {
    open,
    select: (i) => {
      if (!controller.current.locked) select(i)
    },
  }
  const active = items[index]
  useLayoutEffect(() => {
    controller.current.load = (p) => {
      const i = items.indexOf(p)
      if (i >= 0) select(i)
    }
  })
  useLayoutEffect(() => {
    const root = gallery.current
    let seen = 0,
      stamp = 0,
      timer
    function follow() {
      if (controller.current.locked) return
      const { top, bottom } = root.getBoundingClientRect()
      const now = performance.now()
      const speed = Math.abs(top - seen) / Math.max(1, now - stamp)
      seen = top
      stamp = now
      clearTimeout(timer)
      if (top > innerHeight || bottom < 0) return
      // During a hard flick wait for the card where the reader lands.
      if (speed > 2.2) {
        timer = setTimeout(follow, 90)
        return
      }
      const nearest = stops.current.reduce(
        (best, y, i, all) => (Math.abs(top + y) < Math.abs(top + all[best]) ? i : best),
        0,
      )
      select(nearest)
    }
    // Measure untransformed card positions. Give both cards of a pair a turn
    // on the LCD, and keep the active card below the mobile console.
    function measure() {
      const cards = [...root.querySelectorAll('.project')]
      const pinned =
        getComputedStyle(root).display === 'block' ? root.querySelector('.station').offsetHeight : 0
      const center = (innerHeight + 68 + pinned) / 2
      const distance = Math.max(0, root.offsetHeight - innerHeight)
      const last = cards.length - 1
      const gap = Math.min(55, distance / Math.max(1, last))
      stops.current = cards.map((card, i) => {
        if (!i) return 0
        if (i === last) return distance
        const row = card.offsetTop
        const phase =
          cards[i + 1]?.offsetTop === row ? 0.26 : cards[i - 1]?.offsetTop === row ? 0.74 : 0.5
        const target = row + phase * card.offsetHeight - center
        return Math.max(i * gap, Math.min(distance - (last - i) * gap, target))
      })
      follow()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    observer.observe(root.querySelector('.station'))
    window.addEventListener('scroll', follow, { passive: true })
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      window.removeEventListener('scroll', follow)
    }
  }, [category, list, items.length])
  useLayoutEffect(() => {
    const machine = controller.current
    machine.project = active
    machine.number = index + 1
    machine.wake?.()
  }, [active, index, controller])
  useEffect(() => {
    function onKey(e) {
      if (
        items.length < 2 ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.repeat ||
        document.querySelector('dialog[open]') ||
        e.target.closest('input,textarea,select')
      )
        return
      const { top, bottom } = gallery.current.getBoundingClientRect()
      if (top > innerHeight * 0.2 || bottom < innerHeight * 0.82) return
      if (e.key === 'ArrowRight' || e.code === 'KeyA') step(1)
      if (e.key === 'ArrowLeft' || e.code === 'KeyB') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, items.length, category, list])
  function step(dir) {
    const target = (index + items.length + dir) % items.length
    const bounds = gallery.current.getBoundingClientRect()
    window.scrollTo({
      top: scrollY + bounds.top + (stops.current[target] ?? 0),
      behavior: 'instant',
    })
    select(target)
    controller.current.tap?.()
    window.dispatchEvent(new Event('console-press'))
  }
  return (
    <section className='section work' id='work' ref={gallery}>
      <div className='station'>
        <button
          className='slot deckSlot'
          disabled={!active}
          aria-label={(es ? 'Abrir ' : 'Open ') + (active?.title || '')}
          onClick={() => active && open(active)}
        >
          <img
            className='backup'
            width={1560}
            height={1560}
            loading='lazy'
            src='/worlds/console.webp'
            alt=''
          />
        </button>
        {active && (
          <div className='deckBar'>
            {items.length > 1 && (
              <button
                className='circle'
                aria-label={es ? 'Proyecto anterior' : 'Previous project'}
                onClick={() => step(-1)}
              >
                <ArrowLeft />
              </button>
            )}
            <button className='loaded' aria-live='polite' onClick={() => open(active)}>
              <span className='mono'>
                {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
              <strong key={active.id}>
                {active.title} <ArrowUpRight size={18} />
              </strong>
            </button>
            {items.length > 1 && (
              <button
                className='circle'
                aria-label={es ? 'Proyecto siguiente' : 'Next project'}
                onClick={() => step(1)}
              >
                <ArrowRight />
              </button>
            )}
          </div>
        )}
      </div>
      <div className='library'>
        <h2>
          {es ? 'Proyectos' : 'Work'}
          <sup>({String(items.length).padStart(2, '0')})</sup>
        </h2>
        <div className='toolbar'>
          <div className='filters'>
            {[
              ['', ['Destacados', 'Featured']],
              ...filters,
              ...(archived ? [['archive', ['Archivo', 'Archive']]] : []),
            ].map(([k, labels]) => (
              <button key={k} aria-pressed={category === k} onClick={() => setCategory(k)}>
                {labels[es ? 0 : 1]}
              </button>
            ))}
          </div>
          <div className='views'>
            <button
              aria-label={es ? 'Cuadrícula' : 'Grid'}
              aria-pressed={!list}
              onClick={() => view(false)}
            >
              <LayoutGrid size={19} />
            </button>
            <button
              aria-label={es ? 'Lista' : 'List'}
              aria-pressed={list}
              onClick={() => view(true)}
            >
              <List size={21} />
            </button>
          </div>
        </div>
        <div className={list ? 'rows' : 'grid'} key={category + list}>
          {items.map((p, i) => (
            <Card
              key={p.id}
              p={p}
              i={i}
              es={es}
              href={pathFor(data, es ? 'es' : 'en', p)}
              loaded={index === i}
              act={act}
            />
          ))}
        </div>
        {!category && archived > 0 && (
          <button
            className='toArchive'
            onClick={() => {
              setCategory('archive')
              gallery.current.scrollIntoView({ behavior: 'instant' })
            }}
          >
            {es
              ? `Ver el archivo: ${archived} proyectos más`
              : `See the archive: ${archived} more projects`}
            <ArrowRight size={20} />
          </button>
        )}
      </div>
    </section>
  )
}
const periods = {
  work: ['Experiencia en desarrollo', 'Development experience'],
  other: ['Otra experiencia', 'Other experience'],
  study: ['Formación', 'Education'],
}
function Profile({ data, es, t, controller }) {
  const [copied, set] = useState(false)
  const [inspect, zoom] = useState(false)
  const [skill, show] = useState('')
  useLayoutEffect(() => {
    const machine = controller.current
    Object.assign(machine, { inspect, skill, copied })
    machine.wake?.()
  }, [inspect, skill, copied, controller])
  async function copy() {
    try {
      await navigator.clipboard.writeText(data.email)
      set(true)
      setTimeout(() => set(false), 2200)
    } catch {
      window.prompt(es ? 'Copia el correo' : 'Copy email', data.email)
    }
  }
  return (
    <>
      <section id='about' className='section about'>
        <div className='station'>
          <button
            className='slot bioSlot'
            aria-label={data.given + ' ' + data.family}
            aria-pressed={inspect}
            onClick={() => zoom(!inspect)}
          >
            <img
              className='backup'
              src={data.portrait}
              width={709}
              height={945}
              loading='lazy'
              alt={data.given + ' ' + data.family}
            />
            <span className='mono'>
              {inspect ? <Minimize2 size={16} /> : <Maximize2 size={16} />}{' '}
              {inspect ? (es ? 'Reducir' : 'Shrink') : es ? 'Ampliar ficha' : 'Enlarge ID'}
            </span>
          </button>
        </div>
        <div className='profile'>
          <h2>
            {es ? 'Sobre mí' : 'About me'}
            <b>.</b>
          </h2>
          <p>{t(data.bio)}</p>
          {data.services && (
            <p className='offer'>
              {t(data.services)} <a href={'mailto:' + data.email}>{t(data.contact)} ↗</a>
            </p>
          )}
          {data.skills && (
            <div className='skills'>
              {data.skills.split(',').map((s, i) => (
                <button
                  key={i}
                  aria-pressed={skill === s.trim()}
                  onClick={() => {
                    zoom(false)
                    show(skill === s.trim() ? '' : s.trim())
                  }}
                >
                  {s.trim()}
                </button>
              ))}
            </div>
          )}
          <div className='languages'>{t(data.languages)}</div>
          {Object.entries(periods).map(([group, label]) => {
            const jobs = data.timeline.filter((job) => (job.group || 'work') === group)
            return (
              jobs.length > 0 && (
                <section className='period' key={group}>
                  <h3>{label[es ? 0 : 1]}</h3>
                  {jobs.map((job, i) => (
                    <div className='timeline' key={i}>
                      <div>
                        <strong>{job.title}</strong>
                        <span>{t(job.detail)}</span>
                        {job.note && <p>{t(job.note)}</p>}
                      </div>
                      <span className='mono'>{t(job.date)}</span>
                    </div>
                  ))}
                </section>
              )
            )
          })}
          {data.cv && (
            <Link className='contact' href={data.cv}>
              {es ? 'Ver CV' : 'View CV'}
            </Link>
          )}
        </div>
      </section>
      <footer className='section' id='contact'>
        <a className='slot sendSlot' href={'mailto:' + data.email} aria-label={data.email}>
          <img
            className='backup'
            width={1560}
            height={1560}
            loading='lazy'
            src='/worlds/console.webp'
            alt=''
          />
        </a>
        <div className='invitation'>
          <h2>
            <a href={'mailto:' + data.email}>
              {t(data.contact)}
              <ArrowUpRight strokeWidth={1.25} />
            </a>
          </h2>
          <div className='mail'>
            <a href={'mailto:' + data.email}>{data.email}</a>
            <button
              className='circle'
              aria-label={es ? 'Copiar correo' : 'Copy email'}
              onClick={copy}
            >
              {copied ? <Check /> : <Copy />}
            </button>
          </div>
        </div>
        <div className='base'>
          <span>
            © {new Date().getFullYear()} {data.given} {data.family}
          </span>
          <div>
            {data.links.map((l, i) => (
              <Link key={i} href={l.url}>
                {l.name}
              </Link>
            ))}
          </div>
          <a className='circle' href='#home' aria-label={es ? 'Volver arriba' : 'Back to top'}>
            <ArrowUp />
          </a>
        </div>
      </footer>
    </>
  )
}
const routes = { '#/projects': 'work', '#/about-me': 'about', '#/': 'home' }
const oldFilters = {
  '#/videogames': 'games',
  '#/3dmodels': '3d',
  '#/pixelart': 'pixel',
  '#/illustrations': 'illustration',
  '#/animations': 'motion',
}
export default function App({ data, preview = false, path = '/' }) {
  const initial = routeFor(data, path)
  const [lang, language] = useState(initial.lang)
  const controller = useRef({ progress: 0, fly: 0 })
  const [category, setCategory] = useState(initial.project?.archived ? 'archive' : '')
  const [id, choose] = useState(initial.project?.id || '')
  const [phase, setPhase] = useState(0)
  const [paused, pause] = useState(
    () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  // Collapsing the pinned intro must not move the reader to another section.
  const engine = useEngine()
  const bookmark = useRef(null)
  function toggleMotion() {
    const top = document.getElementById('work').getBoundingClientRect().top
    bookmark.current = top < innerHeight * 0.5 ? top : null
    pause(!paused)
  }
  useLayoutEffect(() => {
    if (bookmark.current === null) return
    const top = document.getElementById('work').getBoundingClientRect().top
    window.scrollBy({ top: top - bookmark.current, behavior: 'instant' })
    bookmark.current = null
  }, [paused])
  const projects = data.projects.filter((p) => !p.hidden)
  const [last, setLast] = useState('')
  const selected = projects.find((p) => p.id === (id || last))
  useLayoutEffect(() => {
    if (id && selected) {
      setLast(id)
      controller.current.locked = true
    } else if (!last) controller.current.locked = false
  }, [id, last])
  const es = lang === 'es'
  const t = (value) => translated(value, lang)
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.classList.toggle('still', paused)
  }, [lang, paused])
  useLayoutEffect(() => {
    if (!preview) updateHead(data, lang, id ? selected : null)
  }, [lang, id, preview, data])
  useEffect(() => {
    if (preview) return
    function route(event) {
      const hash = location.hash
      const current = routeFor(data, location.pathname)
      const legacy =
        hash.startsWith('#/project/') &&
        projects.find((p) => [p.id, ...(p.aliases || [])].includes(hash.slice(10)))
      const project = (legacy || current.project)?.id || ''
      if (legacy) history.replaceState(null, '', pathFor(data, current.lang, legacy))
      language(current.lang)
      if (project && !event) document.getElementById('work').scrollIntoView({ behavior: 'instant' })
      choose(project)
      const opened = legacy || current.project
      if (opened)
        setCategory((view) => (inView(opened, view) ? view : opened.archived ? 'archive' : ''))
      if (oldFilters[hash]) setCategory(oldFilters[hash])
      const target = routes[hash] || (oldFilters[hash] ? 'work' : hash.slice(1))
      if (target && (!event || hash.startsWith('#/')))
        document.getElementById(target)?.scrollIntoView({ behavior: 'instant' })
    }
    route()
    window.addEventListener('popstate', route)
    return () => window.removeEventListener('popstate', route)
  }, [])
  function open(p, replace = false) {
    loadScenes().catch(() => {})
    controller.current.tap?.()
    choose(p.id)
    if (!preview)
      history[replace ? 'replaceState' : 'pushState'](
        { project: !replace || !!history.state?.project },
        '',
        pathFor(data, lang, p),
      )
  }
  function close() {
    choose('')
    if (preview) return
    if (history.state?.project) history.back()
    else {
      history.replaceState(null, '', pathFor(data, lang) + '#work')
      document.getElementById('work').scrollIntoView()
    }
  }
  const filtered = projects.filter((p) => inView(p, category))
  const following =
    selected && filtered.length > 1
      ? filtered[(filtered.indexOf(selected) + 1) % filtered.length]
      : null
  return (
    <>
      <Header
        phase={phase}
        paused={paused}
        toggle={toggleMotion}
        data={data}
        es={es}
        onLanguage={() => {
          const v = es ? 'en' : 'es'
          language(v)
          if (!preview) history.replaceState(null, '', pathFor(data, v) + location.hash)
        }}
      />
      <main>
        <Hero
          engine={engine}
          controller={controller}
          data={data}
          lang={lang}
          projects={projects}
          onFilter={setCategory}
          paused={paused}
          phase={phase}
          setPhase={setPhase}
          inProject={!!id}
        />
        <Work
          engine={engine}
          data={data}
          controller={controller}
          projects={projects}
          paused={paused}
          es={es}
          category={category}
          setCategory={setCategory}
          open={open}
        />
        <Profile data={data} es={es} t={t} controller={controller} />
      </main>
      {selected && (
        <Project
          engine={engine}
          email={data.email}
          home={pathFor(data, lang)}
          key={selected.id}
          controller={controller}
          paused={paused}
          leaving={!id}
          finish={() => setLast('')}
          p={selected}
          es={es}
          close={close}
          next={following ? () => open(following, true) : null}
          nextTitle={following?.title}
        />
      )}
    </>
  )
}
