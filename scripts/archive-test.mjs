/** Compare each clean extraction with the exact source of the package. */
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdir,mkdtemp,readFile,readdir,writeFile} from 'node:fs/promises'
import path from 'node:path'

const root=path.resolve('qa')
await mkdir(root,{recursive:true})
const files=async dir=>{
  const list=[]
  for(const entry of await readdir(dir,{withFileTypes:true,recursive:true})){
    if(entry.isDirectory())continue
    assert(entry.isFile())
    list.push(path.relative(dir,path.join(entry.parentPath,entry.name)))
  }
  return list.sort()
}
async function inspect(kind,src,original){
  const archive='Vesperfall-'+kind+'.zip'
  const copy=await mkdtemp(path.join(root,'unpacked-'+kind+'-'))
  const windows=process.platform==='win32'
  const folder=path.relative(process.cwd(),copy)
  execFileSync(windows?'tar.exe':'unzip',windows?['-xf',archive,'-C',folder]:['-q',archive,'-d',folder],{windowsHide:true})
  assert.deepEqual(await files(copy),original)
  let bytes=0
  for(const file of original) {
    const packed=await readFile(path.join(copy,file))
    assert((await readFile(path.join(src,file))).equals(packed),'mismatch at '+file)
    bytes+=packed.length
    assert(!/mood\.mp4|pin\.html|\.env|\.map$|\.wav$|playwright/.test(file))
  }
  const report={archive,directory:folder,files:original.length,bytes,verified:true}
  await writeFile(path.join(root,kind==='web'?'archive.json':'offline.json'),JSON.stringify(report,null,2))
  console.log(report)
}

const dist=path.resolve('dist')
await inspect('web',dist,await files(dist))
const audio=path.join('public','audio')
const songs=(await files(audio)).filter(s=>s.endsWith('.mp3')).map(s=>path.join(audio,s))
await inspect('offline',process.cwd(),['Vesperfall.html',...songs].sort())
