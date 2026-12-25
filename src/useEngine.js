import { useState, useEffect } from 'react'
import { lite } from './device'

export function useEngine() {
  const [engine, setEngine] = useState(null)
  useEffect(() => {
    const events = new AbortController()
    let active = true
    function load() {
      events.abort()
      import('./scrollEngine')
        .then((module) => {
          if (active) setEngine(module)
        })
        .catch((error) => console.warn('Scroll animations', error))
    }
    for (const event of ['wheel', 'touchstart', 'scroll', 'keydown', 'pointerdown']) {
      window.addEventListener(event, load, { passive: true, signal: events.signal })
    }
    if (scrollY || location.hash) load()
    else if (lite()) {
      const warm = () => setTimeout(() => active && load(), 900)
      if (document.readyState === 'complete') warm()
      else window.addEventListener('load', warm, { once: true, signal: events.signal })
    }
    return () => {
      active = false
      events.abort()
    }
  }, [])
  return engine
}
