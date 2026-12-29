/** Measure a single offline game with ordinary keyboard input. Run alone. */
import { chromium,firefox } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir,writeFile,readFile } from 'node:fs/promises'
import { performance } from 'node:perf_hooks'
import assert from 'node:assert/strict'
const url=pathToFileURL(resolve('Vesperfall.html')).href
const keys="\x60qwertyuiop[]asdfghjkl;'zxcvbnm,."
const ru='ёйцукенгшщзхъфывапролджэячсмитьбю'
const report=[]
const hardware=process.argv.includes('--gpu')
const bookmark=process.argv.find(v=>v.startsWith('save='))?.slice(5)
const saved=bookmark?JSON.parse(await readFile(bookmark,'utf8')):null
if(saved)assert(saved.options.lang==='ru'&&!saved.options.strict&&saved.run.phase==='ready')
const summarize=list=>{
  const sample=[...list].sort((a,b)=>a-b)
  return [sample.length,...[.50,.95,.99].map(q=>+sample[Math.floor(q*sample.length)].toFixed(2))]
}
async function inspect(driver,fallback=false){
  const graphics=fallback?['--disable-webgl']:hardware?
    ['--enable-gpu',...(process.platform==='win32'?['--use-angle=d3d11']:[])]:['--enable-unsafe-swiftshader']
  const launch=driver===chromium?{args:graphics}:{}
  const browser=await driver.launch(launch)
  const errors=[]
  try{
    const page=await browser.newPage({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:1})
    page.on('pageerror',err=>errors.push(err.message.slice(0,320)))
    if(saved)await page.addInitScript(raw=>localStorage.setItem('vesperfall.campaign.1',raw),JSON.stringify(saved))
    await page.goto(url,{timeout:75000})
    await page.waitForSelector('#game[data-ready]')
    const typeOne=async()=>{
      const index=ru.indexOf(await page.evaluate(()=>document.querySelector('.cursor')?.textContent.toLowerCase()))
      assert.ok(index>=0,'expected a playable letter')
      await page.keyboard.press(keys[index])
    }
    for(let i=0;i<20;i++){await typeOne();await page.waitForTimeout(137)}
    await page.evaluate(()=>{
      const stats=window.measure={frames:[],updates:[],raf:[]}
      let last=0,start
      const draw=t=>{
        if(last>0)stats.frames.push(t-last)
        last=t
        requestAnimationFrame(draw)
      }
      requestAnimationFrame(draw)
      window.addEventListener('keydown',e=>{if(e.key.length===1)start=performance.now()},true)
      const observer=new MutationObserver(()=>{
        if(start===undefined)return
        const at=start
        start=undefined
        stats.updates.push(performance.now()-at)
        requestAnimationFrame(()=>stats.raf.push(performance.now()-at))
      })
      observer.observe(document.querySelector('#sentence'),{childList:true})
    })
    let due=performance.now()
    const n=180
    for(let i=0;i<n;i++){
      await typeOne()
      due=Math.max(performance.now(),due)+117+Math.sin(i*3.822)*26
      await page.waitForTimeout(Math.max(4,due-performance.now()))
    }
    await page.waitForTimeout(340)
    const m=await page.evaluate(()=>({...window.measure,renderer:document.querySelector('#world').dataset.renderer}))
    await page.keyboard.press('Escape')
    const total=await page.evaluate(()=>JSON.parse(localStorage.getItem('vesperfall.campaign.1')).run.stats.chars)
    const chars=total-(saved?.run.stats.chars??0)
    const record={browser:driver.name(),renderer:m.renderer,graphics:launch.args,stage:saved?.run.stage??0,chars,frameMs:summarize(m.frames),caretMs:summarize(m.updates),
      rafAfterCaretMs:summarize(m.raf),over50:m.frames.filter(t=>t>50).length,over100:m.frames.filter(t=>t>100).length,
      fps:+(1000*m.frames.length/m.frames.reduce((a,b)=>a+b,0)).toFixed(1),errors}
    report.push(record)
    console.log(JSON.stringify(record))
    assert.equal(chars,n+20)
    assert.equal(m.updates.length,n)
    assert.equal(m.raf.length,n)
    assert.deepEqual(errors,[])
    if(fallback)assert.equal(m.renderer,'canvas')
  }finally{await browser.close()}
}
await inspect(chromium)
if(!hardware){
  await inspect(firefox)
  await inspect(chromium,true)
}
await mkdir('qa',{recursive:true})
const label=(hardware?'-gpu':'')+(saved?'-'+saved.run.stage:'')
await writeFile('qa/frametime'+label+'.json',JSON.stringify(report,null,2))
