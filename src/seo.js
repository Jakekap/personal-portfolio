import { categories, translated, video } from './shared.js'

export const origin = 'https://jakekap.com'
export const languages = ['en', 'es']
export function pathFor(data, lang, project) {
  const base = lang === data.lang ? '/' : '/' + lang + '/'
  return base + (project ? 'projects/' + project.id + '/' : '')
}

export function routeFor(data, path) {
  const lang = languages.find((l) => path.startsWith('/' + l + '/')) || data.lang
  const project = data.projects.find((p) => !p.hidden && pathFor(data, lang, p) === path)
  return { lang, project }
}

export function metadata(data, lang, p) {
  const name = data.given + ' ' + data.family
  const es = lang === 'es'
  const brand = data.brand
  const home = origin + pathFor(data, lang)
  const address = (l) => origin + pathFor(data, l, p)
  const url = address(lang)
  const category =
    p &&
    ({
      web: es ? 'Desarrollo web' : 'Web development',
      '3d': es ? 'Arte 3D' : '3D art',
      games: es ? 'Desarrollo de videojuegos' : 'Game development',
    }[p.category] ||
      categories[p.category][es ? 0 : 1])
  const title = p
    ? p.title + ' · ' + category + ' | ' + brand + ' — ' + name
    : brand +
      ' — ' +
      name +
      ' | ' +
      (translated(data.headline || {}, lang) || translated(data.role, lang))
  const description =
    (p && translated(p.description, lang)) ||
    (p
      ? [p.title, category, p.tools, name, brand].filter(Boolean).join(' · ')
      : translated(data.services || {}, lang) || translated(data.bio, lang))
  const image = new URL(p?.media.find((src) => !video(src)) || data.portrait, origin).href
  const person = {
    '@type': 'Person',
    '@id': origin + '/#person',
    name,
    alternateName: brand,
    url: home,
    image: new URL(data.portrait, origin).href,
    jobTitle: translated(data.role, lang),
    sameAs: data.links.map((l) => l.url),
    knowsAbout: data.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  }
  const site = {
    '@type': 'WebSite',
    '@id': origin + '/#website',
    name: brand,
    url: origin + '/',
    inLanguage: languages,
    creator: { '@id': person['@id'] },
  }
  const page = {
    '@type': p ? 'WebPage' : 'ProfilePage',
    '@id': url + '#page',
    url,
    name: title,
    description,
    inLanguage: lang,
    isPartOf: { '@id': site['@id'] },
    mainEntity: p
      ? {
          '@type': 'CreativeWork',
          name: p.title,
          description,
          genre: category,
          url,
          creator: { '@id': person['@id'] },
          image: p.media.filter((src) => !video(src)).map((src) => new URL(src, origin).href),
        }
      : { '@id': person['@id'] },
  }
  const graph = { '@context': 'https://schema.org', '@graph': [site, person, page] }
  const tags = [
    ['title', {}, title],
    ['link', { rel: 'canonical', href: url }],
    ...[...languages, 'x-default'].map((l) => [
      'link',
      { rel: 'alternate', hreflang: l, href: address(l === 'x-default' ? data.lang : l) },
    ]),
    ...Object.entries({
      description,
      author: name,
      robots: 'max-image-preview:large',
      'twitter:card': 'summary_large_image',
      'twitter:title': title,
      'twitter:description': description,
      'twitter:image': image,
    }).map(([name, content]) => ['meta', { name, content }]),
    ...Object.entries({
      title,
      description,
      image,
      url,
      type: p ? 'article' : 'website',
      site_name: brand,
      'image:alt': p?.title || name + ' · ' + brand,
    }).map(([key, content]) => ['meta', { property: 'og:' + key, content }]),
    ['script', { type: 'application/ld+json' }, JSON.stringify(graph).replaceAll('<', '\\u003c')],
  ]
  return tags
}

export function updateHead(data, lang, p) {
  const fragment = document.createDocumentFragment()
  for (const [tag, attributes, value] of metadata(data, lang, p)) {
    const el = document.createElement(tag)
    el.setAttribute('data-seo', '')
    for (const [key, v] of Object.entries(attributes)) el.setAttribute(key, v)
    if (value) el.textContent = value
    fragment.append(el)
  }
  document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove())
  document.head.append(fragment)
}
