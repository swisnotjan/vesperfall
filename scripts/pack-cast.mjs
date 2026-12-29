// Repack the two campaign heroes from art/cast. Requires the source archive, not needed at runtime.
// node scripts/pack-cast.mjs [--review] [--check]
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { inspect } from './actor-source.mjs'

const side = 128, columns = 16, rows = 8, ground = 112
const width = side * columns, height = side * rows
const cells = Buffer.alloc(width * height * 4)
const seen = new Set()
const review = process.argv.includes('--review')
const check = process.argv.includes('--check')
const groups = ['ruta', 'ruta-back', 'saven', 'saven-back']
const moves = ['still', 'run', 'cut', 'chop']

// One reduction ratio per sheet. Ground pivots are in source coordinates,
// hand-registered between the feet so a sword, braid or sleeve can move
// independently of the player's collision point. Each sheet reads 4 by 2.
// Entries: full standing height, pivot X, pivot Y, exposure multiplier.
// Match average brightness across angles so turning does not flash on dark floors.
const registration = {
  'ruta-back-chop': [295, [220, 663, 1107, 1536, 205, 651, 1093, 1536], [400, 400, 400, 400, 842, 842, 842, 842], 1.17],
  'ruta-back-cut': [340, [204, 648, 1090, 1504, 209, 666, 1089, 1537], [395, 395, 395, 395, 842, 844, 842, 839], 1.23],
  'ruta-back-run': [368, [244, 676, 1105, 1536, 242, 674, 1104, 1535], [391, 383, 390, 400, 823, 817, 824, 837], 1.09],
  'ruta-back-still': [348, [240, 684, 1127, 1570, 242, 668, 1095, 1547], [389, 389, 389, 389, 828, 810, 797, 782], 1.17],
  'ruta-chop': [303, [220, 652, 1106, 1518, 189, 634, 1075, 1540], [408, 408, 408, 408, 832, 832, 832, 832], 1.1],
  'ruta-cut': [363, [226, 668, 1110, 1536, 213, 666, 1109, 1551], [385, 385, 385, 385, 829, 833, 831, 829], 1.15],
  'ruta-run': [385, [238, 688, 1122, 1565, 238, 678, 1116, 1563], [404, 396, 406, 404, 846, 838, 847, 857], 1.2],
  'ruta-still': [360, [232, 668, 1118, 1554, 232, 661, 1092, 1549], [386, 386, 388, 388, 831, 815, 802, 785], 1.2],
  'saven-back-chop': [278, [218, 661, 1105, 1518, 186, 627, 1071, 1529], [375, 375, 375, 377, 823, 823, 823, 816], 1.11],
  'saven-back-cut': [371, [221, 631, 1059, 1480, 173, 620, 1073, 1545], [389, 377, 375, 373, 816, 816, 818, 832], 1.11],
  'saven-back-run': [382, [221, 674, 1110, 1554, 230, 670, 1111, 1550], [389, 381, 389, 402, 828, 828, 834, 846], 1.09],
  'saven-back-still': [372, [218, 659, 1103, 1552, 218, 631, 1064, 1520], [388, 388, 388, 388, 831, 820, 815, 802], 1.11],
  'saven-chop': [310, [218, 659, 1105, 1527, 191, 632, 1075, 1520], [403, 403, 403, 403, 844, 844, 844, 844], 1.23],
  'saven-cut': [365, [211, 645, 1081, 1498, 166, 615, 1093, 1544], [390, 387, 386, 379, 822, 823, 833, 833], 1.23],
  'saven-run': [375, [233, 678, 1121, 1565, 239, 682, 1114, 1560], [395, 390, 396, 409, 837, 834, 840, 847], 1.23],
  'saven-still': [383, [223, 666, 1109, 1552, 223, 643, 1080, 1526], [397, 397, 392, 397, 841, 813, 797, 780], 1.21],
}

