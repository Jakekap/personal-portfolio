import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

// Quiet, slowly detuned chords. No media requests or sound until opted in.
function soundscape() {
  const context = new AudioContext(),
    output = context.createGain()
  output.gain.value = 0
  output.connect(context.destination)
  const voices = [0, 1, 2, 3, 4].map((i) => {
    const osc = context.createOscillator(),
      gain = context.createGain()
    const mod = context.createOscillator(),
      depth = context.createGain()
    mod.frequency.value = 0.045 + i * 0.017
    depth.gain.value = 0.018 / (i + 1)
    mod.connect(depth).connect(gain.gain)
    mod.start()
    gain.gain.value = 0.028 / (i + 1)
    osc.connect(gain).connect(output)
    osc.start()
    return osc
  })
  return {
    set(scene, on) {
      const chord = [
        [110, 164.81, 220.4, 329.63, 493.88],
        [98, 146.83, 196.3, 293.66, 369.99],
        [130.81, 196, 261.9, 392, 587.33],
      ][scene % 3]
      voices.forEach((v, i) => v.frequency.setTargetAtTime(chord[i], context.currentTime, 0.45))
      output.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, 0.16)
    },
    click() {
      const osc = context.createOscillator(),
        env = context.createGain()
      const now = context.currentTime
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(620, now)
      osc.frequency.setValueAtTime(930, now + 0.045)
      env.gain.setValueAtTime(0.035, now)
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.21)
      osc.connect(env).connect(output)
      osc.start(now)
      osc.stop(now + 0.22)
    },
    close: () => context.close(),
  }
}
export function AtmosphereControls({ scene, es, paused, toggle }) {
  const [supported, setSupported] = useState(true)
  useEffect(() => setSupported(typeof AudioContext !== 'undefined'), [])
  const [sound, setSound] = useState(false)
  const audio = useRef()
  useEffect(
    () => () => {
      audio.current?.close()
    },
    [],
  )
  useEffect(() => {
    const sync = () => audio.current?.set(scene, sound && !document.hidden)
    sync()
    document.addEventListener('visibilitychange', sync)
    const blip = () => {
      if (sound) audio.current?.click()
    }
    window.addEventListener('console-press', blip)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('console-press', blip)
    }
  }, [scene, sound])
  const label = paused
    ? es
      ? 'Activar movimiento'
      : 'Enable motion'
    : es
      ? 'Pausar movimiento'
      : 'Pause motion'
  return (
    <div className='atmosphere'>
      {supported && (
        <button
          className='sound mono'
          aria-pressed={sound}
          onClick={() => {
            audio.current ??= soundscape()
            setSound(!sound)
          }}
        >
          <span aria-hidden='true' className='wave'>
            {[6, 13, 21, 10, 16, 7].map((h, i) => (
              <i key={i} style={{ height: h, animationDelay: -i * 0.16 + 's' }} />
            ))}
          </span>
          {es ? 'Música' : 'Music'} <span>{sound ? 'On' : 'Off'}</span>
        </button>
      )}
      <button className='pause' aria-label={label} title={label} onClick={toggle}>
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </div>
  )
}
