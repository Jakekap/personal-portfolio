export const categories = {
  web: ['Web', 'Web'],
  '3d': ['3D', '3D'],
  games: ['Videojuegos', 'Games'],
  pixel: ['Pixel art', 'Pixel art'],
  illustration: ['Ilustración', 'Illustration'],
  motion: ['Animación', 'Animation'],
}
export function translated(value, lang) {
  return value[lang] || value.es || value.en
}
export function video(url) {
  return /\.(mp4|webm)(?:[?#]|$)/i.test(url)
}
export function localFile(url) {
  return /^\/(media|worlds|uploads)\/(?:[\w-]+\/)*[\w-]+\.(webp|jpg|jpeg|png|gif|avif|mp4|webm)$/i.test(
    url,
  )
}
export function external(url) {
  try {
    return /^https?:\/\//i.test(url) && ['https:', 'http:'].includes(new URL(url).protocol)
  } catch {
    return false
  }
}
export const cvFile = (url) => /^\/cv\/[\w-]+\.pdf$/.test(url)
// '' shows the featured projects. A category shows all of its projects, archived or not.
export const inView = (p, view) =>
  view === 'archive' ? !!p.archived : view ? p.category === view : !p.archived
export function files(data) {
  return [data.portrait, ...data.projects.flatMap((p) => p.media)]
}
export function validate(data) {
  const required = (v) => typeof v === 'string' && v.trim()
  const localized = (v) =>
    typeof v?.es === 'string' && typeof v.en === 'string' && (required(v.es) || required(v.en))
  if (
    !['es', 'en'].includes(data.lang) ||
    ['headline', 'services'].some(
      (k) => data[k] != null && (typeof data[k].en !== 'string' || typeof data[k].es !== 'string'),
    ) ||
    !['brand', 'given', 'family'].every((k) => required(data[k])) ||
    !['role', 'specialty', 'eyebrow', 'cta', 'bio', 'contact'].every((k) => localized(data[k]))
  )
    throw Error('Completa el nombre y los textos de portada, perfil y contacto.')
  if (!/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(data.email)) throw Error('Revisa el correo.')
  if (
    (data.cv && !external(data.cv) && !cvFile(data.cv)) ||
    data.links.some((l) => !required(l.name) || !external(l.url))
  )
    throw Error('Revisa el CV y los enlaces de contacto. Usa https://')
  if (video(data.portrait)) throw Error('Usa una imagen para el retrato.')
  if (files(data).some((url) => !(localFile(url) || external(url))))
    throw Error('Revisa las rutas de los archivos o usa una URL https://')
  if (!data.projects.some((p) => !p.hidden)) throw Error('Deja al menos un proyecto visible.')
  if (!data.projects.some((p) => !p.hidden && !p.archived))
    throw Error('Deja al menos un proyecto destacado.')
  const ids = new Set()
  for (const p of data.projects) {
    if (
      !required(p.title) ||
      !Object.hasOwn(categories, p.category) ||
      !/^[-\w]+$/.test(p.id) ||
      ids.has(p.id)
    )
      throw Error(
        'Revisa el título y el identificador de cada proyecto. Deben ser únicos los identificadores.',
      )
    ids.add(p.id)
    if (!p.media.length && !p.demo && !p.repo)
      throw Error('Añade una imagen, vídeo o enlace a ' + p.title)
    if ([p.demo, p.repo].some((url) => url && !external(url)))
      throw Error('Revisa los enlaces de ' + p.title)
  }
}
