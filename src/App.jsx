import { useEffect, useState, useRef } from 'react'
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
import { categories, video, translated } from './shared'
import './style.css'
import { useMotion, tilt, untilt, ArcadeMark } from './Motion'

function Link({ href, children, className }) {
  return (
    <a href={href} className={className} target='_blank' rel='noopener noreferrer'>
      {children}
      <ArrowUpRight size={18} />
    </a>
  )
}
function Visual({ src, title, full = false }) {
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
        preload='metadata'
        playsInline
        aria-label={title}
      />
    )
  return <img src={src} alt={full ? title : ''} loading={full ? 'eager' : 'lazy'} />
}
function Project({ p, es, next, close }) {
  const modal = useRef()
  const [index, select] = useState(0),
    [large, zoom] = useState(false)
  const len = p.media.length
  const step = (offset) => select((i) => (i + offset + len) % len)
  useEffect(() => {
    const el = modal.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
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
      <article>
        <div className='dialogHead'>
          <span className='mono'>
            {categories[p.category][es ? 0 : 1]} / {p.year}
          </span>
          <button className='circle' onClick={close} aria-label={es ? 'Cerrar' : 'Close'}>
            <X />
          </button>
        </div>
        {len > 0 && (
          <div className='viewer'>
            <div className='stage'>
              <Visual src={p.media[index]} title={p.title + ' · ' + (index + 1)} full key={index} />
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
        )}
        {!large && (
          <div className='details'>
            <h2>{p.title}</h2>
            <p>{translated(p.description, es ? 'es' : 'en')}</p>
            {p.tools && <p className='tools'>{p.tools}</p>}
            <div className='projectLinks'>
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
function Work({ projects, es, category, setCategory, open, paused }) {
  const [list, view] = useState(false)
  useMotion(category, list, paused)
  const items = projects.filter((p) => !category || p.category === category)
  const filters = Object.entries(categories).filter(([k]) => projects.some((p) => p.category === k))
  return (
    <section className='section work' id='work'>
      <h2>
        {es ? 'Proyectos' : 'Work'}
        <sup>({String(projects.length).padStart(2, '0')})</sup>
      </h2>
      <div className='toolbar'>
        <div className='filters'>
          {[['', ['Todo', 'All']], ...filters].map(([k, labels]) => (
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
          <button aria-label={es ? 'Lista' : 'List'} aria-pressed={list} onClick={() => view(true)}>
            <List size={21} />
          </button>
        </div>
      </div>
      <div className={list ? 'rows' : 'grid'} key={category}>
        {items.map((p, i) => (
          <button
            key={p.id}
            onPointerMove={tilt}
            onPointerLeave={untilt}
            className='project'
            onClick={() => open(p)}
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
          </button>
        ))}
      </div>
    </section>
  )
}
function Profile({ data, es, t, paused }) {
  const [copied, set] = useState(false)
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
        <div>
          <h2>
            {es ? 'Sobre mí' : 'About me'}
            <b>.</b>
          </h2>
          <div className='portrait' onPointerMove={tilt} onPointerLeave={untilt}>
            <img loading='lazy' src={data.portrait} alt={data.given + ' ' + data.family} />
            <span className='mono'>
              {data.given} {data.family} <img src='/jk.svg' alt='' />
            </span>
          </div>
        </div>
        <div className='profile'>
          <p>{t(data.bio)}</p>
          {data.skills && (
            <div className='skills'>
              {data.skills.split(',').map((s, i) => (
                <span key={i}>{s.trim()}</span>
              ))}
            </div>
          )}
          <div className='languages'>{t(data.languages)}</div>
          {data.timeline.map((job, i) => (
            <div className='timeline' key={i}>
              <div>
                <strong>{job.title}</strong>
                <span>{t(job.detail)}</span>
              </div>
              <span className='mono'>{job.date}</span>
            </div>
          ))}
          {data.cv && (
            <Link className='contact' href={data.cv}>
              {es ? 'Ver CV' : 'View CV'}
            </Link>
          )}
        </div>
      </section>
      <footer className='section' id='contact'>
        <ArcadeMark paused={paused} />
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
export default function App({ data, preview = false }) {
  const [lang, language] = useState(() =>
    preview ? data.lang : localStorage.getItem('jk-lang') || data.lang,
  )
  const [category, setCategory] = useState('')
  const [id, choose] = useState('')
  const [phase, setPhase] = useState(0)
  const [paused, pause] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const projects = data.projects.filter((p) => !p.hidden)
  const selected = projects.find((p) => p.id === id)
  const es = lang === 'es'
  const t = (value) => translated(value, lang)
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.classList.toggle('still', paused)
    if (!preview)
      document.title =
        (selected ? selected.title + ' — ' : '') +
        data.given +
        ' ' +
        data.family +
        ' · ' +
        t(data.role) +
        ' & ' +
        t(data.specialty)
  }, [lang, paused, id])
  useEffect(() => {
    if (preview) return
    function route(event) {
      const hash = location.hash
      choose(hash.startsWith('#/project/') ? hash.slice(10) : '')
      if (oldFilters[hash]) setCategory(oldFilters[hash])
      const target = routes[hash] || (oldFilters[hash] ? 'work' : hash.slice(1))
      if (target && (!event || hash.startsWith('#/')))
        document.getElementById(target)?.scrollIntoView({ behavior: 'instant' })
    }
    route()
    window.addEventListener('hashchange', route)
    return () => window.removeEventListener('hashchange', route)
  }, [])
  function open(p, replace = false) {
    choose(p.id)
    if (!preview)
      history[replace ? 'replaceState' : 'pushState']({ project: true }, '', '#/project/' + p.id)
  }
  function close() {
    choose('')
    if (preview) return
    if (history.state?.project) history.back()
    else {
      history.replaceState(null, '', '#work')
      document.getElementById('work').scrollIntoView()
    }
  }
  const filtered = projects.filter((p) => !category || p.category === category)
  return (
    <>
      <Header
        phase={phase}
        paused={paused}
        toggle={() => pause(!paused)}
        data={data}
        es={es}
        onLanguage={() => {
          const v = es ? 'en' : 'es'
          language(v)
          if (!preview) localStorage.setItem('jk-lang', v)
        }}
      />
      <main>
        <Hero
          data={data}
          lang={lang}
          projects={projects}
          onFilter={setCategory}
          paused={paused}
          phase={phase}
          setPhase={setPhase}
        />
        <Work
          projects={projects}
          paused={paused}
          es={es}
          category={category}
          setCategory={setCategory}
          open={open}
        />
        <Profile data={data} es={es} t={t} paused={paused} />
      </main>
      {selected && (
        <Project
          key={id}
          p={selected}
          es={es}
          close={close}
          next={
            filtered.length > 1
              ? () => open(filtered[(filtered.indexOf(selected) + 1) % filtered.length], true)
              : null
          }
        />
      )}
    </>
  )
}
