/** Browser checks with the real local assets. Run with node scripts/audio-test.mjs. */
import assert from 'node:assert/strict'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, firefox } from 'playwright'
import { tsImport } from 'tsx/esm/api'
import { build } from 'esbuild'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const files = resolve(root, 'public/audio')
const code = (await build({entryPoints:[resolve(root,'src/sound.ts')], bundle:true, write:false, format:'esm',target:'es2022'})).outputFiles[0].text
const host = 'http://vesperfall.test/'
const score = ['abbey', 'forest', 'crypt', 'forge', 'frost', 'moon']
const field = ['rain', 'grove', 'water', 'lava', 'wind', 'nave']
const allowed = new Set([...score, ...field, 'boss'].map(k => k + '.mp3').concat(['cues.flac', 'cues.json']))
const index = JSON.parse(await readFile(resolve(files, 'cues.json'), 'utf8'))
const events = Object.keys(index.takes).filter(n => n !== 'stepLeaf' && n !== 'stepSnow')
const total = Object.values(index.takes).flat().reduce((end, [a, len]) => {
  assert.equal(end, a, 'non-contiguous sound bank')
  return a + len
}, 0) / index.rate

// Exercise the real event stream at ordinary and high typing speeds.
const { Game, defaults } = await tsImport('../src/core/game.ts', import.meta.url)
const game = new Game()
const trace = []
let typeAt = 12
for (let frame = 0; frame < 60 * 15; frame++) {
  if (frame >= typeAt) {
    game.type(frame >= 184 && frame < 195 && game.expected !== 'я' ? 'я' : game.expected)
    typeAt += frame < 420 ? 14 : 7
  }
  game.update(1 / 60)
  const queue = game.drain()
  if (queue.length) trace.push([frame / 60, queue, game.r.player.x])
}
assert(trace.some(([, queue]) => queue.some(e => e.kind === 'strike' && e.heavy)))

