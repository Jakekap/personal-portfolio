import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import studio from './scripts/studio.mjs'
import { translated } from './src/shared.js'
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
export default defineConfig({
  plugins: [
    react(),
    studio(),
    {
      name: 'visible-only',
      apply: 'build',
      enforce: 'pre',
      load(id) {
        if (!id.replaceAll('\\', '/').endsWith('/content.json')) return
        const data = JSON.parse(readFileSync(id, 'utf8'))
        data.projects = data.projects.filter((p) => !p.hidden)
        return JSON.stringify(data)
      },
    },
    {
      name: 'portfolio-meta',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          if (!html.includes('<!--portfolio-meta-->')) return html
          const d = JSON.parse(readFileSync('content.json', 'utf8'))
          const title = escape(
            [
              d.given + ' ' + d.family,
              translated(d.role, d.lang) + ' & ' + translated(d.specialty, d.lang),
            ].join(' · '),
          )
          const desc = escape(translated(d.bio, d.lang))
          const image = escape(new URL(d.worlds[0], 'https://jakekap.github.io').href)
          return html
            .replace('lang="es"', 'lang="' + d.lang + '"')
            .replace('<!--portfolio-meta-->', () =>
              [
                '<title>' + title + '</title>',
                '<meta name="description" content="' + desc + '">',
                '<meta property="og:title" content="' + title + '">',
                '<meta property="og:description" content="' + desc + '">',
                '<meta property="og:image" content="' + image + '">',
                '<meta name="twitter:card" content="summary_large_image">',
                '<link rel="preload" as="image" href="' + escape(d.worlds[0]) + '">',
              ].join('\n'),
            )
        },
      },
    },
  ],
  server: { host: '127.0.0.1', cors: false, watch: { ignored: ['**/.studio/**'] } },
  build: { copyPublicDir: false },
})
