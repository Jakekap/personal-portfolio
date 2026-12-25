import { startConsole } from './startConsole'
import { pathFor } from './seo.js'
import { useState, useRef, useLayoutEffect, useEffect } from 'react'
import { ArrowUpRight, ArrowDown, Menu, X, Rotate3D } from 'lucide-react'
import { AtmosphereControls } from './Atmosphere'
import { translated, categories } from './shared'
import { lite } from './device'

const partByCategory = { web: 1, '3d': 0, games: 4, pixel: 3, illustration: 2, motion: 3 }

export function Header({ data, es, onLanguage, phase, paused, toggle }) {
  const [open, menu] = useState(false),
    [scrolled, setScroll] = useState(false)
  useEffect(() => {
    function scroll() {
      setScroll(window.scrollY > window.innerHeight * 0.28)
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
      <a className='brand' href='#home'>
        <img width={15} height={12} src='/jk.svg' alt='' />
        {data.brand}
        <sup>®</sup>
      </a>
      <nav id='menu' className={open ? 'open' : ''}>
        <a href='#work'>{es ? 'Proyectos' : 'Work'}</a>
        <a href='#about'>{es ? 'Sobre mí' : 'About'}</a>
        <a href='#contact'>
          {es ? 'Contacto' : 'Contact'} <ArrowUpRight size={16} />
        </a>
      </nav>
      <AtmosphereControls es={es} scene={phase} paused={paused} toggle={toggle} />
      <div className='rightNav'>
        <a
          href={pathFor(data, es ? 'en' : 'es')}
          hrefLang={es ? 'en' : 'es'}
          className='language mono'
          aria-label={es ? 'Switch to English' : 'Cambiar a español'}
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
              e.preventDefault()
              onLanguage()
            }
          }}
        >
          <span className={es ? 'chosen' : ''}>ES</span> /{' '}
          <span className={es ? '' : 'chosen'}>EN</span>
        </a>
        <button
          className='hamburger'
          aria-label={es ? 'Menú' : 'Menu'}
          aria-expanded={open}
          aria-controls='menu'
          onClick={() => menu(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}

export default function Hero({
  data,
  lang,
  paused,
  phase,
  setPhase,
  inProject,
  engine,
  projects,
  onFilter,
  controller: state,
}) {
  const es = lang === 'es',
    t = (v) => translated(v, lang)
  const Heading = inProject ? 'div' : 'h1'
  const host = useRef(),
    canvas = useRef()

  const [failed, fail] = useState(false)
  const [silent, mute] = useState(false)
  const [game, setGame] = useState('')
  const playing = game && game !== 'title'
  useLayoutEffect(() => {
    state.current.onGame = setGame
    state.current.mute = mute
  }, [])

  useEffect(
    () =>
      startConsole(
        canvas.current,
        host.current.querySelector('.poster'),
        data,
        state.current,
        fail,
      ),
    [data],
  )
  useLayoutEffect(() => {
    const control = state.current
    control.paused = paused
    control.progress = 0
    control.wake?.()
    if (!engine) return
    const { gsap, ScrollTrigger } = engine
    const wrapper = host.current
    if (paused) {
      control.phase = 0
      setPhase(0)
      ScrollTrigger.refresh(true)
      return
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.28,
          onRefresh: (self) => {
            control.progress = self.progress
          },
        },
        onUpdate: () => {
          const p = tl.progress()
          control.progress = p
          const active = p > 0.255 && p < 0.71
          const phase = active ? 1 : p > 0.71 ? 2 : 0
          if (control.phase !== phase) {
            control.phase = phase
            setPhase(phase)
          }
        },
      })
      tl.to('.wordmark', { yPercent: -80, scale: 1.26, opacity: 0, duration: 0.24 }, 0)
        .to('.identity,.scrollButton,.hint', { autoAlpha: 0, y: 50, duration: 0.14 }, 0)
        .fromTo('.annotations', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.235)
        .fromTo(
          '.pin',
          { x: (i) => (i % 2 ? 44 : -44), opacity: 0 },
          { x: 0, opacity: 1, stagger: 0.018, duration: 0.08 },
          0.237,
        )
        .to('.annotations', { autoAlpha: 0, duration: 0.086 }, 0.64)
        .to('.fadeToWork', { opacity: 1, duration: 0.18 }, 0.82)
        .fromTo(
          wrapper.nextElementSibling,
          // Clipping a section this tall repaints it whole. Fading it does not.
          lite() ? { autoAlpha: 0 } : { clipPath: 'inset(100svh 0px 0px)' },
          lite()
            ? { autoAlpha: 1, duration: 0.11 }
            : { clipPath: 'inset(0svh 0px 0px)', duration: 0.125, ease: 'power2.out' },
          0.875,
        )
      if (failed) {
        tl.to('.stillProduct', { rotate: -16, scale: 0.76, opacity: 0, duration: 0.24 }, 0.055)
          .fromTo(
            '.stillParts',
            { opacity: 0, scale: 0.74 },
            { opacity: 1, scale: 1, duration: 0.24 },
            0.073,
          )
          .to('.stillParts', { opacity: 0, scale: 2.2, duration: 0.26 }, 0.72)
      }
    }, wrapper)
    ScrollTrigger.refresh(true)
    return () => ctx.revert()
  }, [paused, failed, engine])
  const filters = Object.entries(categories).filter(([k]) => projects.some((p) => p.category === k))
  return (
    <section
      ref={host}
      id='home'
      className={'hero' + (failed ? ' fallback' : '') + (paused ? ' paused' : '')}
    >
      <canvas ref={canvas} className='machine' aria-hidden='true' />
      <i className='beat' aria-hidden='true' />
      <i className='beat' aria-hidden='true' />
      <div className={'poster' + (playing ? ' gaming' : '')}>
        <div className='wordmark'>
          <Heading aria-label={inProject ? undefined : data.brand}>
            <svg viewBox='0 0 1200 240' preserveAspectRatio='none' aria-hidden='true'>
              <text x='0' y='235' textLength='1189' lengthAdjust='spacingAndGlyphs'>
                {data.brand.toUpperCase()}
              </text>
            </svg>
          </Heading>
        </div>
        <div className='floor' />

        {!failed && (
          <div className='introScene' aria-hidden='true'>
            <div className='introShell'>
              <img
                width='1560'
                height='1560'
                src='/worlds/console.webp'
                fetchPriority='high'
                alt=''
              />
              <canvas className='introLCD' width='640' height='432' />
            </div>
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        )}
        {failed && (
          <>
            <img
              width={1560}
              height={1560}
              className='stillProduct'
              alt=''
              src='/worlds/console.webp'
            />
            <img
              width={1560}
              height={1560}
              className='stillParts'
              alt=''
              src='/worlds/parts.webp'
            />
          </>
        )}
        <div className='identity' inert={!!playing}>
          <span className='edition mono'>
            {t(data.eyebrow)} <span>©{new Date().getFullYear()}</span>
          </span>
          <h2>
            {data.given} {data.family}
          </h2>
          <p>
            {t(data.role)}
            <br />
            {t(data.specialty)}
          </p>
        </div>
        <div className='annotations' inert={phase !== 1}>
          {filters.map(([key, labels], i) => (
            <a
              href='#work'
              onClick={() => onFilter(key)}
              key={key}
              className='pin'
              data-part={partByCategory[key]}
              onFocus={() => state.current.focus?.(partByCategory[key])}
              onBlur={() => state.current.focus?.(-1)}
              style={{ '--row': Math.floor(i / 2) }}
            >
              <span className='mono'>0{i + 1}</span>
              {labels[es ? 0 : 1]}
              <ArrowUpRight size={18} />
            </a>
          ))}
        </div>
        {game && (
          <div className='gameBar mono'>
            <button onClick={() => state.current.press('a')}>
              {game === 'title'
                ? es
                  ? 'A · Jugar'
                  : 'A · Play'
                : game === 'run'
                  ? es
                    ? 'A · Pausa'
                    : 'A · Pause'
                  : game === 'pause'
                    ? es
                      ? 'A · Seguir'
                      : 'A · Resume'
                    : es
                      ? 'A · Reintentar'
                      : 'A · Retry'}
            </button>
            {playing && (
              <button aria-pressed={!silent} onClick={() => state.current.press('select')}>
                FX {silent ? 'OFF' : 'ON'}
              </button>
            )}
            <button onClick={() => state.current.press('exit')}>{es ? 'Salir' : 'Exit'} ×</button>
          </div>
        )}
        {!failed && (
          <button
            className='hint mono'
            hidden={!!game}
            onClick={() => state.current.press?.(1)}
            aria-label={es ? 'Cambiar pantalla de la consola' : 'Change console display'}
            title={
              es
                ? 'Pulsa o usa las teclas A y B para cambiar la pantalla'
                : 'Click or press A and B to change the display'
            }
          >
            <Rotate3D size={17} />
            {paused
              ? es
                ? 'Cambiar pantalla'
                : 'Change display'
              : es
                ? 'Arrastra para girar'
                : 'Drag to rotate'}
          </button>
        )}
        <a inert={!!playing} href='#work' className='scrollButton' onClick={() => onFilter('')}>
          {t(data.cta)}
          <i>
            <ArrowDown />
          </i>
        </a>

        <div className='fadeToWork' />
      </div>
    </section>
  )
}
