import { useLayoutEffect, useRef } from 'react'
import './brand.css'

export function BrandCube({ paused }) {
  const host = useRef()
  useLayoutEffect(() => {
    const mark = host.current
    const link = mark.closest('a')
    let disposed = false,
      clean
    if (paused || !window.WebGL2RenderingContext) return
    import('./lettering')
      .then(({ mountLetters }) => {
        if (!disposed) clean = mountLetters(mark, link)
      })
      .catch(() => mark.classList.remove('ready'))
    return () => {
      disposed = true
      clean?.()
    }
  }, [paused])
  return (
    <span className='monogram' ref={host} aria-hidden='true'>
      <img src='/jk.svg' alt='' />
      <canvas />
    </span>
  )
}
