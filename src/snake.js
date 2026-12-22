const cols = 20,
  rows = 12
const delta = { up: -cols, down: cols, left: -1, right: 1 }
export function round() {
  return { body: [106, 105, 104, 103], food: 111, dir: 1, queue: [], state: 'run', score: 0 }
}
export function steer(game, key) {
  const next = delta[key],
    last = game.queue.at(-1) ?? game.dir
  if (!next || Math.abs(last) === Math.abs(next) || game.queue.length >= 2) return
  game.queue.push(next)
}
export function tick(game) {
  if (game.state !== 'run') return
  game.dir = game.queue.shift() ?? game.dir
  const head = game.body[0],
    next = head + game.dir
  const eats = next === game.food
  if (
    next < 0 ||
    next >= cols * rows ||
    Math.abs((next % cols) - (head % cols)) > 1 ||
    game.body.slice(0, eats ? undefined : -1).includes(next)
  ) {
    game.state = 'over'
    return 'over'
  }
  game.body.unshift(next)
  if (!eats) {
    game.body.pop()
    return
  }
  game.score += 10
  const free = Array.from({ length: cols * rows }, (_, i) => i).filter(
    (i) => !game.body.includes(i),
  )
  if (!free.length) {
    game.state = 'won'
    return 'won'
  }
  game.food = free[Math.floor(Math.random() * free.length)]
  return 'eat'
}

const sounds = {
  run: [392, 523, 659, 784],
  eat: [880, 1320],
  turn: [370],
  pause: [587, 392],
  over: [392, 330, 262, 196, 98],
  won: [523, 659, 784, 1047, 1568],
}
function speaker() {
  let ctx
  return {
    play(id) {
      if (!window.AudioContext) return
      ctx ??= new AudioContext()
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      if (id === 'unlock') {
        // Two voices on a shared audio clock, with a longer final chord.
        const start = ctx.currentTime
        const note = (type, hz, beat, length, volume) => {
          const osc = ctx.createOscillator(),
            gain = ctx.createGain()
          const t = start + beat * 0.099,
            end = t + length * 0.099
          osc.type = type
          osc.frequency.value = hz
          gain.gain.setValueAtTime(0.0001, t)
          gain.gain.linearRampToValueAtTime(volume, t + 0.006)
          gain.gain.exponentialRampToValueAtTime(0.0001, end)
          osc.connect(gain).connect(ctx.destination)
          osc.start(t)
          osc.stop(end)
        }
        for (const [beat, hz, len] of [
          [0, 523, 1],
          [1, 659, 1],
          [2, 784, 2],
          [4, 659, 1],
          [5, 880, 1],
          [6, 988, 1],
          [7, 1175, 1],
          [8, 1047, 5],
        ])
          note('square', hz, beat, len, 0.048)
        for (const [beat, hz] of [
          [0, 131],
          [2, 196],
          [4, 220],
          [6, 247],
          [8, 262],
        ])
          note('triangle', hz, beat, beat === 8 ? 5 : 2, 0.095)
        return
      }
      const len = id === 'turn' ? 0.03 : id === 'over' ? 0.13 : 0.074
      sounds[id].forEach((hz, i) => {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain(),
          t = ctx.currentTime + len * i
        osc.type = 'square'
        osc.frequency.value = hz
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.exponentialRampToValueAtTime(id === 'turn' ? 0.018 : 0.055, t + 0.004)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
        osc.connect(gain).connect(ctx.destination)
        osc.start(t)
        osc.stop(t + len)
      })
    },
    close() {
      ctx?.close()
    },
  }
}
const glyphs = {
  S: '11111100001000011111000010000111111',
  N: '10001110011100110101100111001110001',
  A: '01110100011000111111100011000110001',
  K: '10001100101010011000101001001010001',
  E: '11111100001000011110100001000011111',
}
const dark = '#152e24',
  mid = '#386038',
  light = '#a6c657',
  bright = '#d4e878'
