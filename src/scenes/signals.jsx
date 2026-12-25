import { useState } from 'react'
import { Pic, useScene } from './kit'
import waves from './waves.json'

const W = 1000
const H = 420
const EDGE = 30
const reading = {
  tiktokshop: {
    es: [
      'TikTok Shop',
      'Sigue subiendo',
      'Crece desde hace semanas y sin un solo salto que lo explique todo. El radar la marca como despegue.',
    ],
    en: [
      'TikTok Shop',
      'Still rising',
      'It has been growing for weeks, with no single spike behind it. The radar marks it as taking off.',
    ],
  },
  browsergames: {
    es: [
      'Juegos de navegador',
      'Sube despacio',
      'El doble de conversación que en septiembre, repartida en muchas semanas.',
    ],
    en: [
      'Browser games',
      'A slow climb',
      'Twice the conversation there was in September, spread over many weeks.',
    ],
  },
  vibecoding: {
    es: [
      'Vibe coding',
      'En la cresta',
      'Todo el mundo habla de esto y ya no crece. Llegar ahora es llegar tarde.',
    ],
    en: [
      'Vibe coding',
      'At the crest',
      'Everyone is talking about it and it has stopped growing. Arriving now means arriving late.',
    ],
  },
  gta6: {
    es: [
      'GTA VI',
      'La cresta ya pasó',
      'Explotó en noviembre y lleva cuatro semanas bajando. Bluesky deja de contar en 10.000 menciones, así que el pico real fue más alto.',
    ],
    en: [
      'GTA VI',
      'Past the crest',
      'It exploded in November and has fallen for four weeks. Bluesky stops counting at 10,000 mentions, so the real peak was higher.',
    ],
  },
  postquantum: {
    es: [
      'Seguridad poscuántica',
      'Fue una noticia',
      'Catorce veces más menciones en una semana, y la caída llegó enseguida. Eso no es una ola.',
    ],
    en: [
      'Post-quantum security',
      'It was a news story',
      'Fourteen times more mentions in one week, and the drop came right after. That is not a wave.',
    ],
  },
}
function curve(values, top) {
  const at = values.map((v, i) => [
    EDGE + (i / (values.length - 1)) * (W - 2 * EDGE),
    H - 12 - (v / top) * (H - 70),
  ])
  let d = `M0,${at[0][1]} L${at[0].join()}`
  for (let i = 1; i < at.length; i++) {
    const mid = (at[i - 1][0] + at[i][0]) / 2
    d += ` C${mid},${at[i - 1][1]} ${mid},${at[i][1]} ${at[i].join()}`
  }
  d += ` L${W},${at.at(-1)[1]}`
  return { d, at }
}
export function Radar() {
  const { es } = useScene()
  const t = (a, b) => (es ? a : b)
  const [id, watch] = useState('tiktokshop')
  const [week, point] = useState(15)
  const topic = waves.topics.find((x) => x.id === id)
  const top = Math.max(...topic.values)
  const { d, at } = curve(topic.values, top)
  const [, verdict, why] = reading[id][es ? 'es' : 'en']
  const format = (n) => n.toLocaleString(es ? 'es-CO' : 'en-US')
  const date = (i) =>
    new Date(waves.weeks[i] + 'T12:00:00Z').toLocaleDateString(es ? 'es-CO' : 'en-US', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    })
  return (
    <div className='rad'>
      <section className='radSea'>
        <h1>{t('¿Qué ola vale la pena?', 'Which wave is worth catching?')}</h1>
        <div className='radTopics' role='group' aria-label={t('Tema', 'Topic')}>
          {Object.keys(reading).map((key) => (
            <button key={key} aria-pressed={key === id} onClick={() => watch(key)}>
              {reading[key][es ? 'es' : 'en'][0]}
            </button>
          ))}
        </div>
        <div className='radWave'>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio='none'
            aria-hidden='true'
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              point(
                Math.max(
                  0,
                  Math.min(
                    15,
                    Math.round(
                      (((e.clientX - r.left) / r.width) * W - EDGE) / ((W - 2 * EDGE) / 15),
                    ),
                  ),
                ),
              )
            }}
          >
            <path
              className='radBack'
              style={{ d: `path("${d} L${W},${H} L0,${H} Z")` }}
              d={`${d} L${W},${H} L0,${H} Z`}
            />
            <path
              className='radLine'
              style={{ d: `path("${d}")` }}
              d={d}
              vectorEffect='non-scaling-stroke'
            />
          </svg>
          <i style={{ left: (at[week][0] / W) * 100 + '%', top: (at[week][1] / H) * 100 + '%' }} />
        </div>
        <div className='radRead'>
          <label>
            <input
              type='range'
              min='0'
              max='15'
              value={week}
              onChange={(e) => point(+e.target.value)}
              aria-label={t('Semana', 'Week')}
              aria-valuetext={date(week) + ', ' + format(topic.values[week])}
            />
          </label>
          <p>
            {t('Semana del', 'Week of')} {date(week)}: <strong>{format(topic.values[week])}</strong>{' '}
            {t('menciones en Hacker News y Bluesky', 'mentions on Hacker News and Bluesky')}
          </p>
        </div>
        <div className='radVerdict' aria-live='polite'>
          <h2>{verdict}</h2>
          <p>{why}</p>
        </div>
      </section>
      <section className='radHow'>
        <p>
          {t(
            'Radar de Olas vigila 53 temas de los que ya habla la gente técnica y creativa, y los compara con lo que publica la prensa en Colombia. Busca el momento en que algo crece, alguien ya paga por eso y todavía queda espacio.',
            'Radar de Olas watches 53 topics that technical and creative people already discuss and compares them with what the press covers in Colombia. It looks for the moment when something is growing, someone is already paying for it, and there is still room.',
          )}
        </p>
        <Pic
          n='hoy'
          width={1600}
          height={575}
          alt={t('El tablero del radar', 'The radar dashboard')}
        />
        <h2>{t('También se pone nota', 'It grades itself, too')}</h2>
        <p>
          {t(
            'Cada apuesta queda escrita con su predicción el día que sale, y se revisa a los 30, 60 y 90 días. Los aciertos y los errores quedan en el mismo tablero. Las gráficas de arriba usan datos reales del 25 de diciembre de 2026.',
            'Every bet is written down with its prediction on the day it comes out, then checked after 30, 60 and 90 days. Hits and misses stay on the same dashboard. The charts above use real data from December 25, 2026.',
          )}
        </p>
      </section>
    </div>
  )
}

