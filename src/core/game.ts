import type { Lang } from '../verses'
import { attributes, bonus, boost, itemSlot, newLegacy, price, remember, rewards, scrap, starter, type Item, type Kit, type Legacy } from './items'
import { buildMap, BOSSES, constrain, entrance, MOBS, spawnPoint, type GameMap, type Monster } from './map'
import { approach, gap, plant, pursue, reach, type Gait } from './motion'
import { freshPace, noteLetter, targetPace, tempo, type Pace } from './pace'
import { clamp, distance, hash, pos, xy, type Point } from './random'
import { Chronicle, equivalent, normalizeKey, startText, type ScriptPosition } from './script'

export type Phase = 'ready' | 'fight' | 'clear' | 'loot' | 'fallen' | 'victory'
export type Difficulty = 'story' | 'normal' | 'nightmare'
export interface Options {
  lang: Lang
  difficulty: Difficulty
  music: number
  effects: number
  muted: boolean
  reduced: boolean
  numbers: boolean
  strict: boolean
  scale: number
}
export const defaults = (): Options => ({
  lang: 'ru', difficulty: 'normal', music: .56, effects: .78, muted: false, reduced: false,
  numbers: true, strict: false, scale: 1,
})
export type Spell = 'slash' | 'smash' | 'bolt' | 'charge' | 'nova' | 'hail' | 'cross' | 'tide' | 'roots' | 'summon' | 'meteor' | 'mend'
export type Element = 'steel' | 'fire' | 'ice' | 'storm' | 'blood' | 'gold' | 'poison' | 'water'
export type EffectKind =
  | 'key' | 'miss' | 'start' | 'spawn' | 'swing' | 'strike' | 'hit' | 'crit' | 'hurt' | 'fall'
  | 'dash' | 'kill' | 'guard' | 'parry' | 'attack' | 'cast' | 'burst' | 'lightning' | 'burn'
  | 'bell' | 'level' | 'heal' | 'clear' | 'loot' | 'salvage' | 'equip' | 'upgrade' | 'wake' | 'anger'
  | 'word' | 'revive' | 'win' | 'enter' | 'vow' | 'progress'
export type Effect = Point & {
  kind: EffectKind
  from?: Point
  value?: number
  id?: number
  tag?: Element
  heavy?: boolean
  boss?: boolean
  perfect?: boolean
  fast?: boolean
  long?: boolean
  spell?: Spell
}

export type Foe = Point & Gait & {
  id: number
  type: Monster
  role: number
  health: number
  max: number
  speed: number
  power: number
  cooldown: number
  face: number
  walking: boolean
  attack: number
  stun: number
  frost: number
  fire: number
  nextBurn: number
  dead: number
  age: number
  fury: number
  pattern: number
  wind: number
  elite: boolean
}
export type Threat = Point & {
  from: Point
  id: number
  source: number
  spell: Spell
  tag: Element
  radius: number
  delay: number
  total: number
  damage: number
  counter: number
  need: number
  boss: boolean
  ally?: number
}
export interface Hero extends Point, Gait {
  queued?: 0 | 1 | 2
  away?: boolean
  face: number
  hp: number
  shield: number
  walking: boolean
  swing: number
  heavy: boolean
  invuln: number
  dash: number
  from?: Point
  death: number
}
export interface Strike {
  delay: number
  heavy: boolean
  perfect: boolean
  fast: boolean
  length: number
  target: number
  ring: boolean
  origin: Point
}
export interface Stats {
  chars: number
  errors: number
  words: number
  perfect: number
  streak: number
  best: number
  kills: number
  time: number
  runes: number
  bosses: number
  parries: number
}
export interface Vow {
  kind: 'chain' | 'precise' | 'swift'
  goal: number
  count: number
}
export interface Run {
  pace: Pace
  camp?: { level:number; xp:number; stats:Stats }
  seed: number
  rng: number
  phase: Phase
  stage: number
  cycle: number
  level: number
  xp: number
  kit: Kit
  offers: Item[]
  stats: Stats
  text: ScriptPosition
  player: Hero
  enemies: Foe[]
  strikes: Strike[]
  threats: Threat[]
  pack: number
  spawned: number
  target: number
  sequence: number
  roomTime: number
  roomHits: number
  roomErrors: number
  nextWave: number
  enrage: number
  clearTime: number
  freeze: number
  wordStart: number
  lastKey: number
  recent: number[]
  charge: number
  echo?: number
  between: boolean
  savedBySun: boolean
  movingOn: boolean
  bestCpm: number
  vow?: Vow
  turnIn?: number
  short?: boolean
}

export function accuracy(r: Run) {
  return r.stats.chars / Math.max(1, r.stats.chars + r.stats.errors)
}
export function avgCpm(r: Run) {
  return Math.round(60 * r.stats.chars / Math.max(1, r.stats.time))
}
export function localCpm(r: Run) {
  if (!r.recent.length) return 0
  const hits = r.recent.filter(t => t >= r.stats.time - 12)
  if (hits.length <= 1) return 0
  return Math.min(1200, Math.round(60 * (hits.length - 1) / Math.max(1.5, r.stats.time - hits[0])))
}
export const xpCap = (level: number) => 28 + level * 10
export const isBoss = (foe: Foe) => foe.role === 3
export const chapterOf = (stage: number) => Math.floor(stage / 3)
export const attackTag: Element[] = ['gold', 'poison', 'water', 'fire', 'ice', 'blood']

const bossMoves: Spell[][] = [
  ['nova', 'summon', 'smash', 'cross'],
  ['roots', 'charge', 'summon', 'roots'],
  ['tide', 'smash', 'tide', 'summon'],
  ['meteor', 'smash', 'meteor', 'charge'],
  ['hail', 'nova', 'summon', 'hail'],
  ['cross', 'charge', 'nova', 'meteor', 'summon'],
]
function begin(seed: number, chapter: number, cycle: number): Run {
  const stage = chapter * 3
  return {
    seed, rng: hash(seed), phase: 'ready', stage, cycle, level: chapter * 4 + 1, xp: 0, kit: starter(chapter, seed), offers: [],
    pace:freshPace(),
    stats: { chars: 0, errors: 0, words: 0, perfect: 0, streak: 0, best: 0, kills: 0, time: 0, runes: 0, bosses: 0, parries: 0 },
    text: startText(stage),
    player: { ...xy(), hp: 100, shield: 0, walking: false, face: 1, swing: 0, heavy: false, dash: 0, invuln: 0, death: 0 },
    enemies: [], strikes: [], threats: [], pack: 0, spawned: 0, target: -1, sequence: 0, roomTime: 0, roomHits: 0, roomErrors: 0,
    nextWave: 0, enrage: 0, clearTime: 0, freeze: 0, wordStart: 0, lastKey: -10, recent: [],
    charge: 0, between: false, savedBySun: false, movingOn: false, bestCpm: 0,
  }
}

