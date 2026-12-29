import type { Effect } from './core/game'

import { asset } from './assets'
import { MediaMixer } from './media'

// All sound is recorded. Web Audio only plays, positions and mixes local files.
const music = ['abbey', 'forest', 'crypt', 'forge', 'frost', 'moon']
const ambience = ['rain', 'grove', 'water', 'lava', 'wind', 'nave']
const fieldGain = [.47, .16, .43, .22, .21, .22]
// Different entrances into the same battle theme: pursuit, brass and the anvil.
const bossEntrance = [0, 8, 24, 48, 32, 64]

// Trim, minimum time between voices in milliseconds, priority under a heavy load.
// Keep small sounds clear without competing with attacks or the score.
const mix = {
  key: [.13, 24, 0], miss: [.31, 90, 2], step: [.102, 120, 0],
  slash: [.27, 65, 1], hit: [.42, 48, 1], crit: [.57, 110, 3], heavy: [.74, 144, 3],
  dash: [.33, 125, 1], block: [.31, 145, 2], hurt: [.51, 125, 3], kill: [.26, 107, 1],
  fire: [.38, 165, 2], ice: [.31, 170, 2], lightning: [.32, 132, 2], magic: [.37, 163, 2],
  heal: [.24, 480, 2], combo: [.175, 440, 2], loot: [.19, 186, 2],
  equip: [.32, 84, 2], salvage: [.29, 100, 2], level: [.25, 490, 3],
  boss: [.40, 1200, 4], clear: [.25, 750, 4], death: [.61, 1400, 4], victory: [.54, 1400, 4],
  fury: [.35, 1080, 3], bell: [.32, 490, 3], warn: [.19, 550, 2], spawn: [.14, 1770, 0],
  ward: [.23, 330, 2], roots: [.35, 380, 2], tide: [.37, 360, 2], bones: [.27, 105, 1],
  draw: [.23, 630, 2],
  penny: [.64, 290, 3], curtain: [.42, 900, 4], debt: [.36, 710, 4],
  select: [.16, 50, 1], open: [.22, 75, 1], close: [.22, 75, 1],
} as const

export type Cue = keyof typeof mix
type Bank = {
  rate: number
  takes: Record<Cue | 'stepSnow' | 'stepLeaf', [number, number][]>
}
type Track = { name: string; source: AudioBufferSourceNode; gain: GainNode }
type Channel = { current?: Track; pending?: AbortController; target?: string; retryAt?: number }
type Voice = { source: AudioBufferSourceNode; gain: GainNode; pan: StereoPannerNode; priority: number }
type Waiting = { cue: Cue; pan: number; gain: number; time: number }

function clamp(n: number, max = 1, min = 0) {
  return Math.max(min, Math.min(Number.isFinite(n) ? n : 0, max))
}

async function file(name: string, signal?: AbortSignal) {
  const response = await fetch(asset('./audio/' + name), { signal })
  if (!response.ok) throw new Error('Missing audio file ' + name)
  return response
}

function fade(node: GainNode, level: number, duration: number) {
  const now = node.context.currentTime
  const p = node.gain
  if (typeof p.cancelAndHoldAtTime === 'function') p.cancelAndHoldAtTime(now)
  else {
    const current = p.value
    p.cancelScheduledValues(now)
    p.setValueAtTime(current, now)
  }
  p.linearRampToValueAtTime(level, now + duration)
}

class Sound {
  private html?: MediaMixer
  private ctx?: AudioContext
  private master!: GainNode
  private score!: GainNode
  private duck!: GainNode
  private fx!: GainNode
  private field!: GainNode
  private biome = 0
  private boss = false
  private coda = 0
  private muted = false
  private paused = false
  private musicLevel = .56
  private fxLevel = .78
  private readonly musicBed: Channel = {}
  private readonly fieldBed: Channel = {}
  private readonly last = new Map<Cue, number>()
  private readonly variation = new Map<string, number>()
  private readonly voices = new Set<Voice>()
  private waiting: Waiting[] = []
  private bank?: Bank
  private effects?: AudioBuffer
  private loading?: Promise<[Bank, ArrayBuffer] | null>
  private decoding = false
  private pauseTimer?: number
  private readonly lastWave = new Map<number, number>()
  private retryBankAt = 0

