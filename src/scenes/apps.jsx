import { useEffect, useState } from 'react'
import { Out, Pic, useProgress, useScene } from './kit'

export function DailyCare() {
  const { p, es, paused } = useScene()
  const t = (a, b) => (es ? a : b)
  const [breath, set] = useState(-1)
  const on = breath >= 0
  useEffect(() => {
    if (!on) return
    const timer = setInterval(() => set((b) => (b + 1) % 3), 4000)
    return () => clearInterval(timer)
  }, [on])
  const words = [t('Inhala', 'Breathe in'), t('Sostén', 'Hold'), t('Exhala', 'Breathe out')]
  return (
    <div className='care'>
      <section className='careBreath' data-breath={paused && on ? 1 : breath}>
        <i aria-hidden='true' />
        <div>
          <h1 aria-live='polite'>
            {on ? words[breath] : t('Antes de seguir, respira', 'Before you go on, breathe')}
          </h1>
          <button onClick={() => set(on ? -1 : 0)}>
            {on ? t('Terminar', 'Finish') : t('Empezar', 'Start')}
          </button>
        </div>
      </section>
      <section className='careRow'>
        <div>
          <h2>
            {t(
              'Para quien pasa el día frente a una pantalla',
              'For people who spend the day at a screen',
            )}
          </h2>
          <p>
            {t(
              'DailyCare reúne ejercicios, pausas activas y recursos sobre ansiedad y agotamiento laboral. Está pensada para equipos de tecnología y cabe en el celular.',
              'DailyCare brings together exercises, active breaks and resources on anxiety and burnout. It is made for tech teams and fits on a phone.',
            )}
          </p>
          {p.demo && <Out href={p.demo}>{t('Abrir DailyCare', 'Open DailyCare')}</Out>}
        </div>
        <Pic n='mockupDailyCare' alt='DailyCare' />
      </section>
      <section className='careRow flip'>
        <Pic n='login' alt={t('Inicio de sesión', 'Sign in')} />
        <div>
          <h2>{t('Entrar sin esfuerzo', 'Easy to enter')}</h2>
          <p>
            {t(
              'Correo, Google o teléfono, y nada más en la pantalla.',
              'Email, Google or phone, and nothing else on the screen.',
            )}
          </p>
        </div>
      </section>
      <section className='careRow'>
        <div>
          <h2>{t('Una sesión para hoy', 'A session for today')}</h2>
          <p>
            {t(
              'La bienvenida propone la sesión del día, una pausa activa y los ejercicios que siguen.',
              'The welcome screen suggests today’s session, an active break and the exercises that follow.',
            )}
          </p>
        </div>
        <Pic n='welcome' alt={t('Bienvenida', 'Welcome')} />
      </section>
      <section className='careRow flip'>
        <Pic n='explore' alt={t('Explorar actividades', 'Explore activities')} />
        <div>
          <h2>{t('O explorar con calma', 'Or explore at your own pace')}</h2>
          <p>
            {t(
              'Dietas, yoga, consejos y video, cada uno a un toque.',
              'Diets, yoga, advice and video, each one tap away.',
            )}
          </p>
        </div>
      </section>
    </div>
  )
}

export function SpaceTourism() {
  const { p, es, m } = useScene()
  const t = (a, b) => (es ? a : b)
  const [stop, travel] = useState('moon')
  m('DestinationA')
  m('DestinationB')
  const moon = stop === 'moon'
  return (
    <div className='space'>
      <section className='spaceHome'>
        <Pic n='Home' eager alt='Space Tourism' />
      </section>
      <ol className='spaceTrip'>
        <li>
          <Pic
            n='TechnologyN'
            alt={t('Vehículo de lanzamiento', 'Launch vehicle')}
            width={900}
            height={1200}
          />
          <div>
            <h2>{t('Primero, salir de aquí', 'First, leave the ground')}</h2>
            <p>
              {t(
                'La guía empieza por el cohete que te saca de la Tierra.',
                'The guide starts with the rocket that takes you off Earth.',
              )}
            </p>
          </div>
        </li>
        <li>
          <Pic n='Technology' alt={t('Cápsula', 'Capsule')} width={900} height={1200} />
          <div>
            <h2>{t('Luego, un lugar donde dormir', 'Then, somewhere to sleep')}</h2>
            <p>
              {t(
                'La cápsula es tu casa hasta que llegues.',
                'The capsule is home until you arrive.',
              )}
            </p>
          </div>
        </li>
        <li>
          <Pic n='Crew' alt={t('Tripulación', 'Crew')} width={900} height={1200} />
          <div>
            <h2>{t('Y alguien que sepa pilotar', 'And someone who can fly')}</h2>
            <p>
              {t(
                'Cada tripulante tiene su propia ficha.',
                'Every crew member has a page of their own.',
              )}
            </p>
          </div>
        </li>
      </ol>
      <section className='spaceStop'>
        <div>
          <h2>{t('¿Hasta dónde?', 'How far?')}</h2>
          <div role='group' aria-label={t('Destino', 'Destination')}>
            <button aria-pressed={moon} onClick={() => travel('moon')}>
              {t('Luna', 'Moon')}
            </button>
            <button aria-pressed={!moon} onClick={() => travel('europa')}>
              Europa
            </button>
          </div>
          <dl aria-live='polite'>
            <dt>{t('Distancia media', 'Average distance')}</dt>
            <dd>
              {moon ? t('384.400 km', '384,400 km') : t('628 millones de km', '628 million km')}
            </dd>
            <dt>{t('Tiempo de viaje', 'Travel time')}</dt>
            <dd>{moon ? t('3 días', '3 days') : t('3 años', '3 years')}</dd>
          </dl>
          {p.demo && <Out href={p.demo}>{t('Planear el viaje', 'Plan the trip')}</Out>}
        </div>
        <Pic
          n={moon ? 'DestinationA' : 'DestinationB'}
          key={stop}
          alt={moon ? t('Luna', 'Moon') : 'Europa'}
          width={900}
          height={1200}
        />
      </section>
    </div>
  )
}

