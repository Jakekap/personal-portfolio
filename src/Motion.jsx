import { useLayoutEffect } from 'react'
import { lite } from './device'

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
export function useMotion(category, list, paused, engine) {
  useLayoutEffect(() => {
    // On touch screens the cards scroll natively, with nothing tied to each frame.
    if (paused || !engine || lite()) return
    const { gsap, ScrollTrigger } = engine
    let ctx
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || ctx) return
        observer.disconnect()
        ctx = gsap.context(() => {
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
                rotateX: 12,
                scale: 0.93,
                rotateY: i % 2 ? -5 : 5,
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
            xPercent: 10,
            opacity: 0,
            scrollTrigger: scrub('.about', 'top 95%', 'top 45%'),
          })
          gsap.from('.profile p', {
            y: 54,
            opacity: 0,
            scrollTrigger: scrub('.profile', 'top 92%', 'top 48%'),
          })
          if (document.querySelector('.skills'))
            gsap.from('.skills button', {
              opacity: 0,
              y: 10,
              rotation: 3,
              stagger: 0.05,
              scrollTrigger: scrub('.skills', 'top 100%', 'top 79%'),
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
            scrollTrigger: scrub('footer', 'top 94%', 'top 27%'),
          })
          gsap.from('.base>*', {
            y: 30,
            opacity: 0,
            stagger: 0.05,
            scrollTrigger: scrub('footer', 'top 96%', 'top 25%'),
          })
        })
        ScrollTrigger.refresh(true)
      },
      { rootMargin: '80% 0px' },
    )
    observer.observe(document.getElementById('work'))
    return () => {
      observer.disconnect()
      ctx?.revert()
    }
  }, [paused, category, list, engine])
}
