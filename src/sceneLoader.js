// Project scenes live in their own chunk so the landing page does not pay for them.
let scenes = null
let pending
export function loadScenes() {
  pending ||= import('./scenes/scenes.js').then((module) => (scenes = module.default))
  return pending
}
// undefined: still loading. null: this project has no scene and uses the plain viewer.
export const sceneFor = (id) => (scenes ? scenes[id] || null : undefined)
