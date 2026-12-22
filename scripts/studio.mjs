import { randomUUID, createHash } from 'node:crypto'
import { readFile, writeFile, mkdir, rename, access } from 'node:fs/promises'
import { promisify } from 'node:util'
import { execFile } from 'node:child_process'
import { validate, files, localFile } from '../src/shared.js'

const hash = (data) => createHash('sha256').update(data).digest('hex')
async function body(req, limit) {
  const parts = []
  let length = 0
  for await (const chunk of req) {
    length += chunk.length
    if (length > limit) throw Error('Archivo demasiado grande.')
    parts.push(chunk)
  }
  return Buffer.concat(parts)
}
const types = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
}
async function upload(req) {
  const type = req.headers['content-type']
  if (!Object.hasOwn(types, type)) throw Error('Formato no compatible.')
  const bytes = await body(req, 48 * 1024 * 1024)
  let ext = types[type],
    output = bytes
  if (type.startsWith('image/')) {
    const { default: sharp } = await import('sharp')
    const image = sharp(bytes, { limitInputPixels: 50000000 })
    const meta = await image.metadata()
    if (!['png', 'jpeg', 'webp', 'heif', 'gif'].includes(meta.format))
      throw Error('Imagen no válida.')
    if (!meta.pages || meta.pages === 1) {
      output = await image
        .rotate()
        .resize({ width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 92 })
        .toBuffer()
      ext = 'webp'
    }
  } else if (
    type === 'video/mp4'
      ? bytes.toString('ascii', 4, 8) !== 'ftyp'
      : bytes.toString('hex', 0, 4) !== '1a45dfa3'
  )
    throw Error('Vídeo no válido.')
  const path = '/uploads/' + hash(output).slice(0, 24) + '.' + ext
  await mkdir('public/uploads', { recursive: true })
  await writeFile('public' + path, output, { flag: 'wx' }).catch((e) => {
    if (e.code !== 'EEXIST') throw e
  })
  return { path }
}

export default function studio() {
  const token = randomUUID()
  let locked = false
  return {
    name: 'local-studio',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__studio', async (req, res) => {
        const reply = (status, data) => {
          res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          res.end(JSON.stringify(data))
        }
        const host = req.headers.host
        if (
          !/^(127\.0\.0\.1|localhost):\d+$/.test(host) ||
          !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
        )
          return reply(403, { error: 'Solo disponible en local.' })
        if (req.method === 'GET' && req.url === '/data') {
          const raw = await readFile('content.json')
          return reply(200, { token, data: JSON.parse(raw), version: hash(raw) })
        }
        if (
          req.method !== 'POST' ||
          req.headers.origin !== 'http://' + host ||
          req.headers['x-studio'] !== token
        )
          return reply(403, { error: 'Sesión caducada. Recarga el editor.' })
        if (locked) return reply(409, { error: 'Hay otra operación en curso.' })
        locked = true
        try {
          if (req.url === '/upload') return reply(200, await upload(req))
          const { version, data } = JSON.parse(await body(req, 2 * 1024 * 1024))
          const raw = await readFile('content.json')
          if (hash(raw) !== version)
            return reply(409, {
              error: 'Otra pestaña ha guardado cambios. Recarga antes de continuar.',
            })
          if (req.url === '/pages') {
            await promisify(execFile)(process.execPath, ['scripts/pages.mjs'], {
              windowsHide: true,
              timeout: 120000,
            })
            return reply(200, { ok: true })
          }
          if (req.url !== '/save') throw Error('Operación desconocida.')
          validate(data)
          for (const path of files(data).filter(localFile)) await access('public' + path)
          const next = JSON.stringify(data, null, 2) + '\n'
          await mkdir('.studio', { recursive: true })
          await writeFile('.studio/previous.json', raw)
          await writeFile('.studio/content.tmp', next)
          await rename('.studio/content.tmp', 'content.json')
          reply(200, { version: hash(next) })
        } catch (e) {
          reply(400, { error: e.message.slice(-700) })
        } finally {
          locked = false
        }
      })
    },
  }
}
