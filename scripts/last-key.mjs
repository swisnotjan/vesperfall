// End every scene on a real save. Keep holding Space and typing letters,
// pause on the painting, reload it and only then deliberately continue.
import {chromium,firefox,webkit} from 'playwright'
import {simulate} from './simulate.mjs'
import {parseSave,encodeSave} from '../src/core/save.ts'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const driver=process.argv.includes('firefox')?firefox:process.argv.includes('webkit')?webkit:chromium
const lang=process.argv.includes('en')?'en':'ru',strict=process.argv.includes('strict')
const start=Number(process.argv.find(arg=>arg.startsWith('start='))?.split('=')[1]??0)
assert(Number.isInteger(start)&&start>=0&&start<18)
const timeout=driver===webkit?180000:75000
const folder='qa/held-'+lang+(strict?'-strict':'')
await mkdir(folder,{recursive:true})
const ru='ёйцукенгшщзхъфывапролджэячсмитьбю'
const us="\x60qwertyuiop[]asdfghjkl;'zxcvbnm,."
const key=ch=>lang==='en'?ch:us[ru.indexOf(ch)]
const url=pathToFileURL(resolve('Vesperfall.html')).href
const saveKey='vesperfall.campaign.1'
const saves=[]
const {g}=simulate({lang,strict,spaces:strict,cpm:271,accuracy:.978,seed:8,retries:4,quiet:true,
  onKey(g,n){
    const t=g.r.text
    if(n!==' '&&g.book.lastWord(t)&&t.char+1===g.current.length){
      assert(!g.livingBoss)
      const raw=encodeSave(g)
      assert(parseSave(raw))
      saves[g.r.stage]=raw
    }
  }})
