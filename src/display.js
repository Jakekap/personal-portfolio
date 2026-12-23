export function displayPainter(c) {
  let last = ''
  function update(t, mx, my, press, slide) {
    const blink = t % 4.9 < 0.15 && t > 1
    const happy = press > 0
    const px = Math.round(mx * 27),
      py = Math.round(-my * 18 + Math.sin(t * 2) * 3)
    const key = slide ? slide.key : [blink, happy, px, py, Math.floor(t * 2) % 4].join()
    if (last === key) return false
    last = key
    c.fillStyle = '#0b0d11'
    c.fillRect(0, 0, 640, 432)
    const lit = '#fff6d9'
    function pixels(x, y, pattern, s, color) {
      c.fillStyle = color
      for (const [j, row] of pattern.entries())
        for (let i = 0; i < row.length; i++)
          if (row[i] === '1') c.fillRect(x + i * s, y + j * s, s, s)
    }
    if (slide) {
      slide.paint(c, pixels)
    } else {
      c.save()
      c.translate(px, py)
      c.shadowColor = '#ffd788a0'
      c.shadowBlur = 15
      const eye = blink
        ? ['1111']
        : happy
          ? ['0110', '1001']
          : ['0110', '1111', '1111', '1111', '1111', '1111', '0110']
      for (const x of [181, 395]) pixels(x, blink ? 204 : happy ? 182 : 134, eye, 16, lit)
      pixels(248, 265, ['100000001', '010000010', '001111100'], 16, lit)
      c.shadowColor = '#ff4000'
      c.shadowBlur = 18
      for (const x of [132, 441]) pixels(x, 253, ['11011011', '11011011'], 8, '#ff5d30')
      c.restore()
    }
    const shade = c.createLinearGradient(0, 0, 310, 460)
    shade.addColorStop(0, '#ffffff20')
    shade.addColorStop(0.54, '#ccdcee08')
    shade.addColorStop(0.55, '#0000')
    shade.addColorStop(1, '#0001')
    c.fillStyle = shade
    c.fillRect(0, 0, 640, 432)
    c.fillStyle = '#0002'
    for (let y = 0; y < 432; y += 4) c.fillRect(0, y, 640, 1.25)
    return true
  }
  return update
}
