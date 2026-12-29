import {Game,defaults} from '../src/core/game.ts'
import {price} from '../src/core/items.ts'
import {random} from '../src/core/random.ts'
import {pathToFileURL} from 'node:url'

const routes={
  balanced:[1,2,0,1,3,2,1,0,3,2,1,0,3,2,1,0,3,2,0,3],
  blade:[1,1,1,1,1,3,3,3,3,3,2,2,2,2,2,0,0,0,0,0],
  guard:[0,2,0,1,2,0,2,1,0,2,1,2,0,1,3,3,3,3,1,3],
  simple:[0,1,2,3,0,1,2,3,0,1,2,3,0,1,2,3,0,1,2,3],
}
export function shop(g,strategy='balanced'){
  if(strategy==='skip')return
  const l=g.legacy
  for(const [j,key] of (routes[strategy]??routes.balanced).entries()){
    const n=(routes[strategy]??routes.balanced).slice(0,j+1).filter(k=>k===key).length
    if(l.upgrades[key]>=n)continue
    if(price(l.upgrades[key])>l.ash || !g.upgrade(key))break
  }
}

export function simulate(options={}){
  const {
    cpm=200,accuracy=.96,variation=.20,seed=12,hesitate=true,spaces=true,
    strategy='balanced',gear='first',lang='ru',difficulty='normal',retries=0,
    start=0,end=17,onKey,onTick,onStage,quiet=false,strict=spaces,
  }=options
  const g=options.game??new Game({...defaults(),lang,difficulty,strict})
  if(options.game && (start || g.options.strict!==strict))throw Error('Replay input and checkpoint do not match')
  const rand=random(seed)
  let log
  const resolve=g.resolve.bind(g)
  g.resolve=t=>{
    if(t.boss && t.spell!=='summon'){
      log.impact++
      if(Math.hypot(g.r.player.x-t.x,g.r.player.y-t.y)<=t.radius+3)log.unsafe++
    }
    return resolve(t)
  }
  if(start>0){
    g.legacy.opened=Math.floor(start/3)
    g.legacy.cleared=start
    g.legacy.ash=Math.round(start*30)
    g.restart(g.legacy.opened)
    if(start%3)g.enter(start,true)
  }
  const snapshots=[]
  const advance=seconds=>{
    while(seconds>1e-6){
      const dt=Math.min(.25,seconds)
      g.update(dt)
      seconds-=dt
      if(onTick)onTick(g,dt)
    }
  }
  let tries=0
  while(g.r.stage<=end){
    if(g.r.phase==='fallen')g.retry()
    shop(g,strategy)
    const {r}=g,stage=r.stage
    const before={...r.stats}
    const max=g.a.health,hp=r.player.hp
    log={stage,attempt:tries+1,hp,max,level:r.level,forge:g.legacy.upgrades.join(''),
      ash:g.legacy.ash,kit:r.kit.map(i=>i?.id??'-').join('.'),boss:g.boss?.max??0,
      low:hp,dmg:0,ward:0,tolls:0,cries:0,trial:0,swings:0,dodges:0,parries:0,unsafe:0,impact:0,
      coda:0}
    onStage?.(g,log)
    let n=0
    const collect=()=>{
      log.low=Math.min(log.low,r.player.hp)
      for(const e of g.drain()){
        if(e.kind==='hurt')log.dmg+=e.value
        if(e.kind==='guard')log.ward+=e.value??0
        if(e.kind==='toll')log.tolls++
        if(e.kind==='dodge')log.dodges++
        if(e.kind==='parry')log.parries++
        if(e.kind==='swing')log.swings++
        if(e.kind==='cry')log.cries++
      }
    }
    while(['ready','fight'].includes(r.phase)){
      if(n++>10000)throw Error('Stalled at '+stage+' '+g.expected)
      const space=r.between && spaces
      if(r.text.trial!==undefined && !space)log.trial++
      if(g.coda)log.coda++
      const real=space?' ':g.expected
      const naturalPause=hesitate && g.book.endOfLine(r.text) && r.text.char===g.current.length-1
      if(!space && n>1 && rand()>accuracy){
        g.type(real==='x'||real==='ч'?'f':'x')
        advance(60/cpm*(.78+rand()*.45)+.09)
      }
      if(r.phase==='fallen')break
      if(onKey)onKey(g,real)
      if(!g.type(real))throw Error('Rejected '+real+' expected '+g.expected)
      const wait=60/cpm*(spaces?1:1.2)*(1+variation*(2*rand()-1))
      advance(wait+(naturalPause ? .09+rand()*.23:0)+(hesitate && n%149===0?.85:0))
      collect()
    }
    Object.assign(log,{letters:r.stats.chars-before.chars,errors:r.stats.errors-before.errors,seconds:Math.round(r.stats.time-before.time),
      bossLeft:Math.round(100*(g.boss?.health??0)/(g.boss?.max??1)),
      kills:r.stats.kills-before.kills,health:r.player.hp,progress:Math.round(100*(r.text.scene+g.book.fraction(r.text))/g.book.pages),
      pass:r.phase!=='fallen'})
    if(!quiet)console.log(stage,log.pass?'ok':'KO',log.forge,log.ash,log.kit,'L'+log.level,log.letters+'c',log.seconds+'s',log.low+'..'+log.health+'/'+log.max,log.dmg+'d',log.dodges+'e',log.kills+'k',log.boss?'boss '+log.boss+' '+log.bossLeft+'% left '+log.trial+' chase '+log.coda+' coda':'')
    snapshots.push(log)
    if(!log.pass) {
      if(tries++>=retries)break
      continue
    }
    tries=0
    while(r.phase==='clear')advance(.2)
    if(r.phase==='victory')break
    if(r.phase==='loot')g.choose(gear==='first'?0:gear==='salvage'?2:gear==='alternate'?Math.floor(stage/2)%2:gear==='mix'?[1,0,1,0,0,1,1,0,0,1,1][Math.floor(stage*2/3)]:1)
    if(g.r.stage===stage)throw Error('Broken stage '+stage+' '+r.phase)
  }
  return {snapshots,g}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const [cpm=200,accuracy=.96,strategy='balanced',lang='ru',retries=0,gear='first',difficulty='normal',seed=12,start=0,end=17]=process.argv.slice(2)
  console.time('run')
  simulate({cpm:+cpm,accuracy:+accuracy,strategy,lang,retries:+retries,gear,difficulty,seed:+seed,start:+start,end:+end})
  console.timeEnd('run')
}
