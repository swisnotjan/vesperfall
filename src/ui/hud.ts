import { asset } from '../assets'
import { accuracy, localCpm, xpCap, type Effect, type Game } from '../core/game'
import { price } from '../core/items'
import { verses } from '../verses'
import { crest, diamond, flourish, icon } from './icons'
import { roman, ui } from './strings'

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
export const isTouch = () => matchMedia('(pointer:coarse)').matches
const labelButton = (id: string, label: string, body: string) =>
  `<button class="hud-key" data-action="${id}" id="btn-${id}" type="button" aria-label="${label}" title="${label}">${body}</button>`
const text = (id:string,value:string | number) => {
  const el=$(id)
  if (el.textContent!==String(value)) el.textContent=String(value)
}
function pulse(el: HTMLElement, cls: string, ms: number) {
  el.classList.remove(cls)
  void el.offsetWidth
  el.classList.add(cls)
  clearTimeout(Number(el.dataset[cls]))
  el.dataset[cls]=String(setTimeout(()=>el.classList.remove(cls),ms))
}
export class Hud {
  private stage = -1
  private lang = ''
  private last = ''
  private dirty = -1
  private refreshAt = 0
  private count = -1
  private infoUntil = 0
  private priority = -1
  private soundState?: boolean
  private first = true
  private prevPhase = ''
  private token = ''
  private lastCharge = -1
  private tipUntil = 0
  private lastHP = ''
  private ticks = ''
  constructor(public sim: Game) { this.render() }
  private render() {
    const { r, options } = this.sim
    this.stage=r.stage
    this.lang=options.lang
    this.last=''
    this.dirty=-1
    this.lastCharge=this.count=-1
    this.prevPhase=this.lastHP=this.token=''
    this.ticks=''
    this.soundState=undefined
    const l=ui[options.lang]
    const goal=r.stage===17?3:this.sim.chamber
    const emblem=icon((['chest','skull','bell','trophy'] as const)[goal])
    document.documentElement.lang=options.lang
    document.title=options.lang==='ru'?'Vesperfall · Пепельный звон':'Vesperfall · The Ashen Bell'
    $('touchkeys').setAttribute('aria-label',l.type)
    const warn = !!$('warn') && !$('warn').hidden
    $('hud').innerHTML = `
      <div id="status">
        <button id="portrait" data-action="bag" aria-label="${l.bag}" title="${l.bag} (Tab)">
          ${crest()}<img alt="" src="${asset('./ui/knight.png')}" draggable="false"><span id="level"></span><b id="forge-dot"></b>
        </button>
        <div id="bars">
          <div class="vital" id="vital"><div class="life"><div id="hp-lag"></div><div id="hp"></div><div id="barrier"></div></div><div id="hpText"></div></div>
          <div class="xp"><div id="xp"></div></div>
        </div>
      </div>
      <header id="location">
        <div id="locationTitle">${flourish()}<span id="place"></span>${flourish('flip')}</div>
        <div id="track"><i></i>${diamond('node')}${diamond('node')}${diamond('node')}<i id="travel"></i><div id="ticks"></div></div>
        <div id="bossBar"><div id="bossHp"></div></div>
      </header>
      <nav id="actions" aria-label="${l.settings}">
        ${labelButton('lang',l.lang,options.lang.toUpperCase())}
        ${labelButton('sound',l.soundOff,icon('sound'))}
        ${labelButton('pause',l.pause+' (Esc)',icon('pause'))}
      </nav>
      <div id="prompt">
        <div id="feedback" aria-live="polite"></div>
        <div id="meter" title="${l.bell}"><div class="wire"></div><div id="charges"></div><div class="wire reverse"></div></div>
        <div id="textWindow" lang="${options.lang}">
          <div id="letterStrip"><div id="sentence"></div></div>
          <span id="endpoint" hidden data-goal="${goal}" title="${l.endHelp} · ${l.ends[goal]}">${emblem}<span>${l.ends[goal]}</span></span>
        </div>
        <div id="readyHint"></div>
        <div id="score">
          <span id="cadence"><b id="speed">0</b><b id="paceWarning" hidden></b> ${l.speed}</span><i></i>
          <span id="acc" title="${l.precision}">100%</span><i></i>
          <span id="streakWrap" title="${l.chain}">${icon('ash')}<b id="streak">0</b></span>
        </div>
      </div>
      <div id="warn" hidden>${l.nosave}</div>
    `
    $('warn').hidden=!warn
    this.first=true
    this.update(true)
  }
  resize() {
    this.first=true
    this.dirty=-1
    this.last=''
    this.update(true)
  }
  message(copy: string, priority=1, ms=780, color='#f7c275') {
    const now=performance.now()
    if(this.infoUntil>now && this.priority>priority)return
    this.priority=priority
    this.infoUntil=now+ms
    const el=$('feedback')
    el.textContent=copy
    el.style.color=color
    el.style.setProperty('--life',ms+'ms')
    pulse(el,'pop',ms)
  }
  event(e: Effect) {
    const { r, options } = this.sim, l =ui[options.lang]
    switch(e.kind) {
      case 'miss':
        pulse($('textWindow'),'wrong',230)
        if(r.phase==='ready') {
          $('readyHint').textContent=l.wrong
          this.tipUntil=performance.now()+900
        }
        break
      case 'word':
        if (e.perfect) pulse($('charges'),'gain',237)
        if(e.long && e.perfect) this.message(l.storm,1,580,'#aedaff')
        else if(e.fast && (e.value||0)%3===0) this.message(l.bonus)
        break
      case 'vow': this.message(l.vowDone+'  +'+e.value+' '+l.ashReward,6,1620,'#ffde92');break
      case 'progress': {
        const v=r.vow
        if(v)this.message(l[v.kind+'Vow' as 'swiftVow'|'chainVow'|'preciseVow']+'  '+v.count+'/'+v.goal,2,810,'#f2ca89')
        break
      }
      case 'bell': {
        pulse($('meter'),'chime',650)
        this.message(e.heavy ? l.echo : l.voiceNames[e.value??-1] || l.bell,4,900,'#ffdc83')
        break
      }
      case 'level': this.message(l.level+' '+e.value,5,1110); pulse($('portrait'),'rise',830); break
      case 'parry': this.message(l.blocked,2,810,'#8edbff');break
      case 'revive': this.message(l.revived,6,1230);break
      case 'hurt': pulse($('status'),'hurt',240);break
      case 'enter': this.dirty=-1;this.last='';this.infoUntil=this.tipUntil=0;break
      case 'cast': if (e.boss && !r.stats.parries) this.message(l.parry,3,1110,'#ffb08c'); break
    }
  }

