import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { languages, origin, pathFor, routeFor, metadata } from '../src/seo.js'
const content = JSON.parse(readFileSync('content.json'))

test('Cada página tiene una dirección por idioma y alternativas recíprocas', () => {
  for (const lang of languages) {
    const data = { ...content, lang }
    const urls = new Set()
    for (const p of [undefined, ...data.projects.filter((p) => !p.hidden)]) {
      for (const l of languages) {
        const path = pathFor(data, l, p)
        assert(!urls.has(path))
        urls.add(path)
        assert.deepEqual(routeFor(data, path), { lang: l, project: p })
        const tags = metadata(data, l, p)
        assert(tags[0][2].includes(data.brand))
        assert.equal(tags.find(([, a]) => a.rel === 'canonical')[1].href, origin + path)
        for (const alt of [...languages, 'x-default']) {
          assert.equal(
            tags.find(([, a]) => a.hreflang === alt)[1].href,
            origin + pathFor(data, alt === 'x-default' ? lang : alt, p),
          )
        }
      }
    }
  }
})
test('El marcado identifica al autor y escapa el texto editable', () => {
  const data = { ...content, brand: 'Jakekap </script>' }
  const json = metadata(data, data.lang).find(([tag]) => tag === 'script')[2]
  assert(!json.includes('</script>'))
  const [site, person, page] = JSON.parse(json)['@graph']
  assert.equal(site.name, data.brand)
  assert.equal(person.alternateName, data.brand)
  assert.equal(page.mainEntity['@id'], person['@id'])
})
test('Los proyectos ocultos no tienen ruta pública', () => {
  const hidden = { ...content.projects[0], hidden: true }
  const data = { ...content, projects: [hidden] }
  assert.equal(routeFor(data, pathFor(data, data.lang, hidden)).project, undefined)
})
