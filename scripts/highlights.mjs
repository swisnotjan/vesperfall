/** Cut the real-time in-game excerpts. All sounds are from the captured browser tab. */
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {clips} from './reel.mjs'

const dir=resolve('qa/reel')
const target=resolve('docs/gameplay.mp4')
const args=['-hide_banner','-loglevel','error','-y','-filter_complex_threads','3']
const filters=[]
let total=0
const timeline=[]
for(const [i,clip] of clips.entries()){
  const info=JSON.parse(await readFile(resolve(dir,clip.id+'.json'),'utf8'))
  assert.equal(info.id,clip.id)
  assert(info.encoded>3 && info.letters>=14 && info.errors.length===0)
  args.push('-threads','2','-i',resolve(dir,clip.id+'.mp4'))
  const t=info.encoded
  const gap=clip.loot?.27:i===4||i===7?.2:.4
  filters.push('['+i+':v]trim=duration='+t+',fps=30,settb=AVTB,setpts=PTS-STARTPTS,setsar=1,format=yuv444p'+
    (i===0?',fade=in:d=.46':'')+'[v'+i+']')
  filters.push('['+i+':a]atrim=duration='+t+',aresample=48000,asetpts=PTS-STARTPTS'+
    (i===0?',afade=in:d=.3':'')+'[a'+i+']')
  if(i){
    const from=i===1?'0':'x'+(i-1)
    filters.push('[v'+from+'][v'+i+']xfade=transition='+(i===1||clip.loot?'fadeblack':'fade')+':duration='+gap+':offset='+(total-gap).toFixed(5)+'[vx'+i+']')
    filters.push('[a'+from+'][a'+i+']acrossfade=d='+gap+':c1=qsin:c2=qsin[ax'+i+']')
    total-=gap
  }
  timeline.push({id:clip.id,at:+total.toFixed(3),fps:info.fps,keys:info.letters})
  total+=t
}
const last=clips.length-1
filters.push('[vx'+last+']fade=out:st='+(total-.88).toFixed(5)+':d=.79,format=yuv420p[v]')
filters.push('[ax'+last+']afade=out:st='+(total-1.08).toFixed(5)+':d=1[a]')
await mkdir('docs',{recursive:true})
args.push('-filter_complex',filters.join(';').replace(/:d=\./g,':d=0.'),'-map','[v]','-map','[a]','-c:v','libx264','-preset','medium','-crf','18','-threads','4','-c:a','aac','-b:a','192k','-movflags','+faststart',target)
execFileSync('ffmpeg',args,{windowsHide:true,stdio:'inherit'})
const metadata=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,avg_frame_rate,duration,width,height','-of','json',target],{encoding:'utf8',windowsHide:true}))
const [picture,mix]=metadata.streams
assert(picture.width===1280 && picture.height===720 && picture.codec_name==='h264')
assert(mix.codec_name==='aac' && Math.abs(+picture.duration-mix.duration)<.20)
assert(Math.abs(+picture.duration-total)<.2)
await writeFile(resolve(dir,'cuts.json'),JSON.stringify({timeline,metadata},null,2))
console.log(target,metadata)
