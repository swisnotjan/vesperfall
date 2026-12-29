import { defaults, Game, type Options, type Run } from './game'
import { newLegacy, type Legacy } from './items'
import { clamp, type Point } from './random'
import { BOSSES, MOBS } from './map'
import { Chronicle, storyPages } from './script'
import type { Item } from './items'

export const SAVE_KEY = 'vesperfall.campaign.1'
interface SaveFile { version: 3; legacy: Legacy; options: Options; run: Run }
const nonNegative = (n: unknown) => Number.isSafeInteger(n) && Number(n) >= 0
const validPhase = new Set(['ready', 'fight', 'clear', 'loot', 'fallen', 'victory'])

const mobTypes = new Set<string>([...BOSSES,...MOBS.flat()])
const validSpells = new Set(['slash','smash','bolt','charge','nova','hail','cross','tide','roots','summon','meteor','mend'])
const validElements = new Set(['steel','fire','ice','storm','blood','gold','poison','water'])
const integer = (n: unknown, max: number) => nonNegative(n) && Number(n) <= max
const finite = (...ns: unknown[]) => ns.every(n => Number.isFinite(n) && Math.abs(Number(n)) < 1e12)
const flags = (...values: unknown[]) => values.every(value=>typeof value==='boolean')
const statsOK = (s:Run['stats']) => s && [s.chars,s.errors,s.words,s.perfect,s.streak,s.best,s.kills,s.runes,s.bosses,s.parries,s.dodges].every(nonNegative) &&
  finite(s.time) && s.time>=0 && s.perfect<=s.words && s.streak<=s.best
const point = (p: Point) => p && finite(p.x,p.y)
const item = (it: Item) => it && integer(it.id,15) && integer(it.tier,4) && integer(it.rank,6) && (it.mark===undefined || (it.tier>=3 && integer(it.mark,5)))