async function run(browserType) {
  const name = browserType.name()
  const browser = await browserType.launch({ headless: true })
  try {
    const page = await browser.newPage()
    const errors = []
    const fetched = new Set()
    page.on('pageerror', e => errors.push(e.message))
    await page.route(host + '**', async route => {
      const file = route.request().url().slice(host.length)
      if (!file) return route.fulfill({ contentType: 'text/html', body:
        '<button>Play</button><script type=module>import {sound} from "./sound.js";window.sound=sound;sound.preload();document.querySelector("button").onclick=()=>sound.unlock()</script>' })
      if (file === 'sound.js') return route.fulfill({ contentType: 'application/javascript', body: code })
      if (file === 'favicon.ico') return route.fulfill({ status: 204 })
      const key = file.slice('audio/'.length)
      if (!file.startsWith('audio/') || !allowed.has(key)) return route.abort()
      fetched.add(key)
      return route.fulfill({ path: resolve(files, key) })
    })
    await page.goto(host)
    await page.waitForFunction(() => window.sound)
    assert.equal(await page.evaluate(() => !!sound.ctx), false, 'preload created a context before user input')
    await page.click('button')
    await page.waitForFunction(() => sound.effects && sound.musicBed.current && sound.fieldBed.current && sound.ctx.state === 'running', null, { timeout: 12_000 })
    const decoded = await page.evaluate(() => {
      const native = AudioBufferSourceNode.prototype.start
      window.calls = []
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.buffer === sound.effects) window.calls.push(args)
        return native.apply(this, args)
      }
      const c = sound.ctx
      const meter = c.createAnalyser()
      sound.master.connect(meter)
      window.rms = () => {
        const data = new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(data)
        return Math.sqrt(data.reduce((s, v) => s + v * v, 0) / data.length)
      }
      return { duration: sound.effects.duration, sampleRate: c.sampleRate }
    })
    assert(Math.abs(decoded.duration - total) <= .002, 'FLAC duration failed')
    await page.waitForFunction(() => rms() > .0005, null, { timeout: 4000 })
    const inspect = async () => page.evaluate(() => [sound.musicBed.current, sound.fieldBed.current].map(track => {
      const { name, source: { buffer } } = track
      const data = buffer.getChannelData(0)
      const lead = data.findIndex(s => Math.abs(s) > .0001)
      let end = data.length - 1
      while (end && Math.abs(data[end]) < .0001) end--
      return { name, time: +buffer.duration.toFixed(5), lead, tail: data.length - 1 - end }
    }))
    const tracks = await inspect()
    const check = await page.evaluate(async keys => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
      const results = {}
      for (const k of keys) {
        sound.last.clear()
        const n = calls.length
        sound.play(k, .35, 1)
        results[k] = calls.length - n
        for (const v of sound.voices) v.source.stop()
        await wait(55)
      }
      sound.last.clear()
      const n = calls.length
      for (let i = 0; i < 80; i++) sound.play('hit')
      results.cooldown = calls.length - n
      for (const key of keys) sound.play(key)
      results.limit = sound.voices.size
      return results
    }, events)
    for (const key of events) assert.equal(check[key], 1, 'missed ' + key)
    assert.equal(check.cooldown, 1)
    assert(check.limit <= 15)
    for (const method of ['pause', 'mute', 'hidden']) {
      const gate = (state) => page.evaluate(([m, state]) => {
        if (m === 'hidden') {
          if (state) Object.defineProperty(document, 'hidden', { value: true, configurable: true })
          else delete document.hidden
          document.dispatchEvent(new Event('visibilitychange'))
        } else sound[m](state)
      }, [method, state])
      await gate(true)
      await page.waitForFunction(() => sound.ctx.state === 'suspended', null, { timeout: 3000 })
      const quiet = await page.evaluate(() => {
        const n = calls.length
        sound.play('hit')
        return calls.length === n
      })
      assert(quiet)
      await gate(false)
      await page.click('button')
      await page.waitForFunction(() => sound.ctx.state === 'running', null, { timeout: 3000 })
    }
    await page.evaluate(() => { sound.volume(0, 0) })
    await page.waitForFunction(() => rms() < .00001, null, { timeout: 4000 })
    await page.evaluate(() => { sound.volume(.65, .8) })
    await page.waitForFunction(() => rms() > .0001, null, { timeout: 4000 })

    const eventCheck = await page.evaluate(() => {
      sound.last.clear()
      const start = calls.length
      for (let i = 0; i < 80; i++) sound.event({ kind: 'crit', heavy: true })
      const crit = calls.length - start
      sound.last.clear()
      const waveStart = calls.length
      for (let i = 0; i < 10; i++) {
        sound.last.clear()
        sound.event({ kind: 'attack', id: 4, spell: 'tide', boss: true })
      }
      const wave = calls.length - waveStart
      const bossCuts = []
      for (let biome = 0; biome < 6; biome++) {
        sound.biome = biome
        sound.last.clear()
        sound.event({ kind: 'start', boss: true })
        bossCuts.push(calls.at(-1)?.[1])
      }
      sound.biome = 0
      return { crit, wave, bosses: new Set(bossCuts).size }
    })
    assert.deepEqual(eventCheck, { crit: 1, wave: 1, bosses: 6 })
    if (name === 'chromium' && process.argv.includes('--record')) {
      await page.waitForTimeout(4100)
      const bytes = await page.evaluate(async ({ trace, options }) => {
        sound.volume(options.music, options.effects)
        const target = sound.ctx.createMediaStreamDestination()
        sound.master.connect(target)
        const recorder = new MediaRecorder(target.stream)
        const chunks = []
        const done = new Promise(resolve => {
          recorder.ondataavailable = ev => chunks.push(ev.data)
          recorder.onstop = async () => resolve([...new Uint8Array(await new Blob(chunks).arrayBuffer())])
        })
        recorder.start()
        const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
        await wait(500)
        const start = performance.now()
        for (const [seconds, queue, x] of trace) {
          await wait(Math.max(0, seconds * 1000 - (performance.now() - start)))
          for (const event of queue) sound.event(event, (event.x - x) / 280)
        }
        await wait(1300)
        recorder.stop()
        return done
      }, { trace, options: defaults() })
      const dir = resolve(root, 'art/audio/edits')
      await mkdir(dir, { recursive: true })
      await writeFile(resolve(dir, 'browser.webm'), Buffer.from(bytes))
    }

    // Visit every track and then supersede two requests before they can finish.
    for (let i = 1; i < score.length; i++) {
      await page.evaluate(n => { sound.scene(n); sound.play('step') }, i)
      await page.waitForFunction(([m, a]) => sound.musicBed.current.name === m && sound.fieldBed.current.name === a,
        [score[i], field[i]], { timeout: 9000 })
      tracks.push(...await inspect())
    }
    await page.evaluate(() => { sound.scene(0); sound.scene(4); sound.scene(2, true) })
    await page.waitForFunction(() => sound.musicBed.current.name === 'boss' && sound.fieldBed.current.name === 'water', null, { timeout: 9000 })
    tracks.push((await inspect())[0])
    if (process.argv.includes('--loops')) console.table(tracks)
    for (const track of tracks) assert(track.lead >= 0 && track.tail >= 0 && track.time >= 24, track.name)
    await page.waitForTimeout(1250)
    assert(await page.evaluate(() => sound.musicBed.current.name === 'boss' && sound.fieldBed.current.name === 'water' && rms() > .0001))
    // Measure both buses in the final paragraph and again after the curtain.
    const mix=await page.evaluate(async () => {
      const read=()=>[sound.score.gain.value,sound.field.gain.value]
      const samples=[read()]
      for(const depth of [1,2,0]){
        sound.scene(2,false,depth)
        const time=sound.ctx.currentTime
        while(sound.ctx.currentTime-time<1.6)await new Promise(r=>setTimeout(r,36))
        samples.push(read())
      }
      return samples
    })
    for(const channel of [0,1]){
      assert(mix[0][channel]>mix[1][channel] && mix[1][channel]>mix[2][channel])
      assert(Math.abs(mix[0][channel]-mix[3][channel])<.025)
    }
    assert.deepEqual([...fetched].sort(), [...allowed].sort())
    // Missing files must leave other channels audible without refetching on every key.
    let badBank = 0, badTrack = 0
    await page.route(host + 'audio/cues.flac', route => {
      badBank++
      return route.fulfill({ status: 404 })
    })
    await page.route(host + 'audio/abbey.mp3', route => {
      badTrack++
      return route.fulfill({ status: 404 })
    })
    await page.reload()
    await page.click('button')
    await page.waitForFunction(() => sound.fieldBed.current?.name === 'rain' && sound.musicBed.retryAt > 0)
    await page.evaluate(() => {
      for (let n = 0; n < 100; n++) { sound.unlock(); sound.play('key') }
      sound.scene(1)
    })
    await page.waitForFunction(() => sound.musicBed.current?.name === 'forest')
    assert.equal(badBank, 1)
    assert.equal(badTrack, 1)
    assert.deepEqual(errors, [])
    console.log(name, decoded.sampleRate + ' Hz,', events.length, 'cues,', fetched.size, 'files, gain, mute, pause, transitions, voice limits passed')
  } finally { await browser.close() }
}

if(process.argv.includes('--webkit')) await import('./media-test.mjs')
else for (const engine of [chromium, firefox]) {
  if (process.argv.includes('--chromium') && engine !== chromium) continue
  await run(engine)
}
