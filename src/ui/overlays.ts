import type { Game } from '../core/game'
import { accuracy, avgCpm, localCpm } from '../core/game'
import { colors, describe, inscription, itemSlot, itemURL, names, price, slots, rarity, voiceURL, type Item } from '../core/items'
import { heroArt, locationName, players, protagonist, sceneArt, verses } from '../verses'
import { storyPages } from '../core/script'
import { asset } from '../assets'
import { HALLS } from '../core/map'
import { $ } from './hud'
import { diamond, flourish, icon, type Icon } from './icons'
import { formatTime, roman, ui } from './strings'

export type Pane = 'pause'|'bag'|'archive'|'letters'|'voices'|'forge'|'settings'|'files'|'restore'|'help'|'again'|'confirm'|'loot'|'victory'|'fallen'|''
const keycap = (key:string)=>'<kbd>'+key+'</kbd>'
const btn = (act:string,s:string,cls='',hint='',off=false) => `<button data-action="${act}" class="opt ${cls}" ${off?'disabled':''}>${s}${hint?keycap(hint):''}</button>`
const title=(s:string)=>`<h1>${flourish()}${s}${flourish('flip')}</h1>`
const currency=(n:number)=>`<span class="currency">${icon('ash')}${n}</span>`
const stat=(key:string,value:string|number)=>`<span class="stat"><strong>${value}</strong><small>${key}</small></span>`
const pict=(item:Item)=>`<img class="item" alt="" draggable="false" src="${itemURL(item.id)}">`
const tints = ['#ffd16a','#acf48a','#6ce5e8','#ff8a4c','#9dcafa','#ff789a']
const actionIcon = (i: Icon, text:string)=>icon(i)+'<span>'+text+'</span>'

export class Overlay {
  pane:Pane=''
  private trail: Pane[]=[]
  selected=0
  private boundary=0

