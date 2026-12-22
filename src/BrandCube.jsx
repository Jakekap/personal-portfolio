import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import './brand.css'

// Unproject the original isometric lettering into local coordinates on each face.
// The three shared vertices in the 503 x 496 artwork are (18,131), (254,249), (490,131).
const artwork = {
  j: 'matrix(1 -.5 0 1 -18 -122)',
  k: 'matrix(1 .5 0 1 -254 -376)',
  a: 'matrix(.5 -.5 1 1 -140 114)',
}
const faces = [
  ['j', 'rotateY(0deg)'],
  ['k', 'rotateY(90deg)'],
  ['j', 'rotateY(180deg)'],
  ['k', 'rotateY(-90deg)'],
  ['a', 'rotateX(90deg)'],
  ['a', 'rotateX(-90deg)'],
]

export function BrandCube({ paused }) {
  const ref = useRef()
  useLayoutEffect(() => {
    if (paused) return
    const mark = ref.current,
      link = mark.closest('a')
    const ctx = gsap.context(() => {
      const spin = gsap
        .timeline({ paused: true })
        .to(
          mark,
          { '--lift': 1.11, '--gap': 0.21, '--tilt': -14, duration: 0.32, ease: 'power2.out' },
          0,
        )
        .to(mark, { '--turn': 315, duration: 1.14, ease: 'power2.inOut' }, 0)
        .to(mark, { '--tilt': -39, duration: 0.45, ease: 'sine.inOut' }, 0.32)
        .to(
          mark,
          { '--gap': 0, '--tilt': -30, '--lift': 1, duration: 0.55, ease: 'back.out(1.55)' },
          0.78,
        )
      function play() {
        if (!spin.isActive()) spin.restart()
      }
      function focus() {
        if (link.matches(':focus-visible')) play()
      }
      link.addEventListener('pointerenter', play)
      link.addEventListener('focus', focus)
      return () => {
        link.removeEventListener('pointerenter', play)
        link.removeEventListener('focus', focus)
      }
    }, mark)
    return () => ctx.revert()
  }, [paused])
  return (
    <span className='monogram' ref={ref} aria-hidden='true'>
      <span className='logoSolid'>
        {faces.map(([letter, orientation]) => (
          <span
            key={orientation}
            className={'logoPlane face-' + letter}
            style={{ transform: orientation }}
          >
            <span className='logoCore' />
            <svg viewBox='0 0 236 236' focusable='false'>
              <image width='503' height='496' href='/jk.svg' transform={artwork[letter]} />
            </svg>
          </span>
        ))}
      </span>
    </span>
  )
}
