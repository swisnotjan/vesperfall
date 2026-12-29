// Read RGBA animation sheets. A connected-component pass keeps long weapons,
// antlers and fabric attached even when they cross an invisible grid boundary.
import sharp from 'sharp'
import { readdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
const root = 'art/actors/raw/'
export async function inspect(name, grid = /^(hero|boss\d-fall)/.test(name) ? [4, 2] : [4, 3], folder = root) {
  const alpha = name === 'boss4-fall' ? 154 : 82
  const {
    data,
    info: { width: w, height: h },
  } = await sharp(folder + name + '.png')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const [cols, rows] = grid
  const n = w * h
  const tags = new Int32Array(n)
  const stack = new Int32Array(n)
  const parts = []
  let next = 0
  const add = (idx) => {
    if (idx < 0 || idx >= n || tags[idx] || data[idx * 4 + 3] < alpha) return
    tags[idx] = parts.length + 1
    stack[next++] = idx
  }
  for (let i = 0; i < n; ++i) {
    if (tags[i] || data[i * 4 + 3] < alpha) continue
    next = 0
    add(i)
    let x1 = w,
      y1 = h,
      x2 = 0,
      y2 = 0,
      area = 0,
      sx = 0,
      sy = 0
    while (next) {
      const ix = stack[--next],
        x = ix % w,
        y = Math.floor(ix / w)
      sx += x
      sy += y
      area++
      if (x < x1) x1 = x
      if (x > x2) x2 = x
      if (y < y1) y1 = y
      if (y > y2) y2 = y
      add(ix - w)
      add(ix + w)
      if (x > 0) {
        add(ix - 1)
        add(ix - 1 - w)
        add(ix - 1 + w)
      }
      if (x < w - 1) {
        add(ix + 1)
        add(ix + 1 - w)
        add(ix + 1 + w)
      }
    }
    const cx = sx / area,
      cy = sy / area
    parts.push({
      id: parts.length + 1,
      x1,
      y1,
      x2,
      y2,
      area,
      cx,
      cy,
      cell: Math.floor((cx / w) * cols) + cols * Math.floor((cy / h) * rows),
    })
  }
  const main = Array.from(
    { length: cols * rows },
    (_, cell) => parts.filter((p) => p.cell === cell).sort((a, b) => b.area - a.area)[0],
  )
  if (main.some((p) => !p))
    console.warn(
      'Missing cells',
      name,
      main.map((p) => p?.id ?? 'X'),
    )
  const boxDistance = (p, c) =>
    Math.max(0, c.x1 - p.cx, p.cx - c.x2) ** 2 +
    Math.max(0, c.y1 - p.cy, p.cy - c.y2) ** 2 +
    ((p.cx - c.cx) ** 2 + (p.cy - c.cy) ** 2) * 0.012
  const cells = main.map((p) => (p ? { ...p, parts: [p.id] } : null))
  const major = new Set(main.filter(Boolean).map((p) => p.id))
  for (const p of parts) {
    if (major.has(p.id) || p.area < 25) continue
    const c = main.filter(Boolean).sort((a, b) => boxDistance(p, a) - boxDistance(p, b))[0]
    if (boxDistance(p, c) > ((w / cols) * 0.15) ** 2) continue
    const rect = cells[c.cell]
    rect.x1 = Math.min(rect.x1, p.x1)
    rect.y1 = Math.min(rect.y1, p.y1)
    rect.x2 = Math.max(rect.x2, p.x2)
    rect.y2 = Math.max(rect.y2, p.y2)
    rect.parts.push(p.id)
  }
  const get = (i) => {
    const b = cells[i]
    if (!b) throw Error('Missing frame ' + name + '#' + i)
    const ww = b.x2 - b.x1 + 1,
      hh = b.y2 - b.y1 + 1
    const buf = Buffer.alloc(ww * hh * 4)
    for (let y = 0; y < hh; y++) {
      for (let x = 0; x < ww; x++) {
        const s = (y + b.y1) * w + (x + b.x1)
        if (!b.parts.includes(tags[s])) continue
        const dest = (x + y * ww) * 4
        buf[dest] = data[4 * s]
        buf[dest + 1] = data[4 * s + 1]
        buf[dest + 2] = data[4 * s + 2]
        buf[dest + 3] = 255
      }
    }
    return { image: sharp(buf, { raw: { width: ww, height: hh, channels: 4 } }), bounds: b }
  }
  return { name, w, h, cells, parts, get }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const list = process.argv.slice(2)
  const names = list.length
    ? list
    : (await readdir(root))
        .filter((n) => n.endsWith('.png') && !n.includes('seed'))
        .map((n) => n.slice(0, -4))
  for (const name of names) {
    const { w, h, cells, parts } = await inspect(name)
    console.log(name, w, h, 'main', parts.filter((p) => p.area > 5000).length)
    cells.forEach((c, i) =>
      console.log(
        i,
        c
          ? `${c.x1},${c.y1}..${c.x2},${c.y2} ${c.x2 - c.x1 + 1}x${c.y2 - c.y1 + 1} center=${c.cx | 0},${c.cy | 0} ${c.parts.length}`
          : 'NONE',
      ),
    )
  }
}