// A save can be interrupted while an attack, an echo, a walk or a choice is
// pending. Validate the entire pending action as well as the headline stats.
function coherent(r: Run) {
  if(r.cause!==undefined && (r.phase!=='fallen'||!['pace','toll','trial','hit'].includes(r.cause)))return false
  if(r.recast!==undefined && (r.phase==='fight' || r.phase==='clear' ||
    !nonNegative(r.recast.wounds) || !finite(r.recast.spent) || r.recast.spent<0))return false
  const { player:h, stats:s, text:p } = r
  for (const actor of [h,...r.enemies]) {
    if (!finite(actor.vx??0,actor.vy??0,actor.stride??0) || Math.abs(actor.vx??0)>500 || Math.abs(actor.vy??0)>500 ||
        (actor.stride??0)<0 || (actor.stride??0)>1) return false
  }
  if (!integer(h.queued??0,2) || !flags(h.away??false) || !finite(r.turnIn??0,h.riposte??0)) return false
  if (!flags(r.between,r.savedBySun,r.movingOn,h.walking,h.heavy,p.fumbled)) return false
  if(h.evade && (!point(h.evade) || !point(h.evade.start) || !nonNegative(h.evade.id) || !finite(h.evade.check) ||
      !flags(h.evade.moved,h.evade.resolved,h.evade.clipped)))return false
  if(!integer(r.cadence,6) || !integer(r.ringing,6))return false
  if(!finite(r.focus,r.breather,r.resolveTime,r.reserve) || r.focus<0 || r.focus>=1 || !nonNegative(r.level) || !r.level ||
      !integer(r.pack,5) || !nonNegative(r.sequence) || !nonNegative(r.xp) ||
      !finite(r.target,r.roomTime,r.nextWave,r.enrage,r.freeze,r.wordStart,r.lastKey,r.clearTime,r.bestCpm,r.echo??0) ||
      ![r.roomHits,r.roomErrors,r.spawned].every(nonNegative) || !integer(r.charge,5) ||
      r.level>100000 || r.xp>10000000) return false
  if (r.vow && (!['chain','precise','swift'].includes(r.vow.kind) || !integer(r.vow.goal,16) || !integer(r.vow.count,r.vow.goal))) return false
  if (!point(h) || h.from && !point(h.from) || !finite(h.hp,h.shield,h.swing,h.invuln,h.dash,h.death) ||
      h.hp<0 || (h.hp===0)!==(r.phase==='fallen') || Math.abs(h.face)!==1) return false
  if (!statsOK(s))return false
  if(r.camp && (!integer(r.camp.scene,p.scene) || !finite(r.camp.boss??0) || (r.camp.boss??0)>1 || (r.camp.boss??0)<0 ||
    !nonNegative(r.camp.pattern??0) || !statsOK(r.camp.stats) || !integer(r.camp.level,r.level) || !r.camp.level ||
    !integer(r.camp.xp,1e7) || r.camp.stats.time>s.time))return false
  const b=r.pace
  if(!b || !finite(b.rate,b.elapsed,b.last,b.strain) || b.rate<0 || b.rate>825 || b.strain<0 || b.strain>8 ||
      b.elapsed<0 || b.elapsed>24 || !integer(b.letters,11) || !nonNegative(b.groups))return false
  if (r.kit.length!==4 || !r.kit[0] || !r.kit.every((it,i)=>it===null || item(it) && it.id>>2===i)) return false
  if (r.offers.length!==(r.phase==='loot'?2:0) || !r.offers.every(item)) return false
  if (!integer(p.scene,5) || !nonNegative(p.trial??0) || !nonNegative(p.line) || !nonNegative(p.word) || p.previous.length>4 ||
      !p.previous.every(word=>typeof word==='string' && word.length<=72 && !/[<>&\u0000-\u001f]/.test(word))) return false
  if (r.enemies.length>128 || r.threats.length>512 || r.strikes.length>1024 || r.recent.length>201 ||
      !r.recent.every(n=>finite(n))) return false
  if (!r.enemies.every(e=>point(e) && nonNegative(e.id) && mobTypes.has(e.type) && integer(e.role,3) &&
      finite(e.health,e.max,e.speed,e.power,e.cooldown,e.face,e.attack,e.stun,e.frost,e.fire,e.nextBurn,e.dead,e.age,e.wind) &&
      e.health>=0 && e.health<=e.max && e.max>0 && integer(e.fury,2) && nonNegative(e.pattern) &&
      flags(e.walking,e.elite) && Math.abs(e.face)===1)) return false
  if (!r.threats.every(t=>point(t) && point(t.from) && validSpells.has(t.spell) && validElements.has(t.tag) &&
      finite(t.radius,t.delay,t.total,t.damage) && t.total>0 && nonNegative(t.id) && flags(t.boss) &&
      integer(t.need,16) && nonNegative(t.counter) && nonNegative(t.source))) return false
  return r.strikes.every(q=>point(q.origin) && finite(q.delay,q.target) && integer(q.length,48) && flags(q.heavy,q.perfect,q.fast,q.ring,q.harmony??false) &&
    [undefined,'cry','thought','plain','voice'].includes(q.accent))
}