assert.equal(g.r.phase,'victory')
assert.equal(saves.filter(Boolean).length,18)
const browser=await driver.launch(driver===chromium?{args:['--disable-webgl']}:{}),errors=[]
const grab=p=>p.evaluate(k=>JSON.parse(localStorage[k]),saveKey)
const done=[]
try{
  for(const [stage,raw] of saves.entries()){
    if(stage<start)continue
    if(process.argv.includes('short')&&![0,1,2,5,11,17].includes(stage))continue
    const saved=JSON.parse(raw),original=saved.run.stats
    const final=key(parseSave(raw).expected)
    const page=await browser.newPage({offline:driver!==webkit,viewport:{width:1172,height:720}})
    // Playwright's WebKit offline flag can also block the file: URL itself.
    if(driver===webkit)await page.route(/^https?:/,route=>{
      errors.push('Unexpected request '+route.request().url().slice(0,120))
      return route.abort('internetdisconnected')
    })
    page.setDefaultTimeout(timeout)
    page.on('pageerror',err=>errors.push(err.message.slice(0,200)))
    await page.addInitScript(({k,s})=>{
      if(!localStorage[k])localStorage.setItem(k,s)
      const r=JSON.parse(localStorage[k]).run
      window.atLoad=[r.phase,r.stage,r.stats.chars]
      // The load event may fire after a short caption has already closed.
      // Observe the actual class change from the first rendered frame.
      const probe=new MutationObserver(()=>{
        if(document.querySelector('#game[data-ready].cutscene')){
          window.resumedCaption=true
          probe.disconnect()
        }
      })
      probe.observe(document,{subtree:true,attributes:true,attributeFilter:['class','data-ready']})
    },{k:saveKey,s:raw})
    const loading=Date.now()
    await page.goto(url,{timeout,waitUntil:'domcontentloaded'})
    // The saved pause menu exists underneath the loading screen before
    // the renderer is ready to accept the first key.
    await page.waitForSelector('#game[data-ready] .veil.pause')
    const bootMs=Date.now()-loading
    const kb=page.keyboard
    await kb.press('Escape')
    await page.waitForSelector('#endpoint:not([hidden])')
    assert((await page.locator('#endpoint').textContent()).trim())
    await kb.press(final)
    await kb.down('Space')
    await kb.type('asdfghjkl')
    await page.waitForSelector('#game.cutscene',{state:'attached'})
    for(let i=0;i<5;i++)await kb.down('Space')
    await kb.up('Space')
    await kb.press('Escape')
    await page.waitForSelector('.veil.pause')
    const still=await grab(page)
    assert.equal(still.run.phase,'clear')
    assert.equal(still.run.stage,stage)
    assert.equal(still.run.stats.chars,original.chars+1)
    assert.equal(still.run.stats.errors,original.errors)
    assert.equal(still.legacy.cleared,stage)
    const read=still.legacy.folio[stage]
    assert.equal(read,parseSave(raw).book.source.flat().length)
    assert(parseSave(JSON.stringify(still)))
    const reloading=Date.now()
    await page.reload({timeout,waitUntil:'domcontentloaded'})
    assert.deepEqual(await page.evaluate(()=>window.atLoad),['clear',stage,original.chars+1])
    await page.waitForFunction(()=>window.resumedCaption)
    const reloadMs=Date.now()-reloading
    if(await page.locator('#game.cutscene').count())await kb.press('Enter')
    const result=stage===17?'victory':stage%3===1?'ready':'loot'
    if(result!=='ready'){
      await page.waitForSelector('.veil.'+result)
      await page.waitForTimeout(330)
      await kb.type('neverchoose')
      await kb.press('Space')
      assert.equal(await page.locator('.veil.'+result).count(),1)
      const reward=await grab(page)
      assert.equal(reward.run.phase,result)
      assert.equal(reward.legacy.cleared,stage+1)
      assert.equal(reward.legacy.wins,stage===17?1:0)
      assert.equal(reward.run.stats.chars,original.chars+1)
      if(result==='loot')await kb.press('1')
    }
    const after=stage===17?'victory':'ready'
    await page.waitForFunction(([k,phase])=>JSON.parse(localStorage[k]).run.phase===phase,[saveKey,after])
    const next=await grab(page)
    assert.equal(next.run.stage,Math.min(17,stage+1))
    assert.equal(next.legacy.folio[stage],read)
    assert.equal(next.legacy.opened,Math.floor((stage+1)/3))
    assert.equal(next.run.stats.chars,original.chars+1)
    assert.equal(next.run.stats.errors,original.errors)
    if(stage!==17){
      await kb.press('Space')
      await page.waitForSelector('.cursor')
      await page.waitForTimeout(120)
      const current=parseSave(JSON.stringify(next))
      assert.equal((await page.locator('.cursor').textContent()).toLowerCase(),current.expected)
      await kb.press(key(current.expected))
      await kb.press('Escape')
      await page.waitForSelector('.veil.pause')
      const first=await grab(page)
      assert.equal(first.run.phase,'fight')
      assert.equal(first.run.stats.chars,original.chars+2)
      assert.equal(first.run.stats.errors,original.errors)
    }
    done.push({stage,chars:original.chars,read,result,bootMs,reloadMs})
    console.log(lang,driver.name(),stage,result,'ok',bootMs,reloadMs)
    await page.close()
  }
  assert.deepEqual(errors,[])
  await writeFile(folder+'/'+driver.name()+(start?'-'+start:'')+'.json',JSON.stringify({done,errors}))
}catch(err){
  for(const ctx of browser.contexts())for(const p of ctx.pages()){
    await p.screenshot({path:folder+'/'+driver.name()+'-failure.png'}).catch(()=>{})
    console.error(await p.evaluate(k=>{
      const r=JSON.parse(localStorage[k]).run
      return {atLoad:window.atLoad,caption:!!window.resumedCaption,stage:r.stage,phase:r.phase,chars:r.stats.chars}
    },saveKey).catch(()=>null),errors)
  }
  throw err
}finally{await browser.close()}