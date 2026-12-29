/** Compare a clean extraction of the packaged static site with the release tree. */
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdir,mkdtemp,readFile,readdir,writeFile} from 'node:fs/promises'
import path from 'node:path'

const archive='Vesperfall-web.zip'
const root=path.resolve('qa')
await mkdir(root,{recursive:true})
const copy=await mkdtemp(path.join(root,'unpacked-'))
const windows=process.platform==='win32'
const command=windows?'tar.exe':'unzip'
const folder=path.relative(process.cwd(),copy)
execFileSync(command,windows?['-xf',archive,'-C',folder]:['-q',archive,'-d',folder],{windowsHide:true})
const files=async dir=>{
  const list=[]
  for(const entry of await readdir(dir,{withFileTypes:true,recursive:true})){
    if(entry.isDirectory())continue
    assert(entry.isFile())
    list.push(path.relative(dir,path.join(entry.parentPath,entry.name)))
  }
  return list.sort()
}
const dist=path.resolve('dist')
const original=await files(dist)
assert.deepEqual(await files(copy),original)
let bytes=0
for(const file of original) {
  const packed=await readFile(path.join(copy,file))
  assert((await readFile(path.join(dist,file))).equals(packed),'mismatch at '+file)
  bytes+=packed.length
  assert(!/mood\.mp4|pin\.html|\.env|\.map$|\.wav$|playwright/.test(file))
}
const report={directory:path.relative(process.cwd(),copy),files:original.length,bytes,verified:true}
await writeFile(path.join(root,'archive.json'),JSON.stringify(report,null,2))
console.log(report)
