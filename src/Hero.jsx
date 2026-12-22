import { useState, useEffect, useRef } from 'react'
import { ArrowUpRight, ArrowDown, ArrowLeft, ArrowRight, Menu, X, Fingerprint } from 'lucide-react'
import { Embers, AtmosphereControls } from './Atmosphere'
import { translated } from './shared'

export function Header({ data, es, onLanguage }) {
  const [open, menu] = useState(false),
    [section, setSection] = useState('home'),
    [scrolled, setScrolled] = useState(false)
  const items = {
    home: es ? 'Inicio' : 'Home',
    work: es ? 'Proyectos' : 'Work',
    about: es ? 'Sobre mí' : 'About',
  }
  useEffect(() => {
    function scroll() {
      setScrolled(scrollY > 48)
      let current = 'home'
      for (const id of ['work', 'about', 'contact']) {
        if (document.getElementById(id).getBoundingClientRect().top < innerHeight * 0.38)
          current = id
      }
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = 'contact'
      setSection(current)
    }
    function close(e) {
      if (e.key === 'Escape') menu(false)
    }
    scroll()
    window.addEventListener('scroll', scroll)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', close)
    }
  }, [])
  return (
    <header
      className={scrolled || open ? 'solid' : ''}
      onClick={(e) => {
        if (e.target.closest('a')) menu(false)
      }}
    >
      <a href='#home' className='brand'>
        <img src='/jk.svg' alt='' />
        {data.brand}
        <sup>®</sup>
      </a>
      <nav className={open ? 'open' : ''} id='menu'>
        {Object.entries(items).map(([id, label]) => (
          <a key={id} aria-current={section === id ? 'location' : undefined} href={'#' + id}>
            {label}
          </a>
        ))}
      </nav>
      <div className='rightNav'>
        <button
          className='language'
          aria-label={es ? 'Switch to English' : 'Cambiar a español'}
          onClick={onLanguage}
        >
          <span className={es ? 'active' : ''}>ES</span>
          <b>/</b>
          <span className={!es ? 'active' : ''}>EN</span>
        </button>
        <a className='contact' href='#contact'>
          {es ? 'Contacto' : 'Contact'} <ArrowUpRight size={17} />
        </a>
        <button
          className='hamburger'
          aria-label={es ? 'Menú' : 'Menu'}
          aria-controls='menu'
          aria-expanded={open}
          onClick={() => menu(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}

const pad = (n) => String(n).padStart(2, '0')
export default function Hero({ data, lang, paused, toggle }) {
  const es = lang === 'es',
    t = (value) => translated(value, lang)
  const [scene, change] = useState(0)
  const n = data.worlds.length,
    hero = useRef(),
    touch = useRef()
  const transition = useRef()
  // Reveal a second landscape behind the eclipse. Releasing early rewinds the aperture.
  function step(by, event) {
    if (n < 2 || transition.current) return
    const next = (scene + n + by) % n
    const stage = hero.current.querySelector('.landscape')
    if (paused || !stage.animate) {
      change(next)
      return
    }
    const { width: w, height: h, left, top } = stage.getBoundingClientRect()
    const incoming = stage.children[next],
      ring = stage.lastElementChild
    const x =
      event && !event.target.closest('button') ? event.clientX - left : w * (w < h ? 0.57 : 0.73)
    const y = event && !event.target.closest('button') ? event.clientY - top : h * 0.34
    const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 50
    const timing = {
      duration: event ? 1400 : 860,
      fill: 'both',
      easing: event ? 'cubic-bezier(.25,.35,.8,.05)' : 'cubic-bezier(.5,.05,.2,1)',
    }
    stage.classList.add('revealing')
    incoming.style.zIndex = 1
    const reveal = incoming.animate(
      [0, r].map((radius) => ({
        opacity: 1,
        clipPath: 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)',
      })),
      timing,
    )
    ring.style.left = x + 'px'
    ring.style.top = y + 'px'
    const rim = ring.animate(
      [0, r].map((radius) => ({ width: 2 * radius + 'px', height: 2 * radius + 'px', opacity: 1 })),
      timing,
    )
    function cleanup(success) {
      if (success) {
        stage.querySelector('.current')?.classList.remove('current')
        incoming.classList.add('current')
        change(next)
      }
      reveal.cancel()
      rim.cancel()
      incoming.style.zIndex = ''
      stage.classList.remove('revealing')
      transition.current = null
    }
    reveal.onfinish = () => cleanup(reveal.playbackRate > 0)
    transition.current = {
      held: !!event,
      abort: () => cleanup(false),
      release() {
        if (!this.held) return
        this.held = false
        if (!reveal.currentTime) {
          cleanup(false)
          return
        }
        reveal.updatePlaybackRate(-2)
        rim.updatePlaybackRate(-2)
      },
    }
  }
  useEffect(() => () => transition.current?.abort(), [paused])
  function hold(e) {
    if (
      paused ||
      e.button !== 0 ||
      !e.isPrimary ||
      e.target.closest('a,.intro,button:not(.hold),.switcher,.atmosphere')
    )
      return
    e.target.setPointerCapture(e.pointerId)
    step(1, e)
  }
  function release() {
    transition.current?.release()
  }
  useEffect(() => {
    function keys(e) {
      if (
        hero.current.getBoundingClientRect().bottom < innerHeight * 0.5 ||
        document.querySelector('dialog[open]') ||
        e.altKey ||
        e.ctrlKey
      )
        return
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [n, scene, paused])
  return (
    <section
      id='home'
      ref={hero}
      className='hero'
      onPointerDown={hold}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onTouchStart={(e) => (touch.current = e.touches[0])}
      onTouchEnd={(e) => {
        if (!touch.current) return
        const dx = e.changedTouches[0].clientX - touch.current.clientX,
          dy = e.changedTouches[0].clientY - touch.current.clientY
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          transition.current?.abort()
          step(dx > 0 ? -1 : 1)
        }
      }}
    >
      <div className='landscape' aria-hidden='true'>
        {data.worlds.map((src, i) => (
          <img
            src={src}
            key={i}
            className={scene === i ? 'current' : ''}
            fetchPriority={i === 0 ? 'high' : 'low'}
            alt=''
          />
        ))}
        <div className='rim' />
      </div>
      <Embers scene={scene} paused={paused} />
      <div className='intro'>
        <div className='edition mono'>
          <i />
          {t(data.eyebrow)} <span>/</span> {new Date().getFullYear()}
        </div>
        <h1 style={{ '--letters': Math.max(9, data.given.length, data.family.length) }}>
          <span>{data.given}</span>{' '}
          <span>
            {data.family}
            <b>.</b>
          </span>
        </h1>
        <p className='roles'>
          {t(data.role)} <span aria-hidden='true'>✳</span> {t(data.specialty)}
        </p>
        <a className='cta' href='#work'>
          {t(data.cta)}
          <ArrowDown size={19} />
        </a>
      </div>
      <div className='heroFoot'>
        <AtmosphereControls es={es} scene={scene} paused={paused} toggle={toggle} />
        {n > 1 && !paused && (
          <button
            className='hold mono'
            onClick={(e) => {
              if (!e.detail) step(1)
            }}
            title={es ? 'Mantén pulsado para cambiar de escena' : 'Hold to change scene'}
          >
            <Fingerprint />
            {es ? 'Mantén pulsado' : 'Press and hold'}
          </button>
        )}
        {n > 1 && (
          <div className='switcher'>
            <span className='index mono' aria-live='polite'>
              {pad(scene + 1)}
              <i>
                <b style={{ width: (100 * (scene + 1)) / n + '%' }} />
              </i>
              <span>{pad(n)}</span>
            </span>
            <button
              className='circle'
              onClick={() => step(-1)}
              aria-label={es ? 'Escena anterior' : 'Previous scene'}
            >
              <ArrowLeft />
            </button>
            <button
              className='circle'
              onClick={() => step(1)}
              aria-label={es ? 'Escena siguiente' : 'Next scene'}
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