export const randomSeed = () => Math.floor(Math.random() * 0x100000000)
export class Game {
  r: Run
  map!: GameMap
  book!: Chronicle
  events: Effect[] = []
  dirty = 1
  constructor(public options = defaults(), public legacy = newLegacy(), saved?: Run, seed = randomSeed()) {
    this.r = saved ?? begin(seed, 0, 0)
    if (saved) {
      saved.pace??=freshPace()
      if (!saved.text.bound) {
        const p=saved.text
        p.original=[p.scene,p.line]
        p.scene=this.chamber===2?0:saved.pack
        p.originPage=p.scene
        p.line=0
        p.bound=true
        saved.player.dash=0
        delete saved.player.from
        this.legacy.editions[this.biome]??={key:saved.seed,visit:0}
      }
      this.rebuild()
    }
    for (const it of this.r.kit) if (it) remember(legacy,it)
    if (!saved) this.enter(0, true)
  }
  get a() {
    const stats=attributes(this.r.kit, this.r.level, this.legacy)
    if (this.map.omen==='toll') stats.bell++
    return stats
  }
  get stormLength(){return this.map.omen==='storm'?5:7}
  get goalCpm(){return targetPace(this.r.pace,this.options.difficulty,this.biome)}
  get rush(){
    const r=this.r
    // At the end of each passage the enemy makes a final push. The next
    // passage begins quietly, with another burst later on.
    return this.chamber!==2 && r.text.line===this.book.part(r.text.scene).length-1
  }
  get biome() { return chapterOf(this.r.stage) }
  get chamber() { return this.r.stage % 3 }
  get boss() { return this.r.enemies.find(isBoss) }
  private get escortCap() {
    // The abbot teaches parrying. A phase change, timed reinforcements
    // and a summon share a single limit instead of three overlapping packs.
    return Math.min(8,4+this.biome+(this.r.cycle?1:0))
  }
  get current() { return this.book.word(this.r.text) }
  get expected() { return this.r.between && this.options.strict ? ' ' : this.current[this.r.text.char] }
  // By default a newly recovered bell immediately joins the fight. Players
  // who prefer a particular build can keep a voice in their equipment.
  get voices() { return this.legacy.wins ? 6 : this.legacy.opened }
  get voice() {
    const picked = this.legacy.hymn
    return picked >= 0 && picked < this.voices ? picked : this.voices - 1
  }
  tune(i: number) {
    if (!Number.isInteger(i) || i < -1 || i >= this.voices) return false
    this.legacy.hymn = i
    this.emit('wake', this.r.player, { tag: attackTag[this.voice] })
    this.dirty++
    return true
  }
  get target() { return this.r.enemies.find(e => e.id === this.r.target && e.health > 0) }
  get progress() {
    const { r, map } = this
    if (r.phase === 'clear' || r.phase === 'loot' || r.phase === 'victory') return 1
    if (this.chamber === 2) return this.boss ? 1 - this.boss.health / this.boss.max : 0
    return clamp((r.text.scene+this.book.fraction(r.text))/this.book.pages,0,1)
  }
  random() { return hash(this.r.rng = (this.r.rng + 0x9e3779b9) >>> 0) / 4294967296 }
  emit(kind: EffectKind, at: Point = this.r.player, data: Partial<Effect> = {}) {
    this.events.push({ kind, ...pos(at), ...data })
  }
  drain() { return this.events.splice(0) }
  rebuild() {
    this.map = buildMap(this.r.seed, this.r.stage, this.r.cycle,this.r.short)
    this.bind()
  }
  private bind() {
    const r=this.r
    this.book = new Chronicle(this.options.lang,this.biome,r.seed,this.chamber,
      this.legacy.editions[this.biome]??undefined,r.text.original,r.text.originPage,r.short)
  }
  restore(other: Game) {
    Object.assign(this.options,other.options)
    this.legacy=other.legacy
    this.r=other.r
    this.events.length=0
    this.rebuild()
    this.emit('enter')
    this.dirty++
  }
  language(lang: Lang) {
    if (this.options.lang === lang) return
    this.options.lang = lang
    this.bind()
    this.book.changeLanguage(this.r.text)
    if (this.r.phase==='clear' || this.r.phase==='loot' || this.r.phase==='victory') {
      this.r.text.word=this.book.part(this.r.text.scene)[this.r.text.line].length-1
      this.r.text.char=this.current.length
    }
    this.r.between = false
    this.r.wordStart = this.r.stats.time
    this.dirty++
  }
  restart(chapter = 0, cycle = 0, seed = randomSeed()) {
    this.r = begin(seed, clamp(chapter, 0, this.legacy.opened), cycle)
    if (cycle) {
      this.r.level += 16 + Math.floor(9 * (cycle - 1))
      this.r.kit = starter(Math.max(4, chapter), seed)
    }
    this.events.length = 0
    for (const it of this.r.kit) if (it) remember(this.legacy,it)
    this.enter(this.r.stage, true)
  }
  retry() {
    const r=this.r
    if(r.phase!=='fallen')return
    if (r.camp) {
      r.level=r.camp.level
      r.xp=r.camp.xp
      r.stats={...r.camp.stats,streak:0}
    }
    const edition=this.legacy.editions[this.biome]
    if (this.chamber && edition) edition.visit++
    r.recent=[]
    r.pace=freshPace()
    r.player.shield=r.charge=0
    r.savedBySun=false
    this.events.length=0
    this.enter(r.stage,true)
  }
  private enter(stage: number, fresh = false) {
    const r = this.r, h = r.player
    r.stage = stage
    r.short=this.options.difficulty==='story'
    r.text = startText(stage)
    const last=this.legacy.editions[this.biome]
    if (!this.chamber || !last) {
      this.legacy.editions[this.biome]={key:last?.key??r.seed,visit:last?last.visit+1:0}
    }
    this.rebuild()
    Object.assign(h, entrance(this.map), { face: 1, swing: 0, walking: false, dash: 0, invuln: 0, death: 0, vx: 0, vy: 0, stride: 0, queued: 0, away: false })
    if (!this.chamber) r.savedBySun = false
    if (fresh) h.hp = this.a.health
    else h.hp = Math.min(this.a.health, h.hp + (this.chamber ? 12 : Math.ceil(.38 * this.a.health)))
    h.shield = Math.min(this.a.shield, Math.max(h.shield, boost(r.kit, 7)))
    r.phase = 'ready'
    r.camp={level:r.level,xp:r.xp,stats:{...r.stats}}
    r.pace.last=-1
    r.pace.strain=0
    r.pace.elapsed=r.pace.letters=0
    r.turnIn=0
    r.echo = 0
    r.charge=Math.min(this.a.bell-1,r.charge+(this.voice===0 ? 1:0))
    r.vow = undefined
    if (this.chamber===1) {
      // Only offer the speed challenge to a player who has demonstrated
      // the necessary cadence. All vows are optional and finish on a key.
      const faster = r.bestCpm>=245 && this.options.difficulty!=='story'
      const variant = this.map.variant
      const kind = faster && variant===2 ? 'swift' : variant===1 ? 'precise' : 'chain'
      const tier = Math.floor(this.biome/2) + (r.cycle?1:0)
      const goal = kind==='precise' ? 6+tier*2 : 3+tier
      r.vow={kind,goal,count:0}
    }
    r.between = false
    r.wordStart = r.stats.time
    r.lastKey = -10
    r.enemies = []
    r.threats = []
    r.strikes = []
    r.offers = []
    r.clearTime = r.roomTime = r.roomHits = r.roomErrors = r.freeze = r.pack = r.spawned = 0
    r.nextWave = 6.5
    r.enrage = 11
    r.movingOn = false
    this.wave(0)
    r.target = this.nearest(h)?.id ?? -1
    this.emit('enter')
    this.dirty++
  }
  private nearest(p: Point, except?: number) {
    let best: Foe | undefined
    let d = Infinity
    for (const e of this.r.enemies) {
      if (e.health <= 0 || e.id === except) continue
      const w = gap(e,p) - (isBoss(e) ? 23 : 0) - (e.wind > 0 ? 9 : 0)
      if (w < d) { d = w; best = e }
    }
    return best
  }
  private wave(index: number) {
    const { map, r } = this
    const count = map.packs[index]
    r.pack = index
    const intro = !index && !this.chamber
    if (map.room === 2) {
      this.spawn(3, xy(86, -43))
      return
    }
    const rotation = this.random() * Math.PI * 2
    for (let i = 0; i < count; i++) {
      const t = rotation + Math.PI * 2 * i / count
      let place: Point
      if (intro && i < 3) {
        place = [xy(93, -45), xy(-149, -82), xy(167, 73)][i]
      } else if (map.room === 1) {
        const node = map.nodes[index]
        place = xy(node.x + 82 * Math.cos(t) + 32, node.y + 110 * Math.sin(t))
      } else {
        place = xy(208 * Math.cos(t), 139 * Math.sin(t))
      }
      const roll = this.random()
      let role = i === count - 1 && (r.stage > 0 || index > 0) ? 2 : roll < .63 ? 0 : roll < .88 ? 1 : 2
      if (intro && i < 3) role = [0, 0, 1][i]
      const brutal = this.options.difficulty==='nightmare'
      const eligible = i===0 || i===3 && (brutal || r.cycle>1)
      const chance = .18 + .049*map.biome + Math.min(.25,r.cycle*.1) + (brutal?.18:0)
      const elite = (index > 1 || r.stage > 1 || r.cycle>0) && eligible && this.random() < chance
      this.spawn(role, place, elite || map.omen==='hunt' && i===0)
    }
  }
  difficulty(mode: Difficulty) {
    if (mode===this.options.difficulty) return
    this.options.difficulty=mode
    // A book being typed keeps its place. Only an untouched threshold
    // may change length immediately when selecting a different mode.
    if(this.r.phase==='ready' && this.r.short!==(mode==='story')) {
      this.r.short=mode==='story'
      this.rebuild()
      if(this.chamber===1)Object.assign(this.r.player,entrance(this.map))
    }
    // The first pack already exists at the difficulty picker. Retain the
    // wounded fraction, targets, wind-ups and random sequence in a live fight.
    for (const foe of this.r.enemies) {
      if (!foe.health) continue
      const max = this.life(foe.role, foe.elite)
      foe.health = clamp(Math.round(max * foe.health / foe.max),1,max)
      foe.max = max
    }
    this.dirty++
  }
  private life(role: number, elite: boolean) {
    const { r, biome } = this
    const hp = [79, 63, 119, 2990 + 300 * biome][role]
    // A surviving knight keeps levels and four items. Bring the first halls
    // of the next cycle up to that power, then keep scaling at a steady pace.
    const cycleBonus = r.cycle ? 1.1 + .68 * (r.cycle - 1) : 0
    const scale = 1 + .24 * biome + .048 * this.chamber + cycleBonus
    const pace = this.options.difficulty
    return Math.round(hp * scale * (elite ? 1.65 : 1) * (pace === 'story' ? (role===3?.67:.86) : pace === 'nightmare' ? 1.28 : 1))
  }
  private spawn(role: number, p: Point, elite = false, extra = false) {
    const { r, biome } = this
    const boss = role === 3
    const type = boss ? BOSSES[biome] : MOBS[biome][role]
    if (!boss) p = spawnPoint(this.map, p, r.player, r.enemies, r.sequence)
    const health = this.life(role,elite)
    const speed = [29, 19, 21, 28][role] * (.93 + this.random() * .23) * (1 + biome * .035)
    const power = [5, 6, 9, 15][role] * (1 + .085 * biome + .12 * r.cycle) * (elite ? 1.32 : 1)
    const e: Foe = {
      ...constrain(this.map, p), id: ++r.sequence, type, role, health, max: health, speed, power,
      cooldown: boss ? .86 : 1.15 + this.random() * 1.5, face: p.x < r.player.x ? 1 : -1,
      walking: false, attack: 0, stun: 0, frost: 0, fire: 0, nextBurn: 0,
      dead: 0, age: r.phase === 'ready' ? 1 : 0, fury: 0, pattern: 0, wind: 0, elite,
    }
    r.enemies.push(e)
    if (!extra) r.spawned++
    if (r.phase === 'fight') this.emit('spawn', e, { id: e.id, tag: attackTag[biome] })
    return e
  }