function paint(c, pixels, g, best, muted, es) {
  const box = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const type = (str, x, y, size, color = dark) => {
    c.font = '900 ' + size + 'px monospace'
    c.textAlign = 'center'
    c.fillStyle = color
    c.fillText(str, x, y, 575)
  }
  box(0, 0, 640, 432, light)
  box(0, 0, 640, 54, dark)
  type(String(g.score).padStart(4, '0'), 95, 41, 44, bright)
  type('HI ' + String(best).padStart(4, '0'), 486, 41, 40, bright)
  if (muted) type('X', 265, 40, 34, bright)
  box(14, 54, 612, 372, dark)
  box(20, 60, 600, 360, bright)
  for (let i = 0; i < 240; i++)
    box(34 + (i % cols) * 30, 74 + Math.floor(i / cols) * 30, 3, 3, light)
  const title = g.state === 'title'
  const body = title
    ? [155, 154, 153, 152, 151, 150, 130, 110, 109, 108, 107, 106, 105, 104, 124, 144]
    : g.body
  body.forEach((pos, i) => {
    const x = 20 + (pos % cols) * 30,
      y = 60 + Math.floor(pos / cols) * 30
    box(x, y, 29, 29, dark)
    if (i) box(x + 5, y + 5, 19, 19, mid)
    else {
      const d = title ? 1 : g.dir
      for (const side of [-1, 1])
        box(
          x + 11 + (Math.abs(d) === 1 ? d * 5 : side * 7),
          y + 11 + (Math.abs(d) === 1 ? side * 7 : Math.sign(d) * 5),
          6,
          6,
          bright,
        )
    }
  })
  const food = title ? 157 : g.food
  pixels(
    21 + (food % 20) * 30,
    61 + Math.floor(food / 20) * 30,
    ['0000100', '0001000', '0110110', '1111111', '1111111', '0111110', '0010100'],
    4,
    dark,
  )
  if (title) {
    for (const [i, char] of [...'SNAKE'].entries())
      pixels(88 + i * 96, 88, glyphs[char].match(/.{5}/g), 16, dark)
    type(es ? 'A  JUGAR' : 'A  PLAY', 320, 392, 48)
  } else if (g.state !== 'run') {
    box(70, 155, 500, 170, dark)
    type(
      g.state === 'pause' ? (es ? 'PAUSA' : 'PAUSED') : g.state === 'won' ? 'WIN!' : 'GAME OVER',
      320,
      226,
      64,
      bright,
    )
    type(
      g.state === 'pause' ? (es ? 'A  SEGUIR' : 'A  RESUME') : es ? 'A  REINTENTAR' : 'A  RETRY',
      320,
      289,
      39,
      light,
    )
  }
}

export function cartridge(wake) {
  let game = { ...round(), state: 'title' },
    best = 0,
    muted = false,
    timer = 0,
    revision = 0
  try {
    best = Number(localStorage.getItem('jk-snake')) || 0
  } catch {}
  const audio = speaker()
  function sound(id) {
    if (!muted) audio.play(id)
  }
  function render() {
    revision++
    wake()
  }
  function schedule() {
    clearTimeout(timer)
    timer = setTimeout(
      () => {
        const cue = tick(game)
        if (cue) sound(cue)
        if (game.score > best) {
          best = game.score
          try {
            localStorage.setItem('jk-snake', String(best))
          } catch {}
        }
        render()
        if (game.state === 'run') schedule()
      },
      Math.max(95, 232 - game.score * 0.8),
    )
  }
  function pause() {
    clearTimeout(timer)
    if (game.state === 'run') {
      game.state = 'pause'
      render()
    }
  }
  return {
    unlock() {
      sound('unlock')
      render()
    },
    get muted() {
      return muted
    },
    get state() {
      return game.state
    },
    slide(es) {
      return {
        key: 'snake' + revision + es,
        paint: (ctx, pixels) => paint(ctx, pixels, game, best, muted, es),
      }
    },
    pause,
    press(key) {
      if (key === 'select') {
        muted = !muted
        sound('eat')
      } else if (key === 'exit' || (key === 'b' && game.state !== 'run')) {
        pause()
        game = { ...round(), state: 'title' }
        render()
        return true
      } else if (key === 'a' || key === 'b' || key === 'start') {
        if (game.state === 'run') {
          pause()
          sound('pause')
        } else {
          if (game.state !== 'pause') game = round()
          game.state = 'run'
          sound('run')
          schedule()
        }
      } else if (game.state === 'run') {
        steer(game, key)
        sound('turn')
      }
      render()
    },
    dispose() {
      clearTimeout(timer)
      audio.close()
    },
  }
}