  nextChapter=0
  entry=0
  private leaf=0
  incoming?:Game
  constructor(public sim:Game){}
  get pages(){return this.sim.legacy.folio.map((lines,i)=>lines?i:-1).filter(i=>i>=0)}
  get lang(){return this.sim.options.lang}
  get s(){return ui[this.lang]}
  get active() { return !!this.pane }
  get mandatory(){return this.pane==='loot'||this.pane==='fallen'||this.pane==='victory'}
  get waiting(){return performance.now()<this.boundary}
  get result(): Pane {
    const { r }=this.sim
    return (r.phase==='fallen'||r.phase==='victory'||r.phase==='loot')?r.phase:''
  }
  go(pane:Pane, newSession=false) {
    if(pane==='letters'){
      this.leaf=this.sim.legacy.folio[this.sim.r.stage] ? this.sim.r.stage : this.pages.at(-1)??0
    }
    if (pane!=='restore') this.incoming=undefined
    if (!pane || pane === 'pause' || pane === this.result) this.trail.length=0
    else if (this.pane!==pane) this.trail.push(this.pane)
    this.pane=pane
    this.selected=0
    if(pane===this.result && pane && newSession) this.boundary=performance.now()+270
    else this.boundary=0
    if(pane==='archive') this.selected=this.entry
    if(pane==='again')this.selected=Math.min(5,this.sim.biome)
    if (pane && document.activeElement===$('touchkeys')) $('touchkeys').blur()
    this.render()
  }
  back() {
    this.incoming=undefined
    if(this.pane==='pause') this.go(this.result)
    else if(this.mandatory) this.go('pause')
    else {
      this.pane=this.trail.pop() ?? this.result
      this.selected=0
      this.boundary=0
      this.render()
    }
  }
  auto() {
    const r=this.sim.r
    if(!this.active && this.result && (this.result!=='fallen'||r.player.death>=.94))this.go(this.result,true)
  }
  render(){
    const node=$('overlays')
    $('game').classList.toggle('covered',!!this.pane)
    $('hud').inert=!!this.pane
    if(!this.pane) {node.replaceChildren();return}
    const s=this.s
    const content=this.content()
    const canClose=!this.mandatory
    const close=canClose ? `<button data-action="back" class="modalClose" aria-label="${s.close}">${icon('close')}</button>` : ''
    const mid= this.pane==='loot'||this.pane==='fallen'||this.pane==='victory'
    node.innerHTML=`<div class="veil ${this.pane}" role="dialog" aria-modal="true" aria-labelledby="modalHeading"><div class="veilBody">
      <section class="panel ${mid?'open-panel':''}">
        ${close}${content}
      </section>
      </div></div>`
    node.querySelector('h1')?.setAttribute('id','modalHeading')
    this.select(this.selected,false)
    if(this.pane==='letters' && this.leaf===this.sim.r.stage && this.sim.r.phase==='fight') {
      const area=node.querySelector('.reading')!
      area.scrollTop=area.scrollHeight
    }
    if(this.pane==='loot') {
      this.choices().forEach((el,i)=>el.addEventListener('pointerenter',()=>{
        if(this.pane==='loot' && !this.waiting)this.select(i,false)
      }))
    }
  }
  private choices() {
    return [...document.querySelectorAll<HTMLElement>('.panel button[data-action]:not(.modalClose):not(:disabled), .panel input[type=range]')]
  }
  select(i:number,focus=true){
    const choices=this.choices()
    if(!choices.length)return
    this.selected=(i+choices.length)%choices.length
    if(this.pane==='archive' && this.selected<16)this.record(this.selected)
    if(this.pane==='loot')choices.forEach((c,j)=>c.classList.toggle('selected',j===this.selected))
    if(focus) {
      choices[this.selected].focus({preventScroll:true})
      choices[this.selected].scrollIntoView({block:'nearest'})
    }
  }
  key(e:KeyboardEvent):string {
    const k=e.key
    if(this.waiting)return ''
    if(k==='Escape')return 'back'
    if(k==='F2')return this.pane==='letters'?'back':this.pane==='files'?'':'letters'
    if(k==='4' && ['pause','bag','loot','fallen','victory'].includes(this.pane))return 'forge'
    if(this.pane==='forge' && /^[1234]$/.test(k))return 'buy-'+(Number(k)-1)
    if(this.pane==='letters' && ['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(k)){
      const text=document.querySelector<HTMLElement>('.reading')!
      const jump=k.startsWith('Page')?text.clientHeight*.8:60
      text.scrollTop=k==='Home'?0:k==='End'?text.scrollHeight:text.scrollTop+jump*(k.endsWith('Up')?-1:1)
      return ''
    }
    if(this.pane==='letters' && (k==='ArrowLeft'||k==='ArrowRight')){
      this.turnLetter(k==='ArrowLeft'?-1:1)
      return ''
    }
    if(k==='Tab'&&(this.pane==='bag' || this.pane==='pause')) return this.pane==='bag'?'back':'bag'
    if(this.pane==='loot' && /^[123]$/.test(k))return 'loot-'+(Number(k)-1)
    if(this.pane==='settings' && document.activeElement instanceof HTMLInputElement && ['ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].includes(k))return 'native'
    if(k==='Tab') {
      this.select(this.selected+(e.shiftKey?-1:1))
      return ''
    }
    if(['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(k)) {
      const by=this.pane==='archive' && (k==='ArrowDown'||k==='ArrowUp')?4:1
      this.select(this.selected+(['ArrowLeft','ArrowUp'].includes(k)?-by:by))
      return ''
    }
    if(k==='Enter' || (k===' '&&!this.mandatory)){
      const focused=document.activeElement as HTMLElement
      if(focused instanceof HTMLInputElement)return ''
      const el=$('overlays').contains(focused) && focused.dataset.action ? focused : this.choices()[this.selected]
      return el?.dataset.action || ''
    }
    return ''
  }

  private details(it:Item) {
    const base=describe(it,this.lang)
    const mark=inscription(it,this.lang)
    return mark ? base+'<small class="inscription">'+diamond('lit')+mark+'</small>' : base
  }

  turnLetter(by:number) {
    const pages=this.pages
    if(this.pane!=='letters'||pages.length<2)return
    this.leaf=pages[(pages.indexOf(this.leaf)+by+pages.length)%pages.length]
    this.selected=0
    this.render()
  }

  record(i:number) {
    if(this.pane!=='archive'||i<0||i>15)return
    this.entry=this.selected=i
    const buttons=document.querySelectorAll<HTMLButtonElement>('.codex button')
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
    const item=this.sim.legacy.catalogue[i]
    $('record').innerHTML=item?this.gearCard(item,i>>2):
      '<div class="yet">'+slots[this.lang][i>>2]+' · '+this.s.undiscovered+'</div>'
  }

  private gearCard(it:Item|null,slot:number){
    const {lang}=this
    if(!it)return `<div class="kit empty">${icon(['sword','shield','spark','book'][slot] as Icon)}<div><small>${slots[lang][slot]}</small><b>${this.s.none}</b></div></div>`
    return `<div class="kit" style="--tier:${colors[it.tier]}">${pict(it)}
        <div><small>${slots[lang][slot]} · ${rarity(it,lang)}</small>
        <b>${names[lang][it.id]}</b><span>${this.details(it)}</span></div></div>`
  }

  private lootCard(it:Item,i:number){
    const {lang,s,sim}=this
    const existing=sim.r.kit[itemSlot(it)]
    return `<button data-action="loot-${i}" class="lootCard" style="--tier:${colors[it.tier]}">
      <span class="lootType">${rarity(it,lang)} · ${slots[lang][itemSlot(it)]}</span>
      <span class="lootPic">${pict(it)}</span>
      <strong>${names[lang][it.id]}</strong>
      <span class="desc">${this.details(it)}</span>
      <span class="worn">${s.worn} · ${existing?names[lang][existing.id]:s.none}
      ${existing?'<em>'+this.details(existing)+'</em>':''}</span>
      <span class="equip">${keycap(String(i+1))} ${s.take} ${currency(sim.lootValue(i))}</span>
    </button>`
  }
  private voiceCard(i:number, overview=false) {
    const {s,sim}=this
    const here = sim.voice===i
    const hint = sim.legacy.hymn<0?s.automatic:s.pinned
    const label = overview ? s.voices+' · '+hint : (here?hint:'')
    return `<button data-action="${overview?'voices':'tune-'+i}" style="--tier:${tints[i]}" class="kit voice ${here?'active':''}" ${overview?'':'aria-pressed="'+here+'"'}>
      <img class="item" alt="" draggable="false" src="${voiceURL(i)}">
      <div>${label?'<small>'+label+'</small>':''}<b>${s.voiceNames[i]}</b><span>${s.voiceText[i]}</span></div>
      ${overview?icon('arrow'):diamond(here?'lit':'')}
    </button>`
  }

  private content(): string {
    const {sim,lang,s}=this
    const {options:opt,r,legacy:l,a}=sim
    const ch=verses[lang][sim.biome]
    const who=players[lang][sim.hero]
    const endLine=sim.book.source.at(-1)!.at(-1)!.copy
    const toast=players[lang][sim.hero+1]
    const enough=l.upgrades.some(n=>l.ash>=price(n))
    const balance=currency(l.ash)
    const page=(name:string)=>title(name)
    const back=btn('back',s.back,'quiet','Esc')
    const smallForge=btn('forge',actionIcon('ash',s.smith)+' '+balance,'quiet'+(enough?' hot':''),'4')
    const stats=`<div class="numbers">${stat(s.time,formatTime(r.stats.time))}${stat(s.words,r.stats.words)}${stat(s.speed,avgCpm(r))}${stat(s.precision,r.stats.chars?Math.round(accuracy(r)*100)+'%':'—')}${stat(s.kills,r.stats.kills)}</div>`
    const sceneName=`<p class="kicker">${who.name} · ${who.title} · ${ch.name}</p>`
    switch(this.pane) {
      case 'pause':return page(s.pause)+sceneName+stats+`
        <div class="menu-list">
          ${btn('resume',actionIcon('play',s.resume),'main','Esc')}
          ${btn('bag',actionIcon('bag',s.bag),'','Tab')}
          ${btn('forge',actionIcon('ash',s.smith)+balance,'','4')}
          ${btn('letters',actionIcon('book',s.read),'','F2')}
          ${btn('settings',actionIcon('sound',s.settings))}
          ${btn('help',actionIcon('book',s.how))}
        </div>
        ${btn('again',s.newRun,'quiet')}
        <p class="footnote">${$('warn').hidden?s.save:s.nosave}</p>`
      case 'bag':return page(who.name)+`<div class="gift"><img src="${asset(heroArt(r.stage)+'.png')}" alt=""><p><b>${who.role} · ${who.power}</b> ${who.skill}</p></div><div class="numbers">
        ${stat(s.level,r.level)}${stat(s.hp,a.health)}${stat(s.power,Math.round(a.attack*100)+'%')}
        ${stat(s.chance,Math.round(a.crit*100)+'%')}</div>
        <div class="kits">${r.kit.map((it,i)=>this.gearCard(it,i)).join('')}</div>
        ${sim.voices?this.voiceCard(sim.voice,true):''}
        <div class="row-btn bag-actions">${back}${btn('archive',actionIcon('book',s.log),'quiet')}${smallForge}</div>`
      case 'archive':return page(s.log)+`<div class="numbers small">
        ${stat(s.collection,l.catalogue.filter(Boolean).length+'/16')}${stat(s.vows,l.vows)}
        ${stat(s.victories,l.wins)}${stat(s.bestRound,l.cleared+'/18')}</div>
        <div class="codex">${l.catalogue.map((it,i)=>{
          const iconOnly='<img alt="" class="item" draggable="false" src="'+itemURL(i)+'">'
          const name=it ? names[lang][i] : s.undiscovered
          const t=it?colors[it.tier]:'#57463f'
          return `<button style="--tier:${t}" class="${it?'known':'unknown'}" data-action="read-${i}" aria-label="${name}" title="${name}">${iconOnly}</button>`
        }).join('')}</div>
        <div id="record" aria-live="polite"></div>`+(this.pages.length?`<div class="row-btn">${back}${btn('letters',actionIcon('book',s.letters),'quiet','F2')}</div>`:back)
      case 'letters':{
        const n=this.leaf,b=Math.floor(n/3),story=players[lang][protagonist(n)]
        const prose=storyPages(lang,n)
        const caption=story.name+' · '+story.title+' · '+locationName(lang,n)
        const reveal=l.folio[n]
        const art=reveal>=prose.flat().length ? sceneArt(n) : './world/'+HALLS[b]+'.webp'
        const arrow=(direction:'left'|'right',label:string)=>this.pages.length>1
          ? `<button data-action="leaf-${direction}" aria-label="${label}" class="pageTurn ${direction}">${icon('arrow')}</button>`
          : '<i></i>'
        const content=prose.map(paragraph=>{
          const lines=paragraph.filter(line=>line.number<reveal)
          return !lines.length?'':'<p>'+lines.map(({copy,tone})=>
            (copy.startsWith('—')||copy.startsWith('“')?'<br>':'')+'<span class="'+tone+'">'+copy+'</span>').join(' ').replace(/^<br>/,'')+'</p>'
        }).join('')
        return `<h1 class="leafTitle">${arrow('left',s.previousLetter)}<b>${caption}</b>${arrow('right',s.nextLetter)}</h1>
          <article class="reading" aria-live="polite">
            <img class="folioArt" src="${asset(art)}" alt="" draggable="false">
            <div class="prose">${content || '<p>'+s.readHint+'</p>'}</div>
            <b class="folioEnd">${reveal>=prose.flat().length?icon('spark'):'···'}</b>
          </article><div class="row-btn">${back}<span class="leafCount">${Math.max(1,this.pages.indexOf(n)+1)} / ${Math.max(1,this.pages.length)}</span></div>`
      }
      case 'voices':return page(s.voices)+`<p class="copy">${s.tuning}</p>
        <div class="kits">${Array.from({ length:sim.voices },(_,i)=>this.voiceCard(i)).join('')}</div>
        <button data-action="tune-auto" class="setting" role="switch" aria-checked="${l.hymn < 0}"><span>${s.follow}</span><b>${l.hymn < 0?s.on:s.off}</b></button>`+back
      case 'forge':return page(s.smith)+`
        <div class="forgeTop">${balance}</div><p class="copy">${s.forgeIntro}</p>
        <div class="forgeList">${l.upgrades.map((v,i)=>{
          const cost=price(v)
          const buyable=l.ash>=cost
          return `<button class="forgeBuy ${buyable?'can':''}" data-action="buy-${i}" ${buyable?'':'disabled'}>
            ${icon((['heart','sword','shield','spark'] as const)[i])}
            <span class="passive"><b>${keycap(String(i+1))} ${s.forgeNames[i]} <span>${Array.from({length:5},(_,j)=>diamond(j<v?'lit':'')).join('')}</span></b>
            <small>${s.forgeText[i]}</small></span>
            <span class="buyCost">${v===5?s.max:currency(cost)}</span></button>`
        }).join('')}</div>
        <div class="numbers small">${stat(s.hp,a.health)}${stat(s.power,Math.round(a.attack*100)+'%')}${stat(s.ward,a.shield)}${stat(s.chance,Math.round(a.crit*1000)/10+'%')}</div>
        <p class="footnote">${sim.canRefund?s.refundHint:s.forgeAtRest}</p>
        <div class="row-btn">${back}${sim.canRefund?btn('refund',s.resetSmith,'quiet'):''}</div>`
      case 'help':return page(s.how)+`<div class="guide">${s.guide.map(([name,desc])=>`<p><b>${name}</b>${desc}</p>`).join('')}</div>`+back
      case 'settings': {
        const toggle=(setting: 'muted'|'reduced'|'numbers'|'strict',label:string) =>
          `<button data-action="toggle-${setting}" class="setting" role="switch" aria-checked="${opt[setting]}"><span>${label}</span><b>${opt[setting]?s.on:s.off}</b></button>`
        const slider=(setting:'music'|'effects'|'scale',label:string,min:number,max:number,step:number)=>
          `<label class="setting" for="slider-${setting}">${label}<div><input id="slider-${setting}" data-setting="${setting}" type="range" min="${min}" max="${max}" step="${step}" value="${opt[setting]}"><output>${Math.round(opt[setting]*100)}%</output></div></label>`
        return page(s.settings)+`<div class="settingsList">
            <button data-action="lang" class="setting"><span>${s.lang}</span><b>${lang==='en'?'English':'Русский'}</b></button>
            <button data-action="mode" class="setting"><span>${s.difficulty}</span><b>${s.modes[['story','normal','nightmare'].indexOf(opt.difficulty)]} ›</b></button>
            <p class="paceNote">${s.modeNotes[['story','normal','nightmare'].indexOf(opt.difficulty)]} · ${s.rhythm} ${sim.goalCpm} ${s.speed}</p>
            ${slider('music',s.music,0,1,.05)}${slider('effects',s.sfx,0,1,.05)}
            ${slider('scale',s.textSize,.8,1.35,.05)}
            ${toggle('strict',s.spaces)}${toggle('numbers',s.numbers)}${toggle('reduced',s.reduced)}
            ${toggle('muted',s.soundOff)}
          </div><div class="row-btn">${back}${btn('files',actionIcon('book',s.files),'quiet')}</div>`
      }
      case 'files':return page(s.files)+`<p class="copy">${s.transfer}</p>
        <div class="menu-list">${btn('download',actionIcon('book',s.exportSave),'main')}${btn('upload',actionIcon('arrow',s.importSave))}</div>
        <p id="fileStatus" class="footnote" role="status"></p>`+back
      case 'restore':{
        const save=this.incoming!
        const name=verses[lang][save.biome].name
        return page(s.replace)+`<p class="kicker">${s.chapter} ${roman[save.biome]} · ${name}</p>
          <div class="numbers">${stat(s.level,save.r.level)}${stat(s.words,save.r.stats.words)}${stat(s.ashes,save.legacy.ash)}${stat(s.victories,save.legacy.wins)}</div>
          <p class="copy">${s.replaceBody}</p>
          ${btn('download',s.exportSave,'quiet')}
          <div class="row-btn">${back}${btn('apply-save',s.load,'main')}</div>`
      }
      case 'loot': {
        const last=sim.finale
        const caption=last ? '<p class="kicker">'+s.nextBook+' '+roman[sim.hero+1]+'</p>' : sceneName
        const header=last ? page(toast.name+' · '+toast.title) :
          page(sim.chamber===2?s.voiceNames[sim.biome]:s.choose)
        return caption+header+
          (sim.chamber===2?`<div class="rewardVoice" style="--tier:${tints[sim.biome]}">
          <img src="${voiceURL(sim.biome)}" alt="">${last?s.voiceNames[sim.biome]+' · ':''}${s.voiceText[sim.biome]}</div>`:'')+
          `<div class="offers">${r.offers.map((it,i)=>this.lootCard(it,i)).join('')}</div>
          <div class="row-btn bounty">${btn('loot-2',s.salvage+' '+currency(sim.lootValue(2))+' <span class="heal">+24 '+s.salve+'</span>','scrap','3')}${smallForge}</div>
          <p class="footnote explain">${s.swapNote}</p>`
      }
      case 'fallen':{
        const [heart,edge,ward,spark]=l.upgrades
        const last=localCpm(r)
        const tempo=last && last<sim.goalCpm
          ? `${s.lastPace} — ${last} ${s.speed}. ${s.rhythm} — ${sim.goalCpm} ${s.speed}. ${s.restKey}`
          : s.paceHint
        const advice=r.cause==='pace' ? tempo :
          r.cause==='trial' && (edge<5 || spark<5) ? s.powerHint :
          r.cause==='toll' && r.ringing<sim.tollGoal ? s.tickHint :
          heart<5 || ward<5 ? s.guardHint : s.streakHint
        return `<img class="endItem" alt="" src="${asset(heroArt(r.stage)+'.png')}">`+
          page(s.lose)+sceneName+stats+
          `<p class="copy epilogue">${advice}</p>
          ${r.reserve?'<p class="kicker">'+s.reserved+' +'+currency(r.reserve)+'</p>':''}
          <div class="menu-list">
            ${btn('retry',sim.checkpoint?s.againFrom:s.retry,'main','Enter')}
            ${btn('forge',actionIcon('ash',s.smith)+balance,enough?'hot':'','4')}
            ${opt.difficulty!=='story'?btn('assist',actionIcon('book',s.assist)):''}
            ${btn('again',s.newRun,'quiet')}
          </div>`
      }
      case 'victory':
        return `<img class="endItem" alt="" src="${voiceURL(5)}">`+
          page(s.win)+`<p class="copy epilogue">${endLine}</p>`+stats+
          `<div class="numbers small">${stat(s.best,r.stats.best)}${stat(s.gained,r.stats.runes)}${stat(s.dodges,r.stats.dodges)}</div>
          <div class="menu-list">
            ${btn('letters',actionIcon('book',s.read),'main','F2')}
            ${btn('again',s.newRun)}
            ${btn('archive',s.log,'quiet')}
          </div>`
      case 'again':
        return page(s.newRun)+`<div class="castGrid">${players[lang].map((story,id)=>{
          const first=id*2,locked=first>l.opened
          return `<article class="castPage ${locked?'locked':''} ${id===sim.hero?'chosen':''}">
            <div class="panelArt"><img src="${asset(heroArt(id*6)+'.webp')}" alt="" draggable="false">
              <div><small>${s.book} ${roman[id]}</small><b>${story.name}</b></div></div>
            <div class="bookTitle">${story.title}</div>
            ${[first,first+1].map(i=>`<button data-action="chapter-${i}" class="chapter ${i===sim.biome?'here':''}" ${i>l.opened?'disabled':''}>
              <span>${roman[i]}</span>${verses[lang][i].name}${icon(i<=l.opened?'arrow':'shield')}</button>`).join('')}
            <small>${locked?s.closed+' '+players[lang][id-1].title:story.role+' · '+story.power}</small>
          </article>`
        }).join('')}</div><div class="row-btn">${back}${btn('letters',actionIcon('book',s.read),'quiet','F2')}</div>`
      case 'confirm':return page(s.confirm)+`<p class="copy">${s.confirmBody}</p><div class="row-btn">${back}${btn('begin',s.begin,'main')}</div>`
      default:return ''
    }
  }
}
