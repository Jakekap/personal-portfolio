import { useEffect, useRef, useState } from 'react'
import { Loop, Out, Pic, useScene } from './kit'

export function Teolote() {
  const { p, es, m } = useScene()
  // The night cover is for the console; the other poses answer the quiz.
  for (const n of ['portada-noche', 'sorpresa', 'mimos']) m(n)
  const t = (a, b) => (es ? a : b)
  const [guess, say] = useState('')
  const right = guess === 'mimos'
  const answers = [
    ['comer', t('Comer', 'Food')],
    ['banar', t('Un baño', 'A bath')],
    ['mimos', t('Mimos', 'Cuddles')],
  ]
  return (
    <div className='teo'>
      <section className='teoHero'>
        <Pic n='portada-dia' plain eager className='teoWide' />
        <div>
          <h1>Teolote</h1>
          <p>
            {t(
              'Una mascota virtual para dos. Vive en los dos teléfonos y habla un idioma que tienes que aprender.',
              'A virtual pet for two. It lives on both phones and speaks a language you have to learn.',
            )}
          </p>
          {p.demo && <Out href={p.demo}>{t('Conocer a Teolote', 'Meet Teolote')}</Out>}
        </div>
      </section>

      <section className='teoTalk'>
        <div className='teoBody'>
          <Pic
            n={right ? 'mimos' : guess ? 'sorpresa' : 'saluda'}
            plain
            width={700}
            height={857}
            key={right ? 'y' : guess}
          />
          <span className='teoSay' aria-live='polite'>
            {right ? '¡Babi, babi!' : guess ? '¿…?' : '¿Babi?'}
          </span>
        </div>
        <div>
          <h2>
            {right
              ? t('¡Ya le entiendes!', 'Now you get it!')
              : t('Te está pidiendo algo', 'It’s asking for something')}
          </h2>
          <p>
            {right
              ? t(
                  'En el juego las palabras se aprenden así: probando, fallando y fijándose en su cara.',
                  'That’s how words are learned in the game: you try, you miss, and you watch its face.',
                )
              : guess
                ? t('Eso no era. Prueba con otra cosa.', 'That wasn’t it. Try something else.')
                : t('¿Qué crees que significa «babi»?', 'What do you think “babi” means?')}
          </p>
          <div className='teoAnswers'>
            {answers.map(([id, label]) => (
              <button key={id} aria-pressed={guess === id} onClick={() => say(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className='teoKitchen'>
        <Loop
          wide
          n='calcetin'
          label={t('Teolote cocina con un calcetín', 'Teolote cooks with a sock')}
        />
        <div>
          <h2>{t('Hoy cocina Teolote', 'Teolote cooks today')}</h2>
          <p>
            {t(
              'Se mezclan ingredientes en el tazón y se ve qué cara pone. El calcetín no estaba en la receta.',
              'You mix ingredients in the bowl and see what face it makes. The sock was not in the recipe.',
            )}
          </p>
        </div>
        <Loop
          wide
          n='masa'
          label={t('Teolote prueba la mezcla verde', 'Teolote tries the green batter')}
        />
      </section>

      <section className='teoGames'>
        <h2>{t('Tres juegos antes de dormir', 'Three games before bed')}</h2>
        <div>
          {[
            ['vuelo', t('Vuelo', 'Flight')],
            ['lluvia', t('Lluvia de bayas', 'Berry rain')],
            ['eco', 'Eco'],
          ].map(([n, label]) => (
            <figure key={n}>
              <Pic n={n} alt={label} />
              <figcaption>{label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className='teoNight'>
        <Pic n='durmiendo' plain className='teoWide' />
        <div>
          <h2>{t('Si nadie viene, hiberna.', 'If nobody visits, it hibernates.')}</h2>
          <p>
            {t(
              'Nunca muere. El cuarto, las palabras aprendidas y los recuerdos siguen ahí cuando vuelves.',
              'It never dies. The room, the words it learned and its memories are there when you come back.',
            )}
          </p>
        </div>
      </section>
      <section className='teoMade'>
        <Loop wide n='cuarto' label={t('Teolote en su cuarto', 'Teolote in its room')} />
        <p>
          {t(
            'Todo parece plastilina: el personaje, los muebles y hasta los botones se modelaron en Blender. El juego se instala desde el navegador, corre en Three.js y sincroniza a las dos personas con Supabase.',
            'Everything looks like clay: the character, the furniture and even the buttons were modeled in Blender. The game installs from the browser, runs on Three.js and keeps both people in sync with Supabase.',
          )}
        </p>
      </section>
    </div>
  )
}

const ages = ['huevo', 'bebe', 'nino', 'joven', 'adulto', 'anciano']
const frames = 24
// 24 rendered angles in one sheet, so the original models never leave the project.
function Turntable({ n, label, spin, facing }) {
  const { m, paused, es } = useScene()
  const src = m(n)
  const [turn, set] = useState(0)
  const drag = useRef(null)
  const touched = useRef(false)
  useEffect(() => {
    if (paused || !spin) return
    // A slow sway keeps the face in view until someone takes over.
    let at = 0
    const timer = setInterval(() => {
      if (!touched.current) set(Math.sin((at += 0.16)) * 3.4 * facing)
    }, 110)
    return () => clearInterval(timer)
  }, [paused, spin, facing])
  const i = ((Math.round(turn) % frames) + frames) % frames
  return (
    <div
      className='turn'
      role='slider'
      tabIndex={0}
      aria-label={label + '. ' + (es ? 'Girar' : 'Rotate')}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={i * 15}
      style={{
        backgroundImage: src && `url(${src})`,
        backgroundPosition: `${(i % 6) * 20}% ${(Math.floor(i / 6) * 100) / 3}%`,
      }}
      onKeyDown={(e) => {
        const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
        if (!dir) return
        e.preventDefault()
        touched.current = true
        set((v) => v + dir)
      }}
      onPointerDown={(e) => {
        touched.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { x: e.clientX, from: turn }
      }}
      onPointerMove={(e) => {
        if (drag.current) set(drag.current.from - (e.clientX - drag.current.x) / 13)
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    />
  )
}
export function Evolucion() {
  const { es, m } = useScene()
  const t = (a, b) => (es ? a : b)
  const [age, set] = useState(4)
  for (const a of ages) {
    m('bosque-' + a)
    m('ajolote-' + a)
  }
  m('portada')
  const names = es
    ? ['Huevo', 'Bebé', 'Niñez', 'Juventud', 'Adultez', 'Vejez']
    : ['Egg', 'Baby', 'Child', 'Teen', 'Adult', 'Elder']
  return (
    <div className='evo'>
      <section className='evoStage'>
        <h1>{t('Dos criaturas, un solo puesto', 'Two creatures, one job')}</h1>
        <div className='evoHalf forest'>
          <Turntable
            n={'bosque-' + ages[age]}
            label={t('Criatura del bosque', 'Forest creature')}
            spin
            facing={1}
          />
          <h2>{t('La del bosque', 'The forest one')}</h2>
        </div>
        <div className='evoHalf pond'>
          <Turntable
            n={'ajolote-' + ages[age]}
            label={t('Ajolote dragón', 'Axolotl dragon')}
            spin
            facing={-1}
          />
          <h2>{t('El ajolote', 'The axolotl')}</h2>
        </div>
        <div className='evoAge' role='group' aria-label={t('Edad', 'Age')}>
          {names.map((name, i) => (
            <button key={name} aria-pressed={age === i} onClick={() => set(i)}>
              {name}
            </button>
          ))}
        </div>
      </section>
      <section className='evoCase forest'>
        <div>
          <h2>{t('Nació de una semilla', 'It hatched from a seed')}</h2>
          <p>
            {t(
              'Fue la primera candidata para la mascota virtual. Le brota una hoja en la cabeza, luego un collar de hojas y al final una barba y una capa de musgo. Quedó completa, con sus seis edades y su esqueleto, y no entró al juego.',
              'It was the first candidate for the virtual pet. A sprout on its head becomes a collar of leaves and, in old age, a mossy beard and cape. It was finished, with all six ages and a full skeleton, and it never made it into the game.',
            )}
          </p>
        </div>
        <Pic
          n='bosque'
          width={2000}
          height={619}
          alt={t('Las seis edades de la criatura del bosque', 'Six ages of the forest creature')}
        />
      </section>
      <section className='evoCase pond'>
        <div>
          <h2>{t('Se quedó con el puesto', 'It got the job')}</h2>
          <p>
            {t(
              'Mitad ajolote, mitad dragón. Las branquias, los párpados y las alas se mueven por separado, y con eso ya podía contestar sin hablar. Hoy se llama Teolote.',
              'Half axolotl, half dragon. Its gills, eyelids and wings move separately, which was enough for it to answer without speaking. Today its name is Teolote.',
            )}
          </p>
        </div>
        <Pic
          n='ajolote'
          width={2000}
          height={619}
          alt={t('Las seis edades del ajolote', 'Six ages of the axolotl')}
        />
      </section>
      <p className='evoNote'>
        {t(
          'Los dos se esculpieron en Blender con scripts de Python y salieron con huesos, texturas y versiones listas para un juego.',
          'Both were sculpted in Blender with Python scripts and came out with bones, textures and game-ready versions.',
        )}
      </p>
    </div>
  )
}
