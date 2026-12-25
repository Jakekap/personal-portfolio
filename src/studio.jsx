import { createRoot } from 'react-dom/client'
import { useState, useEffect } from 'react'
import {
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Save,
  FolderOutput,
  Upload,
  Undo2,
  Check,
  ArrowLeft,
  Layers,
  User,
  AtSign,
  Image,
} from 'lucide-react'
import { categories, video, validate, external } from './shared'
import App from './App'
import './studio.css'

const root = createRoot(document.getElementById('root'))
const emptyText = () => ({ es: '', en: '' })
const tabs = [
  ['Portada', Image],
  ['Proyectos', Layers],
  ['Perfil', User],
  ['Contacto', AtSign],
]
async function request(route, token, body) {
  const options = token
    ? {
        method: 'POST',
        headers: { 'X-Studio': token },
        body: body instanceof File ? body : JSON.stringify(body),
      }
    : {}
  const res = await fetch('/__studio/' + route, options)
  const result = await res.json()
  if (!res.ok) throw Error(result.error)
  return result
}
function Icon({ label, children, ...props }) {
  return (
    <button className='icon' aria-label={label} title={label} {...props}>
      {children}
    </button>
  )
}
function Order({ index, items, remove, edit }) {
  function move(offset) {
    edit(() => {
      const [item] = items.splice(index, 1)
      items.splice(index + offset, 0, item)
    })
  }
  return (
    <div className='order'>
      <Icon label='Subir' disabled={!index} onClick={() => move(-1)}>
        <ArrowUp />
      </Icon>
      <Icon label='Bajar' disabled={index === items.length - 1} onClick={() => move(1)}>
        <ArrowDown />
      </Icon>
      {remove && (
        <Icon label='Quitar' onClick={remove}>
          <Trash2 />
        </Icon>
      )}
    </div>
  )
}
function Thumb({ url }) {
  if (!url)
    return (
      <span className='thumbnail'>
        <Image />
      </span>
    )
  return video(url) ? (
    <video className='thumbnail' muted preload='metadata' src={url + '#t=0.1'} />
  ) : (
    <img className='thumbnail' src={url} alt='' />
  )
}
function Media({ title, items, change, upload, images = false, single = false, edit }) {
  const [link, setLink] = useState(''),
    [invalid, error] = useState('')
  function add(urls) {
    change(single ? urls.slice(-1) : [...items, ...urls])
  }
  async function handle(files) {
    if (!files.length) return
    const urls = await upload(Array.from(files), images)
    if (urls) add(urls)
  }
  return (
    <section className='block'>
      <h3>{title}</h3>
      {!single && <p>El primer archivo es la portada. Usa las flechas para cambiar el orden.</p>}
      <div className='thumbs'>
        {items.map((url, i) => (
          <div className='tile' key={i}>
            <Thumb url={url} />
            {!single && (
              <Order
                items={items}
                index={i}
                edit={edit}
                remove={() => change(items.filter((_, j) => j !== i))}
              />
            )}
          </div>
        ))}
      </div>
      <label
        className='drop'
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          handle(e.dataTransfer.files)
        }}
      >
        <Upload /> {single ? 'Cambiar imagen' : 'Subir o arrastrar archivos'}
        <input
          type='file'
          multiple={!single}
          accept={
            'image/png,image/jpeg,image/webp,image/avif,image/gif' +
            (images ? '' : ',video/mp4,video/webm')
          }
          onChange={(e) => {
            handle(e.target.files)
            e.target.value = ''
          }}
        />
      </label>
      <small>JPG, PNG, WebP, AVIF, GIF{!images && ', MP4 o WebM'} · Hasta 48 MB por archivo</small>
      <div className='row'>
        <input
          aria-label='URL de archivo'
          placeholder='https://…  Enlace directo al archivo'
          value={link}
          onChange={(e) => setLink(e.target.value)}
        />
        <button
          className='btn'
          onClick={() => {
            if (!external(link) || (images && video(link))) {
              error('Comprueba el enlace al archivo.')
              return
            }
            add([link.trim()])
            setLink('')
            error('')
          }}
        >
          {single ? 'Cambiar' : 'Añadir'}
        </button>
      </div>
      {invalid && <p>{invalid}</p>}
    </section>
  )
}