function read(raw: string | null) {
  if (!raw) return
  const parsed = JSON.parse(raw) as SaveFile
  if (parsed.version !== 3) return
  const { legacy: l, options: o, run: r } = parsed
  if (!l || !o || !r || !nonNegative(r.stage) || r.stage > 17 || !validPhase.has(r.phase)) return
  if (![r.enemies, r.threats, r.strikes, r.recent, r.text?.previous, r.kit, r.offers].every(Array.isArray)) return
  if (!coherent(r)) return
  const opt = defaults()
  opt.lang = o.lang === 'en' ? 'en' : 'ru'
  opt.difficulty = ['normal','story','nightmare'].includes(o.difficulty) ? o.difficulty : 'normal'
  opt.effects = clamp(Number(o.effects) || 0,0,1)
  opt.music = clamp(Number(o.music) || 0,0,1)
  opt.scale = clamp(Number(o.scale) || 1,.8,1.35)
  for (const key of ['muted','reduced','numbers','strict'] as const) {
    if (typeof o[key] === 'boolean') opt[key] = o[key]
  }
  const legacy = { ...newLegacy(), ...l }
  if (!Array.isArray(legacy.upgrades) || legacy.upgrades.length !== 4 || !legacy.upgrades.every(i => nonNegative(i) && i <= 5)) return
  if (![legacy.ash,legacy.killed,legacy.words,legacy.best,legacy.wins,legacy.deaths,legacy.topSpeed,legacy.vows].every(nonNegative) ||
    !Array.isArray(l.catalogue) || l.catalogue.length!==16 || !l.catalogue.every((it,i)=>it===null || item(it) && it.id===i) ||
    !integer(l.opened,6) || !integer(l.cleared,18) || l.cleared<r.stage || l.opened!==Math.floor(l.cleared/3))return
  if(!integer(l.hymn+1,l.opened)) return
  if(![l.bounty,l.folio,l.losses].every(a=>Array.isArray(a) && a.length===18 && a.every(nonNegative)) ||
     !Array.isArray(l.vowsWon) || l.vowsWon.length!==6 || !flags(...l.vowsWon))return
  if(!l.folio.every((count,i)=>count<=storyPages(opt.lang,i).flat().length && l.bounty[i]<=storyPages(opt.lang,i).length))return
  const game = new Game(opt,legacy,r)
  if (r.pack>=game.map.packs.length || !game.map.packs.length || r.player.hp>game.a.health) return
  if (r.movingOn && !(game.chamber===1 && game.map.nodes[r.pack+1])) return
  if (r.phase==='victory' && r.stage!==17 || r.phase==='loot' && (game.chamber===1 || r.stage===17)) return
  const p=r.text
  if(p.scene>=game.book.pages || !game.book.part(p.scene)[p.line] ||
    p.trial!==undefined && (game.chamber!==2 || p.scene!==game.book.pages-1 || p.line!==0))return
  if(game.chamber===2 && !game.boss && ['ready','fight'].includes(r.phase))return
  if(game.livingBoss && p.scene===game.book.pages-1 && p.trial===undefined)return
  if(game.chamber!==2 && r.enemies.some(e=>e.role===3))return
  if(p.translation){
    const {lang,word,char}=p.translation
    if(!['ru','en'].includes(lang) || lang===opt.lang || !nonNegative(word) || !nonNegative(char))return
    const token=new Chronicle(lang,r.stage).line(p).tokens[word]
    if(!token || char>token.keys.length || char===token.keys.length && !game.plate)return
  }
  if (typeof game.current !== 'string' || !nonNegative(p.char) || p.char > game.current.length ||
    p.char===game.current.length && !['clear','victory','loot'].includes(r.phase)) return
  return game
}

export const MAX_SAVE_BYTES=524288
export function parseSave(raw: string) {
  if(!raw || raw.length>MAX_SAVE_BYTES) return
  try { return read(raw) } catch { return }
}

export function encodeSave(game: Game) {
  const snapshot: SaveFile = { version: 3, options: game.options, legacy: game.legacy, run: game.r }
  return JSON.stringify(snapshot)
}

export function loadGame(store?: Storage) {
  for (const key of [SAVE_KEY, SAVE_KEY + '.last']) {
    try {
      const game = parseSave((store ?? localStorage).getItem(key) ?? '')
      if (game) return game
    } catch { /* Invalid or unavailable. Attempt the last known room. */ }
  }
  return new Game()
}

export function saveGame(game: Game, backup = false, store?: Storage) {
  try {
    const storage = store ?? localStorage
    const raw = encodeSave(game)
    storage.setItem(SAVE_KEY, raw)
    if (backup) storage.setItem(SAVE_KEY + '.last', raw)
    return true
  } catch {
    return false
  }
}