const flood = Array.from({ length: 900 }, (_, i) => (i * 7919 + 31 * i * i) % 10).join('')
export function Tree3() {
  const { es } = useScene()
  const t = (a, b) => (es ? a : b)
  const [colors, set] = useState(1)
  return (
    <div className='tree' data-colors={colors}>
      <section className='treePlay'>
        {colors === 3 && (
          <div className='treeFlood' aria-hidden='true'>
            {flood}
          </div>
        )}
        <h1>{t('¿Cuántos colores de semilla?', 'How many seed colors?')}</h1>
        <div className='treeSeeds' role='group' aria-label={t('Colores', 'Colors')}>
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              aria-pressed={colors === n}
              onClick={() => set(n)}
              aria-label={String(n)}
            >
              {Array.from({ length: n }, (_, i) => (
                <i key={i} />
              ))}
            </button>
          ))}
        </div>
        <p className='treeResult' aria-live='polite'>
          <span>TREE({colors}) =</span>
          <strong>{colors === 1 ? 1 : colors === 2 ? 3 : t('no cabe', 'won’t fit')}</strong>
        </p>
        <p className='treeWhy'>
          {colors === 1
            ? t(
                'Plantas un árbol y se acaba la partida.',
                'You plant one tree and the game is over.',
              )
            : colors === 2
              ? t(
                  'Con un color más, la partida dura tres turnos.',
                  'With one more color, the game lasts three turns.',
                )
              : t(
                  'Es un número finito, pero no cabe en esta página ni en el universo.',
                  'It is a finite number, but it won’t fit on this page or in the universe.',
                )}
        </p>
      </section>
      <section className='treeText'>
        <h2>{t('Dos reglas', 'Two rules')}</h2>
        <p>
          {t(
            'En el turno n puedes plantar un árbol de hasta n semillas. Y ningún árbol puede esconder dentro a uno anterior. Eso es todo el juego.',
            'On turn n you may plant a tree with up to n seeds. And no tree may hide an earlier one inside it. That is the whole game.',
          )}
        </p>
      </section>
      <Pic n='reglas' alt={t('Las semillas y las ramas', 'Seeds and branches')} />
      <section className='treeText'>
        <h2>{t('El bosque crece mientras bajas', 'The forest grows as you scroll')}</h2>
        <p>
          {t(
            'La página lleva de uno, a tres, a un bosque de 7.532 árboles de una partida real, comprobada par a par por el código. Después se aleja por el gúgol y el número de Graham, y al final te deja plantar.',
            'The page goes from one, to three, to a forest of 7,532 trees from a real game, checked pair by pair by the code. Then it pulls back past the googol and Graham’s number, and finally lets you plant your own.',
          )}
        </p>
      </section>
      <div className='treeRow'>
        <Pic n='uno' alt='TREE(1) = 1' />
        <Pic n='dos' alt='TREE(2) = 3' />
        <Pic n='tres' alt='TREE(3)' />
      </div>
      <Pic n='escala' alt={t('La escala de los números grandes', 'The scale of large numbers')} />
      <div className='treeRow two'>
        <Pic n='finito' alt={t('La partida termina', 'The game ends')} />
        <Pic n='portada' alt='TREE(3)' />
      </div>
    </div>
  )
}