  private line() {
    const {r,options} = this.sim
    const p=r.text
    const word=this.sim.current
    const needSpace=r.between && options.strict
    const up=this.sim.book.upcoming(p,12)
    const closing=up.length<=11
    const complete=p.char===word.length
    const ready=r.phase==='ready' || !p.previous.length
    const currentLine = this.sim.book.part(p.scene)[p.line]
    // The dot belongs to the printed page, not the keyboard. It separates
    // adjacent sentences while preserving a single, predictable next letter.
    const mark='<i class="stop" aria-hidden="true">·</i>'
    const read=p.previous.slice()
    if (p.word<read.length) read.splice(read.length-p.word,0,mark)
    const before=read.join(' ')
    const trail=ready?currentLine.slice(p.word+1):up.slice(1)
    const future={...p,previous:[] as string[]}
    const tail=trail.map((token,i)=>{
      this.sim.book.next(future)
      const stop=future.word===0 ? future.line===0 && this.sim.chamber!==2 ?
        '<i class="stanza" aria-hidden="true">'+icon('spark')+'</i> ' : mark+' ' : ''
      return stop+(i===0?'<span id="peek">'+token+'</span>':token)
    }).join(' ')
    const key=[before,word,tail,p.char,needSpace,options.scale,ready,closing].join('/')
    if(key===this.last) return
    this.last=key
    const el=$('sentence')
    const pos=p.scene+'-'+p.line+'-'+p.word
    const sliding=!options.reduced&&!this.first&&pos!==this.token&&!matchMedia('(prefers-reduced-motion: reduce)').matches
    const source=sliding ? $('peek')?.getBoundingClientRect().left : undefined
    this.token=pos
    const n=p.char, next=word[n]
    const middle=complete ? '<span class="done">'+word+'</span>' : needSpace ?
      '<span class="spaceCursor"><i></i></span>'+word :
      '<span class="done">'+word.slice(0,n)+'</span><span class="cursor">'+next+'</span>'+word.slice(n+1)
    el.innerHTML = `<span id="read">${before}${before&&!needSpace?' ':''}</span><span id="word">${middle}</span><span id="upcoming">${tail?' '+tail:''}</span>`
    const host=$('textWindow')
    const badge=$('endpoint')
    badge.classList.toggle('snap',this.first || badge.hidden || options.reduced)
    badge.hidden=!closing
    badge.classList.toggle('sealed',complete)
    host.classList.toggle('finishing',closing)
    host.ariaLabel=up.slice(0,4).join(' ')+(closing?' · '+badge.title:'')
    const full=host.clientWidth
    const box=full-(closing ? badge.offsetWidth+6 : 0)
    $('letterStrip').style.width=box+'px'
    const focus=$('word')
    const wordWidth=focus.offsetWidth
    const small=box<510
    let offset=ready ? Math.max(box*(small?.09:.115),(box-el.offsetWidth)/2) :
      Math.max(box*.08,Math.min(box*(small?.22:.35),box*.87-wordWidth))
    // On a very narrow screen a single long word may exceed the viewport.
    // Keep the caret and several letters ahead outside the edge fades.
    if (wordWidth>box*.76) {
      const cursor=focus.querySelector<HTMLElement>('.cursor,.spaceCursor')
      if(cursor) offset=Math.min(offset,box*.63-cursor.offsetLeft)
      else if(complete)offset=box*.87-wordWidth
    }
    if (needSpace) offset=Math.max(box*.076,offset - (focus.firstElementChild as HTMLElement).offsetWidth)
    if(closing) {
      // The cartouche rides the visible end of the line. Until the last
      // words fit, pin it to the edge of the strip, outside the mask.
      const end=offset+el.offsetWidth
      const docked=end>box*.90
      badge.classList.toggle('docked',docked)
      host.classList.toggle('inline-end',!docked)
      badge.style.transform='translate3d('+Math.round(docked?box+3:end+Math.min(15,box*.05))+'px,0,0)'
    }else host.classList.remove('inline-end')
    const dest='translate3d('+Math.round(offset)+'px,0,0)'
    if (source != null) {
      const start=Math.min(box*.73,source - host.getBoundingClientRect().left -
        (needSpace ? (focus.firstElementChild as HTMLElement).offsetWidth : 0))
      if (start>offset+3) {
        el.classList.add('snap')
        el.style.transform='translate3d('+Math.round(start)+'px,0,0)'
        void el.offsetWidth
      }
    }
    el.classList.toggle('snap',this.first||ready||options.reduced)
    el.style.transform=dest
    this.first=false
  }

