// Offline conversion of final painted animation strips to foot-aligned game cels.
// node scripts/actor-pack.mjs
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import { inspect } from './actor-source.mjs'
import { registrations } from './actor-registration.mjs'
const S = 128,
  cols = 16,
  size = S * cols,
  atlasHeight = S * 25,
  foot = 112,
  center = S / 2
const out = Buffer.alloc(size * atlasHeight * 4)
const dst = Buffer.alloc(S * S * 4)
const checkDir = 'art/actors/check'
// Protect the steel and fur highlights on the three low-contrast floors.
// Shared across every pose of a creature, including hit and fall.
const lightLevels = {
  mobs1: [1.2, 1.09, 1.14],
  mobs2: [1.19, 1.09, 1.09],
  mobs5: [1.27, 1.18, 1.22],
}
await mkdir(checkDir, { recursive: true })
await mkdir('public/actors', { recursive: true })
const srcRows = new Map()
for (const row of registrations) {
  const name = row[0]
  if (!srcRows.has(name)) srcRows.set(name, [])
  srcRows.get(name).push(row)
}
const used = new Set()
for (const [source, strips] of srcRows) {
  const sheet = await inspect(source)
  for (const [, start, target, scale, pivots, baseline] of strips) {
    const brightness = lightLevels[source.split('-')[0]]?.[start / 4] ?? 1.09
    for (let i = 0; i < 4; i++) {
      const index = target + i
      if (index < 0 || index >= (cols * atlasHeight) / S) throw Error('Destination out of range: ' + index)
      if (used.has(index)) throw Error('Duplicated destination: ' + index)
      used.add(index)
      const { image, bounds: b } = sheet.get(start + i)
      const w = Math.round(scale * (b.x2 - b.x1 + 1)),
        h = Math.round(scale * (b.y2 - b.y1 + 1))
      const x0 = center - Math.round((pivots[i] - b.x1) * scale)
      const y0 = foot - Math.round((baseline[i] - b.y1) * scale)
      if (x0 < 2 || y0 < 2 || x0 + w > S - 2 || y0 + h > S - 2)
        throw Error(`Out of bounds ${source} #${start + i} ->${index}: ${x0},${y0} ${w}x${h}`)
      const rgba = await image
        .resize(w, h, { fit: 'fill', kernel: 'lanczos3' })
        .modulate({ saturation: 1.13, brightness })
        .sharpen({ sigma: 0.54, m1: 1.12, m2: 1.5 })
        .raw()
        .toBuffer()
      dst.fill(0)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const s = (y * w + x) * 4,
            d = ((y0 + y) * S + x0 + x) * 4
          const a = rgba[s + 3]
          if (a < 98) continue
          dst[d] = rgba[s]
          dst[d + 1] = rgba[s + 1]
          dst[d + 2] = rgba[s + 2]
          dst[d + 3] = 255
        }
      for (let y = 1; y < S - 1; y++)
        for (let x = 1; x < S - 1; x++) {
          const s = (y * S + x) * 4
          const targetY = Math.floor(index / cols) * S + y
          const targetX = (index % cols) * S + x
          const d = (targetY * size + targetX) * 4
          if (dst[s + 3]) dst.copy(out, d, s, s + 4)
          else if (dst[s - 4 + 3] || dst[s + 4 + 3] || dst[s - S * 4 + 3] || dst[s + S * 4 + 3]) {
            out[d] = 14
            out[d + 1] = 11
            out[d + 2] = 25
            out[d + 3] = 207
          }
        }
    }
  }
}
if (used.size !== (cols * atlasHeight) / S) throw Error('Incomplete actor sheet')
// A single shared palette avoids color shimmer between frames. Keep transparency
// at the two ink opacities and avoid scattered noise from dithering.
const atlas = sharp(out, { raw: { width: size, height: atlasHeight, channels: 4 } })
const png = await atlas
  .png({ palette: true, colours: 256, dither: 0, effort: 9, compressionLevel: 9 })
  .toBuffer()
const decoded = await sharp(png).ensureAlpha().raw().toBuffer()
for (let i = 3; i < decoded.length; i += 4)
  if (decoded[i] !== out[i]) throw Error('Palette conversion changed alpha')
await writeFile('public/actors/actors.png', png)
console.log(`${used.size} cels, ${srcRows.size} source sheets, ${size}x${atlasHeight}`)
const contact = async (name, indices, rowSize, cw, ch, offsetY, zoom) => {
  const width = rowSize * cw,
    height = ch * Math.ceil(indices.length / rowSize)
  const items = []
  for (const [i, index] of indices.entries()) {
    const input = Buffer.alloc(cw * ch * 4)
    const left = (index % cols) * S + Math.floor((S - cw) / 2),
      top = Math.floor(index / cols) * S + offsetY
    for (let y = 0; y < ch; y++) {
      const start = ((y + top) * size + left) * 4
      decoded.copy(input, y * cw * 4, start, start + cw * 4)
    }
    items.push({
      input,
      raw: { width: cw, height: ch, channels: 4 },
      left: (i % rowSize) * cw,
      top: Math.floor(i / rowSize) * ch,
    })
  }
  const b = await sharp({ create: { width, height, channels: 4, background: '#252139' } })
    .composite(items)
    .png()
    .toBuffer()
  await sharp(b)
    .resize(width * zoom, height * zoom, { kernel: 'nearest' })
    .png()
    .toFile(checkDir + '/' + name + '.png')
}
const series = (i, n) => Array.from({ length: n }, (_, j) => i + j)
await contact('hero', series(0, 32), 8, 96, 98, 28, 2)
await contact('hero-back', series(368, 32), 8, 96, 98, 28, 2)
for (let biome = 0; biome < 6; biome++) {
  const first = 32 + biome * 36
  await contact('mobs' + biome, series(first, 24), 8, 104, 100, 26, 2)
  await contact('boss' + biome, series(first + 24, 12), 4, 128, 128, 0, 2)
  const fall = 248 + biome * 20
  await contact('fall' + biome, series(fall, 20), 4, 128, 128, 0, 2)
}
await contact(
  'cast',
  [0, ...Array.from({ length: 6 }, (_, n) => [0, 8, 16, 24].map((offset) => 32 + n * 36 + offset)).flat()],
  5,
  128,
  128,
  0,
  2,
)