export function Findy() {
  const { es, m } = useScene()
  const t = (a, b) => (es ? a : b)
  const [asked, ask] = useState([])
  for (const n of ['Mockup', 'Home', 'Profile', 'Comments']) m(n)
  const questions = {
    feed: [
      t('¿Qué veo al entrar?', 'What do I see first?'),
      t(
        'Las historias de tu gente arriba y sus publicaciones debajo.',
        'Your people’s stories on top and their posts underneath.',
      ),
      'Home',
    ],
    profile: [
      t('¿Y mi perfil?', 'And my profile?'),
      t(
        'Fotos, videos, álbumes y etiquetas. Desde ahí te siguen o te escriben.',
        'Photos, videos, albums and tags. People follow or message you from there.',
      ),
      'Profile',
    ],
    talk: [
      t('¿Cómo empiezo a hablar?', 'How do I start talking?'),
      t(
        'Con un comentario. Así empiezan casi todas las conversaciones.',
        'With a comment. That’s how most conversations begin.',
      ),
      'Comments',
    ],
  }
  const left = Object.keys(questions).filter((k) => !asked.includes(k))
  return (
    <div className='findy'>
      <div className='findyChat'>
        <h1 className='them'>{t('Hola, soy Findy', 'Hi, I’m Findy')}</h1>
        <p className='them'>
          {t(
            'Soy una red social para encontrar gente a la que le gusta lo mismo que a ti.',
            'I’m a social network for finding people who like the same things you do.',
          )}
        </p>
        <Pic n='Mockup' alt='Findy' className='them' />
        <div aria-live='polite' className='findyLive'>
          {asked.map((k) => (
            <div key={k}>
              <p className='me'>{questions[k][0]}</p>
              <p className='them'>{questions[k][1]}</p>
              <Pic
                n={questions[k][2]}
                alt={questions[k][0]}
                className='them tall'
                width={800}
                height={1500}
              />
            </div>
          ))}
        </div>
        {left.length > 0 ? (
          <div className='findyAsk'>
            {left.map((k) => (
              <button key={k} onClick={() => ask([...asked, k])}>
                {questions[k][0]}
              </button>
            ))}
          </div>
        ) : (
          <p className='them'>
            {t(
              'Eso es todo de mi parte. ¿Nos vemos adentro?',
              'That’s all from me. See you inside?',
            )}
          </p>
        )}
      </div>
    </div>
  )
}

export function FlightApp() {
  const { es } = useScene()
  const t = (a, b) => (es ? a : b)
  const k = useProgress()
  const steps = [
    [
      'Home',
      t('Buscar', 'Search'),
      t(
        'Eliges origen, destino y fechas sobre un mapa.',
        'You choose origin, destination and dates over a map.',
      ),
    ],
    [
      'FlightListing',
      t('Comparar', 'Compare'),
      t(
        'La lista se filtra por precio, escalas y aerolínea.',
        'The list filters by price, stops and airline.',
      ),
    ],
    [
      'FlightDetails',
      t('Revisar', 'Check'),
      t(
        'Un panel muestra la escala en Las Vegas sin sacarte de la lista.',
        'A panel shows the layover in Las Vegas without taking you off the list.',
      ),
    ],
    [
      'FlightBooking',
      t('Reservar', 'Book'),
      t(
        'Los datos del pasajero van a un lado y el precio siempre al otro.',
        'Passenger details on one side, the price always on the other.',
      ),
    ],
    [
      'FlightPayment',
      t('Pagar', 'Pay'),
      t(
        'Tarjeta o PayPal, con la misma cuenta a la vista.',
        'Card or PayPal, with the same total in view.',
      ),
    ],
    [
      'FlightTickets',
      t('Abordar', 'Board'),
      t(
        'Los pasajes salen listos, con su código de barras.',
        'The tickets come out ready, barcode included.',
      ),
    ],
  ]
  return (
    <div className='fly' style={{ '--k': k }}>
      <div className='flyRoute' aria-hidden='true'>
        <b>HOU</b>
        <span>
          <i />
        </span>
        <b>LAX</b>
      </div>
      <h1>
        {t('De Houston a Los Ángeles en seis pantallas', 'Houston to Los Angeles in six screens')}
      </h1>
      <ol>
        {steps.map(([n, title, text], i) => (
          <li key={n} className='flyPass'>
            <Pic n={n} alt={title} eager={!i} />
            <div>
              <b>{i + 1}</b>
              <h2>{title}</h2>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Pic n='Home2' alt={t('Inspiración para viajar', 'Travel inspiration')} className='flyMore' />
    </div>
  )
}
