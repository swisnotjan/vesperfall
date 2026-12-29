import { chromium, firefox, webkit } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'

const flags=process.argv.slice(2)
const get=(key,def)=>flags.find(s=>s.startsWith(key+'='))?.split('=')[1]||def
const lang=get('lang','ru')
const cadence=+get('ms','155')
const threshold=+get('typo','29')
const type=flags.includes('firefox')?firefox:flags.includes('webkit')?webkit:chromium
const out='qa/'+get('out','run-'+type.name()+'-'+lang)
const site=flags.includes('site')
const url=site?'https://stone.test/games/vesper/':pathToFileURL(path.resolve('Vesperfall.html')).href
const saveKey='vesperfall.campaign.1'
const native="`qwertyuiop[]asdfghjkl;'zxcvbnm,."
const ru='ёйцукенгшщзхъфывапролджэячсмитьбю'
const key=ch=>ch===' '?'Space':ru.includes(ch.toLowerCase())?native[ru.indexOf(ch.toLowerCase())]:ch.toLowerCase()
await mkdir(out,{recursive:true})
const graphics=flags.includes('cpu')?['--disable-webgl']:flags.includes('gpu')?
  ['--enable-gpu',...(process.platform==='win32'?['--use-angle=d3d11']:[])]:['--enable-unsafe-swiftshader']
