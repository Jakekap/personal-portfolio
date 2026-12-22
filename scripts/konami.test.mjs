import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handheld } from '../src/handheld.js'

test('Snake requires the complete home console code on each visit after exit', (t) => {
  globalThis.window = new EventTarget()
  globalThis.document = Object.assign(new EventTarget(), { documentElement: { lang: 'es' } })
  const pad = handheld({ projects: [] }, { tap() {} }, () => {})
  t.after(() => {
    pad.dispose()
    delete globalThis.window
    delete globalThis.document
  })
  const code = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a']
  const visible = () => Boolean(pad.update(0, true)?.key.startsWith('snake'))
  for (const key of ['left', 'right', 'a', 'b']) {
    pad.press(key)
    assert.equal(pad.update(5, true), undefined)
  }
  code.slice(0, -1).forEach(pad.press)
  pad.press('next')
  assert.equal(visible(), false)
  code.slice(0, 5).forEach(pad.press)
  pad.update(0, false)
  code.slice(5).forEach(pad.press)
  assert.equal(visible(), false)
  for (const exit of ['b', 'exit']) {
    pad.press('up')
    code.forEach(pad.press)
    assert.equal(visible(), true)
    pad.press(exit)
    pad.press('a')
    assert.equal(visible(), false)
  }
})
