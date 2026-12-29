import { verses, type Lang } from '../verses'
import { dawn } from '../passages-dawn'
import { dusk } from '../passages-dusk'
import { hash, random, shuffled } from './random'
import { stretches } from './map'

export type Edition = {key:number; visit:number}
export interface ScriptPosition {
  scene: number
  line: number
  word: number
  char: number
  fumbled: boolean
  previous: string[]
  // A wounded keeper can yield before the whole duel has been read.
  finish?: [number,number]
  // v2 saves from the original release retain their unfinished sentence.
  original?: [number,number]
  originPage?: number
  bound?: boolean
}

export function startText(_stage: number): ScriptPosition {
  return { scene:0, line:0, word:0, char:0, fumbled:false, previous:[], bound:true }
}

const tokenize = (s:string) => s.split(' ')
const indices = (n:number) => Array.from({length:n},(_,i)=>i)
export class Chronicle {
  readonly lines: string[][][]
  readonly pages: number
  readonly attackTempo: number
  private readonly weights: number[]
  constructor(lang: Lang, public biome: number, seed: number, room=0,
    edition: Edition = {key:seed,visit:0}, original?: [number,number], originalPage=0, short=false) {
    const book = verses[lang][biome]
    const extra = (biome<3?dawn:dusk)[lang][biome%3]
    const {key,visit}=edition
    const ordinary=indices(book.lines.length/4).map(i=>book.lines.slice(i*4,i*4+4))
    const pool=room===2 ? [book.boss,...extra.duels] : [...ordinary,...extra.scenes]
    // Deal windows that cannot overlap on consecutive visits. The permanent
    // shuffle decides what is in the hand, the run seed orders that hand.
    const deck=shuffled(indices(pool.length),random(hash(key+biome*349+Number(room===2)*179)))
    const count=room===2 ? 5 : stretches(biome,short)
    const offset=room===2 ? visit*5 : visit*13+room*6
    const hand=indices(count).map(i=>deck[(i+offset)%deck.length])
    const order=shuffled(hand,random(hash(seed+biome*373+room*7+visit*8917)))
    const pages=order.map(i=>pool[i].slice())
    if (!room) {
      // The first line is a familiar landmark for a new player. Thereafter
      // five fresh openings rotate independently of the encounter layout.
      const intros=[book.intro,...shuffled(extra.openings,random(hash(key+biome*851)))]
      pages[0]=[...intros[visit%intros.length],...pages[0]]
    }
    if (original) {
      const [oldScene,oldLine]=original
      const oldOrder=shuffled(indices(ordinary.length),random(hash(seed+biome)))
      const old=oldScene===-1?book.intro:oldScene===-2?book.boss:ordinary[oldOrder[oldScene%oldOrder.length]]
      const line=old[oldLine]
      if (!line || !pages[originalPage]) throw Error('Invalid saved line')
      pages[originalPage].unshift(line)
    }
    this.lines=pages.map(group=>group.map(tokenize))
    this.pages=this.lines.length
    // Heavy swings, chimes and wards arrive on word endings. Count their
    // density once per passage so a page of long words also gives the player
    // a little more time per cast. No per-language difficulty switches.
    const words=this.lines.flat(2)
    const average=words.reduce((n,w)=>n+w.length,0)/words.length
    this.attackTempo=Math.min(1.055,Math.max(.94,1+.067*(4.47-average)))
    this.weights=this.lines.map(scene=>scene.reduce((n,line)=>n+line.length,0))
  }
  part(scene:number) { return this.lines[scene] }
  word(p:ScriptPosition) { return this.part(p.scene)[p.line][p.word] }
  fraction(p:ScriptPosition) {
    const lines=this.part(p.scene)
    let step=p.word+p.char/this.word(p).length
    for(let i=0;i<p.line;i++)step+=lines[i].length
    return step/this.weights[p.scene]
  }
  changeLanguage(p: ScriptPosition) {
    p.char = 0
    p.previous = []
    p.word = Math.min(p.word, this.part(p.scene)[p.line].length - 1)
  }
  lastLine(p:ScriptPosition) {
    return p.finish ? p.scene===p.finish[0] && p.line===p.finish[1] :
      p.scene===this.lines.length-1 && p.line===this.lines[p.scene].length-1
  }
  lastWord(p:ScriptPosition) {
    return this.lastLine(p) && p.word===this.lines[p.scene][p.line].length-1
  }
  // Leave enough words to lift the fingers even after a critical hit.
  // Choose only an intact sentence boundary and never move it afterwards.
  conclude(p:ScriptPosition) {
    if(p.finish)return
    const c={...p,previous:[] as string[]}
    let letters=-p.char
    for(;;) {
      letters+=this.word(c).length
      if(this.lastWord(c) || letters>=25 && c.word===this.part(c.scene)[c.line].length-1) {
        p.finish=[c.scene,c.line]
        return
      }
      this.next(c)
    }
  }
  next(p:ScriptPosition) {
    if(this.lastWord(p)) return false
    const scene=this.part(p.scene)
    p.previous.push(this.word(p))
    if (p.previous.length > 4) p.previous.shift()
    p.char=0
    p.fumbled=false
    if (++p.word < scene[p.line].length) return true
    p.word=0
    if (++p.line < scene.length) return true
    p.line=0
    p.scene++
    return true
  }
  upcoming(p:ScriptPosition, count=10) {
    const c={...p,previous:[] as string[]}
    const result:string[]=[]
    for(let i=0;i<count;i++) {
      result.push(this.word(c))
      if(!this.next(c))break
    }
    return result
  }
}

// When the active OS layout differs from the text, original key positions
// still work. Native layouts such as Dvorak or AZERTY take precedence.
const latin = "`qwertyuiop[]asdfghjkl;'zxcvbnm,."
const cyr = 'ёйцукенгшщзхъфывапролджэячсмитьбю'

export function normalizeKey(key: string, lang: Lang) {
  if (key.length !== 1) return ''
  let k = key.toLowerCase()
  if (k === ' ') return k
  if (lang === 'ru') {
    const other = latin.indexOf(k)
    if (other !== -1) k = cyr[other]
    return /^[а-яё]$/.test(k) ? k : ''
  }
  const i = cyr.indexOf(k)
  if (i !== -1) k = latin[i]
  return /^[a-z]$/.test(k) ? k : ''
}

export function equivalent(key: string, wanted: string) {
  return key === wanted || key === 'е' && wanted === 'ё' || key === 'ё' && wanted === 'е'
}