  type(raw: string) {
    const { r, options } = this
    if (r.phase !== 'ready' && r.phase !== 'fight') return false
    const key = normalizeKey(raw, options.lang)
    if (!key) return false
    const h = r.player, s = r.stats, p = r.text
    if (key === ' ' && r.between) {
      r.between = false
      r.lastKey = s.time
      s.chars++
      r.roomHits++
      r.recent.push(s.time)
      this.emit('key')
      this.dirty++
      return true
    }
    if (key === ' ' && !options.strict) return false
    if (!equivalent(key, this.expected)) {
      this.emit('miss')
      if (r.phase === 'fight') {
        s.errors++
        r.roomErrors++
        s.streak = 0
        if (!p.fumbled) r.charge = this.map.omen==='cinder'?0:Math.max(0, r.charge - 1)
        if (r.vow?.kind==='chain' && r.vow.count<r.vow.goal) r.vow.count=0
        p.fumbled = true
        r.lastKey = s.time
        this.dirty++
      }
      return false
    }
    if (r.phase === 'ready') {
      r.phase = 'fight'
      this.emit('start', h, { boss: this.chamber === 2 })
    }
    if (p.char === 0) r.wordStart = s.time
    r.between = false
    p.char++
    s.chars++
    r.roomHits++
    r.lastKey = s.time
    r.recent.push(s.time)
    while (r.recent.length > 200 || r.recent[0] < s.time - 12) r.recent.shift()
    if (s.time > 12 && r.recent.length > 20) {
      r.bestCpm = Math.max(r.bestCpm, localCpm(r))
      this.legacy.topSpeed = Math.max(this.legacy.topSpeed, r.bestCpm)
    }
    this.emit('key')
    this.counter()
    const word = this.current
    const end = p.char === word.length
    const last=end && this.book.lastWord(p)
    const perfect = !p.fumbled
    noteLetter(r.pace,s.time,this.goalCpm)
    const fast = end && perfect && word.length > 2 &&
      s.time-r.wordStart<=(word.length-1)*60/Math.max(264,r.pace.rate*1.065)
    let ring = false
    if (end) {
      s.words++
      this.legacy.words++
      if (perfect) {
        s.perfect++
        s.streak++
        s.best = Math.max(s.streak, s.best)
        this.legacy.best = Math.max(this.legacy.best, s.best)
        if (++r.charge >= this.a.bell) {
          r.charge = 0
          ring = true
        }
        if (s.streak % 3 === 0) {
          this.heal(boost(r.kit, 9))
          if (this.map.omen==='cinder') {
            for (const enemy of r.enemies) if(enemy.health>0) {
              enemy.fire=Math.max(enemy.fire,3.2)
              enemy.nextBurn=.08
            }
            this.emit('burst',h,{tag:'fire'})
          }
        }
        const protection = clamp(1 + .38 * (word.length - 4.35),.2,3)
        h.shield = Math.min(this.a.shield, h.shield + (fast ? 1 : 0) + protection + .3 * this.a.ward)
      }
      this.emit('word', h, { fast, long: word.length >= this.stormLength, perfect, value: s.streak })
      if (perfect && r.vow) this.progressVow(r.vow,fast)
      if (!last) {
        const scene=p.scene
        this.book.next(p)
        if (scene!==p.scene && this.chamber!==2) r.turnIn=.166
        r.between=true
      }
    }
    const foe = this.target ?? this.nearest(h)
    if (foe) {
      r.target = foe.id
      // Several keys may land within one swing. Never rewind a pose or
      // change the hero's coordinates on input. A finisher wins the next beat.
      if (h.swing<=.001) this.swing(foe,end)
      else if(end || !h.queued) h.queued=end ? 2 : 1
    }
    if (foe || ring) r.strikes.push({
      delay: end ? .156 : .084, heavy: end, perfect, fast, length: word.length,
      target: foe?.id ?? -1, ring, origin: pos(h),
    })
    if (last) {
      // Latch the last key immediately. Input already in flight must not
      // reach a new word or the reward menu while the blow is landing.
      r.phase='clear'
      r.clearTime=0
      r.between=false
      r.threats=[]
      r.movingOn=false
      plant(h)
      h.queued=0
      h.heavy=true
      h.swing=.34
    }
    this.dirty++
    return true
  }

