import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { shell } from '../src/console.js'

test('La credencial tiene una sola superficie frontal impresa, incluso al reducirla y girarla', () => {
  const parent = new Group()
  const paper = new MeshBasicMaterial()
  const portrait = new MeshBasicMaterial()
  const badge = shell(parent, paper, 2.76, 3.59, 0.074, 0.12, 0.029, 0, 0, 0, portrait)
  for (const scale of [0.015, 0.25, 1, 1.22]) {
    parent.scale.setScalar(scale)
    badge.rotation.set(-0.15, 1.15 - scale, 0.17)
    parent.updateMatrixWorld()
    for (const [x, y] of [
      [0.13, 0.09],
      [-1, 0.89],
      [0.87, -1.21],
    ]) {
      const from = badge.localToWorld(new Vector3(x, y, 1))
      const dir = badge
        .localToWorld(new Vector3(x, y, 0))
        .sub(from)
        .normalize()
      const hits = new Raycaster(from, dir).intersectObject(parent)
      assert.equal(hits.length, 1)
      assert.equal(badge.material[hits[0].face.materialIndex], portrait)
      assert.ok(Math.abs(hits[0].uv.x - (0.5 + x / 2.702)) < 1e-5)
      assert.ok(Math.abs(hits[0].uv.y - (0.5 + y / 3.532)) < 1e-5)
    }
  }
})
