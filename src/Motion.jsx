import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

export function tilt(e) {
  if (e.pointerType === 'touch' || document.documentElement.classList.contains('still')) return
  const card = e.currentTarget
  const rect = card.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width,
    y = (e.clientY - rect.top) / rect.height
  card.style.setProperty('--tx', (x - 0.5) * 13 + 'deg')
  card.style.setProperty('--ty', (0.5 - y) * 13 + 'deg')
  card.style.setProperty('--px', e.clientX - rect.left + 'px')
  card.style.setProperty('--py', e.clientY - rect.top + 'px')
}
export function untilt(e) {
  const card = e.currentTarget
  card.style.setProperty('--tx', '0deg')
  card.style.setProperty('--ty', '0deg')
}
export function useMotion(category, list, paused) {
  useLayoutEffect(() => {
    if (paused) return
    const ctx = gsap.context(() => {
      const scrub = (trigger, start = 'top 96%', end = 'center 70%') => ({
        trigger,
        start,
        end,
        scrub: 0.35,
      })
      gsap.from('.work h2', {
        xPercent: -12,
        opacity: 0.15,
        scrollTrigger: scrub('.work', 'top 94%', 'top 34%'),
      })
      gsap.from('.toolbar', {
        y: 30,
        opacity: 0,
        scrollTrigger: scrub('.toolbar', 'top 99%', 'top 82%'),
      })
      gsap.utils.toArray('.project').forEach((el, i) => {
        if (!list) {
          gsap.from(el, {
            rotateX: 17,
            rotateY: i % 2 ? 9 : -9,
            y: 80,
            opacity: 0.16,
            transformOrigin: '50% 0%',
            transformPerspective: 1200,
            scrollTrigger: scrub(el, 'top 101%', 'top 61%'),
          })
          gsap.fromTo(
            el.querySelector('.cover'),
            { clipPath: 'inset(0 0 24% 0)' },
            { clipPath: 'inset(0 0 0% 0)', scrollTrigger: scrub(el, 'top 105%', 'top 66%') },
          )
        } else {
          gsap.from(el, {
            x: i % 2 ? -60 : 60,
            opacity: 0.15,
            scrollTrigger: scrub(el, 'top 100%', 'top 82%'),
          })
        }
      })
      gsap.from('.about h2', {
        xPercent: -30,
        opacity: 0,
        scrollTrigger: scrub('.about', 'top 95%', 'top 45%'),
      })
      gsap.fromTo(
        '.portrait',
        { rotation: -12, y: 45 },
        { rotation: 3, y: -18, scrollTrigger: scrub('.portrait', 'top 95%', 'bottom 50%') },
      )
      gsap.from('.profile p', {
        y: 54,
        opacity: 0,
        scrollTrigger: scrub('.profile', 'top 92%', 'top 48%'),
      })
      gsap.from('.skills span', {
        opacity: 0,
        y: 20,
        rotation: 6,
        stagger: 0.05,
        scrollTrigger: scrub('.skills', 'top 96%', 'top 68%'),
      })
      gsap.utils
        .toArray('.timeline')
        .forEach((el) =>
          gsap.from(el, { opacity: 0, x: 48, scrollTrigger: scrub(el, 'top 97%', 'top 73%') }),
        )
      gsap.from('footer h2', {
        xPercent: -16,
        rotateX: 35,
        transformPerspective: 900,
        scrollTrigger: scrub('footer', 'top 94%', 'bottom bottom'),
      })
      gsap.from('.base>*', {
        y: 30,
        opacity: 0,
        stagger: 0.05,
        scrollTrigger: scrub('footer', 'top 96%', 'bottom 104%'),
      })
    })
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [paused, category, list])
}

const bitmap = [
  '001100000001100',
  '001100000001100',
  '000011000110000',
  '000111111111000',
  '001111111111100',
  '111100111001111',
  '111100111001111',
  '111111111111111',
  '110111111111011',
  '110111111111011',
  '001100000001100',
  '001100000001100',
]
const blocks = bitmap.flatMap((line, y) =>
  Array.from(line, (cell, x) => (cell === '1' ? { x, y } : null)).filter(Boolean),
)
export function ArcadeMark({ paused }) {
  const alien = useRef()
  useLayoutEffect(() => {
    if (paused) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: alien.current.closest('footer'),
          start: 'top bottom',
          end: 'bottom 105%',
          scrub: 0.26,
        },
      })
      tl.from('.voxel', {
        x: (i) => Math.sin(i * 86) * 360,
        y: (i) => Math.cos(i * 28) * 240,
        z: (i) => ((i % 7) - 3) * 97,
        rotateX: (i) => (i % 2 ? 240 : -180),
        rotateY: 180,
        opacity: 0,
        stagger: { amount: 0.34, from: 'center' },
        duration: 1,
        ease: 'power2.out',
      })
    }, alien)
    return () => ctx.revert()
  }, [paused])
  return (
    <div className='arcadeMark' ref={alien} aria-hidden='true'>
      <div className='alien'>
        {blocks.map(({ x, y }) => (
          <i className='voxel' key={x + '-' + y} style={{ left: x + 'em', top: y + 'em' }} />
        ))}
      </div>
    </div>
  )
}
