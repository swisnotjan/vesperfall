/** Record only the game tab in a fresh, offline Chromium profile.
 * Feed the final, post-limiter music and effects to MediaRecorder and pair them
 * with the same page's presentation timestamps. No system audio or desktop input.
 */
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {writeFile,mkdir} from 'node:fs/promises'
import {once} from 'node:events'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
const folder=resolve('qa/capture'+(process.argv.includes('second')?'-second':''))
await mkdir(folder,{recursive:true})
const aim=+process.argv[2]||166
const out=resolve(folder,'chapter.mp4')
const audio=resolve(folder,'master.webm')
const url=pathToFileURL(resolve('Vesperfall.html')).href
const frames=[],events=[],errors=[]
let take
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:true,deviceScaleFactor:1})
  page.on('pageerror',err=>errors.push(err.message.slice(0,200)))
  await page.addInitScript(()=>{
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
  })
  await page.goto(url)
  await page.waitForSelector('#game[data-ready]')
  await page.mouse.click(51,385)
  await page.waitForFunction(()=>window.tap?.context.state==='running')
  await page.waitForTimeout(430)
  const session=await page.context().newCDPSession(page)
  session.on('Page.screencastFrame',({data,metadata,sessionId})=>{
    void session.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
    const t=metadata.timestamp*1000
    if(!Number.isFinite(t) || frames.length && t-frames.at(-1).t<11) return
    frames.push({t,jpg:Buffer.from(data,'base64')})
  })
  await session.send('Page.startScreencast',{format:'jpeg',quality:93,maxWidth:1280,maxHeight:720,everyNthFrame:1})
  await page.waitForTimeout(210)
  const start=await page.evaluate(()=>beginCapture())
  const wall=performance.now()
  const record=type=>events.push({type,at:+((performance.now()-wall)/1000).toFixed(2)})
  record('start')
  await page.waitForTimeout(1350)
  const native="\u0060qwertyuiop[]asdfghjkl;'zxcvbnm,."
  const ru='ёйцукенгшщзхъфывапролджэячсмитьбю'
  const marks=new Set()
  let n=0,loot=0,stage=-1,due=performance.now()
  for(;performance.now()-wall<Math.max(260000,aim*1910);){
    const f=await page.evaluate(()=>{
      const $=s=>document.querySelector(s)
      const state=JSON.parse(localStorage.getItem('vesperfall.save.2'))?.run
      return {modal:$('.veil')?.className.split(' ')[1],clear:$('#hud').classList.contains('clearing'),
        next:$('.cursor')?.textContent,
        stage:state?.stage||0,passage:state?.text.scene||0,
        endpoint:!!$('#endpoint:not([hidden])')}
    })
    for (const mark of [f.endpoint && 'ending '+f.stage,f.stage===1 && f.passage && 'crossing '+f.passage]){
      if(mark && !marks.has(mark)){marks.add(mark);record(mark)}
    }
    if(f.stage!==stage){
      stage=f.stage
      record('stage '+stage)
      if(stage>0){
        await page.waitForTimeout(stage===2?1170:760)
        due=performance.now()
      }
    }
    if(f.modal==='loot'){
      record('loot '+(++loot))
      await page.waitForTimeout(loot===1?2380:2900)
      if(loot===2)break
      await page.keyboard.press('2')
      continue
    }
    if(f.clear) { await page.waitForTimeout(55);continue }
    assert(!f.modal,f.modal)
    const index=ru.indexOf(f.next)
    assert(index>=0,JSON.stringify(f))
    await page.keyboard.press(native[index])
    n++
    due=Math.max(due,performance.now()-70)+aim*(1+Math.sin(n*5.19)*.155)
    await page.waitForTimeout(Math.max(8,due-performance.now()))
  }
  const end=await page.evaluate(()=>{const end=clockTime();recorder.stop();return end})
  await session.send('Page.stopScreencast')
  const base64=await page.evaluate(()=>captured)
  await writeFile(audio,Buffer.from(base64,'base64'))
  const duration=(end-start)/1000
  const framesInRange=frames.filter(f=>f.t>=start&&f.t<=end)
  take={start,end,duration,frames:framesInRange.length,
    fps:Math.round(framesInRange.length/duration),first:Math.round(frames[0].t-start),last:Math.round(frames.at(-1).t-end),
    letters:n,events,errors}
  console.log(take)
  assert.equal(loot,2)
  assert.equal(errors.length,0)
  assert(take.frames>300 && Math.abs(take.first)<1200 && Math.abs(take.last)<1200)
} finally { await browser.close() }
const fps=30
const time=take.duration
// A streaming WebM has no container duration. Read the end of the last packet.
const packets=execFileSync('ffprobe',['-v','error','-show_entries','packet=pts_time,duration_time','-of','csv=p=0',audio],{windowsHide:true,encoding:'utf8'})
const audioTime=packets.trim().split(/\r?\n/).at(-1).split(',').map(Number).reduce((a,b)=>a+b)
console.log('audio',audioTime,'video',time)
take.audioTime=audioTime
assert(Math.abs(audioTime-time)<1.5)
const seconds=Math.min(audioTime,time)
const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),
  '-c:v','mjpeg','-i','pipe:0','-i',audio,'-map','0:v','-map','1:a',
  '-t',String(seconds),'-vf','scale=iw:ih:in_range=pc:out_range=tv,format=yuv420p,fade=in:d=0.36,fade=out:st='+(seconds-.5)+':d=0.5',
  '-af','afade=in:d=0.28,afade=out:st='+(seconds-.65)+':d=0.65',
  '-c:v','libx264','-preset','fast','-threads','4','-crf','20','-c:a','aac','-b:a','192k','-movflags','+faststart',out],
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
console.log('Saved',out,'duplicates',dupes)
await writeFile(resolve(folder,'report.json'),JSON.stringify(take,null,2))
