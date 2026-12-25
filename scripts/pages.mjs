import './build.mjs'
import { readFile, readdir, writeFile, mkdir, copyFile, lstat, unlink } from 'node:fs/promises'
import { dirname, resolve, join } from 'node:path'
import { createHash } from 'node:crypto'

const root = resolve('../jakekap.github.io')
const manifest = join(root, '.portfolio-files.json')
const exists = async (p) =>
  lstat(p).catch((e) => {
    if (e.code !== 'ENOENT') throw e
  })
if (!(await exists(root))?.isDirectory() || !(await exists(join(root, '.git')))?.isDirectory())
  throw Error('No encuentro el repositorio vecino jakekap.github.io.')
const hash = async (path) =>
  createHash('sha256')
    .update(await readFile(path))
    .digest('hex')
async function target(name) {
  if (
    !/^(?:assets|uploads|worlds|media)\/(?:[\w-]+\/)*[\w.-]+$|^(?:(?:en|es)\/)?(?:projects\/[\w-]+\/)?index\.html$|^cv\/[\w-]+\.pdf$|^(?:robots\.txt|sitemap\.xml|jk\.svg|\.nojekyll)$/.test(
      name,
    ) ||
    name.includes('..')
  )
    throw Error('Ruta inesperada en la compilación.')
  let path = root
  for (const dir of name.split('/')) {
    path = join(path, dir)
    if ((await exists(path))?.isSymbolicLink()) throw Error('Enlace simbólico en ' + name)
  }
  return path
}
const state = await exists(manifest)
if (state?.isSymbolicLink()) throw Error('Manifiesto no válido.')
const old = state ? JSON.parse(await readFile(manifest, 'utf8')) : {}
const current = {}
for (const file of await readdir('dist', { recursive: true })) {
  const name = file.replaceAll('\\', '/')
  if ((await lstat(join('dist', name))).isFile()) current[name] = await hash(join('dist', name))
}
// Check every destination before changing anything, including stale assets.
for (const name of new Set([...Object.keys(old), ...Object.keys(current)])) {
  const path = await target(name)
  if (await exists(path)) {
    const digest = await hash(path)
    if (digest !== old[name] && digest !== current[name])
      throw Error('Hay cambios locales en ' + name + '. Revísalos antes de preparar Pages.')
  }
}
for (const name of Object.keys(current).sort(
  (a, b) => Number(a === 'index.html') - Number(b === 'index.html'),
)) {
  const dest = await target(name)
  await mkdir(dirname(dest), { recursive: true })
  await copyFile(join('dist', name), dest)
}
for (const name of Object.keys(old)) {
  const path = await target(name)
  if (!(name in current) && (await exists(path)) && (await hash(path)) === old[name])
    await unlink(path)
}
await writeFile(manifest, JSON.stringify(current, null, 2) + '\n')
console.log('Versión local preparada en ' + root)