  private swing(foe: Foe, heavy: boolean) {
    const h=this.r.player
    h.heavy=heavy
    h.swing=heavy?.34:.24
    h.queued=0
    this.turn(foe)
    this.emit('swing',foe,{from:pos(h),heavy,id:foe.id})
  }

  private turn(goal: Point) {
    const h=this.r.player
    if (Math.abs(goal.x-h.x)>9) h.face=goal.x<h.x?-1:1
    if (Math.abs(goal.y-h.y)>19) h.away=goal.y<h.y
  }

  private progressVow(vow:Vow,fast:boolean) {
    if (vow.count>=vow.goal || vow.kind==='swift' && !fast) return
    vow.count++
    if (vow.count===vow.goal) {
      const reward=6+2*this.biome+Math.min(6,this.r.cycle*2)
      this.legacy.vows++
      this.collect(reward)
      this.heal(10)
      this.emit('vow',this.r.player,{value:reward,tag:'gold'})
    } else if (vow.count===1 || vow.count+1===vow.goal || vow.count===Math.ceil(vow.goal/2)) {
      this.emit('progress',this.r.player,{value:vow.count})
    }
  }

  private counter() {
    const { r } = this
    const handled = new Set<number>()
    for (const t of r.threats) {
      if (!t.need || handled.has(t.source) || t.delay <= 0) continue
      handled.add(t.source)
      const n = t.counter + 1
      for (const other of r.threats) {
        if (other.source === t.source) other.counter = n
      }
      if (n < t.need) continue
      const e = r.enemies.find(q => q.id === t.source)
      if (!e || e.health <= 0) continue
      r.threats = r.threats.filter(q => q.source !== t.source)
      e.stun = isBoss(e) ? .57 : 1
      e.wind = 0
      r.player.shield = Math.min(this.a.shield, r.player.shield + 3 + this.a.ward)
      r.stats.parries++
      this.emit('parry', e, { id: e.id, boss: t.boss })
      if (this.map.omen==='glass') {
        this.emit('lightning',e,{from:pos(r.player),id:e.id,tag:'ice'})
        this.damage(e,18*this.a.attack,'ice',false,true)
      }
    }
  }

