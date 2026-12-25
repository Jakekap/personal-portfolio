import { useState } from 'react'
import { Pic, useScene } from './kit'

export function Moreha() {
  const { es, m } = useScene()
  const t = (a, b) => (es ? a : b)
  const [at, look] = useState(0)
  const sensors = [
    [
      t('Toda la sala', 'The whole room'),
      t('Nueve equipos, una sola casa.', 'Nine devices, one house.'),
    ],
    [
      t('Temperatura y humedad', 'Temperature and humidity'),
      t(
        'Sigue el clima de adentro para comparar cómo responden los muros de escombro reciclado.',
        'Follows the indoor climate to compare how walls of recycled rubble respond.',
      ),
    ],
    [
      t('Calidad del aire', 'Air quality'),
      t(
        'Mide CO₂ y partículas: si la casa ventila bien.',
        'CO₂ and particles: whether the house airs well.',
      ),
    ],
    [t('Ruido', 'Noise'), t('Cuánto entra de la calle.', 'How much gets in from the street.')],
    [t('Luz', 'Light'), t('Cuelga de la viga más alta.', 'It hangs from the highest beam.')],
    [
      t('Vibración', 'Vibration'),
      t(
        'Va en la estructura de acero, cerca del piso.',
        'Fixed to the steel frame, close to the floor.',
      ),
    ],
    [
      t('Energía', 'Energy'),
      t(
        'Está en el tablero eléctrico, junto a la entrada.',
        'On the electrical panel, by the door.',
      ),
    ],
    [
      t('Signos vitales', 'Vital signs'),
      t(
        'La casa también cuida a quien vive en ella.',
        'The house looks after whoever lives in it, too.',
      ),
    ],
    [
      t('Báscula', 'Scale'),
      t('En el piso, al lado del escritorio.', 'On the floor, next to the desk.'),
    ],
    [
      t('Puerta de enlace', 'Gateway'),
      t(
        'Reúne las lecturas y las manda a la plataforma.',
        'Gathers the readings and sends them to the platform.',
      ),
    ],
  ]
  // Every view belongs to this scene, even while another one is on screen.
  sensors.forEach((_, i) => m(i ? 'sensor' + i : 'sala'))
  return (
    <div className='mor'>
      <section className='morRoom'>
        <div className='morView'>
          <Pic
            n={at ? 'sensor' + at : 'sala'}
            key={at}
            eager
            width={1240}
            height={863}
            alt={sensors[at][0]}
          />
        </div>
        <div className='morPanel'>
          <h1>{t('¿Qué siente una casa?', 'What does a house feel?')}</h1>
          <div className='morKeys' role='group' aria-label={t('Sensores', 'Sensors')}>
            {sensors.map(([name], i) => (
              <button key={i} aria-pressed={at === i} aria-label={name} onClick={() => look(i)}>
                {i || t('Sala', 'Room')}
              </button>
            ))}
          </div>
          <div className='morRead' aria-live='polite'>
            <h2>{sensors[at][0]}</h2>
            <p>{sensors[at][1]}</p>
          </div>
        </div>
      </section>
      <section className='morText'>
        <h2>{t('Muros de escombro, datos en vivo', 'Rubble walls, live data')}</h2>
        <p>
          {t(
            'MOREHA estudia viviendas construidas con residuos de obra. Sus sensores publican en una plataforma abierta, FIWARE, y la aplicación muestra lo que pasa adentro. Construí esta sala en Three.js para que cualquiera entienda dónde está cada equipo y qué mide, sin leer una tabla.',
            'MOREHA studies homes built from construction waste. Their sensors publish to an open platform, FIWARE, and the app shows what is happening inside. I built this room in Three.js so anyone can see where each device sits and what it measures, without reading a table.',
          )}
        </p>
      </section>
      <Pic
        n='inicio'
        className='morWide'
        alt={t(
          'El habitáculo real, en la portada de MOREHA',
          'The real habitat, on the MOREHA home page',
        )}
      />
      <section className='morPair'>
        <Pic n='tablero' alt={t('Tablero en tiempo real', 'Real-time dashboard')} />
        <div>
          <h2>{t('Una gráfica en vez de muchas copias', 'One chart instead of many copies')}</h2>
          <p>
            {t(
              'El código de las gráficas estaba repetido. Lo convertí en componentes reutilizables, con el rango de tiempo guardado en la dirección para poder compartir la misma vista. También agregué la descarga de los datos.',
              'The chart code was duplicated. I turned it into reusable components and kept the time range in the URL, so the same view can be shared. I also added data export.',
            )}
          </p>
        </div>
      </section>
      <section className='morPair flip'>
        <Pic n='confort' alt={t('Explorador de confort térmico', 'Thermal comfort explorer')} />
        <div>
          <h2>{t('¿Se está bien adentro?', 'Is it comfortable inside?')}</h2>
          <p>
            {t(
              'La plataforma cruza temperatura, humedad y aire para estimar cómo se sentiría una persona en la casa.',
              'The platform combines temperature, humidity and air to estimate how a person would feel in the house.',
            )}
          </p>
        </div>
      </section>
      <section className='morPair'>
        <Pic n='omnisense' alt={t('Portal de OmniSense', 'OmniSense portal')} />
        <div>
          <h2>{t('Y una puerta para todas', 'And one door for them all')}</h2>
          <p>
            {t(
              'OmniSense reúne MOREHA y otras aplicaciones de sensores. Hice el portal completo, de la primera pantalla a la publicación.',
              'OmniSense brings together MOREHA and other sensor apps. I built the whole portal, from the first screen to deployment.',
            )}
          </p>
        </div>
      </section>
      <p className='morNote'>
        {t(
          'Las capturas son de la demo pública y sus datos son ficticios. La ubicación de los sensores es ilustrativa.',
          'Screenshots come from the public demo and its data is fictional. Sensor positions are illustrative.',
        )}
      </p>
    </div>
  )
}