function Studio({ initial }) {
  const [saved, setSaved] = useState(initial)
  const [data, setData] = useState(() =>
    structuredClone({ headline: emptyText(), services: emptyText(), ...initial.data }),
  )
  const [tab, select] = useState(0),
    [id, project] = useState(''),
    [lang, locale] = useState('es')
  const [busy, wait] = useState(false),
    [status, notify] = useState(''),
    [error, fail] = useState('')
  const p = data.projects.find((p) => p.id === id)
  const dirty = JSON.stringify(saved.data) !== JSON.stringify(data)
  useEffect(() => {
    function warn(e) {
      if (dirty) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  function edit(action) {
    action()
    setData(structuredClone(data))
    notify('')
    fail('')
  }
  function go(index, id = '') {
    select(index)
    project(id)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function field(obj, key, label, { bilingual = false, long = false } = {}) {
    const target = bilingual ? obj[key] : obj,
      prop = bilingual ? lang : key,
      Tag = long ? 'textarea' : 'input'
    return (
      <label>
        {label} {bilingual && <em>{lang.toUpperCase()}</em>}
        <Tag value={target[prop]} onChange={(e) => edit(() => (target[prop] = e.target.value))} />
      </label>
    )
  }
  const text = (key, label, long = false, obj = data) =>
    field(obj, key, label, { bilingual: true, long })
  function addProject() {
    const id = 'p-' + crypto.randomUUID().slice(0, 8)
    edit(() =>
      data.projects.unshift({
        id,
        title: 'Nuevo proyecto',
        year: String(new Date().getFullYear()),
        category: 'web',
        description: emptyText(),
        tools: '',
        demo: '',
        repo: '',
        media: [],
        hidden: false,
      }),
    )
    go(1, id)
  }
  function remove(items, i) {
    if (confirm('¿Quitar este elemento? Puedes deshacer los cambios antes de guardar.'))
      edit(() => items.splice(i, 1))
  }
  async function run(action) {
    wait(true)
    notify('')
    fail('')
    try {
      return await action()
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  function upload(files, images) {
    return run(async () => {
      const urls = []
      for (const file of files) {
        if (images && !file.type.startsWith('image/')) throw Error('Elige una imagen.')
        if (file.size > 48 * 1024 * 1024) throw Error('El archivo supera los 48 MB.')
        urls.push((await request('upload', saved.token, file)).path)
      }
      return urls
    })
  }
  function preview() {
    try {
      validate(data)
      sessionStorage.setItem('preview', JSON.stringify({ ...data, lang }))
      window.open('/studio.html?preview', '_blank')
    } catch (e) {
      fail(e.message)
    }
  }
  function save() {
    run(async () => {
      validate(data)
      const result = await request('save', saved.token, { version: saved.version, data })
      setSaved({ ...saved, data: structuredClone(data), version: result.version })
      notify('Cambios guardados en el proyecto.')
    })
  }
  function prepare() {
    run(async () => {
      await request('pages', saved.token, { version: saved.version })
      notify('Versión preparada en jakekap.github.io. Los cambios siguen en local.')
    })
  }
  const media = { edit, upload }
  return (
    <div className='studio'>
      <div className='studioBar'>
        <a className='brand' href='/' target='_blank' rel='noreferrer'>
          <img src='/jk.svg' alt='' />
          Estudio
        </a>
        <span className='state'>
          {busy ? 'Procesando…' : dirty ? 'Cambios sin guardar' : 'Guardado en local'}
        </span>
        <div className='actions'>
          <Icon
            label='Descartar cambios'
            disabled={!dirty || busy}
            onClick={() => {
              if (confirm('¿Descartar los cambios sin guardar?')) {
                setData(structuredClone(saved.data))
                go(tab)
                fail('')
                notify('')
              }
            }}
          >
            <Undo2 />
          </Icon>
          <button className='btn' disabled={busy} onClick={preview}>
            <Eye />
            Vista previa
          </button>
          <button className='btn primary' disabled={!dirty || busy} onClick={save}>
            <Save />
            Guardar
          </button>
          <button
            className='btn'
            disabled={dirty || busy}
            onClick={prepare}
            title='Compilar y actualizar el repositorio local de GitHub Pages'
          >
            <FolderOutput />
            Preparar Pages
          </button>
        </div>
      </div>
      {(error || status) && (
        <div role='status' className={'notice ' + (error ? 'error' : '')}>
          <span>{error || status}</span>
          <Icon
            label='Cerrar'
            onClick={() => {
              fail('')
              notify('')
            }}
          >
            <Check />
          </Icon>
        </div>
      )}
      <div className='editorLayout'>
        <aside>
          {tabs.map(([name, Symbol], i) => (
            <button key={i} aria-pressed={i === tab} onClick={() => go(i)}>
              <Symbol />
              {name}
            </button>
          ))}
          <p>
            Guarda tus cambios y pulsa <strong>Preparar Pages</strong> para actualizar la carpeta
            local de publicación.
          </p>
        </aside>
        <fieldset disabled={busy}>
          <div className='editorTitle'>
            <h1>{tabs[tab][0]}</h1>
            <div className='locales'>
              {['es', 'en'].map((l) => (
                <button key={l} aria-pressed={l === lang} onClick={() => locale(l)}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <p>
            Los campos marcados con {lang.toUpperCase()} se editan por idioma. Si dejas una
            traducción vacía, se usará la otra.
          </p>
          {tab === 0 && (
            <>
              <section className='block'>
                <h3>Identidad</h3>
                <div className='pair'>
                  {field(data, 'brand', 'Marca')}
                  <label>
                    Idioma inicial
                    <select
                      value={data.lang}
                      onChange={(e) => edit(() => (data.lang = e.target.value))}
                    >
                      <option value='es'>Español</option>
                      <option value='en'>Inglés</option>
                    </select>
                  </label>
                </div>
                <div className='pair'>
                  {field(data, 'given', 'Nombre')}
                  {field(data, 'family', 'Apellido')}
                </div>
              </section>
              <section className='block'>
                <h3>Presentación</h3>
                <div className='pair'>
                  {text('role', 'Profesión')}
                  {text('specialty', 'Especialidad')}
                  {text('eyebrow', 'Etiqueta de edición')}
                  {text('cta', 'Botón principal')}
                </div>
              </section>
              <section className='block'>
                <h3>Buscadores y contratación</h3>
                {text('headline', 'Especialidad en el título de búsqueda')}
                {text(
                  'services',
                  'Servicios y contacto · visible en el perfil y en la descripción de la página',
                  true,
                )}
              </section>
              <p>
                La pantalla de la consola usa la primera imagen de cada proyecto visible, en el
                orden de la galería.
              </p>
            </>
          )}
          {tab === 1 && !p && (
            <>
              <button className='btn primary add' onClick={addProject}>
                <Plus />
                Nuevo proyecto
              </button>
              {data.projects.map((item, i) => (
                <div className='entry' key={item.id}>
                  <button className='projectEdit' onClick={() => go(1, item.id)}>
                    <Thumb url={item.media[0]} />
                    <span>
                      {item.title}
                      <small>
                        {categories[item.category][0]} · {item.year}
                        {item.archived ? ' · Archivo' : ''}
                        {item.hidden ? ' · Oculto' : ''}
                      </small>
                    </span>
                  </button>
                  <Icon
                    label={item.hidden ? 'Mostrar' : 'Ocultar'}
                    onClick={() => edit(() => (item.hidden = !item.hidden))}
                  >
                    {item.hidden ? <EyeOff /> : <Eye />}
                  </Icon>
                  <Order
                    items={data.projects}
                    index={i}
                    edit={edit}
                    remove={() => remove(data.projects, i)}
                  />
                </div>
              ))}
            </>
          )}
          {p && tab === 1 && (
            <>
              <button className='btn add' onClick={() => go(1)}>
                <ArrowLeft />
                Todos los proyectos
              </button>
              <section className='block'>
                <div className='pair'>
                  {field(p, 'title', 'Título')}
                  {field(p, 'year', 'Año')}
                  <label>
                    Disciplina
                    <select
                      value={p.category}
                      onChange={(e) => edit(() => (p.category = e.target.value))}
                    >
                      {Object.entries(categories).map(([key, [name]]) => (
                        <option key={key} value={key}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {field(p, 'tools', 'Herramientas')}
                </div>
                {text('description', 'Descripción', true, p)}
                <label>
                  Lugar
                  <select
                    value={p.archived ? 'archive' : ''}
                    onChange={(e) =>
                      edit(() => {
                        if (e.target.value) p.archived = true
                        else delete p.archived
                      })
                    }
                  >
                    <option value=''>Destacados</option>
                    <option value='archive'>Archivo</option>
                  </select>
                </label>
                {p.credit ? (
                  text('credit', 'Quién hizo qué', true, p)
                ) : (
                  <button className='btn' onClick={() => edit(() => (p.credit = emptyText()))}>
                    <Plus />
                    Añadir quién hizo qué
                  </button>
                )}
                {p.study ? (
                  <>
                    {text('problem', 'El problema', true, p.study)}
                    {text('decision', 'Lo que decidí', true, p.study)}
                    {text('result', 'El resultado', true, p.study)}
                  </>
                ) : (
                  <button
                    className='btn'
                    onClick={() =>
                      edit(
                        () =>
                          (p.study = {
                            problem: emptyText(),
                            decision: emptyText(),
                            result: emptyText(),
                          }),
                      )
                    }
                  >
                    <Plus />
                    Añadir caso
                  </button>
                )}
                {field(p, 'demo', 'Enlace al proyecto o YouTube')}
                {field(p, 'repo', 'Repositorio')}
              </section>
              <Media
                key={p.id}
                {...media}
                items={p.media}
                title='Multimedia'
                change={(value) => edit(() => (p.media = value))}
              />
            </>
          )}
          {tab === 2 && (
            <>
              <section className='block'>
                {text('bio', 'Biografía', true)}
                {field(data, 'skills', 'Habilidades separadas por comas')}
                {text('languages', 'Idiomas')}
                {field(data, 'cv', 'Enlace al CV')}
              </section>
              <Media
                {...media}
                single
                images
                title='Retrato'
                items={[data.portrait]}
                change={(value) => edit(() => (data.portrait = value[0]))}
              />
              <section className='block'>
                <h3>Experiencia y formación</h3>
                {data.timeline.map((entry, i) => (
                  <div className='sub' key={i}>
                    <Order
                      items={data.timeline}
                      index={i}
                      edit={edit}
                      remove={() => remove(data.timeline, i)}
                    />
                    <div className='pair'>
                      {field(entry, 'title', 'Organización')}
                      <label>
                        Sección
                        <select
                          value={entry.group || 'work'}
                          onChange={(e) => edit(() => (entry.group = e.target.value))}
                        >
                          <option value='work'>Desarrollo</option>
                          <option value='other'>Otra experiencia</option>
                          <option value='study'>Formación</option>
                        </select>
                      </label>
                    </div>
                    {text('date', 'Periodo', false, entry)}
                    {text('detail', 'Cargo o título', false, entry)}
                    {entry.note ? (
                      text('note', 'Qué hiciste', true, entry)
                    ) : (
                      <button
                        className='btn'
                        onClick={() => edit(() => (entry.note = emptyText()))}
                      >
                        <Plus />
                        Añadir qué hiciste
                      </button>
                    )}
                  </div>
                ))}
                <button
                  className='btn'
                  onClick={() =>
                    edit(() =>
                      data.timeline.push({
                        group: 'work',
                        title: '',
                        detail: emptyText(),
                        date: emptyText(),
                      }),
                    )
                  }
                >
                  <Plus />
                  Añadir entrada
                </button>
              </section>
            </>
          )}
          {tab === 3 && (
            <>
              <section className='block'>
                {text('contact', 'Título')}
                {field(data, 'email', 'Correo electrónico')}
              </section>
              <section className='block'>
                <h3>Redes y enlaces</h3>
                {data.links.map((link, i) => (
                  <div key={i} className='sub'>
                    <Order
                      items={data.links}
                      index={i}
                      edit={edit}
                      remove={() => remove(data.links, i)}
                    />
                    <div className='pair'>
                      {field(link, 'name', 'Nombre')}
                      {field(link, 'url', 'URL')}
                    </div>
                  </div>
                ))}
                <button
                  className='btn'
                  onClick={() => edit(() => data.links.push({ name: '', url: '' }))}
                >
                  <Plus />
                  Añadir enlace
                </button>
              </section>
            </>
          )}
        </fieldset>
      </div>
    </div>
  )
}
if (new URLSearchParams(location.search).has('preview') && sessionStorage.getItem('preview')) {
  root.render(<App data={JSON.parse(sessionStorage.getItem('preview'))} preview />)
} else
  request('data')
    .then((initial) => root.render(<Studio initial={initial} />))
    .catch(() => root.render(<p>Abre el estudio desde el servidor local de desarrollo.</p>))