  // Safe at boot, before a user gesture. No AudioContext is created here.
  preload() {
    if (this.loading || this.effects || typeof window === 'undefined' || !window.AudioContext || performance.now() < this.retryBankAt) return
    this.loading = Promise.all([
      file('cues.json').then(r => r.json() as Promise<Bank>),
      file('cues.flac').then(r => r.arrayBuffer()),
    ]).catch(() => {
      this.loading = undefined
      this.retryBankAt = performance.now() + 10_000
      return null
    })
  }

  // Call synchronously from a key or pointer gesture. Repeated calls are harmless.
  unlock() {
    if (typeof window === 'undefined') return
    if (this.html) { this.syncMedia(); return }
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext({ latencyHint: 'interactive' })
      } catch {
        if(typeof Audio!=='undefined') {
          this.html=new MediaMixer()
          document.addEventListener('visibilitychange',this.gate)
          this.syncMedia()
        }
        return
      }
      const c = this.ctx
      const bus = (destination: AudioNode, value = 1) => {
        const node = c.createGain()
        node.gain.value = value
        node.connect(destination)
        return node
      }
      const limit = c.createDynamicsCompressor()
      limit.threshold.value = -5
      limit.knee.value = 4
      limit.ratio.value = 10
      limit.attack.value = .002
      limit.release.value = .15
      limit.connect(c.destination)
      this.master = bus(limit, 0)
      this.score = bus(this.master, this.scoreGain)
      this.duck = bus(this.score)
      this.fx = bus(this.master, this.fxLevel)
      this.field = bus(this.fx, this.ambientGain)
      document.addEventListener('visibilitychange', this.gate)
      this.gate()
    } else if (this.ctx.state !== 'running' && !this.silent) {
      void this.ctx.resume().catch(() => {})
    }
    if (!this.silent) this.load()
  }

  private get scoreGain() { return this.musicLevel * [.76,.26,.018][this.coda] }
  private get ambientGain() { return [1,.75,.22][this.coda] }

  scene(biome: number, boss = false, coda:0|1|2=0) {
    const area = Math.floor(clamp(biome, music.length - 1))
    if (this.biome === area && this.boss === boss && this.coda===coda) return
    this.biome = area
    this.boss = boss
    this.coda = coda
    if(this.ctx) {
      fade(this.score,this.scoreGain,coda===2?.62:1.04)
      fade(this.field,this.ambientGain,.93)
    }
    if(this.html)this.syncMedia()
    else this.load()
  }

  volume(musicVolume: number, effectsVolume: number) {
    this.musicLevel = clamp(musicVolume)
    this.fxLevel = clamp(effectsVolume)
    if(this.html)this.syncMedia()
    if (!this.ctx) return
    fade(this.score, this.scoreGain, .06)
    fade(this.fx, this.fxLevel, .06)
  }

  mute(value: boolean) {
    if (value === this.muted) return
    this.muted = value
    this.gate()
  }

  pause(value: boolean) {
    if (value === this.paused) return
    this.paused = value
    this.gate()
  }

  private get silent() {
    return this.muted || this.paused || document.hidden
  }

  private syncMedia(){
    const b=this.biome
    this.html?.sync(this.boss?'boss':music[b],ambience[b],
      this.scoreGain,fieldGain[b]*this.fxLevel*this.ambientGain,this.fxLevel,this.silent)
  }

  private gate = () => {
    if(this.html)this.syncMedia()
    const c = this.ctx
    if (!c) return
    window.clearTimeout(this.pauseTimer)
    if (!this.silent) {
      if (c.state !== 'running') void c.resume().catch(() => {})
      this.load()
      fade(this.master, 1.18, .10)
      return
    }
    this.waiting.length = 0
    this.last.clear()
    fade(this.master, 0, .065)
    for (const voice of this.voices) voice.source.stop(c.currentTime + .075)
    this.pauseTimer = window.setTimeout(() => {
      if (this.silent && c.state === 'running') void c.suspend().catch(() => {})
    }, 100)
  }

  private load() {
    if (!this.ctx || this.silent) return
    if (!this.effects && !this.decoding && performance.now() >= this.retryBankAt) void this.loadEffects(this.ctx)
    const b = this.biome
    this.playTrack(this.musicBed, this.boss ? 'boss' : music[b], this.duck, 1, this.boss ? bossEntrance[b] : 0)
    this.playTrack(this.fieldBed, ambience[b], this.field, fieldGain[b])
  }

  private async loadEffects(ctx: AudioContext) {
    this.decoding = true
    try {
      this.preload()
      const data = await this.loading
      if (!data) return
      this.bank = data[0]
      this.effects = await ctx.decodeAudioData(data[1])
      const now = performance.now()
      for (const { cue, pan, gain, time } of this.waiting) {
        if (now - time < (mix[cue][2] > 2 ? 750 : 135)) this.play(cue, pan, gain)
      }
    } catch {
      // Avoid retrying a failed decode on every keystroke.
      this.retryBankAt = performance.now() + 30_000
    } finally {
      this.waiting.length = 0
      this.decoding = false
      this.loading = undefined
    }
  }

  private playTrack(bed: Channel, name: string, bus: GainNode, level: number, offset = 0) {
    if (bed.target === name && (!bed.retryAt || performance.now() < bed.retryAt)) return
    bed.retryAt = undefined
    bed.pending?.abort()
    bed.target = name
    if (bed.current?.name === name) return
    const c = this.ctx!
    const request = new AbortController()
    bed.pending = request
    const { signal } = request
    void file(name + '.mp3', signal).then(r => r.arrayBuffer()).then(async bytes => {
      if (signal.aborted) return
      const buffer = await c.decodeAudioData(bytes)
      if (signal.aborted) return
      const source = c.createBufferSource()
      const gain = c.createGain()
      source.buffer = buffer
      source.loop = true
      source.connect(gain).connect(bus)
      source.onended = () => { source.disconnect(); gain.disconnect() }
      const duration = bed.current ? .94 : .38
      gain.gain.setValueAtTime(0, c.currentTime)
      gain.gain.linearRampToValueAtTime(level, c.currentTime + duration)
      source.start(0, offset)
      if (bed.current) {
        fade(bed.current.gain, 0, duration)
        bed.current.source.stop(c.currentTime + duration + .025)
      }
      bed.current = { source, gain, name }
      bed.pending = undefined
    }).catch(() => {
      if (!signal.aborted) bed.retryAt = performance.now() + 10_000
    })
  }

  // A swing begins at the keystroke. The impact belongs to the later damage
  // event, so a word, its splash hits and its spell never replay the swing.
  event(e: Effect, pan = 0) {
    const play = (cue: Cue, gain = 1) => this.play(cue, pan, gain)
    switch (e.kind) {
      case 'enter': this.lastWave.clear(); this.variation.clear();return
      case 'toll': return play('debt')
      case 'voice': return play('penny')
      case 'cry': return play('heavy',.47)
      case 'thought': return play('penny',.33)
      case 'checkpoint': return play('equip',.47)
      case 'coda': return play('debt',1.22)
      case 'start': return play(e.boss ? 'boss' : 'draw')
      case 'key': case 'miss': return play(e.kind,this.coda===2?.24:this.coda?.55:1)
      case 'equip': case 'salvage': case 'loot': return play(e.kind,this.coda?.54:1)
      case 'bell': {
        const second = e.tag === 'poison' ? 'roots' : e.tag === 'water' ? 'tide'
          : e.tag === 'fire' || e.tag === 'ice' ? e.tag : e.tag === 'blood' ? 'magic' : null
        if (second && !e.heavy) play(second, .45)
        return play('bell', e.heavy ? .59 : 1)
      }
      case 'level': case 'hurt': return play(e.kind)
      case 'word':
        if (e.perfect && ((e.fast && e.long) || (e.value && e.value % 5 === 0))) play('combo', .85)
        return
      case 'spawn': return play('spawn')
      case 'dash': return play('dash', e.heavy ? .85 : .49)
      case 'swing': return play('slash', e.heavy ? 1 : .53)
      case 'strike':
        if (e.heavy) {
          const cue = e.tag === 'storm' ? 'lightning' : e.tag === 'ice' || e.tag === 'fire' ? e.tag : 'heavy'
          play(cue, (e.fast ? .96 : .81) + (e.long ? .16 : 0))
        }
        return
      case 'crit': return play('crit', e.heavy ? .77 : .86)
      case 'hit':
        // DoT, reflected damage and the bell pulse already have a source cue.
        if (e.tag === 'steel' || (e.heavy && e.tag !== 'gold')) play('hit', e.heavy ? .47 : .74)
        return
      case 'kill':
        if (!e.boss && e.tag === 'gold') return
        return play(!this.biome && e.value === 0 ? 'bones' : 'kill', e.boss ? 1.32 : e.heavy ? 1 : .78)
      case 'guard': return play('ward', .79)
      case 'parry': return play('block', e.boss ? 1.24 : .96)
      case 'anger': return play('fury')
      case 'cast':
        if (e.boss || e.spell === 'smash') play('warn', e.boss ? .91 : .48)
        return
      case 'attack': {
        const time = performance.now()
        // A single multi-target spell can resolve in a staggered row of circles.
        if (e.id !== undefined) {
          if (time - (this.lastWave.get(e.id) ?? -Infinity) < 810) return
          this.lastWave.set(e.id, time)
        }
        const power = e.boss ? .93 : .45
        switch (e.spell) {
          case 'slash': return play('slash', .42)
          case 'charge': return play('dash', power)
          case 'smash': return play('heavy', power)
          case 'roots': return play('roots', power)
          case 'tide': return play('tide', power)
          case 'summon': return play('magic', power)
          case 'mend': return play('heal', power)
          case 'hail': return play('ice', power)
          case 'meteor': return play('fire', power)
          case 'cross': return play('lightning', power)
          default: {
            const cue = e.tag === 'water' ? 'tide' : e.tag === 'poison' ? 'roots'
              : e.tag === 'fire' || e.tag === 'ice' ? e.tag : 'magic'
            return play(cue, power)
          }
        }
      }
      case 'lightning': return play('lightning', .72)
      case 'heal': return play('heal', .77)
      case 'clear': return e.boss ? play('penny',.79) : play('clear',.66)
      case 'vow': return play('loot',.85)
      case 'upgrade': case 'revive': return play('level')
      case 'fall': return play('death')
      case 'win': return play('debt',.73)
      case 'wake': case 'burst': return play('magic', .83)
      case 'burn': return
    }
  }

  play(cue: Cue, pan = 0, gain = 1) {
    if(this.html) {
      if(this.silent)return
      const now=performance.now()/1000
      const [trim,gap]=mix[cue]
      if(now-(this.last.get(cue)??-Infinity)<gap/1000)return
      this.last.set(cue,now)
      this.html.play(cue,gain*trim,this.biome)
      return
    }
    const c = this.ctx
    if (!c || this.silent || !this.fxLevel || gain <= 0) return
    if (!this.effects || !this.bank) {
      if (this.waiting.length < 8) this.waiting.push({ cue, pan, gain, time: performance.now() })
      return
    }
    const now = c.currentTime
    const [trim, gap, priority] = mix[cue]
    if (now - (this.last.get(cue) ?? -Infinity) < gap / 1000) return
    const key = cue === 'step' && this.biome === 1 ? 'stepLeaf'
      : cue === 'step' && this.biome === 4 ? 'stepSnow' : cue
    const variants = this.bank.takes[key]
    if (!variants?.length) return

    // Steal a quiet voice before a large impact, never the other way round.
    if (this.voices.size >= 15) {
      let lowest: Voice | undefined
      for (const voice of this.voices) {
        if (!lowest || voice.priority < lowest.priority) lowest = voice
      }
      if (!lowest || lowest.priority >= priority) return
      fade(lowest.gain, 0, .016)
      lowest.source.stop(now + .02)
      this.voices.delete(lowest)
    }

    this.last.set(cue, now)
    const last = this.variation.get(key) ?? -1
    const i = (key === 'boss' ? this.biome : last+1) % variants.length
    this.variation.set(key, i)
    const [offset, duration] = variants[i]
    const voice = { source: c.createBufferSource(), gain: c.createGain(), pan: c.createStereoPanner(), priority }
    voice.source.buffer = this.effects
    voice.gain.gain.value = trim * clamp(gain, 2)
    voice.pan.pan.value = clamp(pan, 1, -1) * .78
    voice.source.connect(voice.gain).connect(voice.pan).connect(this.fx)
    this.voices.add(voice)
    voice.source.onended = () => {
      this.voices.delete(voice)
      voice.source.disconnect()
      voice.pan.disconnect()
      voice.gain.disconnect()
    }
    if (priority === 4) {
      const ending = cue === 'death' || cue === 'victory'
      fade(this.duck, ending ? .14 : .55, .085)
      this.duck.gain.setTargetAtTime(1, now + (ending ? 3.1 : 1.18), .52)
    }
    voice.source.start(now, offset / this.bank.rate, duration / this.bank.rate)
  }
}

export const sound = new Sound()
