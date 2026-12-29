import { chromium,webkit } from 'playwright'
import { createServer } from 'vite'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

const standalone=process.argv.includes('file')
const vite=standalone?null:await createServer({server:{port:0,host:'127.0.0.1'},logLevel:'error'})
await vite?.listen()
const url=standalone?pathToFileURL(resolve('Vesperfall.html')).href:vite.resolvedUrls.local[0]+'?test'
async function check(type) {
 const b=await type.launch({headless:true})
 try {
  const page=await b.newPage({viewport:{width:1136,height:672}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,120)))
  await page.addInitScript(()=>{
    Object.defineProperty(window,'AudioContext',{value:undefined,configurable:true})
    const start=HTMLMediaElement.prototype.play
    window.elements=new Set()
    HTMLMediaElement.prototype.play=function(...args){
      window.elements.add(this)
      return start.apply(this,args)
    }
  })
  const info=()=>page.evaluate(()=>Array.from(window.elements).map(el=>({
    source:el.src.slice(-36),time:+el.currentTime.toFixed(2),duration:el.duration,ready:el.readyState,paused:el.paused,loop:el.loop,err:el.error?.code
  })))
  try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000})
    await page.waitForSelector('#game[data-ready]',{timeout:30000})
    await page.keyboard.type('vjq vt',{delay:285})
    // On Windows WebKit currentTime can start ticking while the local file
    // fallback is still buffering. Require decoded frames from both loops
    // and a one-shot, independently of the speed of the test machine.
    await page.waitForFunction(()=>{
      const playing=[...window.elements].filter(a=>a.readyState>=2 && a.currentTime>0)
      return playing.filter(a=>a.loop&&a.currentTime>.25).length===2 && playing.some(a=>!a.loop)
    },null,{timeout:20000})
    const played=await info()
    console.log(type.name(),standalone?'file':'site',played.length,'HTML media sources, loops',played.filter(t=>t.loop).map(t=>[t.source,t.time,t.duration]))
    assert(played.some(t=>!t.loop && t.time>0 && t.ready>=2))
    await page.keyboard.press('Escape')
    await page.waitForTimeout(140)
    assert((await info()).filter(t=>t.loop).every(t=>t.paused))
    await page.keyboard.press('Escape')
    await page.waitForTimeout(210)
    assert((await info()).filter(t=>t.loop).every(t=>!t.paused))
    await page.click('#btn-sound')
    assert((await info()).filter(t=>t.loop).every(t=>t.paused))
    await page.click('#btn-sound')
    if(!standalone) {
      await page.evaluate(()=>window.lab.game.enter(10,true))
      await page.keyboard.press('n')
      await page.waitForFunction(()=>[...window.elements].some(a=>a.src.endsWith('forge.mp3')&&a.currentTime>0))
    }
    assert.deepEqual(errors,[])
    console.log(type.name(),'fallback playback, pause, unpause, mute, effects passed')
  }catch(e){
    console.log(type.name(),'Errors',errors,await info().then(xs=>xs.slice(0,4)))
    throw e
  }
 }finally{await b.close()}
}
try{
 if(!process.argv.includes('--webkit'))await check(chromium)
 await check(webkit)
}finally{await vite?.close()}
