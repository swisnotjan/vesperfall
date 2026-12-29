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
const saveKey='vesperfall.save.2'
const native="`qwertyuiop[]asdfghjkl;'zxcvbnm,."
const ru='ёйцукенгшщзхъфывапролджэячсмитьбю'
const key=ch=>ch===' '?'Space':ru.includes(ch)?native[ru.indexOf(ch)]:ch
await mkdir(out,{recursive:true})
const browser=await type.launch(type===chromium?{args:flags.includes('cpu')?['--disable-webgl']:['--enable-unsafe-swiftshader']}:{})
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
  await page.goto(url)
  await page.waitForSelector('#game[data-ready]',{timeout:12_000})
  if(lang==='en')await page.click('#btn-lang')
  await page.waitForTimeout(460)
  await shot('opening')
  await page.keyboard.press('Escape')
  await page.click('[data-action="settings"]')
  if(flags.includes('strict'))await page.click('[data-action="toggle-strict"]')
  if(flags.includes('story')) {
    await page.click('[data-action="mode"]')
    await page.click('[data-action="mode"]')
  }
  if(flags.includes('nightmare'))await page.click('[data-action="mode"]')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  let started=performance.now(), typed=0, misses=0, rewards=0, currentStage=-1, lastChars=0, pauses=0, reloads=0, resumed=false
  let nextTime=performance.now()
  let keyLimit=false
  const timeline=[]
  const boundaries=[]
  const retries=[]
  const openings=new Map()
  const timeout=Math.max(2700000,21000*cadence)
  while(performance.now()-started<timeout){
    const state=await page.evaluate(()=>{
      const $=s=>document.querySelector(s)
      const cls=$('.veil')?.className.split(' ')[1]
      const ready=$('#hud').classList.contains('ready')
      return {modal:cls,clear:$('#hud').classList.contains('clearing'),word:$('#word')?.textContent,
        next:$('.spaceCursor')?' ':$('.cursor')?.textContent, ready, hp:$('#hpText')?.textContent,
        title:$('#place')?.textContent,thin:$('#bossBar')?.offsetWidth>0,
        ending:$('#endpoint:not([hidden])')?.textContent,final:!$('#upcoming')?.textContent.trim(),
        stage:JSON.parse(localStorage.getItem('vesperfall.save.2'))?.run.stage||0}
    })
    if(errors.length)throw Error(errors[0])
    if(state.stage!==currentStage){
      currentStage=state.stage
      const record={stage:currentStage,title:state.title,clock:Math.round((performance.now()-started)/1000),typed,misses,hp:state.hp}
      openings.set(currentStage,await page.locator('#sentence').textContent())
      console.log(record)
      timeline.push(record)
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
      assert.equal(await page.locator('.veil').count(),0)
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
      assert.notEqual(openings.get(currentStage),text)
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
    if(state.clear){ await page.waitForTimeout(130);continue }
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
      await page.click('[data-action="forge"]')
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
      await page.keyboard.press('Escape')
      await page.click('[data-action="forge"]')
      const available=page.locator('.forgeBuy.can')
      if(await available.count()){
        const a=await read()
        await available.first().click()
        const b=await read()
        assert(a.legacy.ash>b.legacy.ash)
      }
      await page.waitForTimeout(330)
      await shot('forge')
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      await page.keyboard.press('Tab')
      await page.click('[data-action="archive"]')
      await page.keyboard.press('ArrowDown')
      await page.waitForTimeout(240)
      await shot('archive')
      if(await page.locator('[data-action="letters"]').count()){
        await page.click('[data-action="letters"]')
        await page.waitForTimeout(240)
        assert.match(await page.locator('.leafTitle').textContent(),/^I · /)
        assert.equal(await page.locator('.pageTurn').count(),0)
        await shot('letter')
        await page.keyboard.press('Escape')
      }
      await page.keyboard.press('Escape')
      await page.click('[data-action="voices"]')
      await page.waitForTimeout(240)
      await shot('voice')
      await page.click('[data-action="tune-0"]')
      assert.equal((await read()).legacy.hymn,0)
      await page.click('[data-action="voices"]')
      await page.click('[data-action="tune-auto"]')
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
    nextTime=Math.max(nextTime,performance.now()-cadence*.75)+cadence*(.85+.29*Math.random())
    await page.waitForTimeout(Math.max(8,nextTime-performance.now()))
  }
  await collect()
  const saved=await read()
  const report={browser:type.name(),edition:site?'site':'portable',lang,strict:saved.options.strict,ms:cadence,elapsed:Math.round((performance.now()-started)/1000),typed,misses,pauses,reloads,rewards,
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
    await page.keyboard.press('Enter')
    await page.waitForTimeout(500)
    const cycle=await read()
    assert.equal(cycle.run.cycle,1)
    assert.equal(cycle.run.stage,0)
    assert.equal(cycle.run.phase,'ready')
    assert.deepEqual(cycle.run.kit,saved.run.kit)
    assert.equal(cycle.run.level,saved.run.level)
    await shot('ascension')
    await page.keyboard.press('Escape')
    assert((await page.locator('.omen').textContent()).includes('2'))
    await page.keyboard.press('Escape')
  }
}finally{await browser.close()}
