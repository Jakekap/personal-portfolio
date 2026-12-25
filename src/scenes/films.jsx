import { useEffect, useRef, useState } from 'react'
import { Loop, Out, Pic, useScene } from './kit'
import credits from './credits.json'

const episodes = [
  {
    id: '017',
    en: ['Monster under the bed', 'every kid has a monster under the bed. Mine is scared of me.'],
    es: [
      'El monstruo de la cama',
      'cada niño tiene un monstruo bajo la cama. El mío me tiene miedo.',
    ],
  },
  {
    id: '021',
    en: ['The Sea of Lost Things', 'everything you lose falls into a sea under the town.'],
    es: ['El mar de las cosas perdidas', 'todo lo que pierdes cae a un mar debajo del pueblo.'],
  },
  {
    id: '025',
    en: ['Grandpa Has 30 Seconds', 'the dead come back to visit. For thirty seconds a year.'],
    es: ['El abuelo tiene 30 segundos', 'los muertos vuelven de visita. Treinta segundos al año.'],
  },
  {
    id: '027',
    en: ['The Last Slice', 'whoever is holding the last slice when the timer dings, eats it.'],
    es: ['La última porción', 'quien tenga la última porción cuando suene el reloj, se la come.'],
  },
  {
    id: '031',
    en: ['The Planet Has Hiccups', 'the Earth has hiccups. At number 1,000 we all go to space.'],
    es: [
      'El planeta tiene hipo',
      'la Tierra tiene hipo. En el número 1.000 nos vamos todos al espacio.',
    ],
  },
  {
    id: '037',
    en: [
      '999 Chairs',
      'whoever is left without a chair on New Year’s Eve spends a year as a garden gnome.',
    ],
    es: ['999 sillas', 'quien se quede sin silla en Año Nuevo pasa un año como gnomo de jardín.'],
  },
]
export function Brick() {
  const { es, m } = useScene()
  const t = (a, b) => (es ? a : b)
  const [channel, tune] = useState(es ? 'es' : 'en')
  const [i, pick] = useState(5)
  const list = episodes.filter((e) => m('ep' + e.id))
  for (const e of episodes) {
    m('ep' + e.id + '_en')
    m('ep' + e.id + '_es')
    m('ep' + e.id + '-es')
  }
  const ep = list[i] || list[0]
  if (!ep) return null
  const [title, rule] = ep[channel]
  return (
    <div className={'brick ' + channel}>
      <div className='brickSwitch' role='group' aria-label={t('Canal', 'Channel')}>
        <button aria-pressed={channel === 'en'} onClick={() => tune('en')}>
          Hold My Brick
        </button>
        <button aria-pressed={channel === 'es'} onClick={() => tune('es')}>
          Mira mi Bloque
        </button>
      </div>
      <section className='brickSet'>
        <div className='brickPhone'>
          <Loop
            n={'ep' + ep.id + (channel === 'es' ? '-es' : '')}
            label={title}
            key={ep.id + channel}
          />
        </div>
        <div className='brickRule' lang={channel}>
          <h1>
            {channel === 'es' ? 'En este mundo, ' : 'In this world, '}
            {rule}
          </h1>
          <Pic
            n={'ep' + ep.id + '_' + channel}
            alt={title}
            key={ep.id + channel}
            width={960}
            height={540}
          />
        </div>
      </section>
      <div className='brickPicker' role='group' aria-label={t('Episodio', 'Episode')}>
        {list.map((e, n) => (
          <button key={e.id} aria-pressed={ep === e} onClick={() => pick(n)}>
            {e[channel][0]}
          </button>
        ))}
      </div>
      <section className='brickAbout'>
        <h2>{t('Una regla absurda por episodio', 'One absurd rule per episode')}</h2>
        <p>
          {t(
            'Son cortos verticales de terror y humor que pasan en Crookhollow, un pueblo de juguete. Cada episodio cambia una sola regla del mundo y la lleva hasta el final. Hay 31 terminados, y desde el 16 cada uno se hace dos veces: en inglés para Hold My Brick Stories y en español para Mira mi Bloque.',
            'These are vertical horror-comedy shorts set in Crookhollow, a toy town. Each episode changes one rule of the world and follows it all the way through. There are 31 finished episodes, and from number 16 on each is made twice: in English for Hold My Brick Stories and in Spanish for Mira mi Bloque.',
          )}
        </p>
        <p>
          {t(
            'Los planos se animan en Blender, Three.js los reproduce, Remotion los monta y un modelo de voz local interpreta a los personajes.',
            'Shots are animated in Blender, played back in Three.js, edited in Remotion and voiced by a local speech model.',
          )}
        </p>
        <div className='brickLinks'>
          <Out href='https://www.youtube.com/@HoldMyBrickStories'>Hold My Brick Stories</Out>
          <Out href='https://www.youtube.com/@MiramiBloque'>Mira mi Bloque</Out>
        </div>
      </section>
    </div>
  )
}

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
// Same recipe as the films: fewer pixels, ordered dithering, 15-bit color.
function Filter({ n, label }) {
  const { m, es } = useScene()
  const src = m(n)
  const canvas = useRef()
  const picture = useRef()
  const [level, set] = useState(3)
  const [ready, load] = useState(false)
  useEffect(() => {
    if (!src) return
    const img = new Image()
    img.onload = () => {
      picture.current = img
      load(true)
    }
    img.src = src
    return () => (img.onload = null)
  }, [src])
  useEffect(() => {
    const img = picture.current
    if (!ready || !img) return
    const el = canvas.current
    const w = [1200, 640, 400, 270, 160][level]
    const h = Math.round((w * img.height) / img.width)
    el.width = w
    el.height = h
    const c = el.getContext('2d', { willReadFrequently: true })
    c.drawImage(img, 0, 0, w, h)
    if (!level) return
    const pixels = c.getImageData(0, 0, w, h)
    const d = pixels.data
    const step = [0, 6, 8, 8, 16][level]
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const at = (y * w + x) * 4
        const noise = (bayer[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * step
        for (let k = 0; k < 3; k++) d[at + k] = Math.round((d[at + k] + noise) / step) * step
      }
    c.putImageData(pixels, 0, 0)
  }, [ready, level])
  if (!src) return null
  return (
    <div className='psFilter'>
      <canvas ref={canvas} role='img' aria-label={label} width={1200} height={590} />
      <label>
        <span>{es ? 'Render limpio' : 'Clean render'}</span>
        <input
          type='range'
          min='0'
          max='4'
          value={level}
          onChange={(e) => set(+e.target.value)}
          aria-label={es ? 'Nivel de PlayStation' : 'PlayStation level'}
        />
        <span>{es ? 'Consola de 1995' : '1995 console'}</span>
      </label>
    </div>
  )
}
export function Leyendas() {
  const { es, m } = useScene()
  const t = (a, b) => (es ? a : b)
  const [slot, load] = useState(2)
  const saves = [
    {
      n: 'ep01',
      title: t('Episodio 1', 'Episode 1'),
      meta: '30 s',
      text: t(
        'Valentina está sola en su cuarto y alguien la llama desde el pasillo. La prueba con la que empezó la serie.',
        'Valentina is alone in her room and someone calls her from the hallway. The test that started the series.',
      ),
    },
    {
      n: 'ep02',
      title: 'Las trenzas',
      meta: 'Tolima, 1987',
      text: t(
        'Cuatro muchachas han desaparecido en la vereda. La abuela le ruega a Lucía que se corte el pelo, porque el duende trenza a las que se va a llevar.',
        'Four girls have gone missing in the village. Lucía’s grandmother begs her to cut her hair, because the duende braids the ones he is going to take.',
      ),
    },
    {
      n: 'ep03',
      title: 'Agua mansa',
      meta: 'Magdalena, 1976',
      text: t(
        'Una niña de diez años filmó sin querer la desaparición de su hermana en el río. Cincuenta años después cuenta qué oyó esa noche. Dura nueve minutos y medio.',
        'A ten-year-old accidentally filmed her sister’s disappearance in the river. Fifty years later she says what she heard that night. It runs nine and a half minutes.',
      ),
    },
  ]
  for (const s of saves) m(s.n)
  const on = saves[slot]
  return (
    <div className='ps'>
      <section className='psTitle'>
        <Pic n='agua-mansa' plain eager />
        <h1>
          {t(
            'Si el río la llama por su nombre, no conteste.',
            'If the river calls your name, don’t answer.',
          )}
        </h1>
      </section>
      <section className='psCard'>
        <div className='psScreen' data-wide={slot === 2}>
          <Loop n={on.n} label={on.title} key={on.n} wide={slot === 2} />
        </div>
        <div>
          <h2>{t('Elige una partida', 'Select a save')}</h2>
          <div className='psSlots'>
            {saves.map((s, i) => (
              <button key={s.n} aria-pressed={i === slot} onClick={() => load(i)}>
                <strong>{s.title}</strong>
                <span>{s.meta}</span>
              </button>
            ))}
          </div>
          <p aria-live='polite'>{on.text}</p>
        </div>
      </section>
      <section className='psText'>
        <h2>{t('Espantos colombianos en 32 bits', 'Colombian ghosts in 32 bits')}</h2>
        <p>
          {t(
            'Son las historias que contaban las abuelas, filmadas como si hubieran salido para la primera PlayStation. Pocos polígonos, texturas diminutas, niebla para esconder el fondo y animación a saltos. Mueve el control para aplicarle el filtro a un personaje.',
            'These are the stories our grandmothers told, filmed as if they had come out on the first PlayStation. Few polygons, tiny textures, fog to hide the distance and choppy animation. Move the slider to run a character through the filter.',
          )}
        </p>
      </section>
      <Filter
        n='mohan'
        label={t('El Mohán, referencia y modelo', 'The Mohán, reference and model')}
      />
      <section className='psText'>
        <h2>{t('El duende y el Mohán', 'The duende and the Mohán')}</h2>
        <p>
          {t(
            'Cada criatura pasa de una imagen de referencia a un modelo de pocos polígonos, con textura y esqueleto propios.',
            'Each creature goes from a reference image to a low-poly model with its own texture and skeleton.',
          )}
        </p>
        <Pic
          n='duende'
          width={1600}
          height={601}
          alt={t('El duende, referencia y modelo', 'The duende, reference and model')}
        />
        <details>
          <summary>{t('Créditos de modelos 3D', '3D model credits')}</summary>
          <p>
            {t(
              'Escenarios y objetos de Sketchfab, modificados, en su mayoría con licencia ',
              'Sets and props from Sketchfab, modified, mostly under ',
            )}
            <a href='https://creativecommons.org/licenses/by/4.0/' target='_blank' rel='noreferrer'>
              CC BY 4.0
            </a>
            : {credits.join(', ')}. {t('También', 'Also')} Poly Haven, Quaternius (CC0){' '}
            {t('y', 'and')} CMU Motion Capture Database.
          </p>
        </details>
      </section>
    </div>
  )
}