  private strike(hit: Strike) {
    const { r, a } = this
    const { player: h, kit } = r
    const victim = r.enemies.find(e => e.id === hit.target && e.health > 0) ?? this.nearest(h)
    if (victim) {
      const heavy = hit.heavy
      const tag: Element = heavy ? (['steel', 'ice', 'fire', 'storm'] as const)[kit[0]!.id] : 'steel'
      const crit = this.random() < a.crit + Math.min(.13, r.stats.streak * .009)
      const base = heavy ? 11 + hit.length * 2.3 + boost(kit, 13) : 3.95
      const speed = hit.fast ? 1.22 + boost(kit, 10) / 100 : 1
      const long = hit.length>=this.stormLength
      const deep = heavy && long ? 1+bonus(kit,4)/100 : heavy && this.map.omen==='storm' ? .85 : 1
      const power = base * a.attack * (crit ? 1.78 : 1) * deep * speed * (heavy && hit.perfect ? 1.15 : 1)
      const posVictim = pos(victim)
      this.emit('strike', victim, { id: victim.id, heavy, tag, from: pos(h), fast: hit.fast, long })
      this.damage(victim, power, tag, crit, heavy)
      if (heavy) {
        const radius = long ? 137 : 92
        const splash = long ? .94 : .62
        const dmg = power * splash
        for (const e of r.enemies) {
          if (e.health > 0 && e.id !== victim.id && (distance(e, posVictim) <= radius || distance(e, h) <= radius * .78)) {
            this.damage(e, dmg, tag, false, true)
          }
          if (e.health <= 0 || distance(e, posVictim) > radius + 16) continue
          if (tag === 'ice') e.frost = Math.max(e.frost, 2.8)
          if (tag === 'fire') { e.fire = Math.max(e.fire, 2.45); e.nextBurn = .12 }
        }
        if (long && victim.health>0) {
          this.emit('lightning', victim, {from:xy(victim.x+15,victim.y-224),tag:'storm',id:victim.id})
          this.damage(victim, power*.28, 'storm')
        }
        if (tag === 'storm' || long) {
          let prev = victim
          const used = [prev.id]
          for (let i = 0; i < (tag === 'storm' ? 3 : 1); i++) {
            const next = r.enemies.filter(e => e.health > 0 && !used.includes(e.id))
              .sort((a, b) => distance(a, prev) - distance(b, prev))[0]
            if (!next || distance(prev, next) > 270) break
            used.push(next.id)
            this.emit('lightning', next, { from: pos(prev), tag: 'storm', id: next.id })
            this.damage(next, power * .57, 'storm')
            prev = next
          }
        }
      }
      if (heavy || crit) r.freeze = Math.max(r.freeze, (heavy && crit ? .052 : .029))
    }
    if (hit.ring) this.ringBell(false)
  }

  private ringBell(echo: boolean) {
    const { r, a } = this, h = r.player
    const voice = echo ? 5 : this.voice
    const raw = (23 + r.level) * (1 + boost(r.kit, 12) / 100) * (this.map.omen==='toll'?1.7:1)
    const foes = r.enemies.filter(e => e.health > 0 && distance(e,h) <= 400)
    for (const e of foes) {
      this.damage(e, raw * (echo ? .72 : 1), 'gold', false, true)
      e.stun = Math.max(e.stun, isBoss(e) ? .35 : .75)
      if (!e.health) continue
      if (voice === 1 && !isBoss(e)) {
        e.stun = 2.45
        this.emit('burst',e,{ tag:'poison', id:e.id })
      }
      if (voice === 3) {
        e.fire = 4.12
        e.nextBurn = .12
      }
      if (voice === 4) {
        e.frost = 3.8
        e.wind = 0
      }
    }
    if (voice === 4 && r.threats.length) {
      const frozen = new Set(foes.map(e => e.id))
      r.threats = r.threats.filter(t => !frozen.has(t.source))
    }
    if (!echo) {
      if (voice === 5) r.echo = .68
      h.shield = Math.min(a.shield, h.shield + 7 + a.ward + (voice === 0 ? 8 : 0))
      this.heal(2 + boost(r.kit, 15) + bonus(r.kit,5) + (voice === 2 ? 8 + foes.length : 0))
    }
    this.emit('bell', h, { tag: attackTag[voice] ?? 'gold', value: voice, heavy: echo })
    r.freeze = echo ? .04 : .065
  }

  private damage(e: Foe, amount: number, tag: Element, crit = false, heavy = false) {
    const { r } = this
    if (e.health <= 0 || amount <= 0) return
    const finisher = e.health / e.max < .5 ? 1 + boost(r.kit, 11) / 100 : 1
    const tinder = e.fire > 0 && heavy && this.voice === 3 ? 1.22 : 1
    const value = Math.max(1, Math.round(amount * finisher * tinder))
    e.health = Math.max(0, e.health - value)
    const boss = isBoss(e)
    if (boss && r.phase==='fight' && e.health<=e.max*.14 && !r.text.finish) {
      this.book.conclude(r.text)
      this.dirty++
    }
    this.emit(crit ? 'crit' : 'hit', e, { value, heavy, id: e.id, tag, boss })
    if (!boss && (crit || heavy)) {
      if (e.role !== 2 && !e.elite) {
        e.stun = Math.max(e.stun, heavy ? .39 : .16)
        // Impact is carried by the recoil cel and sparks. Feet stay planted.
      }
    }
    if (e.health === 0) {
      r.threats = r.threats.filter(q => q.source !== e.id)
      e.wind = 0
      e.dead = .00001
      this.emit('kill', e, { id: e.id, tag, boss, heavy: e.elite, value: e.role })
      r.stats.kills++
      this.legacy.killed++
      const ashes = boss ? 9 + this.biome : e.elite ? (this.map.omen==='hunt'?4:2) : r.stats.kills % 10 === 0 ? 1 : 0
      this.collect(ashes)
      this.heal((boost(r.kit,6)?1:0) + (this.map.omen==='hunger'?2:0))
      r.xp += (boss ? 38 : e.elite ? 6 : e.role === 2 ? 3 : 2)
      while (r.xp >= xpCap(r.level)) {
        r.xp -= xpCap(r.level)
        r.level++
        this.heal(12)
        this.emit('level', r.player, { value: r.level })
      }
      if (boss) {
        r.stats.bosses++
        this.legacy.opened = Math.max(this.legacy.opened, Math.min(5, this.biome + 1))
        for (const other of r.enemies) {
          if (other.health <= 0) continue
          other.health = 0
          other.dead = .00001
          this.emit('kill', other, { id: other.id, tag: 'gold', value: other.role })
        }
        r.threats = []
      }
      this.dirty++
    } else if (boss) {
      const phase = e.health / e.max <= .25 ? 2 : e.health / e.max <= .6 ? 1 : 0
      if (e.fury < phase) {
        e.fury = phase
        e.cooldown = Math.min(e.cooldown, .28)
        this.emit('anger', e, { boss, tag: attackTag[this.biome] })
        const cap = this.escortCap - r.enemies.filter(q => q.health > 0).length
        const count = Math.min(cap, this.biome >= 3 || phase > 1 ? 2 : 1)
        for (let i = 0; i < count; i++) this.reinforce(i)
        if(count>0)r.enrage=Math.max(r.enrage,this.biome===0?8:4)
      }
    }
  }