  update(force=false) {
    const { r, options, legacy, a } = this.sim
    if (r.stage!==this.stage || this.lang!==options.lang) { this.render();return }
    const now=performance.now()
    const l=ui[options.lang]
    const ready=r.phase==='ready'
    const boss=this.sim.boss
    const inBattle=this.sim.chamber===2
    if (this.soundState!==options.muted) {
      this.soundState=options.muted
      const btn=$('btn-sound')
      btn.innerHTML=icon(options.muted?'mute':'sound')
      btn.title=options.muted?l.soundOn:l.soundOff
      btn.setAttribute('aria-label',btn.title)
      btn.setAttribute('aria-pressed',String(options.muted))
    }
    const change=force || r.phase!==this.prevPhase || this.dirty!==this.sim.dirty
    if(change) {
      const chapter=verses[options.lang][this.sim.biome]
      const place=inBattle ? chapter.title : this.sim.map.alternate ? l.halls[this.sim.biome] : chapter.name
      text('place',place)
      $('location').classList.toggle('boss',inBattle)
      const {book,chamber}=this.sim
      const ticks=[book.pages,chamber,r.text.scene].join('-')
      if(!inBattle && this.ticks!==ticks){
        this.ticks=ticks
        $('ticks').innerHTML=Array.from({length:book.pages-1},(_,i)=>
          '<i class="'+(i<r.text.scene?'lit':'')+'" style="left:'+((i+1)/book.pages+chamber)*50+'%"></i>').join('')
      }
      const omen=this.sim.map.omen
      $('location').title=l.chapter+' '+roman[this.sim.biome]+' · '+[l.chamber,l.passage,chapter.title][this.sim.chamber]+(omen?' · '+l.cycle+' '+(r.cycle+1)+' · '+l.omens[omen].join(' · '):'')
      for (const [i,node] of document.querySelectorAll('#track .node').entries()) {
        node.classList.toggle('done',i<this.sim.chamber)
        node.classList.toggle('current',i===this.sim.chamber)
      }
      $('hud').classList.toggle('ready',ready)
      $('hud').classList.toggle('clearing',r.phase==='clear'||r.phase==='fallen')
      $('prompt').style.setProperty('--size',String(options.scale))
      text('level',r.level)
      $('portrait').title=l.bag+' · '+l.level+' '+r.level+' (Tab)'
      $('forge-dot').hidden=!legacy.upgrades.some(i=>price(i)<=legacy.ash)
      $('xp').style.width=(r.xp/xpCap(r.level)*100)+'%'
      $('bars').title=l.hp+' '+r.player.hp+' / '+a.health+' · '+l.ward+' '+Math.round(r.player.shield)+' · '+l.xp+' '+r.xp+' / '+xpCap(r.level)
      text('streak',r.stats.streak)
      text('acc',r.stats.chars>0 ? Math.round(accuracy(r)*100)+'%' : '100%')
      if (this.count!==a.bell) {
        $('charges').innerHTML=Array.from({length:a.bell},()=>diamond()).join('')
        this.count=a.bell
        this.lastCharge=-1
      }
      if(this.lastCharge!==r.charge) {
        for(const [i,el] of [...$('charges').children].entries()) el.classList.toggle('lit',i<r.charge)
        this.lastCharge=r.charge
      }
      if(ready) this.hint()
      if (r.phase==='ready' || r.phase==='fight' || r.phase==='clear')this.line()
      this.prevPhase=r.phase
      this.dirty=this.sim.dirty
    }
    if(this.tipUntil && this.tipUntil<now) { this.tipUntil=0;this.hint() }
    const hpKey = r.player.hp +'/'+ a.health +'/'+ Math.floor(r.player.shield)
    if(hpKey!==this.lastHP || force) {
      text('hpText',r.player.hp+' / '+a.health)
      const pc=Math.min(100,r.player.hp/a.health*100)+'%'
      $('hp').style.width=pc
      $('hp-lag').style.width=pc
      $('barrier').style.width=Math.min(100,r.player.shield/a.shield*100)+'%'
      $('status').classList.toggle('low',r.player.hp<a.health*.27)
      this.lastHP=hpKey
    }
    if (inBattle) $('bossHp').style.width=(boss?boss.health/boss.max*100:0)+'%'
    else $('travel').style.width=(this.sim.chamber+this.sim.progress)*50+'%'
    if (now>this.refreshAt || force) {
      text('speed',localCpm(r))
      const strained=r.phase==='fight' && r.pace.strain>2.65
      const warn=$('paceWarning')
      if(strained && warn.hidden)this.message(l.faster,4,1250,'#ffb37a')
      warn.hidden=!strained
      $('cadence').title=l.rhythm+' '+this.sim.goalCpm+' '+l.speed
      if(strained)text('paceWarning',' ↑ '+this.sim.goalCpm)
      this.refreshAt=now+215
    }
  }
  private hint() {
    if(this.tipUntil>performance.now()) return
    const l=ui[this.sim.options.lang]
    const v=this.sim.r.vow
    const omen=this.sim.map.omen
    if(omen&&!this.sim.chamber && !(isTouch() && document.activeElement!==$('touchkeys'))) {
      const [name,rule,detail]=l.omens[omen]
      $('readyHint').innerHTML=icon('spark')+'<span title="'+detail+'">'+name+' · '+rule+'</span>'
      return
    }
    if(v && !(isTouch() && document.activeElement!==$('touchkeys'))) {
      const kind=l[v.kind+'Vow' as 'swiftVow'|'chainVow'|'preciseVow']
      $('readyHint').innerHTML=icon('spark')+'<span>'+l.vow+' · '+kind+' ×'+v.goal+'</span>'
      return
    }
    const message=isTouch() && document.activeElement!==$('touchkeys')?l.touch:this.sim.r.stats.words ? l.nextType : l.type
    $('readyHint').innerHTML=icon('key')+'<span>'+message+'</span>'
  }
}
