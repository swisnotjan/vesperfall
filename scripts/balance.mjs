import { pathToFileURL } from 'node:url'
import {Game, defaults, accuracy, avgCpm} from '../src/core/game.ts'
import {price,power} from '../src/core/items.ts'
import {random} from '../src/core/random.ts'

export function trial(cpm = 170, err = .035, seed = 5930, lang='ru', difficulty='normal', verbose=false, first=0, stop=18,cycle=0,permanent=0, config={}) {
  const rand = random(seed*3 + 120)
  const {strict=false,spaces=true,style='natural',strategy='typical',upgrade=false,cap=18000,retries=0}=config
  const defeats=[]
  const game = new Game({...defaults(),lang,difficulty,strict},undefined,undefined,seed)
  game.legacy.opened=cycle ? 5 : first
  game.legacy.wins=cycle
  game.legacy.upgrades.fill(permanent)
  if (first || cycle || permanent){
    game.legacy.editions.fill(null)
    game.restart(first,cycle,seed)
  }
  let t = 0, key = 0, total = 0, dmg = 0, dmgHere=0, parries=0, zeroes=0, packs=0, lastHP=1000, perRoom=[], stats = {}
  let prev=game.r.stage, before=0,low=game.a.health, hp=low,casts=0,guards=0,blocks=0,healed=0,guarded=0
  let group=1, recovering=false, drift=0, words=0, letters=0, marker=0
  function tally() {
    const {r}=game
    perRoom.push({stage:prev,hp:Math.round(lastHP),max:hp,low,dmg:dmgHere,seconds:Math.round(t-total),keys:r.stats.chars-before,
      kills:r.stats.kills-words,casts,parries:blocks,blocked:guards,guarded,healed,tempo:Math.round(r.pace?.rate??0),pressure:Math.round(100*(r.pace?.strain??0)),marker:marker?Math.round((t-marker)*10)/10:0})
    before=r.stats.chars; words=r.stats.kills
    total=t;dmgHere=casts=blocks=guards=guarded=healed=marker=0;prev=r.stage
    low=r.player.hp;hp=game.a.health;key=t
  }
  while(game.r.phase!=='victory' && game.r.stage < stop && t < cap) {
    const r=game.r
    // The main benchmarks always stop on the first loss. Separate recovery
    // profiles can opt into the same retry that pressing Enter would give.
    if(r.phase==='fallen'){
      if(defeats.length>=retries)break
      const kit=JSON.stringify(r.kit),stage=r.stage,earned=game.legacy.ash
      const beforeBook=game.book.lines.flat().map(line=>line.join(' '))
      defeats.push({stage,seconds:Math.round(t),keysLost:r.stats.chars-r.camp.stats.chars})
      game.retry()
      if(r.phase!=='ready' || r.stage!==stage || JSON.stringify(r.kit)!==kit ||
        r.player.hp!==game.a.health || r.stats.chars!==r.camp.stats.chars || game.legacy.ash!==earned ||
        game.book.lines.flat().some(line=>beforeBook.includes(line.join(' ')))) throw Error('Invalid recovery in '+stage)
      key=t
      recovering=false
      marker=0
      lastHP=game.a.health
    }
    if(r.phase==='loot'){
      const value = item => {
        const old = r.kit[item.id>>2]
        return !old ? 6 + item.tier : power(item)-power(old)
      }
      const opt = value(r.offers[0]) > value(r.offers[1]) ? 0 : 1
      game.choose(strategy==='first'?0:strategy==='scrap'?2:value(r.offers[opt])<0||r.player.hp<game.a.health*.22?2:opt)
      if(upgrade){
        for(;;){
          const rank=Math.min(...game.legacy.upgrades)
          if (price(rank)>game.legacy.ash)break
          game.upgrade(game.legacy.upgrades.indexOf(rank))
        }
      }
    }
    if (r.stage!==prev) tally()
    if (key<=t+1e-7 && (r.phase==='ready'||r.phase==='fight')) {
      const expected = r.between && (strict||spaces) ? ' ' : game.expected
      const typo = r.phase!=='ready' && expected !== ' ' && rand()<err*(recovering?.28:1)
      const actual = typo ? (expected==='х'||expected==='x'? (lang==='ru'?'я':'q') : (lang==='ru'?'х':'x')) : expected
      const start=!r.text.char && expected!==' '
      const newLine=start && !r.text.word
      if(start&&!recovering) group=.78+rand()*.44
      const success=game.type(actual)
      if(success!==!typo)throw Error('Input failed at '+r.stage+' for key '+expected)
      if(!game.target) zeroes++
      if(success && expected!==' ') letters++
      packs++
      const base=60/cpm
      let dt=base
      if(style!=='metronome' && cpm>5) {
        const noise=(rand()+rand()+rand()-1.5)
        drift=.96*drift+.04*(rand()-.5)
        dt*=Math.max(.24,1+.49*noise+drift)*group
        if(start)dt*=1.13
        if(expected===' ')dt*=.85
        if(newLine && rand()<.36)dt+=.12+rand()*.38
        if(typo)dt+=.14+rand()*.29+base*.32
        if(style==='bursts') {
          if(packs%77===0)dt+=2.6
          else dt*=.89
        }
        if(style==='distracted' && packs%86===0)dt+=5.5
        if(style==='slowdown' && packs>140)dt*=2.6
        if(style==='sprint' && packs>60)dt*=.61
      }
      key=t+dt
      recovering=typo
      if(!marker && r.text.char===0 && game.book.upcoming(r.text,12).length<=11)marker=t
    }
    const dt=(key>t && r.phase==='fight') ? Math.min(.25,key-t) : 1/30
    game.update(dt)
    for (const fx of game.drain()) {
      if(fx.kind==='hurt') {dmg+=fx.value;dmgHere+=fx.value}
      if(fx.kind==='guard' && fx.value) {guards+=fx.value;guarded++}
      if(fx.kind==='cast')casts++
      if(fx.kind==='heal')healed+=fx.value
      if(fx.kind==='parry'){parries++;blocks++}
      stats[fx.kind]=(stats[fx.kind]||0)+1
    }
    if(r.stage===prev) {
      lastHP=r.player.hp
      low=Math.min(low,lastHP)
      hp=game.a.health
    }
    t+=dt
  }
  if(game.r.stage===prev || game.r.stage>=stop)tally()
  if(verbose) console.log({perRoom,stats,kit:game.r.kit})
  if (t>=cap) throw new Error('Stalled '+JSON.stringify([game.r.phase,game.r.stage,game.r.text]))
  const r=game.r
  return {lang,difficulty,cpm,err,stage:r.stage,result:r.phase,time:Math.round(t),hp:Math.round(r.player.hp)+'/'+game.a.health,dmg,parries,idle:Math.round(zeroes/packs*100)+'%',
    words:r.stats.words, letters,kills:r.stats.kills, level:r.level, acc:+(accuracy(r)*100).toFixed(1),speed:avgCpm(r),perRoom,
    ...(retries?{defeats}:{})}
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const scores=[]
 const tiny=({perRoom,...r})=>r
 if (process.argv[2]==='one'){
  const [speed,err,mode,lang,seed,stop,style]=process.argv.slice(3)
  const x=trial(+(speed||165),Number(err||.04),+(seed||42553),lang||'ru',mode||'normal',false,0,+(stop||18),0,0,{style})
  console.table(x.perRoom)
  console.log(tiny(x))
 }else{
 for (const lang of ['ru','en']) {
  for (const [speed,err,mode] of [[65,.07,'story'],[60,.04,'normal'],[85,.04,'normal'],[110,.06,'normal'],[145,.05,'normal'],[185,.04,'normal'],[230,.05,'normal'],[300,.015,'normal'],[380,.02,'normal'],[240,.04,'nightmare'],[360,.02,'nightmare'],[600,.025,'nightmare']]){
    scores.push(tiny(trial(speed,err,42553,lang,mode)))
  }
 }
 console.table(scores)
 }
}
