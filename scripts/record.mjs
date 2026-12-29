/** Capture only an offline Chromium tab. Every excerpt starts at a save
 * reached with the game engine. Images come from CDP, audio from the final
 * Web Audio bus. No desktop capture, UI replacement or change to game time.
 */
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {writeFile,mkdir} from 'node:fs/promises'
import {once} from 'node:events'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
import {encodeSave,parseSave,SAVE_KEY} from '../src/core/save.ts'
import {simulate} from './simulate.mjs'
import {clips} from './reel.mjs'

const folder=resolve('qa/reel')
await mkdir(folder,{recursive:true})
const url=pathToFileURL(resolve('Vesperfall.html')).href
const selection=process.argv.slice(2).filter(s=>!s.startsWith('--'))
const scenes=clips.filter(s=>!selection.length||selection.includes(s.id))
assert(scenes.length)
const starts=new Map()
function keep(g){
  const r=g.r
  if(r.phase==='fallen'||r.phase==='victory'||r.phase==='clear')return
  for(const s of scenes){
    if(starts.has(s.id)||r.stage!==s.stage)continue
    if(s.loot?r.phase!=='loot':s.line?r.phase!=='fight'||g.book.line(r.text).number!==s.line||r.text.word||r.text.char:r.phase!=='ready')continue
    const raw=encodeSave(g)
    assert(parseSave(raw),'invalid save at '+s.id)
    starts.set(s.id,raw)
  }
}
simulate({lang:'ru',strategy:'balanced',gear:'first',difficulty:'normal',cpm:360,accuracy:.978,seed:1706,
  retries:3,spaces:false,quiet:true,onStage:keep,onTick:g=>{if(g.r.phase==='loot')keep(g)},onKey:keep})
for(const s of scenes)assert(starts.has(s.id),'unreached clip '+s.id)

const native="\x60qwertyuiop[]asdfghjkl;'zxcvbnm,."
const ru='ёйцукенгшщзхъфывапролджэячсмитьбю'
const graphics=process.argv.includes('--cpu')?['--disable-webgl']:process.argv.includes('--gpu')?
  ['--enable-gpu',...(process.platform==='win32'?['--use-angle=d3d11']:[])]:['--enable-unsafe-swiftshader']
