/** Extract existing takes for players that lack a Web Audio mixer. No synthesis. */
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

const folder=resolve('public/audio')
const bank=JSON.parse(await readFile(resolve(folder,'cues.json'),'utf8'))
let n=0
for(const [name,takes] of Object.entries(bank.takes)){
  const chosen=name==='boss'?takes:[takes[0]]
  for (const [i,[start,count]] of chosen.entries()){
    const output=resolve(folder,'sfx-'+name+(name==='boss'?'-'+i:'')+'.mp3')
    const trim='atrim=start_sample='+start+':end_sample='+(start+count)+',asetpts=PTS-STARTPTS'
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y','-i',resolve(folder,'cues.flac'),
       '-af',trim,'-map_metadata','-1','-c:a','libmp3lame','-b:a','112k',output],{windowsHide:true})
    n++
  }
}
console.log(n,'MP3 clips extracted from the existing effects bank')
