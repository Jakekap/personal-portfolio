import { useState } from 'react'
import { Loop, Pic, useScene } from './kit'

export function Machine() {
  const { es } = useScene()
  const t = (a, b) => (es ? a : b)
  const acts = [
    {
      id: 'robot',
      verb: t('Se levanta', 'It stands'),
      name: 'Machine Rebirth',
      text: t(
        'Un cuerpo hecho de varillas y pistones a la vista, que se aleja de los restos de donde salió.',
        'A body of exposed rods and pistons, walking away from the scrap it came from.',
      ),
      view: <Pic n='models_004' alt='Machine Rebirth' eager />,
    },
    {
      id: 'car',
      verb: t('Rueda', 'It rolls'),
      name: 'Gothic Doc Hutson',
      text: t(
        'Aquí el metal se esconde bajo la pintura negra. El techo tiene agujas de catedral.',
        'Here the metal hides under black paint. The roof has cathedral spires.',
      ),
      view: <Pic n='models_003' alt='Gothic Doc Hutson' />,
    },
    {
      id: 'cactus',
      verb: t('Gira', 'It spins'),
      name: 'Cartoon Cactus',
      text: t(
        'Un personaje reducido a tres colores planos y una sonrisa.',
        'A character cut down to three flat colors and a smile.',
      ),
      view: <Loop wide n='models_001' label='Cartoon Cactus' />,
    },
    {
      id: 'mocap',
      verb: t('Baila', 'It dances'),
      name: 'Mocap',
      text: t(
        'Una captura de movimiento sobre un cuerpo digital. La máquina ya se mueve como una persona.',
        'Motion capture on a digital body. The machine finally moves like a person.',
      ),
      view: <Loop wide n='models_002' label='Mocap' />,
    },
  ]
  return (
    <div className='mach'>
      <h1 className='srOnly'>Motion & Machines</h1>
      {acts.map((a) => (
        <section key={a.id} className={'machAct ' + a.id}>
          <h2>{a.verb}</h2>
          {a.view}
          <p>
            <strong>{a.name}</strong>
            {a.text}
          </p>
        </section>
      ))}
    </div>
  )
}

const wall = [
  ['illustration_008', '#a9d6e8', '#1a1030'],
  ['illustration_002', '#f4d83f', '#1d1712'],
  ['illustration_003', '#bcc99c', '#241712'],
  ['illustration_006', '#1d1613', '#d9b48e'],
  ['illustration_007', '#f7a9bd', '#5a1230'],
  ['illustration_004', '#cda5a5', '#3d0f19'],
  ['illustration_001', '#2d7fc4', '#ffffff'],
  ['illustration_005', '#ead6ac', '#5d1717'],
]
export function Commissions() {
  const { es, m } = useScene()
  const t = (a, b) => (es ? a : b)
  const list = wall.filter(([n]) => m(n))
  const [i, hang] = useState(0)
  if (!list.length) return null
  const [n, bg, ink] = list[Math.min(i, list.length - 1)]
  const names = {
    illustration_001: t('Alas de mariposa', 'Butterfly wings'),
    illustration_002: t('Retrato sobre amarillo', 'Portrait on yellow'),
    illustration_003: t('Orejas verdes', 'Green ears'),
    illustration_004: t('Día de grado', 'Graduation day'),
    illustration_005: t('Fauna de otro planeta', 'Wildlife from another planet'),
    illustration_006: t('Vampiro', 'Vampire'),
    illustration_007: t('Rosa sobre rosa', 'Pink on pink'),
    illustration_008: t('Diamante en la frente', 'Diamond forehead'),
  }
  return (
    <div className='comm' style={{ '--wall': bg, '--ink': ink }}>
      <section className='commWall'>
        <Pic n={n} key={n} alt={names[n]} eager width={1000} height={1400} />
        <div>
          <h1 aria-live='polite'>{names[n]}</h1>
          <p>
            {t(
              'Ocho encargos y estudios. La pared toma el color de cada uno.',
              'Eight commissions and studies. The wall takes its color from each one.',
            )}
          </p>
          <div className='commPick' role='group' aria-label={t('Ilustraciones', 'Illustrations')}>
            {list.map(([id, color], at) => (
              <button
                key={id}
                aria-label={names[id]}
                aria-pressed={at === i}
                style={{ background: color }}
                onClick={() => hang(at)}
              >
                <img src={m(id)} alt='' loading='lazy' />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
