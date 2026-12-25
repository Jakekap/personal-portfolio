import { prerender } from './prerender.mjs'
import { build } from 'vite'
import { readFile, mkdir, writeFile, copyFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { cvFile, files, localFile, validate } from '../src/shared.js'
const data = JSON.parse(await readFile('content.json', 'utf8'))
validate(data)
data.projects = data.projects.filter((p) => !p.hidden)
await build()
await prerender(data)
for (const src of new Set([
  '/jk.svg',
  '/worlds/console.webp',
  '/worlds/parts.webp',
  '/worlds/orbit.webp',
  ...files(data).filter(localFile),
  ...[data.cv].filter(cvFile),
])) {
  await mkdir(dirname('dist' + src), { recursive: true })
  await copyFile('public' + src, 'dist' + src)
}
await writeFile('dist/.nojekyll', '')
await copyFile('src/scenes/gaegu-license.txt', 'dist/assets/gaegu-license.txt')
for (const [font, dir] of [
  ['anton', '@fontsource/anton'],
  ['geist', '@fontsource-variable/geist'],
  ['plex', '@fontsource/ibm-plex-mono'],
  ...[
    'bricolage-grotesque',
    'literata',
    'archivo',
    'unbounded',
    'big-shoulders',
    'quicksand',
    'nunito',
    'pixelify-sans',
  ].map((name) => [name, '@fontsource-variable/' + name]),
  ...[
    'lilita-one',
    'vt323',
    'chakra-petch',
    'bellefair',
    'barlow-condensed',
    'press-start-2p',
    'b612',
    'michroma',
    'jersey-10',
    'gloock',
  ].map((name) => [name, '@fontsource/' + name]),
]) {
  await copyFile('node_modules/' + dir + '/LICENSE', 'dist/assets/' + font + '-license.txt')
}