const browser=await type.launch(type===chromium?{args:graphics}:{})
try {
  const page=await browser.newPage({viewport:{width:+get('w','1280'),height:+get('h','720')},offline:!site})
  if(site)await page.route(url+'**',async route=>{
    const sub=new URL(route.request().url()).pathname.slice(new URL(url).pathname.length)
    const root=path.resolve('dist')
    const file=path.resolve(root,decodeURIComponent(sub||'index.html'))
    if(path.relative(root,file).startsWith('..'))return route.abort()
    return route.fulfill({path:file})
  })
  const errors=[],requests=[]
  page.on('pageerror',err=>{errors.push(err.message);console.log('pageerror',err.message.slice(0,200))})
  page.on('request',req=>{if(req.url().startsWith('http')&&(!site||!req.url().startsWith(url)))requests.push(req.url())})
  page.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,250))})
  const shot=async n=>page.screenshot({path:out+'/'+n+'.png'})
  const read=async()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey)
  const metrics=[]
  await page.addInitScript(()=>{
    window.telemetry={decoded:[],triggers:0,frames:[],bad:0,rendered:0}
    const spy=window.telemetry
    if (window.AudioContext) {
      const decode=AudioContext.prototype.decodeAudioData
      AudioContext.prototype.decodeAudioData=async function(...args) {
        const buf=await decode.apply(this,args)
        spy.decoded.push(+buf.duration.toFixed(2))
        return buf
      }
      const start=AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start=function(...args){
        spy.triggers++
        return start.apply(this,args)
      }
    }else{
      const play=HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play=function(...args){
        spy.triggers++
        return play.apply(this,args)
      }
    }
    let prev=0
    const sample=now=>{
      if(prev && spy.frames.length<80000)spy.frames.push(now-prev)
      prev=now
      spy.rendered++
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  const collect=async()=>metrics.push(await page.evaluate(()=>{
    const {decoded,triggers,frames,rendered}=window.telemetry
    const sorted=frames.sort((a,b)=>a-b)
    return {decoded,triggers,rendered,frames:frames.length,avgFps:1000*frames.length/(frames.reduce((s,n)=>s+n,0)||1),
      p50:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],long:frames.filter(t=>t>100).length,
      renderer:document.getElementById('world').dataset.renderer}
  }))
  await page.goto(url,{timeout:75000})
  await page.waitForSelector('#game[data-ready]',{timeout:45_000})
  if(lang==='en')await page.click('#btn-lang')
  await page.waitForTimeout(460)
  await shot('opening')
  await page.keyboard.press('Escape')
  await page.click('.panel [data-action="settings"]')
  if(flags.includes('strict'))await page.click('.panel [data-action="toggle-strict"]')
  if(flags.includes('story')) {
    await page.click('.panel [data-action="mode"]')
    await page.click('.panel [data-action="mode"]')
  }
  if(flags.includes('nightmare'))await page.click('.panel [data-action="mode"]')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  let started=performance.now(), typed=0, misses=0, rewards=0, currentStage=-1, lastChars=0, pauses=0, reloads=0, resumed=false
  let nextTime=performance.now()
  let keyLimit=false
  const timeline=[]
  const boundaries=[]
  const retries=[]
  const openings=new Map()
  // Strict English has more than 22,000 keys before any rematches.
  const timeout=Math.max(10800000,75000*cadence)
  const forged=new Set(), shots=new Set()
  const plan=[1,2,0,1,3,2,1,0,3,2,1,0,3,2,1,0,3,2,0,3]
  const buy=async()=>{
    if(flags.includes('bare'))return
    const saved=await read()
    if(!saved || await page.locator('#readyForge:visible').count()===0)return
    await page.keyboard.press('4')
    await page.waitForSelector('.veil.forge')
    let purchases=0
    for(let i=0;i<plan.length;i++){
      const index=plan[i],a=await read()
      const rank=plan.slice(0,i+1).filter(n=>n===index).length
      if(a.legacy.upgrades[index]>=rank)continue
      const item=page.locator('[data-action="buy-'+index+'"]')
      if(!await item.isEnabled())break
      await page.keyboard.press(String(index+1))
      const b=await read()
      assert.equal(b.legacy.upgrades[index],rank)
      assert(a.legacy.ash>b.legacy.ash)
      purchases++
    }
    await page.waitForTimeout(200)
    if(purchases && [1,3,6,9,12,15].includes(currentStage))await shot('forge-'+currentStage)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.veil').count(),0)
  }
  while(performance.now()-started<timeout){
    const state=await page.evaluate(()=>{
      const $=s=>document.querySelector(s)
      const cls=$('.veil')?.className.split(' ')[1]
      const ready=$('#hud').classList.contains('ready')
      return {modal:cls,changing:$('#game').classList.contains('changing'),
        plate:$('#game').classList.contains('cutscene'),coda:$('#hud').classList.contains('coda'),
        imminent:$('#hud').classList.contains('imminent'),evading:$('#hud').classList.contains('evasion'),clear:$('#hud').classList.contains('clearing'),word:$('#word')?.textContent,
        next:$('.spaceCursor')?' ':$('.cursor')?.textContent, ready, hp:$('#hpText')?.textContent,
        title:$('#place')?.textContent,thin:$('#bossBar')?.offsetWidth>0,
        ending:$('#endpoint:not([hidden])')?.textContent,final:!$('#upcoming')?.textContent.trim(),
        stage:JSON.parse(localStorage.getItem('vesperfall.campaign.1'))?.run.stage||0}
    })
    if(errors.length)throw Error(errors[0])
    if(state.changing){
      if(!shots.has('transition-'+state.stage)){
        shots.add('transition-'+state.stage)
        await page.waitForTimeout(940)
        await shot('transition-'+state.stage)
        if(state.stage%3===0 && state.stage%6!==0)await page.keyboard.press('Space')
      }else await page.waitForTimeout(85)
      continue
    }
    if(state.stage!==currentStage){
      currentStage=state.stage
      const record={stage:currentStage,title:state.title,clock:Math.round((performance.now()-started)/1000),typed,misses,hp:state.hp}
      openings.set(currentStage,await page.locator('#sentence').textContent())
      console.log(record)
      timeline.push(record)
      const snapshot=await read()
      if(snapshot)await writeFile(out+'/stage-'+currentStage+'.json',JSON.stringify(snapshot))
      await page.waitForTimeout(460)
      await shot('stage-'+String(currentStage).padStart(2,'0'))
      if(flags.includes('quick') && currentStage>=3){ keyLimit=true;break }
    }
    if(state.modal==='loot') {
      await page.waitForTimeout(375)
      await shot('loot-'+rewards)
      const saved=await read()
      const delta=saved.run.offers.map(item=>{
        const old=saved.run.kit[item.id>>2]
        return old?item.rank-old.rank+1.6*(item.tier-old.tier):10+item.tier
      })
      const pick=Math.max(...delta)<0?3:delta[0]>delta[1]?1:2
      await page.keyboard.press(''+pick)
      await page.waitForTimeout(75)
      await page.waitForSelector('.veil',{state:'detached',timeout:4000})
      rewards++
      continue
    }
    if(state.modal==='fallen' && retries.length<+get('retry','0')){
      await page.waitForTimeout(460)
      const lost=await read()
      assert.equal(lost.run.phase,'fallen')
      await shot('fallen-'+retries.length)
      await page.keyboard.press('Enter')
      await page.waitForSelector('#hud.ready')
      const fresh=await read()
      assert.equal(fresh.run.stage,currentStage)
      assert.equal(fresh.run.phase,'ready')
      assert.deepEqual(fresh.run.kit,lost.run.kit)
      assert.equal(fresh.run.stats.chars,lost.run.camp.stats.chars)
      assert.equal(fresh.legacy.ash,lost.legacy.ash)
      assert.equal(fresh.options.difficulty,lost.options.difficulty)
      const text=await page.locator('#sentence').textContent()
      if(!lost.run.camp.scene)assert.equal(openings.get(currentStage),text)
      assert.equal(fresh.run.text.scene,lost.run.camp.scene)
      forged.delete(currentStage)
      openings.set(currentStage,text)
      await shot('retry-'+retries.length)
      retries.push({stage:currentStage,typed,misses,lost:lost.run.stats.chars-fresh.run.stats.chars})
      console.log('Retry',retries.at(-1))
      delete boundaries[currentStage]
      nextTime=performance.now()
      continue
    }
    if(state.modal==='victory'||state.modal==='fallen'){
      await page.waitForTimeout(440)
      await shot(state.modal)
      break
    }
    if(state.modal==='pause'){ await page.keyboard.press('Escape'); continue }
    if(state.clear){
      if(state.plate && !shots.has('art-'+currentStage)){
        shots.add('art-'+currentStage)
        await page.waitForTimeout(495)
        await shot('art-'+currentStage)
      }else await page.waitForTimeout(100)
      continue
    }
    if(state.ready && !forged.has(currentStage)){
      forged.add(currentStage)
      await buy()
      nextTime=performance.now()
      continue
    }
    for(const k of ['coda','imminent','evading'])if(state[k] && !shots.has(k+'-'+currentStage)){
      await shot(k+'-'+currentStage)
      shots.add(k+'-'+currentStage)
    }
    if(!state.next)throw Error('Missing input '+JSON.stringify(state))
    if(state.ending && !boundaries[currentStage]){
      boundaries[currentStage]={label:state.ending,typed,time:Math.round(performance.now()-started)}
      if(currentStage<3||currentStage===17)await shot('warning-'+currentStage)
    }
    if(state.final && state.ending && !boundaries[currentStage].last){
      const sample=boundaries[currentStage]
      sample.last=state.word
      sample.lead=typed-sample.typed
      sample.visibleMs=Math.round(performance.now()-started)-sample.time
      if(currentStage<3||currentStage===17)await shot('final-word-'+currentStage)
    }
    if(typed>9 && !pauses) {
      await page.keyboard.press('Tab')
      await page.click('.panel [data-action="forge"]')
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('.veil.bag').count(),1)
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      const a=await read()
      await page.waitForTimeout(500)
      await page.keyboard.press('Escape')
      const b=await read()
      assert.deepEqual(a.run.text,b.run.text)
      assert.equal(a.run.player.hp,b.run.player.hp)
      pauses++
      continue
    }
    if(currentStage===1 && typed>lastChars+11 && !reloads && !state.ready) {
      await page.keyboard.press('Escape')
      const a=await read()
      await collect()
      await page.reload()
      await page.waitForSelector('#game[data-ready]')
      await page.waitForSelector('.veil.pause')
      const b=await read()
      assert.deepEqual(a.run.text,b.run.text)
      assert.deepEqual(a.run.enemies,b.run.enemies)
      assert.equal(a.run.player.hp,b.run.player.hp)
      await page.keyboard.press('Escape')
      reloads++
      continue
    }
    if(currentStage===3 && !resumed && state.ready){
      await page.keyboard.press('F2')
      await page.waitForSelector('.veil.letters')
      await page.waitForTimeout(300)
      assert.equal(await page.locator('.leafCount').textContent(),'3 / 3')
      await page.keyboard.press('ArrowLeft')
      assert.equal(await page.locator('.leafCount').textContent(),'2 / 3')
      await shot('page-two')
      await page.keyboard.press('F2')
      await page.keyboard.press('Tab')
      await page.click('.panel [data-action="archive"]')
      await page.keyboard.press('ArrowDown')
      await page.waitForTimeout(240)
      await shot('archive')
      await page.keyboard.press('Escape')
      await page.click('.panel [data-action="voices"]')
      await page.waitForTimeout(240)
      await shot('voice')
      await page.click('.panel [data-action="tune-0"]')
      assert.equal((await read()).legacy.hymn,0)
      await page.click('.panel [data-action="voices"]')
      await page.click('.panel [data-action="tune-auto"]')
      assert.equal((await read()).legacy.hymn,-1)
      await page.keyboard.press('Escape')
      resumed=true
      continue
    }
    if(typed%threshold===threshold-1 && state.next!==' ' && !state.ready && threshold>0){
      const wrong=key(state.next)==='x'?'n':'x'
      await page.keyboard.press(wrong)
      misses++
      await page.waitForTimeout(cadence*.65)
      if(!await page.locator('.clearing').count()) {
        const c=await page.locator('.cursor').textContent()
        assert.equal(c,state.next)
      }
    }
    const ch=state.next
    await page.keyboard.press(key(ch))
    if(currentStage===0)lastChars=typed
    typed++
    if (typed%520===10 || typed===23 || typed===35) {
      await page.waitForTimeout(90)
      await shot('hit-'+typed)
    }
    nextTime=Math.max(nextTime,performance.now()-cadence*.75)+cadence*(.86+.28*((typed*73)%113/112))
    await page.waitForTimeout(Math.max(8,nextTime-performance.now()))
  }
  await collect()
  const saved=await read()
  const report={browser:type.name(),edition:site?'site':'portable',graphics:type===chromium?graphics:undefined,lang,strict:saved.options.strict,ms:cadence,elapsed:Math.round((performance.now()-started)/1000),typed,misses,pauses,reloads,rewards,
    errors,requests,metrics,timeline,boundaries,retries,stage:saved.run.stage,phase:saved.run.phase,stats:saved.run.stats,legacy:saved.legacy}
  console.log(JSON.stringify({...report,timeline:undefined}))
  await writeFile(out+'/report.json',JSON.stringify(report,null,2))
  assert.equal(errors.length,0)
  assert.equal(requests.length,0)
  assert(metrics.some(m=>m.triggers>20))
  if (flags.includes('strict'))assert.equal(saved.options.strict,true)
  if (!keyLimit){
    assert.equal(saved.run.phase,'victory')
    assert.equal(rewards,11)
    assert.equal(boundaries.length,18)
    for(let i=0;i<18;i++)assert(boundaries[i]?.last && boundaries[i].lead>1,'missing or late notice in '+i)
    assert.equal(saved.run.stats.bosses,6)
    assert(saved.legacy.upgrades.every(i=>i>0))
    assert.equal(saved.legacy.opened,6)
    assert.equal(saved.legacy.cleared,18)
    await page.keyboard.press('F2')
    await page.waitForTimeout(330)
    assert.equal(await page.locator('.leafCount').textContent(),'18 / 18')
    await page.keyboard.press('End')
    await shot('last-page')
    await page.keyboard.press('Escape')
    await page.click('.panel [data-action="again"]')
    await page.waitForTimeout(280)
    await shot('books')
    assert.equal(await page.locator('button.chapter:not(:disabled)').count(),6)
    await page.click('.panel [data-action="chapter-2"]')
    await page.waitForTimeout(560)
    const replay=await read()
    assert.equal(replay.run.stage,6)
    assert.equal(replay.run.phase,'ready')
    assert.deepEqual(replay.legacy.folio,saved.legacy.folio)
    assert.deepEqual(replay.legacy.upgrades,saved.legacy.upgrades)
    assert.equal(replay.legacy.wins,1)
  }
}finally{await browser.close()}