let leastInk = Infinity, border = side
for (const [view, group] of groups.entries()) {
  for (const [action, move] of moves.entries()) {
    const name = group + '-' + move
    const [standHeight, xs, ys, brightness] = registration[name]
    const strip = await inspect(name, [4, 2], 'art/cast/')
    const scale = 53 / standHeight
    for (let i = 0; i < 8; i++) {
      const n = view * 32 + action * 8 + i
      const { image, bounds: b } = strip.get(i)
      const w = Math.round((b.x2 - b.x1 + 1) * scale)
      const h = Math.round((b.y2 - b.y1 + 1) * scale)
      const x0 = side / 2 - Math.round((xs[i] - b.x1) * scale)
      const y0 = ground - Math.round((ys[i] - b.y1) * scale)
      const gap = Math.min(x0, y0, side - x0 - w, side - y0 - h)
      assert.ok(gap >= 2, name + ' clipped in frame ' + i)
      border = Math.min(border, gap - 1)
      const rgba = await image
        .resize(w, h, { fit: 'fill', kernel: 'lanczos3' })
        .modulate({ saturation: 1.13, brightness })
        .sharpen({ sigma: 0.54, m1: 1.12, m2: 1.5 })
        .raw().toBuffer()
      // Match the outline and alpha levels of the knight and all 24 enemies.
      const offsetX = n % columns * side + x0
      const offsetY = Math.floor(n / columns) * side + y0
      let ink = 0
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const s = 4 * (y * w + x)
          if (rgba[s + 3] < 98) continue
          const d = 4 * ((offsetY + y) * width + offsetX + x)
          rgba.copy(cells, d, s, s + 3)
          cells[d + 3] = 255
          ink++
          for (const p of [d - 4, d + 4, d - width * 4, d + width * 4]) {
            if (!cells[p + 3]) cells.writeUInt32BE(0x0e0b19cf, p)
          }
        }
      }
      assert.ok(ink > 360, name + ' blank or damaged in frame ' + i)
      leastInk = Math.min(leastInk, ink)
    }
  }
}

const png = await sharp(cells, { raw: { width, height, channels: 4 } })
  .png({ palette: true, colours: 256, dither: 0, effort: 9, compressionLevel: 9 })
  .toBuffer()
const packed = await sharp(png).ensureAlpha().raw().toBuffer()
for (let i = 3; i < packed.length; i += 4) {
  assert.equal(packed[i], cells[i], 'Palette conversion changed transparency')
}
const tiles = []
for (let n = 0; n < rows * columns; n++) {
  const tile = Buffer.alloc(side * side * 4)
  for (let y = 0; y < side; y++) {
    const start = ((Math.floor(n / columns) * side + y) * width + n % columns * side) * 4
    packed.copy(tile, y * side * 4, start, start + side * 4)
  }
  seen.add(createHash('sha256').update(tile).digest('hex'))
  if (review) {
    const input = await sharp(tile, { raw: { width: side, height: side, channels: 4 } })
      .extract({ left: 16, top: 28, width: 96, height: 98 })
      .resize(192, 196, { kernel: 'nearest' }).png().toBuffer()
    tiles.push({ input, left: n % 8 * 192, top: Math.floor((n % 32) / 8) * 196 })
  }
}
assert.equal(seen.size, rows * columns, 'Duplicated frame in cast sheet')
if (review) {
  await mkdir('qa/cast', { recursive: true })
  for (const [i, group] of groups.entries()) {
    await sharp({ create: { width: 1536, height: 784, channels: 3, background: '#252139' } })
      .composite(tiles.slice(i * 32, (i + 1) * 32)).png().toFile('qa/cast/' + group + '.png')
  }
}
const output = 'public/actors/cast.png'
if (check) {
  const game = await readFile(output)
  assert.ok(game.equals(png), 'The packed cast differs from the checked-in atlas')
} else {
  await mkdir('public/actors', { recursive: true })
  await writeFile(output, png)
}
console.log({ width, height, distinct: seen.size, leastInk, border })
