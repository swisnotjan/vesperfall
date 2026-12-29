import {execFileSync} from 'node:child_process'
import {stat,access,rename,rm} from 'node:fs/promises'
import path from 'node:path'

const dist=path.resolve('dist')
for(const part of ['index.html','CREDITS.txt','actors/actors.png','audio/cues.flac','world/evocations.png'])await access(path.join(dist,part))
const output=path.resolve('Vesperfall-web.zip')
const tmp=path.resolve('Vesperfall-web.'+process.pid+'.zip')
try {
  const cmd=process.platform==='win32'?'tar.exe':'zip'
  // Windows bsdtar converts its arguments through the system code page.
  // Keep the Unicode project path in cwd, with only ASCII names on argv.
  const file=path.relative(dist,tmp)
  const args=process.platform==='win32'?['-a','-cf',file,'.']:['-q','-r',file,'.']
  execFileSync(cmd,args,{cwd:dist,windowsHide:true})
  const bytes=(await stat(tmp)).size
  await rename(tmp,output)
  console.log('Vesperfall-web.zip · '+(bytes/1048576).toFixed(2)+' MiB')
}finally{
  await rm(tmp,{force:true})
}
