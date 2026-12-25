import { useEffect, useRef, useState } from 'react'
import { Loop, Pic, useScene } from './kit'
import { lite } from '../device'

// Eight animated specimens per sheet, four across.
const species = [
  [
    'especies-1',
    'Warrior',
    'Praetorian',
    'Runner',
    'Spitter',
    'Matriarch',
    'Crusher',
    'Predalien',
    'Ultramorph',
  ],
  [
    'especies-2',
    'Bat',
    'Boiler',
    'Pantheramorph',
    'Myceliomorph',
    'Belugamorph',
    'Deacon',
    'Dracomorph',
    'Aethon',
  ],
].flatMap(([sheet, ...names]) => names.map((name, cell) => ({ sheet, name, cell })))

export function Avp() {
  const { es, m } = useScene()
  const t = (a, b) => (es ? a : b)
  const [target, lock] = useState(0)
  m('especies-1')
  m('especies-2')
  const on = species[target]
  const rooms = [
    ['nave', t('La entrada', 'The entrance')],
    ['huevos', t('La bodega de huevos', 'The egg hold')],
    ['colmena', t('La colmena', 'The hive')],
    ['sala', t('El mapa estelar', 'The star map')],
    ['cabina', t('La cabina', 'The cockpit')],
  ]
  return (
    <div className='avp'>
      <section className='avpTracker'>
        <div className='avpScope'>
          <i className='avpSweep' />
          {species.map((s, i) => {
            const angle = ((14 + (i * 152) / 15) * Math.PI) / 180
            const reach = 34 + ((i * 37) % 53)
            return (
              <button
                key={s.name}
                aria-pressed={i === target}
                aria-label={s.name}
                title={s.name}
                onClick={() => lock(i)}
                style={{
                  left: 50 - (Math.cos(angle) * reach) / 2 + '%',
                  bottom: Math.sin(angle) * reach + '%',
                }}
              />
            )
          })}
        </div>
        <div className='avpTarget'>
          <h1>{t('Se está moviendo algo', 'Something is moving')}</h1>
          <div className='avpCell'>
            <Loop
              wide
              n={on.sheet}
              label={on.name}
              key={on.sheet}
              style={{
                left: -(on.cell % 4) * 100 + '%',
                top: -(Math.floor(on.cell / 4) * 115 + 15) + '%',
              }}
            />
          </div>
          <p>
            <strong aria-live='polite'>{on.name}</strong>
            {t(
              'Toca un punto del rastreador para identificarlo. El mod tiene 47 criaturas.',
              'Tap a blip on the tracker to identify it. The mod has 47 creatures.',
            )}
          </p>
        </div>
      </section>
      <section className='avpBrief'>
        <h2>{t('El mod se quedó en la 1.12.2', 'The mod was left on 1.12.2')}</h2>
        <p>
          {t(
            'AliensVsPredator se quedó en una versión de Minecraft de 2017. Lo porté a la 26.4.1 con sus 205 bloques, 189 objetos y 47 criaturas, y después seguí: xenomorfos que acechan y cazan en grupo, sangre ácida que corroe el arma con la que disparas y seis armas de fuego rehechas pieza por pieza.',
            'AliensVsPredator was left behind on a 2017 version of Minecraft. I ported it to 26.4.1 with its 205 blocks, 189 items and 47 creatures, then kept going: xenomorphs that stalk and hunt in packs, acid blood that corrodes the gun you fired, and six firearms rebuilt piece by piece.',
          )}
        </p>
      </section>
      <Pic
        n='avp_76'
        className='avpBig'
        width={1280}
        height={720}
        alt={t('Dron xenomorfo dentro del juego', 'Xenomorph drone in game')}
      />
      <section className='avpBrief'>
        <h2>{t('La nave que nunca aparecía', 'The ship that never spawned')}</h2>
        <p>
          {t(
            'El mod original traía los planos completos de la nave Derelict, pero su generador estaba vacío. Ahora aterriza en Acheron, con huevos en la bodega y una colmena en el pasillo derecho.',
            'The original mod shipped complete blueprints for the Derelict, but its generator was empty. Now it lands on Acheron, with eggs in the hold and a hive down the right-hand corridor.',
          )}
        </p>
      </section>
      <div
        className='avpRooms'
        tabIndex={0}
        role='group'
        aria-label={t('Salas de la nave', 'Ship rooms')}
      >
        {rooms.map(([n, label]) => (
          <figure key={n}>
            <Pic n={n} alt={label} width={1280} height={620} />
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
      <section className='avpBrief'>
        <h2>{t('Cómo se mueve cada uno', 'How each one moves')}</h2>
        <p>
          {t(
            'Las animaciones y los golpes son nuevos y cambian según la especie. Antes de entrar al juego se revisan en un visor propio.',
            'The animations and attacks are new and differ by species. They are reviewed in a custom viewer before going into the game.',
          )}
        </p>
      </section>
      <div className='avpAnim'>
        <Loop wide n='drone-animado' label={t('Animaciones del dron', 'Drone animations')} />
        <Loop wide n='yautja-warrior' label={t('Animaciones del yautja', 'Yautja animations')} />
      </div>
      <div className='avpPair'>
        <Pic
          n='avp_68'
          width={1280}
          height={720}
          alt={t('Un dron, de frente', 'A drone, head-on')}
        />
        <Pic
          n='avp_26'
          width={1280}
          height={720}
          alt={t('El cielo de Acheron', 'The sky over Acheron')}
        />
      </div>
      <p className='avpCredit'>
        {t(
          'Port no oficial, hecho por gusto. El mod original es de Ri5ux y Cybercat5555. 155 pruebas automáticas corren dentro del juego.',
          'An unofficial port, made for fun. The original mod is by Ri5ux and Cybercat5555. 155 automated tests run inside the game.',
        )}
      </p>
    </div>
  )
}

// Dots drift until the lights go out, then gather into the star of Bethlehem.
function Star({ lit, wishes, paused }) {
  const canvas = useRef()
  const state = useRef({ lit, wishes })
  const wake = useRef(() => {})
  useEffect(() => {
    state.current = { lit, wishes }
    wake.current()
  }, [lit, wishes])
  useEffect(() => {
    const el = canvas.current
    const c = el.getContext('2d')
    const count = lite() ? 480 : 900
    let w, h, frame
    const dots = Array.from({ length: count }, (_, i) => {
      const ray = i % 8
      const angle = (ray * Math.PI) / 4 - Math.PI / 2
      const length = ray % 2 ? 0.34 : ray === 4 ? 1.5 : 0.85
      const u = ((i * 0.618) % 1) ** 1.7
      const side = (((i * 0.377) % 1) - 0.5) * 0.17 * (1 - u)
      return {
        tx: Math.cos(angle) * u * length - Math.sin(angle) * side,
        ty: Math.sin(angle) * u * length + Math.cos(angle) * side,
        fx: (i * 0.7548) % 1,
        fy: (i * 0.5698) % 1,
        k: paused && lit === false ? 1 : 0,
        s: 1.2 + ((i * 0.31) % 1) * 2,
      }
    })
    function paint(now = 0) {
      const { lit, wishes } = state.current
      c.clearRect(0, 0, w, h)
      c.globalCompositeOperation = 'lighter'
      const size = Math.min(w, h) * 0.24
      dots.forEach((d, i) => {
        d.k = paused ? (lit ? 0 : 1) : d.k + ((lit ? 0 : 1) - d.k) * (0.014 + (i % 9) * 0.003)
        const x0 = d.fx * w + Math.sin(now / 4000 + i) * 18
        const y0 = d.fy * h + Math.cos(now / 5000 + i) * 18
        const x = x0 + (w * 0.5 + d.tx * size - x0) * d.k
        const y = y0 + (h * 0.32 + d.ty * size - y0) * d.k
        c.globalAlpha = lit ? 0.12 : 0.35 + 0.5 * Math.abs(Math.sin(now / 900 + i * 1.7))
        c.fillStyle = i % 5 ? '#ffd98f' : '#fff7e0'
        c.fillRect(x, y, d.s, d.s)
      })
      c.globalAlpha = 1
      wishes.forEach((at, i) => {
        const k = paused ? 1 : Math.min(1, (now - at) / 4200)
        const ease = 1 - (1 - k) ** 3
        const x = w * (0.5 + Math.sin(i * 2.4 + 1) * 0.36 * ease)
        const y = h * (0.86 - ease * (0.6 + ((i * 0.37) % 0.18)))
        const glow = c.createRadialGradient(x, y, 0, x, y, 22)
        glow.addColorStop(0, '#fff6dc')
        glow.addColorStop(0.2, '#ffc766aa')
        glow.addColorStop(1, '#ffc76600')
        c.fillStyle = glow
        c.fillRect(x - 22, y - 22, 44, 44)
      })
    }
    function loop(now) {
      paint(now)
      frame = requestAnimationFrame(loop)
    }
    function resize() {
      w = el.clientWidth
      h = el.clientHeight
      const d = lite() ? 1 : Math.min(devicePixelRatio, 1.5)
      el.width = w * d
      el.height = h * d
      c.setTransform(d, 0, 0, d, 0, 0)
      if (paused) paint(performance.now())
    }
    const sizes = new ResizeObserver(resize)
    sizes.observe(el)
    resize()
    let seen
    if (paused) wake.current = () => paint(performance.now())
    else {
      seen = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame)
        if (entry.isIntersecting) frame = requestAnimationFrame(loop)
      })
      seen.observe(el)
    }
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      seen?.disconnect()
      wake.current = () => {}
    }
  }, [paused])
  return <canvas ref={canvas} aria-hidden='true' />
}
export function Novena() {
  const { es, paused } = useScene()
  const t = (a, b) => (es ? a : b)
  const [lit, light] = useState(true)
  const [wishes, send] = useState([])
  return (
    <div className='nov' data-lit={lit}>
      <section className='novSky'>
        <Star lit={lit} wishes={wishes} paused={paused} />
        <div className='novWords'>
          {lit ? (
            <>
              <h1>{t('Apaguen las luces de la sala', 'Turn off the living room lights')}</h1>
              <button onClick={() => light(false)}>{t('Apagar la luz', 'Lights off')}</button>
            </>
          ) : (
            <>
              <h1>{t('La noche de las luces', 'The night of lights')}</h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!e.currentTarget.wish.value.trim()) return
                  e.currentTarget.reset()
                  send((all) => [...all.slice(-11), performance.now()])
                }}
              >
                <label htmlFor='novWish'>{t('Pide un deseo', 'Make a wish')}</label>
                <input id='novWish' name='wish' maxLength={80} autoComplete='off' />
                <button>{t('Enviar al cielo', 'Send it to the sky')}</button>
              </form>
              <p aria-live='polite'>
                {wishes.length
                  ? t('Tu deseo ya es una estrella.', 'Your wish is a star now.')
                  : t('No se guarda ni se envía a nadie.', 'It isn’t saved or sent to anyone.')}
              </p>
            </>
          )}
        </div>
      </section>
      <section className='novStory'>
        <p>
          {t(
            'En Colombia, las familias rezan la novena de aguinaldos las nueve noches antes de Navidad. Para la última hice esto: el televisor cuenta la historia con dibujos de luz y cada persona participa desde su celular.',
            'In Colombia, families pray the novena on the nine nights before Christmas. For the last one I made this: the TV tells the story in drawings made of light, and everyone joins in from their phone.',
          )}
        </p>
      </section>
      <Pic
        n='nacimiento'
        className='novFull'
        alt={t(
          'El nacimiento, dibujado con puntos de luz',
          'The nativity, drawn with points of light',
        )}
      />
      <section className='novTrio'>
        <Pic n='angel' alt={t('El ángel del día noveno', 'The angel of the ninth day')} />
        <Pic n='reyes' alt={t('Los Reyes Magos', 'The Three Kings')} />
        <Pic n='flor' alt={t('Gozos, el lirio', 'The joys, the lily')} />
        <Pic n='sol' alt={t('Gozos, el sol de Oriente', 'The joys, the eastern sun')} />
      </section>
      <section className='novStory'>
        <h2>{t('Después del rezo', 'After the prayers')}</h2>
        <p>
          {t(
            'Hay un paseo en 3D por el pesebre, nueve villancicos con la letra que se va pintando y trece juegos para toda la sala. Quien se conecta enciende un farol, y los deseos que escribe suben por la pantalla.',
            'There is a 3D walk through the nativity scene, nine carols with lyrics that fill in as you sing, and thirteen games for the whole room. Whoever connects lights a lantern, and the wishes they type rise up the screen.',
          )}
        </p>
      </section>
      <Pic
        n='pesebre'
        className='novFull'
        alt={t('Paseo por el pesebre', 'Walk through the nativity scene')}
      />
      <section className='novPair'>
        <Pic n='menu' alt={t('Menú del televisor', 'TV menu')} />
        <Pic n='juegos' alt={t('Los trece juegos', 'The thirteen games')} />
      </section>
      <section className='novStory'>
        <p>
          {t(
            'Todo corre en un computador de la casa, sin internet. Se entra escaneando un código QR.',
            'It all runs on a computer at home, with no internet. You join by scanning a QR code.',
          )}
        </p>
      </section>
      <Pic n='navidad' className='novFull' alt='Feliz Navidad' />
    </div>
  )
}
