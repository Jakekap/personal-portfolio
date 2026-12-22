import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { languages, metadata, origin, pathFor } from '../src/seo.js'

export async function prerender(data) {
  const template = await readFile('dist/index.html', 'utf8')
  if (!template.includes('name="portfolio-head"') || !template.includes('<div id="root"></div>'))
    throw Error('Missing HTML template markers')
  // The entire landing page stylesheet is small. Inline it on entry pages
  // so the first paint does not wait for a second round trip to Pages.
  let landing = template
  for (const [link, href] of template.matchAll(
    /<link rel="stylesheet"[^>]*href="(\/assets\/[\w.-]+\.css)"[^>]*>/g,
  )) {
    const css = await readFile('dist' + href, 'utf8')
    landing = landing.replace(link, () => '<style>' + css + '</style>')
  }
  const font = (await readdir('dist/assets')).find(
    (name) => name.startsWith('anton-') && name.endsWith('.woff2'),
  )
  const preload = font
    ? '<link rel="preload" href="/assets/' + font + '" as="font" type="font/woff2" crossorigin>'
    : ''
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    ssr: { noExternal: ['gsap'] },
  })
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.jsx')
    const urls = []
    for (const project of [null, ...data.projects]) {
      for (const lang of languages) {
        const path = pathFor(data, lang, project)
        const head = metadata(data, lang, project)
          .map(([tag, attrs, value]) => {
            const props = { ...attrs, 'data-seo': '' }
            if (props.hreflang) {
              props.hrefLang = props.hreflang
              delete props.hreflang
            }
            if (tag === 'script') {
              props.dangerouslySetInnerHTML = { __html: value }
              value = undefined
            }
            return renderToStaticMarkup(createElement(tag, props, value))
          })
          .join('\n')
        const body = renderToString(createElement(App, { data, path }))
        const html = (project ? template : landing)
          .replace('lang="es"', 'lang="' + lang + '"')
          .replace(/<meta name="portfolio-head"[^>]*>/, () => preload + head)
          .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>')
        await mkdir('dist' + path, { recursive: true })
        await writeFile('dist' + path + 'index.html', html)
        urls.push('<url><loc>' + origin + path + '</loc></url>')
      }
    }
    await writeFile(
      'dist/sitemap.xml',
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        urls.join('\n') +
        '\n</urlset>\n',
    )
    await writeFile(
      'dist/robots.txt',
      'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n',
    )
    console.log('Páginas generadas:', urls.length)
  } finally {
    await server.close()
  }
}
