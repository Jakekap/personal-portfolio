// Phones and tablets get the same page with less work per frame.
export const lite = () =>
  typeof matchMedia === 'function' && matchMedia('(pointer: coarse), (max-width: 760px)').matches

// Give the browser a turn between slices so scrolling never waits for a long task.
const pause = () =>
  globalThis.scheduler?.yield
    ? globalThis.scheduler.yield()
    : new Promise((done) => setTimeout(done, 0))
export async function inSlices(steps, signal, budget = 6) {
  let start = performance.now()
  for (;;) {
    const { done, value } = steps.next()
    if (done) return value
    if (performance.now() - start > budget) {
      await pause()
      signal?.throwIfAborted()
      start = performance.now()
    }
  }
}

// Decode project covers away from the main thread, already cropped for the LCD.
const covers = new Map()
export function lcdCover(image, wake) {
  const key = image.currentSrc || image.src
  if (covers.has(key)) return covers.get(key)
  if (typeof createImageBitmap !== 'function') return image
  covers.set(key, null)
  const w = image.naturalWidth,
    h = image.naturalHeight
  const k = Math.max(640 / w, 432 / h)
  const sw = 640 / k,
    sh = 432 / k
  fetch(key)
    .then((reply) => reply.blob())
    .then((blob) =>
      createImageBitmap(blob, (w - sw) / 2, (h - sh) / 2, sw, sh, {
        resizeWidth: 640,
        resizeHeight: 432,
        resizeQuality: 'medium',
      }),
    )
    .catch(() => image)
    .then((cover) => {
      covers.set(key, cover)
      wake?.()
    })
  return null
}
