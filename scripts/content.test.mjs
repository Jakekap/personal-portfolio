import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { validate, files, translated, video, localFile, external } from '../src/shared.js'

const original = JSON.parse(readFileSync('content.json'))
test('El contenido es válido y sus archivos locales existen', () => {
  validate(original)
  for (const path of files(original).filter(localFile)) assert.ok(existsSync('public' + path), path)
})
test('Las rutas locales se limitan a archivos multimedia', () => {
  for (const invalid of [
    '/media/../../secret.png',
    '//outside.test/file.jpg',
    '/uploads/index.html',
    '/media/a.js',
    '/worlds/%2e%2e/image.png',
    '/media/s.svg',
    'javascript:alert(1)',
  ]) {
    assert.ok(!external(invalid) && !localFile(invalid))
  }
  assert.ok(video('/media/3d/demo.mp4') && video('https://example.org/demo.webm?version=2'))
})
test('El español y el inglés son alternativas si falta una traducción', () => {
  assert.equal(translated({ es: 'Hola', en: '' }, 'en'), 'Hola')
  assert.equal(translated({ es: '', en: 'Hello' }, 'es'), 'Hello')
})
test('El editor bloquea URLs inseguras, identificadores repetidos y portadas vacías', () => {
  for (const change of [
    (d) => d.projects.push(d.projects[0]),
    (d) => (d.portrait = ''),
    (d) => (d.projects[0].repo = 'javascript:alert(1)'),
    (d) => d.links.push({ name: 'test', url: 'file:///secret' }),
    (d) => d.projects.forEach((p) => (p.hidden = true)),
    (d) => (d.portrait = '/uploads/clip.mp4'),
  ]) {
    const data = structuredClone(original)
    change(data)
    assert.throws(() => validate(data))
  }
})
