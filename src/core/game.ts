import { protagonist, type Lang } from '../verses'
import { danger, planExit, type Escape } from './evasion'
import { attributes, bonus, boost, forgeCost, itemSlot, newLegacy, price, remember, rewards, scrap, starter, type Item, type Kit, type Legacy } from './items'
import { buildMap, BOSSES, constrain, entrance, MOBS, spawnPoint, type GameMap, type Monster } from './map'
import { approach, gap, plant, pursue, reach, sidestep, type Gait } from './motion'
import { pressure } from './balance'
import { freshPace, noteLetter, targetPace, tempo, type Pace } from './pace'
import { clamp, distance, pos, xy, type Point } from './random'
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
  | 'word' | 'revive' | 'win' | 'enter' | 'vow' | 'progress' | 'dodge' | 'voice' | 'cry' | 'thought' | 'toll' | 'coda' | 'checkpoint'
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
  evade?: Escape
  riposte?: number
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
  accent?: 'voice'|'cry'|'thought'|'plain'
  harmony?: boolean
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
  dodges: number
}
export interface Vow {
  kind: 'chain' | 'precise' | 'swift'
  goal: number
  count: number
}
export interface Run {
  pace: Pace
  camp?: {level:number; xp:number; stats:Stats; scene:number; boss?:number; pattern?:number}
  focus: number
  phase: Phase
  stage: number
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
  breather: number
  resolveTime: number
  cadence: number
  ringing: number
  reserve: number
  cause?: 'pace'|'toll'|'trial'|'hit'
  recast?: {wounds:number; spent:number}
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
export const xpCap = (level: number) => 52 + level * 14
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
function begin(chapter: number): Run {
  const stage = chapter * 3
  return {
    phase:'ready',stage,level:chapter*4+1,xp:0,kit:starter(chapter), offers: [],
    pace:freshPace(),
    stats: { chars: 0, errors: 0, words: 0, perfect: 0, streak: 0, best: 0, kills: 0, time: 0, runes: 0, bosses: 0, parries: 0, dodges:0 },
    text: startText(), focus:0, breather:0, resolveTime:0, reserve:0, cadence:0, ringing:0,
    player: { ...xy(), hp: 100, shield: 0, walking: false, face: 1, swing: 0, heavy: false, dash: 0, invuln: 0, death: 0 },
    enemies: [], strikes: [], threats: [], pack: 0, spawned: 0, target: -1, sequence: 0, roomTime: 0, roomHits: 0, roomErrors: 0,
    nextWave: 0, enrage: 0, clearTime: 0, freeze: 0, wordStart: 0, lastKey: -10, recent: [],
    charge: 0, between: false, savedBySun: false, movingOn: false, bestCpm: 0,
  }
}

export class Game {
  r: Run
  map!: GameMap
  book!: Chronicle
  events: Effect[] = []
  dirty = 1
  constructor(public options = defaults(), public legacy = newLegacy(), saved?: Run) {
    this.r=saved??begin(0)
    if(saved)this.rebuild()
    for(const it of this.r.kit)if(it)remember(legacy,it)
    if(!saved)this.enter(0,true)
  }
  get a(){return attributes(this.r.kit,this.r.level,this.legacy)}
  get hero(){return protagonist(this.r.stage)}
  get stormLength(){return 7}
  get livingBoss(){return this.chamber===2 && !!this.boss?.health}
  get coda(){return this.chamber===2 && !this.boss?.health}
  get plate(){return this.r.phase==='clear'||this.r.phase==='loot'||this.r.phase==='victory'}
  get canSkip(){return this.r.phase==='clear' && this.r.clearTime>.72}
  skip(){
    if(!this.canSkip)return false
    this.settle()
    return true
  }
  get finale(){return this.r.stage%6===5}
  get checkpoint(){return this.r.camp?.scene??0}
  get canRefund(){return ['ready','loot','fallen','victory'].includes(this.r.phase) && forgeCost(this.legacy.upgrades)>0}
  get goalCpm(){return targetPace(this.r.pace,this.options.difficulty,this.biome)}
  get sprint(){
    const pace=this.r.pace.rate
    // A personal burst is possible on a beginner's keyboard too.
    return Math.max(100,Math.min(264,pace*1.185),pace*1.065)
  }
  get tollActive(){return this.livingBoss || this.chamber===1 && this.biome>0}
  get tollGoal(){return this.options.difficulty==='story'?3:this.options.difficulty==='nightmare'?6:4+this.hero}
  get answering(){
    const p=this.r.text
    return this.tollActive && p.scene<this.book.pages-1 && this.book.remaining(p)<=6
  }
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
    return Math.min(8,3+this.biome)
  }
  get current() { return this.book.word(this.r.text) }
  get expected() { return this.r.between && this.options.strict ? ' ' : this.current[this.r.text.char] }
  // By default a newly recovered bell immediately joins the fight. Players
  // who prefer a particular build can keep a voice in their equipment.
  get voices() { return this.legacy.opened }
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
    const { r } = this
    if (r.phase === 'clear' || r.phase === 'loot' || r.phase === 'victory') return 1
    if (this.chamber === 2) return this.boss ? 1 - this.boss.health / this.boss.max : 0
    return clamp((r.text.scene+this.book.fraction(r.text))/this.book.pages,0,1)
  }
  emit(kind: EffectKind, at: Point = this.r.player, data: Partial<Effect> = {}) {
    this.events.push({ kind, ...pos(at), ...data })
  }
  drain() { return this.events.splice(0) }
  rebuild() {
    this.map=buildMap(this.r.stage)
    this.bind()
  }
  private bind() {
    this.book=new Chronicle(this.options.lang,this.r.stage)
    if(this.chamber!==2 && this.map.packs.length!==this.book.pages) throw Error('Story and map out of step')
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
    const before=this.book
    this.options.lang=lang
    this.bind()
    this.book.changeLanguage(this.r.text,before)
    if(this.livingBoss){
      const boss=this.boss!
      const max=this.life(3,false)
      boss.health=Math.max(1,Math.round(boss.health/boss.max*max))
      boss.max=max
    }
    if (this.r.phase==='clear' || this.r.phase==='loot' || this.r.phase==='victory') {
      this.r.text.word=this.book.part(this.r.text.scene)[this.r.text.line].length-1
      this.r.text.char=this.current.length
    }
    this.r.wordStart = this.r.stats.time
    this.dirty++
  }
  restart(chapter=0) {
    if(!Number.isInteger(chapter) || chapter<0 || chapter>Math.min(5,this.legacy.opened))return
    this.r=begin(chapter)
    this.events.length=0
    for(const it of this.r.kit)if(it)remember(this.legacy,it)
    this.enter(this.r.stage,true)
  }
  retry() {
    const r=this.r, camp=r.camp
    if(r.phase!=='fallen')return
    if(camp) {
      r.level=camp.level
      r.xp=camp.xp
      r.stats={...camp.stats,streak:0}
    }
    r.recent=[]
    r.pace=freshPace()
    r.player.shield=r.charge=0
    r.savedBySun=false
    this.events.length=0
    this.enter(r.stage,true,camp)
  }
  private enter(stage:number, fresh=false, camp?:Run['camp']) {
    const r = this.r, h = r.player
    r.stage = stage
    r.text=startText(camp?.scene)
    r.sequence=r.focus=r.breather=r.resolveTime=r.cadence=r.ringing=0
    r.reserve=0
    delete r.cause
    delete r.recast
    delete h.evade
    h.riposte=0
    this.rebuild()
    Object.assign(h, entrance(this.map), { face: 1, swing: 0, walking: false, dash: 0, invuln: 0, death: 0, vx: 0, vy: 0, stride: 0, queued: 0, away: false })
    if (!this.chamber) r.savedBySun = false
    if(fresh || !this.chamber || stage%6===0)h.hp=this.a.health
    else h.hp=Math.min(this.a.health,Math.max(h.hp+26,Math.ceil(this.a.health*.74)))
    if(camp?.scene && this.chamber===1)Object.assign(h,this.map.nodes[camp.scene])
    h.shield = Math.min(this.a.shield, Math.max(h.shield, boost(r.kit, 7)))
    r.phase = 'ready'
    r.camp=camp??{level:r.level,xp:r.xp,stats:{...r.stats},scene:0}
    r.pace.last=-1
    r.pace.strain=0
    r.pace.elapsed=r.pace.letters=0
    r.turnIn=0
    r.echo = 0
    r.charge=Math.min(this.a.bell-1,r.charge+(this.voice===0 ? 1:0))
    r.vow = undefined
    if (this.chamber===1) {
      // Vows are fixed per crossing and always optional.
      const faster = this.options.difficulty!=='story'
      const variant = this.map.variant
      const kind = faster && variant===2 ? 'swift' : variant===1 ? 'precise' : 'chain'
      const tier = Math.floor(this.biome/2)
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
    this.wave(this.chamber===2?0:r.text.scene)
    const boss=this.boss
    if(boss && camp?.boss){
      boss.health=Math.max(1,Math.round(camp.boss*boss.max))
      boss.pattern=camp.pattern??0
      boss.fury=camp.boss<=.25?2:camp.boss<=.6?1:0
    }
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
    const rotation = (index*3+r.stage*5)*Math.PI/7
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
      const line=[0,0,1,2,0,1,0,2,0]
      let role=line[(i+index*2+this.biome)%line.length]
      if(i===count-1 && (r.stage>0 || index>0))role=2
      if(intro && i<3) role=[0,0,1][i]
      const brutal=this.options.difficulty==='nightmare'
      const elite=i===0 && (index+this.biome>2 || brutal && !!r.stage) ||
        i===3 && (this.biome>=4 && index>=2 || brutal && index>=1)
      this.spawn(role,place,elite)
    }
  }
  difficulty(mode: Difficulty) {
    if (mode===this.options.difficulty) return
    this.options.difficulty=mode
    // The full manuscript and current position survive a mode change.
    for (const foe of this.r.enemies) {
      if (!foe.health) continue
      const max = this.life(foe.role, foe.elite)
      foe.health = clamp(Math.round(max * foe.health / foe.max),1,max)
      foe.max = max
    }
    this.dirty++
  }
  private life(role: number, elite: boolean) {
    const mode=this.options.difficulty
    const base=role===3 ? this.book.weight*pressure[this.r.stage].guardian :
      [72,58,110][role]*pressure[this.r.stage].life
    const hard=role===3?1.16+this.hero*.025:1.16
    return Math.max(1,Math.round(base*(elite?1.55:1)*(mode==='story'?.77:mode==='nightmare'?hard:1)))
  }
  private spawn(role: number, p: Point, elite = false, extra = false) {
    const { r, biome } = this
    const boss = role === 3
    const type = boss ? BOSSES[biome] : MOBS[biome][role]
    if (!boss) p = spawnPoint(this.map, p, r.player, r.enemies, r.sequence)
    const health = this.life(role,elite)
    const speed=[29,19,21,28][role]*(.95+.045*(r.sequence%4))*(1+biome*.035)
    const power=[5,6,9,16][role]*pressure[r.stage].harm*(elite?1.32:1)
    const e: Foe = {
      ...constrain(this.map, p), id: ++r.sequence, type, role, health, max: health, speed, power,
      cooldown: boss ? .92 : 1.18 + (r.sequence % 5) * .32, face: p.x < r.player.x ? 1 : -1,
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
        if (!p.fumbled) r.charge = Math.max(0, r.charge - 1)
        if (r.vow?.kind==='chain' && r.vow.count<r.vow.goal) r.vow.count=0
        p.fumbled = true
        r.lastKey = s.time
        this.dirty++
      }
      return false
    }
    if (r.phase === 'ready') {
      delete r.recast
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
      s.time-r.wordStart<=(word.length-1)*60/this.sprint
    let ring = false
    const line=this.book.line(p)
    const accent=end && this.book.endOfLine(p)?line.tone:'plain'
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
        if(s.streak%3===0)this.heal(boost(r.kit,9))
        const protection = clamp(1 + .38 * (word.length - 4.35),.2,3)
        h.shield = Math.min(this.a.shield, h.shield + (fast ? .33 : 0) + protection*.56 + .23*this.a.ward)
      }
      if(!this.coda)this.emit('word', h, { fast, long: word.length >= this.stormLength, perfect, value: s.streak })
      if(perfect && r.vow)this.progressVow(r.vow,fast)
      const before=p.scene
      const priorTrial=p.trial
      if(this.answering && perfect && r.pace.strain<=2.65)r.cadence=Math.min(this.tollGoal,r.cadence+1)
      if(this.book.endOfLine(p) && line.number>=0) {
        this.legacy.folio[r.stage]=Math.max(this.legacy.folio[r.stage],line.number+1)
      }
      if(accent!=='plain')this.emit(accent,h,{tag:accent==='voice'?'ice':accent==='cry'?'fire':'gold'})
      if(!last){
        this.book.next(p,this.livingBoss)
        r.between=true
      }
      if(p.scene!==before || last) {
        if(priorTrial===undefined)this.bounty(before)
        if(this.chamber!==2 && !last)r.turnIn=.166
        if(!last && this.tollActive){
          r.resolveTime=.158
          r.ringing=r.cadence
        }
        r.cadence=0
        if(!last && p.scene===Math.floor(this.book.pages/2))this.camp()
      }else if(priorTrial!==undefined && p.trial!==priorTrial && this.livingBoss) {
        r.resolveTime=.19
      }
    }
    const foe = this.target ?? this.nearest(h)
    if (foe) {
      r.target = foe.id
      // Several keys may land within one swing. Never rewind a pose or
      // change the hero's coordinates on input. A finisher wins the next beat.
      if (h.evade || h.riposte) h.queued=end || h.queued===2 ? 2 : 1
      else if (h.swing<=.001) this.swing(foe,end)
      else if(end || !h.queued) h.queued=end ? 2 : 1
    }
    if (!this.coda && (foe || ring)) r.strikes.push({
      delay: end ? .156 : .084, heavy: end, perfect, fast, length: word.length,
      target:foe?.id??-1,ring,origin:pos(h),accent,
      harmony:end && perfect && this.hero!==0 && s.streak%(this.hero===1?2:3)===0,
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
      delete h.evade
      h.riposte=0
      h.heavy=true
      h.swing=this.coda?0:.34
    }
    this.dirty++
    return true
  }

  private camp() {
    const {r,boss}=this
    if(this.coda)return
    r.camp={level:r.level,xp:r.xp,stats:{...r.stats},scene:r.text.scene,
      boss:boss?boss.health/boss.max:undefined,pattern:boss?.pattern}
    this.emit('checkpoint')
  }

  private bounty(scene:number) {
    const {r,legacy}=this
    if(scene>=legacy.bounty[r.stage]){
      legacy.bounty[r.stage]=scene+1
      this.collect(scene+1===this.book.pages?7+this.biome:3)
    }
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
      const reward=this.legacy.vowsWon[this.biome]?0:6+this.biome*2
      this.legacy.vowsWon[this.biome]=true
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
      r.player.shield = Math.min(this.a.shield, r.player.shield + 2 + this.a.ward*.5)
      r.stats.parries++
      this.emit('parry', e, { id: e.id, boss: t.boss })
    }
  }

  private strike(hit: Strike) {
    const { r, a } = this
    const { player: h, kit } = r
    const victim = r.enemies.find(e => e.id === hit.target && e.health > 0) ?? this.nearest(h)
    if (victim) {
      const heavy = hit.heavy
      const tag: Element = heavy ? (['steel', 'ice', 'fire', 'storm'] as const)[kit[0]!.id] : 'steel'
      // A meter fills with each hit. No die roll can save or doom a run.
      r.focus+=a.crit+Math.min(.13,r.stats.streak*.009)
      const crit=r.focus>=1
      if(crit)r.focus--
      const base = heavy ? 11 + hit.length * 2.3 + boost(kit, 13) : 3.95
      const speed = hit.fast ? 1.22 + boost(kit, 10) / 100 : 1
      const long = hit.length>=this.stormLength
      const deep = heavy && long ? 1+bonus(kit,4)/100 : 1
      const sentence=!this.hero && heavy && hit.perfect && victim.health<victim.max*.5 ? 1.3:1
      const defiance=Math.min(5,(r.text.trial??0)*.62)
      const accent=hit.accent==='cry'?2.35+defiance:hit.accent==='voice'?1.85+defiance:1
      const power=base*a.attack*(crit?2:1)*deep*speed*(heavy && hit.perfect?1.15:1)*accent*sentence
      const posVictim = pos(victim)
      this.emit('strike', victim, { id: victim.id, heavy, tag, from: pos(h), fast: hit.fast, long })
      this.damage(victim, power, tag, crit, heavy)
      if(hit.accent==='thought')h.shield=Math.min(a.shield,h.shield+10)
      if(hit.accent==='voice')this.emit('burst',victim,{tag:'ice'})
      if(hit.accent==='cry')this.emit('burst',victim,{tag:'fire'})
      if(hit.harmony && this.hero===1) {
        const hook=victim.health?victim:this.nearest(posVictim)
        if(hook) {
          this.emit('strike',hook,{id:hook.id,tag:'water',from:pos(h),heavy:true})
          this.damage(hook,power*.8,'water',false,true)
        }
      } else if(hit.harmony && this.hero===2) {
        for(const other of r.enemies)if(other.health){
          this.emit('lightning',other,{from:pos(h),id:other.id,tag:'storm'})
          this.damage(other,power*.68,'storm',false,true)
        }
      }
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
    const raw = (23 + r.level) * (1 + boost(r.kit, 12) / 100)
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
      h.shield = Math.min(a.shield, h.shield + 4 + a.ward*.6 + (voice === 0 ? 8 : 0))
      this.heal(boost(r.kit,15) + bonus(r.kit,5) + (voice === 2 ? 3 + Math.min(2,foes.length) : 0))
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
      if(boost(r.kit,6) && r.stats.kills%3===0)this.heal(1)
      r.xp += (boss ? 38 : e.elite ? 6 : e.role === 2 ? 3 : 2)
      while (r.xp >= xpCap(r.level)) {
        r.xp -= xpCap(r.level)
        r.level++
        this.heal(12)
        this.emit('level', r.player, { value: r.level })
      }
      if (boss) {
        r.stats.bosses++
        // A defeated guardian opens the unwritten ending. No reward,
        // next book or chapter unlocks before the last line is typed.
        this.emit('coda',e,{boss:true,tag:attackTag[this.biome]})
        delete r.player.evade
        r.player.riposte=0
        r.resolveTime=r.echo=0
        r.player.queued=0
        plant(r.player)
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
    const n=this.r.sequence
    const p=xy((i%2?-164:167)+(n%5)*7,(n%2?1:-1)*(26+(n*13)%70))
    this.spawn(i%2?1:0,p,false,true)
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
  private hurt(n: number, source: Foe, tag: Element, toll=false) {
    const { r, a } = this
    const h = r.player
    if (h.hp <= 0 || h.invuln > 0 && !toll || r.phase !== 'fight') return
    // At higher speeds enemies have less time to close in before the
    // next finisher. Keep hits that *do* get through consequential.
    const talent=clamp((r.pace.rate-155)/310,0,1)
    const challenge=this.options.difficulty === 'story' ? .61 : this.options.difficulty === 'nightmare' ?
      1.115 + .16*clamp((r.pace.rate-400)/215,0,1) : 1+.255*talent
    const debt=this.options.difficulty==='normal'?1:this.options.difficulty==='nightmare'?1.11+.045*this.hero:.48
    const factor=(toll?debt:challenge)*(this.chamber===2 && !this.biome?.88:1)
    const pressure=clamp((r.pace.strain-2.5)*.24,0,1.3)
    const raw=Math.max(1,Math.round(n*(1-a.armour)*factor*(1+pressure)))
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
      delete h.evade
      r.cause=r.pace.strain>2.65 ? 'pace' : r.text.trial!==undefined ? 'trial' : toll ? 'toll' : 'hit'
      r.reserve=r.roomHits>=25 && this.legacy.losses[r.stage]++<2 ? 8+this.biome*2 : 0
      this.collect(r.reserve)
      this.emit('fall')
      this.dirty++
      return
    }
    if (a.armour) this.damage(source, raw / 2, 'blood')
    this.dirty++
  }


  private cast(e: Foe, clock=1) {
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
    const interrupt = boss ? spell==='summon' ?
      mode==='story'?Math.ceil(need*.6):need+(mode==='nightmare'?1:0) : 0 :
      spell==='mend' ? 3 : e.elite || e.role === 2 ? 4 : 0
    const make = (at: Point, radius: number, extraTime = 0, power = 1) => {
      const total = delay + extraTime
      r.threats.push({
        ...pos(at), from: pos(e), id: ++r.sequence, source: e.id, spell, tag, radius,
        delay: total, total, damage: e.power * power, counter: 0, need:interrupt,boss,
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
        const baseAngle = spell === 'cross' ? Math.PI / 4 : ((e.pattern+this.biome)*5%13)*Math.PI/13
        make(center, radius)
        for (let i = 0; i < count; i++) {
          const t = baseAngle + (i * Math.PI * 2 / count)
          const d = spell === 'cross' ? 76 : 70 + (i*19+e.pattern*13)%43
          make(xy(center.x + Math.cos(t) * d, center.y + Math.sin(t) * d), radius, i * .09 + .12, .62)
        }
        break
      }
    }
    e.pattern++
    e.wind = delay
    // Cooldown starts after the telegraph, not at the start of the cast.
    e.cooldown=boss?1.52-e.fury*.22:(e.role===0?2.42:3.04)+((e.id+e.pattern)%4)*.21
    e.walking = false
    this.emit('cast', e, { id:e.id, spell, tag, boss })
    if(danger(r.threats[r.threats.length-1]))this.evade(0,clock)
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
      const hit=distance(t,h)<=t.radius+3
      if(h.evade && danger(t)){
        h.evade.resolved=true
        if(hit)h.evade.clipped=true
      }
      if (hit) this.hurt(t.damage, e, t.tag)
    }
    e.attack = .295
    this.emit('attack', t, { from: t.from, value: t.radius, spell: t.spell, boss: t.boss, id: e.id, tag: t.tag })
  }

  private stepFoe(e: Foe, delta: number, real: number) {
    const h = this.r.player
    e.age += real
    if (e.health <= 0) {
      e.dead += real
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
        pursue(e,h,real,this.map,this.r.enemies,this.r.threats.find(t=>t.source===e.id && t.spell==='charge'))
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
      this.cast(e,delta/real)
      return
    }
    pursue(e,h,delta,this.map,this.r.enemies)
  }

  private evade(dt:number,clock:number) {
    const {r,map}=this,h=r.player
    if(!r.threats.length && !h.evade)return false
    const zone=r.threats.filter(danger)
    const stalled=r.pace.strain>2.65 && r.stats.time-r.pace.last>Math.max(.75,88/this.goalCpm)
    if(!zone.length || r.movingOn) {
      if(h.evade) {
        if(h.evade.moved && h.evade.resolved && !h.evade.clipped && !zone.length) {
          r.stats.dodges++
          this.emit('dodge',h,{tag:'ice'})
        }
        delete h.evade
        h.riposte=.35
      }
      return false
    }
    const last=zone[zone.length-1]
    if(!h.evade && !zone.some(t=>t.boss || distance(t,h)<t.radius+12))return false
    // Outside the grace window a stationary reader can still be struck.
    // Never use that pause as a signal to walk straight back into the area.
    if(stalled){plant(h);h.swing=0;return true}
    const goal=h.evade
    if(!goal || goal.id!==last.id || (goal.check-=dt)<=0 && !h.walking && zone.some(t=>distance(h,t)<t.radius+8)) {
      h.evade=planExit(h,map,r.enemies,zone,Math.max(.15,clock))
      if(!goal && gap(h,h.evade)>9) this.emit('dash',h.evade,{from:pos(h),tag:'ice'})
    }
    if(!h.evade)return false
    h.queued=h.swing && h.heavy?2:h.queued
    h.riposte=h.swing=0
    if(gap(h,h.evade)>11)this.turn(h.evade)
    else if(this.target)this.turn(this.target)
    if(dt){
      sidestep(h,h.evade,dt,map,r.enemies)
      if(gap(h,h.evade.start)>9)h.evade.moved=true
    }
    return true
  }
  private stepHero(dt:number,clock:number) {
    const { r, map } = this, h = r.player
    h.invuln = Math.max(0, h.invuln - dt)
    h.swing = Math.max(0, h.swing - dt)
    if(this.evade(dt,clock))return
    let e = this.target
    const closest=this.nearest(h)
    // Commit to an opponent through contact. A closer foe can take over
    // between attacks, for example when it blocks the path to a caster.
    if (!e || (!h.swing && closest && gap(closest,h)+34<gap(e,h))) e=closest
    r.target=e?.id??-1
    const waypoint=r.movingOn ? map.nodes[r.pack+1] : undefined
    if(h.riposte && e && gap(h,e)>reach(e)+16) {
      h.riposte=Math.max(0,h.riposte-dt)
      this.turn(e)
      approach(h,e,waypoint,dt,map,r.enemies)
      return
    }
    h.riposte=0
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
      for (const e of r.enemies) if (e.dead) e.dead += dt
      r.player.swing = Math.max(0, r.player.swing - dt)
      // Let the final sentence breathe on its own illustration. Long lines
      // get a longer hold. The next room always waits for its first key.
      const length=this.book.line(r.text).tokens.length
      const duration=clamp(2.46+length*.117+(this.finale?.7:0),2.88,5.25)
      if(r.clearTime >= (this.options.reduced?2.25:duration))this.settle()
      return
    }
    if (r.phase !== 'fight') return
    r.stats.time += dt
    r.roomTime += dt
    if(this.coda) {
      for (const e of r.enemies) if (e.dead) e.dead+=dt
      r.enemies=r.enemies.filter(e=>isBoss(e) || e.dead<1.08)
      r.player.swing=Math.max(0,r.player.swing-dt)
      r.pace.strain=0
      return
    }
    // Keep locomotion, input and telegraphs on the same continuous clock.
    r.freeze = Math.max(0, r.freeze - dt)
    const mode = this.options.difficulty
    r.pace.strain=Math.min(8,r.pace.strain+dt)
    const rush=this.rush
    const waveSpeed=map.room===2 ? 1 : rush ? 1.14 : r.text.line===0 ? .9 : 1
    const ebb= r.breather>0 ? .45 : 1
    r.breather=Math.max(0,r.breather-dt)
    const scale=this.book.attackTempo*tempo(r.pace,mode,this.biome)*pressure[r.stage].speed*waveSpeed
    const delta=dt*Math.min(scale,3.3)*this.a.time*ebb
    this.stepHero(dt,delta/dt)
    if (r.echo && (r.echo = Math.max(0, r.echo - dt)) === 0) this.ringBell(true)
    this.landStrikes(dt)
    if(r.resolveTime && (r.resolveTime=Math.max(0,r.resolveTime-dt))===0 && this.tollActive){
      // Answer the bell with the last six words. A crossing can be
      // silenced entirely. A keeper always exacts some of its price.
      const source=this.boss??this.target??r.enemies.at(-1)
      const extra=r.text.trial
      const short=Math.max(0,this.tollGoal-r.ringing)
      const cost=this.chamber===2 ? .93+.115*Math.min(3,short) : Math.min(1,short*.59)
      const force=extra===undefined?Math.round(pressure[r.stage].toll*cost):8+Math.min(50,extra*6)
      if(force && source) {
        this.emit('toll',r.player,{from:pos(source),value:force,tag:'blood',perfect:!short && extra===undefined})
        this.hurt(force,source,'blood',true)
      }else if(!force){
        this.emit('parry',r.player,{tag:'ice'})
        r.stats.parries++
      }
      if(!r.player.hp)return
      r.breather=extra===undefined?1.4:0
    }
    if(r.turnIn && (r.turnIn=Math.max(0,r.turnIn-dt))===0) {
      this.seal()
      r.breather=1.5
      if(map.room===1) r.movingOn=true
      else {
        this.wave(r.text.scene)
        r.nextWave=5.5
      }
    }
    for (const e of r.enemies) this.stepFoe(e, delta, dt)
    r.enemies = r.enemies.filter(e => isBoss(e) || !e.dead || e.dead < 1.08)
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
    if(!r.strikes.length || r.phase==='fight' && (r.player.evade || r.player.riposte))return
    for (const strike of r.strikes) {
      strike.delay -= dt
      if (strike.delay <= 0) this.strike(strike)
      if (this.coda) {r.strikes=[];return}
    }
    r.strikes = r.strikes.filter(x => x.delay > 0)
  }

  private seal() {
    const {r}=this
    if(this.chamber===2)return
    for(const enemy of r.enemies) if(enemy.health) {
      this.damage(enemy,enemy.health,'gold',false,true)
    }
    r.threats=[]
    r.target=-1
    this.emit('burst',r.player,{tag:'gold'})
    if(r.phase==='fight'){
      this.heal(3+this.a.recovery*2)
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
      const angle=Math.PI*2*((i+.12*(r.sequence%5))/count)
      const node=map.nodes[r.pack]??map.nodes[0]
      const p=xy(node.x+Math.cos(angle)*(map.room?122:204),node.y+Math.sin(angle)*139)
      const role=[0,1,0,2,0,1,0,2,1][(r.spawned+this.biome)%9]
      this.spawn(role,p,i===0 && (r.pack>0 || r.stage>1) && (r.spawned+2*r.pack)%6===1)
    }
    r.nextWave=(6.3-.25*this.biome)*(rush?.78:1)
  }

  private settle() {
    const {r,legacy}=this
    if(this.chamber===2)legacy.opened=Math.max(legacy.opened,this.biome+1)
    legacy.cleared=Math.max(legacy.cleared,r.stage+1)
    if (r.stage===17) {
      r.phase='victory'
      legacy.wins++
      this.emit('win')
    } else if(this.chamber===1)this.enter(r.stage+1)
    else{
      r.phase='loot'
      r.offers=rewards(r.stage)
      for(const it of r.offers)remember(legacy,it)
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
    if(!Number.isInteger(i) || i<0 || i>=4)return false
    const rank=legacy.upgrades[i]
    if (rank == null || price(rank) > legacy.ash) return false
    legacy.ash -= price(rank)
    legacy.upgrades[i]++
    if(this.r.recast)this.applyRecast()
    else if(i===0)this.heal(22)
    else if(i===2)this.r.player.shield=Math.min(this.a.shield,this.r.player.shield+6)
    this.emit('upgrade')
    this.dirty++
    return true
  }
  refund() {
    if(!this.canRefund)return false
    const {legacy:l,r,a}=this
    // Keep absolute wounds across the entire visit. If max health falls
    // below the damage already taken, clamping must not erase the debt.
    r.recast??={wounds:a.health-r.player.hp,spent:a.shield-r.player.shield}
    l.ash+=forgeCost(l.upgrades)
    l.upgrades=[0,0,0,0]
    this.applyRecast()
    this.emit('salvage')
    this.dirty++
    return true
  }
  private applyRecast() {
    const {r,a}=this
    if(!r.recast)return
    if(r.player.hp>0)r.player.hp=Math.max(1,a.health-r.recast.wounds)
    r.player.shield=Math.max(0,a.shield-r.recast.spent)
  }
}
