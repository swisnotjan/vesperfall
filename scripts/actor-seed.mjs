// Usage: node scripts/actor-seed.mjs [source-name] [cols] [rows] [seed-fraction]
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
const [id = 'hero-seed', c = '4', r = '2', f = '0.7'] = process.argv.slice(2)
const cols = Number(c),
  rows = Number(r),
  fraction = Number(f)
const size = Math.floor(2048 / cols)
const src = sharp(`art/actors/raw/${id}.png`).ensureAlpha()
const targetSize = Math.round(fraction * size)
const { data: input, info } = await src
  .resize(targetSize, targetSize, { fit: 'inside', kernel: sharp.kernel.lanczos3 })
  .png()
  .toBuffer({ resolveWithObject: true })
await mkdir('art/actors/seeds', { recursive: true })
await sharp({ create: { width: size * cols, height: size * rows, channels: 4, background: '#00000000' } })
  .composite([
    { input, top: Math.round(0.82 * size - info.height), left: Math.round((size - info.width) / 2) },
  ])
  .png()
  .toFile(`art/actors/seeds/${id}-${cols}x${rows}.png`)
