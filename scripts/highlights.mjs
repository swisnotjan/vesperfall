/** Cut excerpts from the actual game tab. Preserve wall time and mixer output. */
import { readFile,writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const folder=resolve('qa/capture'+(process.argv.includes('second')?'-second':''))
const shot=JSON.parse(await readFile(resolve(folder,'report.json'),'utf8'))
const at=type=>shot.events.find(e=>e.type===type)?.at
const hall=at('loot 1'),bridge=at('stage 1'),boss=at('stage 2'),victory=at('loot 2')
assert.ok(10<hall && hall<bridge && bridge<boss && boss<victory)
const round=t=>Math.round(t*30)/30
const scenes=[[0,10.6],[(at('ending 0')??hall-9.2)-1.4,hall+1.85]]
const bridgeMark=(at('ending 1')??boss-7.5)-1.3
if(boss-bridge>32){
  const last=Math.min((at('crossing 1')??bridge+15)+5.6,bridgeMark-.75)
  scenes.push([last-10.8,last])
}
if(victory-boss<18)scenes.push([bridgeMark,victory+1.9])
else scenes.push([bridgeMark,boss+1.15],[Math.min((at('ending 2')??victory-8)-1.4,victory-12.65),victory+1.9])
const files=[],filters=[],parts=[],cuts=[]
let run=0
for(const [i,[start,stop]] of scenes.entries()){
  const begin=round(start),end=round(Math.min(stop,shot.audioTime,shot.duration))
  assert.ok(end>begin && begin>=(i?scenes[i-1][1]:0))
  const length=end-begin
  cuts.push({at:+run.toFixed(2),begin,end})
  run+=length
  files.push('-ss',String(begin),'-t',String(length),'-threads','2','-i',resolve(folder,'chapter.mp4'))
  for (const track of ['v','a']){
    const letter=track==='v'?'':'a',prefix=letter+'fade=t='
    const fd=i===scenes.length-1?.48:.175
    const fades=(i?[prefix+'in:d=0.16']:[]).concat(prefix+'out:st='+(length-fd)+':d='+fd)
    const label='['+track+i+']'
    filters.push('['+i+':'+track+']'+letter+'setpts=PTS-STARTPTS,'+fades.join(',')+label)
    parts.push(label)
  }
}
const out=resolve(folder,'highlights.mp4')
filters.push(parts.join('')+'concat=n='+scenes.length+':v=1:a=1[shown][heard]')
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...files,'-filter_complex',filters.join(';'),
  '-map','[shown]','-map','[heard]','-c:v','libx264','-preset','fast','-threads','4','-pix_fmt','yuv420p',
  '-r','30','-crf','18','-c:a','aac','-b:a','192k','-movflags','+faststart',out],{windowsHide:true,stdio:'inherit'})
const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=duration,codec_name,width,height,channels,sample_rate,avg_frame_rate',
  '-of','json',out],{windowsHide:true,encoding:'utf8'}))
for(const stream of probe.streams)assert.ok(Math.abs(+stream.duration-run)<.14)
assert.deepEqual(probe.streams.map(s=>s.codec_name),['h264','aac'])
console.log({cuts,streams:probe.streams,duration:run})
await writeFile(resolve(folder,'cuts.json'),JSON.stringify({cuts,...probe},null,2))
