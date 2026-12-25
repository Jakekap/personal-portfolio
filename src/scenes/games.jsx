import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Pic, useProgress, useScene } from './kit'

export function Where() {
  const { es, m, paused } = useScene()
  const t = (a, b) => (es ? a : b)
  const track = useRef()
  const [at, set] = useState(0)
  const w = 'whereismymind_0'
  const level = [
    [
      '12',
      t(
        'Un leñador se despierta junto a una torre en ruinas.',
        'A lumberjack wakes up beside a ruined tower.',
      ),
      5,
      0,
    ],
    ['13', t('Presiona [espacio] para saltar', 'Press [space] to jump'), 5, 0],
    ['01', t('La cerveza cura. Los carteles ayudan.', 'Beer heals. Signs help.'), 5, 0],
    ['02', t('El rojo no quiere ser tu amigo.', 'The red one does not want to be friends.'), 4, 0],
    ['03', t('El verde tampoco.', 'Neither does the green one.'), 4, 0],
    ['04', t('Hay una llave debajo del bosque.', 'There is a key under the forest.'), 2, 0],
    [
      '06',
      t(
        '«Tengo mucha hambre, tráeme [El Gran Chuletón] y te dejaré pasar»',
        '“I’m starving. Bring me [The Great Steak] and I’ll let you through”',
      ),
      3,
      3,
    ],
    ['07', t('Abajo también hay abejas.', 'There are bees down here, too.'), 1, 3],
    ['08', t('«Deja que las llamas te consuman…»', '“Let the flames consume you…”'), 4, 3],
    ['09', t('Subir es la parte fácil.', 'Climbing is the easy part.'), 3, 1],
    ['05', t('Algo explota al otro lado.', 'Something explodes on the other side.'), 2, 3],
    ['10', t('Un salto a oscuras.', 'A leap in the dark.'), 4, 7],
    ['11', t('Gracias por jugar.', 'Thanks for playing.'), 5, 7],
  ].filter(([n]) => m(w + n))
  const go = (i) => {
    const el = track.current
    const next = Math.max(0, Math.min(level.length - 1, i))
    el.scrollTo({ left: el.clientWidth * next, behavior: paused ? 'instant' : 'smooth' })
  }
  if (!level.length) return null
  const [, text, hearts, beers] = level[Math.min(at, level.length - 1)]
  return (
    <div className='wim'>
      <section className='wimGame'>
        <h1>Where Is My Mind</h1>
        <div className='wimHud'>
          <span aria-label={t('Vida', 'Health') + ' ' + hearts + '/5'}>
            {Array.from({ length: 5 }, (_, i) => (
              <i key={i} className={i < hearts ? 'full' : ''} />
            ))}
          </span>
          <span>
            {t('Cervezas', 'Beers')} {beers}
          </span>
        </div>
        <div
          className='wimTrack'
          ref={track}
          tabIndex={0}
          role='group'
          aria-label={t('Nivel', 'Level')}
          onScroll={(e) =>
            set(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
          }
          onKeyDown={(e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
            e.preventDefault()
            go(at + (e.key === 'ArrowRight' ? 1 : -1))
          }}
        >
          {level.map(([n, label], i) => (
            <Pic key={n} n={w + n} alt={label} eager={i < 2} />
          ))}
        </div>
        <div className='wimBox'>
          <p aria-live='polite'>{text}</p>
          <div>
            <button onClick={() => go(at - 1)} disabled={!at} aria-label={t('Atrás', 'Back')}>
              <ArrowLeft />
            </button>
            <button
              onClick={() => go(at + 1)}
              disabled={at === level.length - 1}
              aria-label={t('Avanzar', 'Forward')}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export function Invacion() {
  const { es, paused } = useScene()
  const t = (a, b) => (es ? a : b)
  const [left, tick] = useState(78)
  const [on, start] = useState(false)
  useEffect(() => {
    if (!on || paused) return
    const timer = setInterval(() => tick((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [on, paused])
  const clock = '0' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
  return (
    <div className='inv' data-on={on}>
      <section className='invOpen'>
        <Pic n='lainvacion_005' plain eager />
        <div>
          <h1>
            {t('Busca la forma de activar el generador', 'Find a way to start the generator')}
          </h1>
          <button onClick={() => start(true)} disabled={on}>
            {on
              ? t('Generador activado', 'Generator running')
              : t('Activar generador', 'Start generator')}
          </button>
        </div>
      </section>
      <div className='invClock' role='timer'>
        {clock}
        <span>
          {on
            ? left
              ? t('Aguanta', 'Hold on')
              : t('Lo lograste', 'You made it')
            : t('En espera', 'Standing by')}
        </span>
      </div>
      <section className='invLog'>
        <figure>
          <Pic n='lainvacion_001' alt={t('El generador apagado', 'The generator, offline')} />
          <figcaption>
            {t(
              'El generador está en el centro de la nave. Para llegar hay que cruzar los pasillos.',
              'The generator sits at the center of the ship. Getting there means crossing the corridors.',
            )}
          </figcaption>
        </figure>
        <figure>
          <Pic n='lainvacion_002' alt={t('Primera oleada', 'First wave')} />
          <figcaption>
            {t(
              'Al encenderlo empieza la cuenta atrás y salen los primeros.',
              'Starting it sets off the countdown, and the first ones come out.',
            )}
          </figcaption>
        </figure>
        <figure>
          <Pic n='lainvacion_003' alt={t('La sala en llamas', 'The room on fire')} />
          <figcaption>
            {t(
              'Tres clases de alienígenas, y cada vez menos sitio donde pararse.',
              'Three kinds of aliens, and less and less room to stand.',
            )}
          </figcaption>
        </figure>
        <figure>
          <Pic n='lainvacion_004' alt={t('Defensa desde arriba', 'Defending from above')} />
          <figcaption>
            {t(
              'Desde la pasarela se ve todo. También te ven a ti.',
              'You can see everything from the walkway. They can see you, too.',
            )}
          </figcaption>
        </figure>
      </section>
      <Pic
        n='lainvacion_006'
        className='invEnd'
        alt={t('Pantalla de victoria', 'Victory screen')}
      />
    </div>
  )
}

export function Anubis() {
  const { es } = useScene()
  const t = (a, b) => (es ? a : b)
  const k = useProgress()
  return (
    <div className='anu' style={{ '--k': k }}>
      <div className='anuDog' aria-hidden='true'>
        <Pic n='props_002' plain eager width={128} height={96} />
      </div>
      <section className='anuGate'>
        <Pic n='anubisImages_001' eager alt={t('Sala de las estatuas', 'Hall of statues')} />
        <h1>{t('Sigue al chacal', 'Follow the jackal')}</h1>
        <p>
          {t(
            'Anubis Redemption es un templo por piezas. Columnas, dioses y trampas encajan entre sí para armar cada sala del juego.',
            'Anubis Redemption is a temple in pieces. Columns, gods and traps fit together to build every room of the game.',
          )}
        </p>
      </section>
      <section className='anuRoom'>
        <div>
          <Pic n='props_001' alt={t('El chacal camina', 'The jackal walks')} />
          <Pic n='props_003' alt={t('El chacal espera', 'The jackal waits')} />
        </div>
        <h2>{t('El guía', 'The guide')}</h2>
        <p>
          {t(
            'Camina, corre y espera a que lo alcances.',
            'It walks, runs and waits for you to catch up.',
          )}
        </p>
      </section>
      <section className='anuRoom'>
        <div>
          <Pic n='props_004' alt={t('Escarabajo', 'Scarab')} />
          <Pic n='props_005' alt={t('Moneda de Anubis', 'Anubis coin')} />
        </div>
        <h2>{t('El tesoro', 'The treasure')}</h2>
        <p>
          {t(
            'Un escarabajo de turquesa y una moneda con la cara del dios.',
            'A turquoise scarab and a coin with the god’s face on it.',
          )}
        </p>
      </section>
      <section className='anuRoom'>
        <div>
          <Pic n='tiles_001' alt={t('Anubis sostiene el techo', 'Anubis holds up the ceiling')} />
          <Pic n='tiles_002' alt={t('Altar de vasijas', 'Vessel altar')} />
        </div>
        <h2>{t('Lo que sostiene el techo', 'What holds up the ceiling')}</h2>
        <p>
          {t(
            'Las plataformas descansan sobre el dios o sobre sus vasijas.',
            'Platforms rest on the god or on his vessels.',
          )}
        </p>
      </section>
      <Pic n='anubisImages_002' className='anuHall' alt={t('Sala de los tronos', 'Throne hall')} />
      <Pic n='tiles_004' className='anuBricks' alt={t('Muro del templo', 'Temple wall')} />
      <Pic n='tiles_003' className='anuLava' alt={t('Lava', 'Lava')} />
    </div>
  )
}

export function Bilbo() {
  const { es, m } = useScene()
  const t = (a, b) => (es ? a : b)
  const [year, age] = useState(0)
  const houses = ['props_003', 'props_004', 'props_005']
  houses.forEach(m)
  const now = [
    t('Recién pintada', 'Freshly painted'),
    t('El bosque entra por la ventana', 'The forest comes in through the window'),
    t('Queda la mitad', 'Half of it is left'),
  ]
  return (
    <div className='bil' data-year={year}>
      <section className='bilHouse'>
        <h1>{t('El plan de Bilbo empieza en casa', 'Bilbo’s plan starts at home')}</h1>
        <Pic n={houses[year]} key={year} plain eager width={480} height={520} alt={now[year]} />
        <div className='bilGround'>
          <label>
            <span aria-live='polite'>{now[year]}</span>
            <input
              type='range'
              min='0'
              max='2'
              value={year}
              onChange={(e) => age(+e.target.value)}
              aria-label={t('Paso del tiempo', 'Passage of time')}
              aria-valuetext={now[year]}
            />
          </label>
        </div>
      </section>
      <section className='bilWorld'>
        <Pic n='bilboImages_001' alt={t('El árbol', 'The tree')} />
        <p>
          {t('Arriba, monedas, nubes y un árbol enorme.', 'Up top: coins, clouds and a huge tree.')}
        </p>
      </section>
      <section className='bilWorld down'>
        <Pic n='bilboImages_002' alt={t('La mina', 'The mine')} />
        <p>
          {t(
            'Debajo del pasto, una mina con cajas y cristales.',
            'Under the grass, a mine full of crates and crystals.',
          )}
        </p>
      </section>
      <section className='bilWorld'>
        <Pic n='bilboImages_003' alt={t('El tren', 'The train')} />
        <p>{t('Y al final, un tren.', 'And at the end, a train.')}</p>
      </section>
      <section className='bilKit'>
        <h2>{t('Todo sale de esta caja', 'Everything comes out of this box')}</h2>
        <div>
          {[
            'props_001',
            'props_002',
            'props_006',
            'tiles_001',
            'tiles_002',
            'tiles_003',
            'tiles_004',
            'tiles_005',
          ].map((n, i) => (
            <Pic key={n} n={n} alt={t('Pieza ', 'Piece ') + (i + 1)} width={300} height={300} />
          ))}
        </div>
      </section>
    </div>
  )
}
