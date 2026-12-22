import test from 'node:test'
import assert from 'node:assert/strict'
import { round, steer, tick } from '../src/snake.js'

test('La cola avanza, la serpiente crece y la comida queda fuera del cuerpo', () => {
  const g = round()
  for (let i = 0; i < 4; i++) tick(g)
  assert.equal(g.body.length, 4)
  assert.equal(tick(g), 'eat')
  assert.equal(g.score, 10)
  assert.equal(g.body.length, 5)
  assert(!g.body.includes(g.food))
})
test('No permite invertir el rumbo y conserva dos giros rápidos', () => {
  const g = round()
  for (const key of ['left', 'up', 'down', 'left']) steer(g, key)
  tick(g)
  tick(g)
  assert.equal(g.body[0], 85)
})
test('Detecta paredes y cuerpo sin penalizar la casilla que libera la cola', () => {
  const g = round()
  g.body = [19, 18, 17]
  assert.equal(tick(g), 'over')
  const h = round()
  h.body = [22, 42, 43, 23]
  tick(h)
  assert.equal(h.state, 'run')
  const j = round()
  j.body = [22, 42, 43, 23, 24]
  assert.equal(tick(j), 'over')
})
test('La pausa detiene la simulación y llenar la pantalla gana', () => {
  const g = round()
  g.state = 'pause'
  tick(g)
  assert.equal(g.body[0], 106)
  g.state = 'run'
  g.body = Array.from({ length: 239 }, (_, i) => 238 - i)
  g.food = 239
  assert.equal(tick(g), 'won')
})
