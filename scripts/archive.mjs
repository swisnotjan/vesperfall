import {execFileSync} from 'node:child_process'
import {stat,access,rename,rm,readdir} from 'node:fs/promises'
import path from 'node:path'

async function pack(name,cwd,entries){
  const output=path.resolve('Vesperfall-'+name+'.zip')
  const tmp=path.resolve('Vesperfall-'+name+'.'+process.pid+'.zip')
  try {
    const cmd=process.platform==='win32'?'tar.exe':'zip'
    // Keep the Unicode project path in cwd, with only ASCII names on argv.
    const file=path.relative(cwd,tmp)
    const args=process.platform==='win32'?['-a','-cf',file]:['-q','-r',file]
    execFileSync(cmd,args.concat(entries),{cwd,windowsHide:true})
    const bytes=(await stat(tmp)).size
    await rename(tmp,output)
    console.log(path.basename(output)+' · '+(bytes/1048576).toFixed(2)+' MiB')
  }finally{
    await rm(tmp,{force:true})
  }
}

const dist=path.resolve('dist')
for(const part of ['index.html','CREDITS.txt','actors/actors.png','actors/cast.png','audio/cues.flac','world/evocations.png','ui/plate-5.webp'])await access(path.join(dist,part))
await pack('web',dist,['.'])

// Most desktop browsers only need the HTML. Some offline web views without
// Web Audio can stream a local MP3 but reject a blob containing the same song.
const mp3s=(await readdir('public/audio')).filter(name=>name.endsWith('.mp3')).sort()
if(mp3s.length<13)throw Error('Missing local audio tracks')
await pack('offline',process.cwd(),['Vesperfall.html',...mp3s.map(name=>'public/audio/'+name)])