  private reinforce(i: number) {
    const sign = this.random() > .5 ? 1 : -1
    const p = xy((i % 2 ? -164 : 167) + this.random() * 33, sign * (23 + this.random() * 70))
    this.spawn(i % 2 ? 1 : 0, p, this.map.omen==='hunt'&&i===0, true)
  }
  private collect(n: number) {
    this.legacy.ash += n
    this.r.stats.runes += n
  }
  private heal(n: number) {
    const h = this.r.player
    const value = Math.min(Math.ceil(n), this.a.health - h.hp)
    if (h.hp <= 0 || value <= 0) return
    h.hp += value
    if (value >= 3) this.emit('heal', h, { value })
  }
  private hurt(n: number, source: Foe, tag: Element) {
    const { r, a } = this
    const h = r.player
    if (h.hp <= 0 || h.invuln > 0 || r.phase !== 'fight') return
    // At higher speeds enemies have less time to close in before the
    // next finisher. Keep hits that *do* get through consequential.
    const talent=clamp((r.pace.rate-155)/310,0,1)
    const challenge=this.options.difficulty === 'story' ? .61 : this.options.difficulty === 'nightmare' ?
      1.115 + .16*clamp((r.pace.rate-400)/215,0,1) : 1+.255*talent
    const factor=challenge*(this.chamber===2 && !this.biome && !r.cycle?.935:1)
    const pressure=clamp((r.pace.strain-2.5)*.24,0,1.3)
    const raw = Math.max(1, Math.round(n * (1 - a.armour) * factor * (1+pressure) * (this.map.omen==='hunger'?1.18:1)))
    const blocked = Math.min(raw, Math.floor(h.shield))
    h.shield -= blocked
    const value = raw - blocked
    h.invuln = .34
    h.hp = Math.max(0, h.hp - value)
    this.emit(value ? 'hurt' : 'guard', h, { value: value || blocked, tag, from: pos(source) })
    if (h.hp <= 0) {
      if (boost(r.kit, 15) && !r.savedBySun) {
        r.savedBySun = true
        h.hp = Math.ceil(a.health * .42)
        h.invuln = 2.8
        this.emit('revive', h)
        return
      }
      h.death = .00001
      r.phase = 'fallen'
      this.legacy.deaths++
      this.emit('fall')
      this.dirty++
      return
    }
    if (a.armour) this.damage(source, raw / 2, 'blood')
    this.dirty++
  }


  private cast(e: Foe) {
    const { r } = this
    const h = r.player
    const boss = isBoss(e)
    const rotation = bossMoves[this.biome]
    let spell: Spell = boss ? rotation[e.pattern % rotation.length] :
      e.role === 1 ? 'bolt' : e.role === 2 ? 'smash' : 'slash'
    if (e.role === 0 && (e.type === 'wolf' || e.type === 'hound' || e.type === 'lynx') && e.pattern % 2 === 0) spell = 'charge'
    const opener = !(e.pattern % 2)
    if (e.type === 'knight') spell = 'cross'
    if (e.type === 'crab' && opener || e.type === 'drowned' && e.elite) spell = 'tide'
    if (e.type === 'thorn' && opener) spell = 'roots'
    if (e.type === 'imp' && opener) spell = 'nova'
    if (e.type === 'brute' && opener) spell = 'charge'
    if (e.type === 'ember' && opener) spell = 'meteor'
    if (e.type === 'sentinel' && opener || e.type === 'oracle' && !opener) spell = 'hail'
    // Three different supporters: wisps bind, sirens repair an injured ally,
    // acolytes can both repair their escort and invoke a blood cross.
    if (e.type === 'wisp' && !opener) spell = 'roots'
    if (e.type === 'acolyte' && !opener) spell = 'cross'
    let wounded: Foe | undefined
    if ((e.type === 'siren' || e.type === 'acolyte') && opener) {
      wounded = r.enemies.filter(q => q.id!==e.id && !isBoss(q) && q.health>0 && q.health<q.max*.84)
        .sort((a,b) => a.health/a.max - b.health/b.max)[0]
      if (wounded) spell = 'mend'
    }
    const tag: Element = spell === 'mend' ? 'poison' : !boss && spell === 'slash' ? 'blood' : attackTag[this.biome]
    const delay = boss ? 1.98 - e.fury * .12 : spell==='mend' ? 1.45 : e.role === 0 ? .63 : e.role === 1 ? 1.22 : 1.15
    const mode = this.options.difficulty
    const need = 4 + (this.biome>=3?1:0) + e.fury + (mode==='normal' && r.pace.rate>275 && e.pattern%3===2?1:0)
    const interrupt = boss ? (mode==='story' ? Math.ceil(need*.6) : need + (mode==='nightmare'?1:0)) :
      spell==='mend' ? 3 : e.elite || e.role === 2 ? 4 : 0
    const make = (at: Point, radius: number, extraTime = 0, power = 1) => {
      const total = delay + extraTime
      r.threats.push({
        ...pos(at), from: pos(e), id: ++r.sequence, source: e.id, spell, tag, radius,
        delay: total, total, damage: e.power * power, counter: 0, need: interrupt && this.map.omen==='glass' ? interrupt+1 : interrupt, boss,
      })
    }
    const center = pos(h)
    switch (spell) {
      case 'mend': make(wounded!, 37); r.threats[r.threats.length-1].ally=wounded!.id; break
      case 'nova': make(e, boss ? 157 : 60); break
      case 'charge': make(center, boss ? 72 : 47); break
      case 'bolt': make(center, 46); break
      case 'smash': make(center, boss ? 104 : 61); break
      case 'slash': make(center, 46); break
      case 'summon': make(e, 0); break
      case 'tide': {
        const n = boss ? 2 : 1
        const dir = (e.pattern&2) ? -1 : 1
        for (let i = -n; i <= n; i++) make(xy(center.x + 60*i*dir, center.y + i*dir*14), boss?68:46, (i + n) * .135, .84)
        break
      }
      case 'hail': case 'meteor': case 'roots': case 'cross': {
        const count = spell === 'cross' ? 4 : !boss ? (e.role===1 ? 1 : 2) : (spell === 'roots' ? 3 : 5) + e.fury
        const radius = spell === 'hail' ? 45 : spell === 'meteor' ? 50 : 56
        const baseAngle = spell === 'cross' ? Math.PI / 4 : this.random() * Math.PI
        make(center, radius)
        for (let i = 0; i < count; i++) {
          const t = baseAngle + (i * Math.PI * 2 / count)
          const d = spell === 'cross' ? 76 : 64 + this.random() * 48
          make(xy(center.x + Math.cos(t) * d, center.y + Math.sin(t) * d), radius, i * .09 + .12, .62)
        }
        break
      }
    }
    e.pattern++
    e.wind = delay
    // Cooldown starts after the telegraph, not at the start of the cast.
    e.cooldown = boss ? 1.22 - e.fury * .24 : (e.role === 0 ? 2.42 : 3.04) + this.random() * .8
    e.walking = false
    this.emit('cast', e, { id: e.id, spell, tag, boss })
  }

