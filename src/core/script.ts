import type { Lang } from '../verses'
import { manuscript, refrains } from '../books'

export interface ScriptPosition {
  scene: number
  line: number
  word: number
  char: number
  fumbled: boolean
  previous: string[]
  trial?: number
  translation?: { lang:Lang; word:number; char:number }
}

export function startText(scene = 0): ScriptPosition {
  return { scene, line:0, word:0, char:0, fumbled:false, previous:[] }
}

export type Tone = 'voice'|'cry'|'thought'|'plain'
export interface Token { raw:string; keys:string; offsets:number[]; tone:Tone }
export interface Line { copy:string; tone:Tone; tokens:Token[]; number:number }
const toneFor: Record<string,Tone> = { '!':'cry','~':'voice','*':'thought' }
function parse(line:string, number:number): Line {
  const tone=toneFor[line[0]]??'plain'
  const copy=tone==='plain'?line:line.slice(1)
  const tokens:Token[]=[]
  let pending=''
  for(const item of copy.trim().split(/\s+/)) {
    const raw=pending+item
    const points=Array.from(raw.matchAll(/[a-zа-яё]/gi))
    if(!points.length){pending=raw+'\u00a0';continue}
    const keys=points.map(m=>m[0].toLowerCase()).join('')
    tokens.push({raw,keys,offsets:points.map(m=>m.index!),tone})
    pending=''
  }
  if(pending && tokens.length)tokens[tokens.length-1].raw+=' '+pending.trim()
  if(!tokens.length) throw Error('Empty story line '+number)
  return {copy,tone,tokens,number}
}

function pagesOf(lang:Lang,stage:number) {
  let index=0
  return manuscript(lang,stage).trim().split(/\r?\n\s*\r?\n/).map(page=>
    page.split(/\r?\n/).map(line=>parse(line.trim(),index++)))
}

const cache = new Map<string, Line[][]>()
export function storyPages(lang:Lang,stage:number) {
  const id=lang+stage
  if(!cache.has(id)) cache.set(id,pagesOf(lang,stage))
  return cache.get(id)!
}

// The manuscript has exactly the same paragraph and line addresses in both
// translations. Punctuation belongs to the page, never to the keyboard.
export class Chronicle {
  readonly lines: string[][][]
  readonly pages: number
  readonly attackTempo: number
  readonly weight: number
  readonly source: Line[][]
  private readonly trials:Line[]
  private readonly counts: number[]
  constructor(public lang:Lang, public stage:number) {
    this.source=storyPages(lang,stage)
    this.pages=this.source.length
    this.trials=refrains[lang][Math.floor(stage/3)].map((s,i)=>parse(s,-i-1))
    this.lines=this.source.map(page=>page.map(l=>l.tokens.map(t=>t.keys)))
    this.counts=this.lines.map(scene=>scene.reduce((n,line)=>n+line.length,0))
    const words=this.lines.slice(0,stage%3===2?-1:undefined).flat(2)
    const letters=words.reduce((n,w)=>n+w.length,0)
    // Keep the same damage budget per guardian in either translation.
    // 1 ordinary strike per letter, 1 weighted finisher per whole word.
    this.weight=letters*.72+words.length*1.38
    this.attackTempo=Math.min(1.05,Math.max(.94,1+.065*(4.47-letters/words.length)))
  }
  part(scene:number) { return this.lines[scene] }
  line(p:ScriptPosition) {
    return p.trial!==undefined ? this.trials[p.trial%this.trials.length] : this.source[p.scene][p.line]
  }
  token(p:ScriptPosition){return this.line(p).tokens[p.word]}
  word(p:ScriptPosition) { return this.token(p).keys }
  endOfLine(p:ScriptPosition) {return p.word===this.line(p).tokens.length-1}
  remaining(p:ScriptPosition) {
    const lines=this.part(p.scene)
    let n=lines[p.line].length-p.word
    for(let i=p.line+1;i<lines.length;i++)n+=lines[i].length
    return n
  }
  fraction(p:ScriptPosition) {
    if(p.trial!==undefined)return 0
    return 1-(this.remaining(p)-p.char/this.word(p).length)/this.counts[p.scene]
  }
  changeLanguage(p: ScriptPosition, origin:Chronicle) {
    // Keep an exact bookmark until the next complete word. Rounding
    // through two unequal lines must not rewind the reader on every toggle.
    const mark=p.translation
    p.translation={lang:origin.lang,word:p.word,char:p.char}
    p.previous=[]
    if(mark?.lang===this.lang){
      p.word=mark.word
      p.char=mark.char
    }else{
      p.char=0
      p.word=Math.floor(p.word/origin.line(p).tokens.length*this.line(p).tokens.length)
    }
  }
  lastLine(p:ScriptPosition) {
    return p.trial===undefined && p.scene===this.pages-1 && p.line===this.lines[p.scene].length-1
  }
  lastWord(p:ScriptPosition) { return this.lastLine(p) && this.endOfLine(p) }
  next(p:ScriptPosition, locked=false) {
    if(this.lastWord(p)) return false
    const line=this.line(p)
    p.previous.push(this.token(p).raw)
    if(p.previous.length>4) p.previous.shift()
    p.char=0
    p.fumbled=false
    delete p.translation
    if(++p.word<line.tokens.length)return true
    p.word=0
    if(p.trial!==undefined) {
      if(locked) p.trial++
      else delete p.trial
      return true
    }
    if(++p.line<this.source[p.scene].length)return true
    p.line=0
    p.scene++
    if(locked && this.stage%3===2 && p.scene===this.pages-1)p.trial=0
    return true
  }
  upcoming(p:ScriptPosition, count=10, locked=false) {
    const c={...p,previous:[] as string[]}
    const result:string[]=[]
    for(let i=0;i<count;i++) {
      result.push(this.word(c))
      if(!this.next(c,locked))break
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