const browser=await chromium.launch({args:graphics})
async function capture(clip){
  const frames=[],errors=[]
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:true,deviceScaleFactor:1})
  page.on('pageerror',err=>errors.push(err.message.slice(0,200)))
  await page.addInitScript(({key,raw})=>{
    localStorage.setItem(key,raw)
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(destination,...args){
      const result=connect.call(this,destination,...args)
      if(!window.tap && this.context.destination===destination){
        window.tap=this.context.createMediaStreamDestination()
        connect.call(this,tap)
      }
      return result
    }
    const chunks=[]
    window.beginCapture=()=>{
      const recorder=window.recorder=new MediaRecorder(tap.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000})
      recorder.ondataavailable=ev=>chunks.push(ev.data)
      window.clockTime=()=>performance.timeOrigin+performance.now()
      window.captured=new Promise(resolve=>{
        recorder.onstop=()=>{
          const read=new FileReader()
          read.onload=()=>resolve(read.result.split(',')[1])
          read.readAsDataURL(new Blob(chunks))
        }
      })
      const start=clockTime()
      recorder.start(500)
      return start
    }
  },{key:SAVE_KEY,raw:starts.get(clip.id)})
  await page.goto(url)
  await page.waitForSelector('#game[data-ready]')
  await page.keyboard.press('Shift')
  if(await page.locator('.veil.pause').count())await page.keyboard.press('Escape')
  await page.waitForFunction(()=>window.tap?.context.state==='running')
  if(clip.loot)await page.waitForSelector('.veil.loot')
  await page.waitForTimeout(730)
  const session=await page.context().newCDPSession(page)
  session.on('Page.screencastFrame',({data,metadata,sessionId})=>{
    void session.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
    const t=metadata.timestamp*1000
    if(!Number.isFinite(t)||frames.length&&t-frames.at(-1).t<11)return
    frames.push({t,jpg:Buffer.from(data,'base64')})
  })
  await session.send('Page.startScreencast',{format:'jpeg',quality:96,maxWidth:1280,maxHeight:720,everyNthFrame:1})
  await page.waitForTimeout(210)
  if(clip.loot){
    await page.keyboard.press('1')
    await page.waitForSelector('#game.changing')
    await page.waitForTimeout(145)
  }
  const start=await page.evaluate(()=>beginCapture())
  const began=performance.now()
  if(clip.loot)await page.waitForSelector('#game:not(.changing) #hud.ready')
  await page.waitForTimeout(clip.lead??310)
  let n=0,due=performance.now()
  while(performance.now()-began<clip.seconds*1000){
    const state=await page.evaluate(()=>({
      next:document.querySelector('.cursor')?.textContent.toLowerCase(),
      modal:document.querySelector('.veil')?.className,
      sealed:document.querySelector('#hud').classList.contains('clearing')
    }))
    if(clip.plate && (state.sealed||state.modal)){
      await page.waitForSelector('.veil.loot')
      await page.waitForTimeout(2130)
      break
    }
    assert(!state.modal&&!state.sealed,JSON.stringify(state))
    const index=ru.indexOf(state.next)
    assert(index>=0,JSON.stringify(state))
    await page.keyboard.press(native[index])
    n++
    due=Math.max(due,performance.now()-65)+clip.ms*(1+Math.sin(n*5.19)*.14)
    await page.waitForTimeout(Math.max(8,due-performance.now()))
  }
  if(clip.plate)assert(await page.locator('.veil.loot').count())
  const end=await page.evaluate(()=>{const end=clockTime();recorder.stop();return end})
  await session.send('Page.stopScreencast')
  const base64=await page.evaluate(()=>captured)
  await page.close()
  const audio=resolve(folder,clip.id+'.webm')
  await writeFile(audio,Buffer.from(base64,'base64'))
  const duration=(end-start)/1000
  const framesInRange=frames.filter(f=>f.t>=start&&f.t<=end)
  const gaps=framesInRange.slice(1).map((f,i)=>Math.round(f.t-framesInRange[i].t))
  const take={id:clip.id,start,end,duration,frames:framesInRange.length,
    maxGap:Math.max(...gaps),gapsOver95:gaps.filter(d=>d>95).length,graphics,
    fps:Math.round(framesInRange.length/duration),first:Math.round(frames[0].t-start),last:Math.round(frames.at(-1).t-end),
    letters:n,errors}
  assert.deepEqual(errors,[])
  assert(take.frames>30 && frames[0].t-start<260)
  return encode(clip,frames,audio,take)
}
async function encode(clip,frames,audio,take){
  const out=resolve(folder,clip.id+'.mp4')
  const fps=30
  const time=take.duration
  // A streaming WebM has no container duration. Read the end of the last packet.
  const packets=execFileSync('ffprobe',['-v','error','-show_entries','packet=pts_time,duration_time','-of','csv=p=0',audio],{windowsHide:true,encoding:'utf8'})
  const audioTime=packets.trim().split(/\r?\n/).at(-1).split(',').map(Number).reduce((a,b)=>a+b)
  take.audioTime=audioTime
  assert(Math.abs(audioTime-time)<1.5)
  const seconds=Math.floor(Math.min(audioTime,time)*fps)/fps
  take.encoded=seconds
  const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),
    '-c:v','mjpeg','-i','pipe:0','-i',audio,'-map','0:v','-map','1:a',
    '-t',String(seconds),'-vf','scale=iw:ih:in_range=pc:out_range=tv,format=yuv420p',
    '-c:v','libx264','-preset','fast','-threads','3','-crf','15','-c:a','aac','-b:a','192k','-movflags','+faststart',out],
    {windowsHide:true,stdio:['pipe','ignore','inherit']})
  const closed=once(encoder,'close')
  let cursor=0,last=-1,dupes=0
  for(let f=0;f<seconds*fps;f++){
    const t=take.start+f*1000/fps
    while(cursor+1<frames.length && (frames[cursor+1].t+frames[cursor].t)/2<=t)cursor++
    if(last===cursor)dupes++
    last=cursor
    if(!encoder.stdin.write(frames[cursor].jpg))await once(encoder.stdin,'drain')
  }
  encoder.stdin.end()
  assert.equal((await closed)[0],0)
  take.dupes=dupes
  console.log(clip.id,seconds.toFixed(2)+'s',take.fps+'fps',take.letters+' keys',dupes+' repeated frames')
  await writeFile(resolve(folder,clip.id+'.json'),JSON.stringify(take,null,2))
}
try {
  for(const s of scenes)await capture(s)
}finally{
  await browser.close()
}