  private resolve(t: Threat) {
    const { r } = this
    const e = r.enemies.find(q => q.id === t.source)
    if (!e || e.health <= 0) return
    const h = r.player
    if (t.spell === 'mend') {
      const ally = r.enemies.find(q=>q.id===t.ally && q.health>0)
      if (!ally) return
      ally.health = Math.min(ally.max, ally.health + Math.round(ally.max*.33))
      Object.assign(t,pos(ally))
    } else if (t.spell === 'summon') {
      const n = Math.min(this.escortCap - r.enemies.filter(q => q.health > 0).length, 2 + e.fury)
      for (let i = 0; i < n; i++) this.reinforce(i)
      if(n>0)r.enrage=Math.max(r.enrage,this.biome===0?8:4)
    } else {
      if (distance(t, h) <= t.radius + 3) this.hurt(t.damage, e, t.tag)
    }
    e.attack = .295
    this.emit('attack', t, { from: t.from, value: t.radius, spell: t.spell, boss: t.boss, id: e.id, tag: t.tag })
  }

  private stepFoe(e: Foe, delta: number, real: number) {
    const h = this.r.player
    e.age += real
    if (e.health <= 0) {
      e.dead = isBoss(e) ? Math.min(.28,e.dead+real) : e.dead+real
      return
    }
    if (e.age < .42) return
    e.stun = Math.max(0, e.stun - real)
    e.frost = Math.max(0, e.frost - real)
    if (e.fire > 0) {
      e.fire -= real
      e.nextBurn -= real
      if (e.nextBurn <= 0) {
        this.damage(e, this.a.attack * 3, 'fire')
        this.emit('burn', e, { id: e.id, tag: 'fire' })
        e.nextBurn = .53
      }
      if (!e.health) return
    }
    e.attack = Math.max(0, e.attack - real)
    e.wind = Math.max(0, e.wind - delta)
    if (e.attack || e.stun || e.wind) {
      // A charging foe closes the distance continuously during the tell.
      if (e.wind>0 && e.wind<.48 && !e.stun &&
          this.r.threats.some(t=>t.source===e.id && t.spell==='charge')) {
        pursue(e,h,real,this.map,this.r.enemies,true)
      } else plant(e)
      return
    }
    if (e.frost > 0) delta *= .55
    e.cooldown = Math.max(0, e.cooldown - delta)
    const dist = gap(e, h)
    if (Math.abs(h.x - e.x) > 8) e.face = h.x > e.x ? 1 : -1
    const beast = e.type === 'wolf' || e.type === 'hound' || e.type === 'lynx'
    const extended = e.type==='thorn' || e.type==='brute' || e.type==='sentinel' || e.type==='crab'
    const range = isBoss(e) ? 205 : e.role === 1 ? 180 : (beast || extended) && !(e.pattern % 2) ? 117 : reach(e) + 10
    if (!e.cooldown && dist <= range) {
      plant(e)
      this.cast(e)
      return
    }
    pursue(e,h,delta,this.map,this.r.enemies)
  }

  private stepHero(dt: number) {
    const { r, map } = this, h = r.player
    h.invuln = Math.max(0, h.invuln - dt)
    h.swing = Math.max(0, h.swing - dt)
    let e = this.target
    const closest=this.nearest(h)
    // Commit to an opponent through contact. A closer foe can take over
    // between attacks, for example when it blocks the path to a caster.
    if (!e || (!h.swing && closest && gap(closest,h)+34<gap(e,h))) e=closest
    r.target=e?.id??-1
    const waypoint=r.movingOn ? map.nodes[r.pack+1] : undefined
    if (!h.swing) {
      if (h.queued && e) this.swing(e,h.queued===2)
      else {
        h.queued=0
        if(waypoint || e)this.turn((waypoint ?? e)!)
      }
    }
    approach(h,e,waypoint,dt,map,r.enemies)
  }

