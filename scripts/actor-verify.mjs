// Run from the project root: node --import tsx scripts/actor-verify.mjs [--browser]
import assert from 'node:assert/strict'
import { readFile, readdir, access, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import {
  ACTORS,
  ACTOR_COLS,
  ACTOR_FOOT,
  ACTOR_FRAME,
  ACTOR_URL,
  actorFrame,
  BIOME_ACTORS,
} from '../src/actors.ts'
import { MOBS, BOSSES, BIOMES } from '../src/core/map.ts'
import { registrations } from './actor-registration.mjs'

const atlasPath = path.join('public', ACTOR_URL)
const { data, info } = await sharp(atlasPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const cols = ACTOR_COLS
const side = ACTOR_FRAME
const rows = info.height / side
const slots = rows * cols
assert.equal(info.width, cols * side)
assert.equal(info.height, 25 * side)
assert.equal(slots, 400)
assert.equal(ACTOR_FOOT, 112)
assert.equal(Object.keys(ACTORS).length, 25)
assert.deepEqual(
  BIOME_ACTORS,
  MOBS.map((types, i) => [...types, BOSSES[i]]),
)

const reachable = new Set()
for (const [id, entry] of Object.entries(ACTORS)) {
  for (const pose of ['idle', 'run', 'attack', 'heavy', 'hit', 'death']) {
    const strip = entry[pose]
    assert.ok(strip.length > 0, id + ' missing ' + pose)
    assert.equal(actorFrame(id, pose, -0.1), strip[0])
    assert.equal(actorFrame(id, pose, 1.1), strip.at(-1))
    for (let i = 0; i < strip.length; i++) {
      const time = (i + 0.5) / strip.length
      const cell = actorFrame(id, pose, time)
      const rear = actorFrame(id, pose, time, true)
      assert.equal(cell, strip[i])
      assert.ok(cell >= 0 && rear < slots && Number.isInteger(cell))
      assert.equal(rear, cell + (id === 'hero' ? 368 : 0))
      reachable.add(cell)
      reachable.add(rear)
    }
  }
  assert.equal(entry.death.length, BOSSES.includes(id) ? 8 : 4)
  assert.ok(new Set(entry.death).size === entry.death.length)
  assert.notEqual(entry.attack[0], entry.hit[0])
}
assert.equal(reachable.size, slots, 'All packed cels must be reachable from the animation selector')
const distinct = new Set()
let leastPixels = Infinity
let edgeMargin = side
for (let frame = 0; frame < slots; frame++) {
  const hash = createHash('sha256')
  let area = 0
  for (let y = 0; y < side; y++) {
    const row = ((Math.floor(frame / cols) * side + y) * info.width + (frame % cols) * side) * 4
    hash.update(data.subarray(row, row + side * 4))
    for (let x = 0; x < side; x++) {
      if (data[row + x * 4 + 3]) {
        area++
        edgeMargin = Math.min(x, y, side - 1 - y, side - 1 - x, edgeMargin)
      }
    }
  }
  leastPixels = Math.min(leastPixels, area)
  distinct.add(hash.digest('hex'))
}
assert.equal(distinct.size, slots, 'Repeated frame in atlas')
assert.ok(leastPixels > 100, 'Blank frame')
assert.ok(edgeMargin > 0, 'Clipped frame boundary')
const raw = 'art/actors/raw'
const prompts = (await readdir(raw)).filter((n) => n.endsWith('.json'))
const ids = new Set(prompts.map((file) => file.slice(0, -5)))
for (const [name] of registrations) assert.ok(ids.has(name), 'Missing source ' + name)
for (const name of ids) {
  const prompt = JSON.parse((await readFile(path.join(raw, name + '.json'), 'utf8')).replace(/^\uFEFF/, ''))
  assert.equal(prompt.id, name)
  assert.ok(prompt.prompt.length > 100)
  await access(path.join(raw, name + '.png'))
  for (const reference of prompt.refs) await access(path.join('art/actors', reference))
}
console.log({
  actors: Object.keys(ACTORS).length,
  slots,
  reachable: reachable.size,
  unique: distinct.size,
  leastPixels,
  edgeMargin,
  sources: ids.size,
})

if (process.argv.includes('--browser')) {
  const { build } = await import('vite')
  const { chromium, firefox } = await import('playwright')
  const output = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    build: {
      write: false,
      minify: false,
      lib: { entry: 'src/view/draw.ts', name: 'Draw', formats: ['iife'] },
    },
  })
  const js = (Array.isArray(output) ? output[0] : output).output.find((item) => item.type === 'chunk').code
  const root = path.resolve('public')
  const checkDir = 'art/actors/check'
  await mkdir(checkDir, { recursive: true })
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch({ headless: true })
    try {
      const page = await browser.newPage({ viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 })
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      // No server or external requests. Serve public files from memory via Playwright.
      await page.route('**/*', async (route) => {
        const url = new URL(route.request().url())
        if (url.origin !== 'https://actors.test') return route.abort()
        if (url.pathname === '/')
          return route.fulfill({
            contentType: 'text/html',
            body: '<!doctype html><body style="margin:0;background:#201c27"></body>',
          })
        if (!/^\/(world|actors|ui)\/[a-z0-9-]+\.(png|webp)$/.test(url.pathname)) return route.abort()
        return route.fulfill({ path: path.join(root, url.pathname) })
      })
      await page.goto('https://actors.test/')
      await page.addScriptTag({ content: js })
      const result = await page.evaluate(
        async ({ cols, side, slots, foot, biomes, scenes }) => {
          const { loadImages, surface, frame, oval } = window.Draw
          const textures = await loadImages()
          const atlas = textures.actors
          const source = surface(atlas.width, atlas.height)
          source.drawImage(atlas, 0, 0)
          const alpha = source.getImageData(0, 0, atlas.width, atlas.height).data
          const test = surface(side, side)
          for (let n = 0; n < slots; n++)
            for (const turn of [-1, 1]) {
              test.clearRect(0, 0, side, side)
              frame(test, atlas, n, side / 2, foot, turn)
              const rendered = test.getImageData(0, 0, side, side).data
              for (let y = 0; y < side; y++) {
                const start = ((Math.floor(n / cols) * side + y) * atlas.width + (n % cols) * side) * 4
                for (let x = 0; x < side; x++) {
                  const ix = turn === 1 ? x : side - 1 - x
                  if (rendered[(y * side + x) * 4 + 3] !== alpha[start + ix * 4 + 3])
                    throw Error('Incorrect pivot, crop or flip at ' + n)
                }
              }
            }
          const screen = surface(1536, 864, true)
          document.body.appendChild(screen.canvas)
          for (let row = 0; row < scenes.length; row++) {
            const ox = (row % 2) * 768,
              oy = Math.floor(row / 2) * 288
            screen.drawImage(textures[biomes[row]], 0, 77, 768, 288, ox, oy, 768, 288)
            for (const [n, x, y, flip, radius] of scenes[row]) {
              oval(screen, ox + x, oy + y, radius, Math.floor(radius * 0.38), 'rgba(5,3,14,.68)')
              frame(screen, atlas, n, ox + x, oy + y, flip)
            }
          }
          return { width: atlas.width, height: atlas.height, draws: slots * 2 }
        },
        {
          cols,
          side,
          slots,
          foot: ACTOR_FOOT,
          biomes: BIOMES,
          scenes: BIOME_ACTORS.map(([melee, caster, tank, boss], i) => [
            [actorFrame(caster, 'run', 0.15), 244, 125, 1, 13],
            [actorFrame(boss, 'heavy', 0.53), 493, 137, -1, 30],
            [actorFrame(melee, 'attack', 0.59), 316, 177, 1, 15],
            [
              actorFrame('hero', ['idle', 'attack', 'heavy'][i % 3], 0.48, i % 2 === 1),
              380,
              164,
              i % 2 ? 1 : -1,
              15,
            ],
            [actorFrame(tank, 'run', 0.27), 554, 207, -1, 18],
          ]),
        },
      )
      assert.deepEqual(errors, [])
      console.log(engine.name(), result)
      if (engine === chromium) await page.screenshot({ path: checkDir + '/in-world.png' })
    } finally {
      await browser.close()
    }
  }
}
