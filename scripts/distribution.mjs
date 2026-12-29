/** Validate the production pack at a nested URL and the portable file in isolation. */
import assert from 'node:assert/strict'
import { chromium,firefox } from 'playwright'
import { basename,resolve,relative } from 'node:path'
import { readFile,mkdir,copyFile,writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { default as sharp } from 'sharp'

const here=resolve('qa/distribution')
await mkdir(here,{recursive:true})
const dist=resolve(process.argv[2]||'dist')
const root='https://stone.test/games/vesper/'
const filename='Vesperfall.html'
const offline=resolve(here,filename)
await copyFile(filename,offline)
const prodFile=await readFile(offline,'utf8')
assert(!prodFile.includes('import.meta.env.DEV'))
assert(prodFile.includes('window.__VESPER_FILES__='))
const reports=[]
const run=async(type,pack,cpu,storage=false)=>{
 const standalone=pack==='portable'
 const name=type.name()+'-'+pack+(cpu?'-canvas':'')+(storage?'-restricted':'')
 const b=await type.launch(type===chromium?{args:cpu?['--disable-webgl']:['--enable-unsafe-swiftshader']}:{} )
 try{
  const page=await b.newPage({viewport:{width:1152,height:648},deviceScaleFactor:1.25,offline:standalone})
  const errors=[],offsite=[],seen=new Set()
  page.on('pageerror',err=>errors.push(err.message.slice(0,200)))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))})
  page.on('request',req=>{
    const url=req.url()
    if(url.startsWith('http')&&(standalone||!url.startsWith(root)))offsite.push(url.slice(0,160))
    if(url.startsWith('file:')&&!url.endsWith(filename))offsite.push(url.slice(0,160))
    if(!url.startsWith('data:'))seen.add(url)
  })
  if(storage) await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Storage disabled','SecurityError')}}))
  await page.addInitScript(()=>{
    window.decoded=0;window.keys=0
    const load=AudioContext.prototype.decodeAudioData
    AudioContext.prototype.decodeAudioData=async function(...args) {
      const buf=await load.apply(this,args); window.decoded++;return buf
    }
    const play=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args) {window.keys++;return play.apply(this,args)}
  })
  if(!standalone) await page.route(root+'**',async r=>{
    const name=new URL(r.request().url()).pathname.slice(new URL(root).pathname.length)
    const file=resolve(dist,decodeURIComponent(name||'index.html'))
    if(relative(dist,file).startsWith('..'))return r.abort()
    return r.fulfill({path:file})
  })
  const start=Date.now()
  await page.goto(standalone?pathToFileURL(offline).href:root+'?test',{timeout:30000})
  await page.waitForSelector('#game[data-ready]',{timeout:18000})
  const ready=Date.now()-start
  await page.waitForTimeout(510)
  const status=await page.evaluate(()=>({
    renderer:document.querySelector('#world').dataset.renderer,
    dev:'lab' in window,
    font:document.fonts.check('32px Pixellari'),
    cursor:document.querySelector('.cursor').textContent,
    width:document.querySelector('canvas').width,height:document.querySelector('canvas').height,
    input:getComputedStyle(document.getElementById('sentence')).fontFamily
  }))
  assert(!status.dev)
  assert(status.font && status.input.includes('Pixellari'))
  assert.equal(status.cursor,'м')
  if(cpu)assert.equal(status.renderer,'canvas')
  const pic=async suffix=>{
    const png=await page.screenshot({path:resolve(here,name+'-'+suffix+'.png')})
    const meta=await sharp(png).stats()
    assert(meta.channels.some(c=>c.stdev>24),'empty image '+name+' '+suffix)
  }
  await pic('initial')
  await page.keyboard.type('vjq vtx gjvybn ',{delay:155})
  await pic('combat')
  await page.waitForFunction(()=>window.keys>=12 && window.decoded>=3,null,{timeout:8500})
  assert.equal(await page.locator('#streak').textContent(),'3')
  if(storage) {
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#warn:not([hidden])')
    await page.click('#btn-lang')
    assert((await page.locator('#warn').textContent()).includes('Storage unavailable'))
  }
  if(!storage && !cpu && type===chromium){
    const lost=await page.evaluate(()=>{
      const cvs=document.querySelector('canvas')
      const gl=cvs.getContext('webgl')||cvs.getContext('webgl2')
      window.contextGuard=gl?.getExtension('WEBGL_lose_context')
      if(!window.contextGuard)return false
      contextGuard.loseContext()
      return true
    })
    if(lost) {
      await page.waitForSelector('.veil.pause')
      await page.waitForTimeout(370)
      await page.evaluate(()=>contextGuard.restoreContext())
      await page.waitForTimeout(670)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(410)
      await pic('restored')
      await page.keyboard.type('gthdsq ',{delay:137})
      assert.equal(await page.locator('#streak').textContent(),'4')
    }
  }
  const metrics={name,ready,requests:seen.size,...status,...await page.evaluate(()=>({sounds:window.keys,decoded:window.decoded}))}
  console.log(name,ready+'ms',status.renderer,metrics.sounds,'sound triggers',offsite.length,'external requests',errors.length,'errors')
  reports.push(metrics)
  assert.deepEqual(offsite,[])
  assert.deepEqual(errors,[])
 }finally{await b.close()}
}
for (const type of [chromium,firefox]) {
 await run(type,'web',false)
 await run(type,'portable',false)
}
await run(chromium,'portable',true)
await run(chromium,'web',true,true)
await writeFile(resolve(here,'report.json'),JSON.stringify(reports,null,2))