  update(dt: number) {
    if (dt <= 0 || !Number.isFinite(dt)) return
    // Keep the contact solve and status timers stable on slow displays.
    let remaining = Math.min(dt, .25)
    while (remaining > .00001) {
      const step = Math.min(remaining, 1 / 60)
      this.tick(step)
      remaining -= step
    }
  }
  private tick(dt: number) {
    const { r, map } = this
    if (r.phase === 'fallen') {
      r.player.death = Math.min(3, r.player.death + dt)
      return
    }
    if (r.phase === 'clear') {
      r.clearTime += dt
      this.landStrikes(dt)
      if(r.clearTime>=.17 && r.clearTime-dt<.17) {
        this.seal()
        this.emit('clear', r.player, {boss:map.room===2})
      }
      if (map.room===2 && r.clearTime>=1.16 && r.clearTime-dt<1.16)
        this.emit('wake', r.player, { tag:attackTag[this.biome] })
      for (const e of r.enemies) if (e.dead) e.dead += dt
      r.player.swing = Math.max(0, r.player.swing - dt)
      if (r.clearTime >= (map.room === 2 ? 1.56 : 1.05)) this.settle()
      return
    }
    if (r.phase !== 'fight') return
    r.stats.time += dt
    r.roomTime += dt
    // Keep locomotion, input and telegraphs on the same continuous clock.
    r.freeze = Math.max(0, r.freeze - dt)
    const mode = this.options.difficulty
    r.pace.strain=Math.min(8,r.pace.strain+dt)
    const rush=this.rush
    const waveSpeed=map.room===2 ? (!this.biome && !r.cycle ? .96:1) : rush ? 1.15 : r.text.line===0 ? .9 : 1
    const scale=this.book.attackTempo*tempo(r.pace,mode,this.biome)*(1+Math.min(.14,r.cycle*.027))*waveSpeed
    const delta = dt * Math.min(scale,3.3) * (1-boost(r.kit,14)/100)
    this.stepHero(dt)
    if (r.echo && (r.echo = Math.max(0, r.echo - dt)) === 0) this.ringBell(true)
    this.landStrikes(dt)
    if(r.turnIn && (r.turnIn=Math.max(0,r.turnIn-dt))===0) {
      this.seal()
      if(map.room===1) r.movingOn=true
      else {
        this.wave(r.text.scene)
        r.nextWave=5.5
      }
    }
    for (const e of r.enemies) this.stepFoe(e, delta, dt)
    r.enemies = r.enemies.filter(e => !e.dead || e.dead < 1.08)
    for (const t of r.threats) {
      if(t.ally){
        const ally=r.enemies.find(q=>q.id===t.ally && q.health>0)
        if(ally) Object.assign(t,pos(ally))
      }
      t.delay -= delta
      if (t.delay <= 0) this.resolve(t)
    }
    r.threats = r.threats.filter(t => t.delay > 0)
    if (r.player.hp <= 0) return
    const live = r.enemies.filter(e => e.health > 0)
    if (map.room!==2 && !r.turnIn) this.maintainWave(delta,dt,live.length)
    if (map.room === 2 && this.boss?.health) {
      r.enrage -= delta
      if (r.enrage <= 0) {
        if (live.length < Math.min(6,this.escortCap)) this.reinforce(r.sequence % 2)
        r.enrage = Math.max(4.5, (!this.biome?11.8:9.5) - this.boss.fury - this.biome * .55)
      }
    }
  }

  private landStrikes(dt:number) {
    const r=this.r
    if(!r.strikes.length)return
    for (const strike of r.strikes) {
      strike.delay -= dt
      if (strike.delay <= 0) this.strike(strike)
    }
    r.strikes = r.strikes.filter(x => x.delay > 0)
  }

  private seal() {
    const {r}=this
    for(const enemy of r.enemies) if(enemy.health) {
      this.damage(enemy,enemy.health,'gold',false,true)
    }
    r.threats=[]
    r.target=-1
    this.emit('burst',r.player,{tag:'gold'})
    if(r.phase==='fight'){
      this.heal(5)
      this.emit('guard',r.player,{tag:'gold'})
    }
    this.dirty++
  }

  private maintainWave(delta:number, dt:number, alive:number) {
    const {map,r}=this
    if(r.movingOn) {
      if (r.pack+1<map.nodes.length && gap(map.nodes[r.pack+1], r.player)<137) {
        this.wave(r.pack+1)
        r.nextWave=4.8
        r.movingOn=false
      } else if (r.stats.time-r.lastKey<1.6) {
        r.player.shield=Math.min(this.a.shield,r.player.shield+dt*2)
      }
      return
    }
    r.nextWave-=delta
    const rush=this.rush
    const cap=map.packs[r.pack]+(rush?2:1)
    if(alive>=cap || alive && r.nextWave>0)return
    if (this.book.fraction(r.text)>.93 && alive) return
    const count=Math.min(cap-alive,alive ? 2 : Math.max(2,Math.ceil(cap*.62)))
    for(let i=0;i<count;i++) {
      const angle=Math.PI*2*((i+this.random()*.55)/count)
      const node=map.nodes[r.pack]??map.nodes[0]
      const p=xy(node.x+Math.cos(angle)*(map.room?122:204),node.y+Math.sin(angle)*139)
      const role=this.random()
      this.spawn(role<.54?0:role<.81?1:2,p,i===0 && (r.pack>0 || r.stage>1) && this.random()<.12+.025*this.biome)
    }
    r.nextWave=(5.7+this.random()*1.7-.28*this.biome)*(rush?.78:1)
  }

  private settle() {
    const { r, legacy } = this
    if (r.stage === 17) {
      r.phase = 'victory'
      legacy.wins++
      legacy.bestCycle = Math.max(legacy.bestCycle, r.cycle + 1)
      this.collect(35)
      this.emit('win')
    } else if (this.chamber === 1) {
      this.enter(r.stage + 1)
    } else {
      r.phase = 'loot'
      r.offers = rewards(r.seed, r.stage, r.kit, r.roomHits / Math.max(1, r.roomHits + r.roomErrors), r.cycle, legacy.upgrades[3])
      for (const it of r.offers) remember(legacy,it)
      this.emit('loot')
    }
    this.dirty++
  }
  lootValue(option: number) {
    const { r } = this
    const picked = r.offers[option]
    const salvage = r.offers.reduce((sum, item) => sum + (item === picked ? 0 : scrap(item)), 0)
    return salvage + (picked ? scrap(r.kit[itemSlot(picked)]) : 0)
  }
  choose(option: number) {
    const { r } = this
    if (r.phase !== 'loot' || !Number.isInteger(option) || option < 0 || option > 2) return
    const picked = r.offers[option]
    const ash = this.lootValue(option)
    this.collect(ash)
    if (picked) {
      const old = this.a.health
      r.kit[itemSlot(picked)] = picked
      r.player.hp = clamp(r.player.hp + Math.max(0, this.a.health - old), 1, this.a.health)
      r.player.shield = Math.min(r.player.shield, this.a.shield)
      this.emit('equip', r.player, { value: ash })
    } else {
      this.heal(24)
      this.emit('salvage', r.player, { value: ash })
    }
    this.enter(r.stage + 1)
  }

  upgrade(i: number) {
    const { legacy } = this
    const rank = legacy.upgrades[i]
    if (rank == null || price(rank) > legacy.ash) return false
    legacy.ash -= price(rank)
    legacy.upgrades[i]++
    if (i === 0) this.heal(8)
    this.emit('upgrade')
    this.dirty++
    return true
  }
  advanceCycle() {
    if (this.r.phase !== 'victory') return
    this.r.seed = randomSeed()
    this.r.cycle++
    this.r.player.hp = this.a.health
    this.enter(0)
  }
}
