import sharp from 'sharp'
import fs from 'node:fs/promises'

const names = ['abbey','wickwood','crypt','forge','rime','cathedral','abbot','stag','leviathan','smith','queen','seraph','cloister','cause','wharf','mill','observatory','organs']
const raw = name => 'art/world/' + name + '.png'
await Promise.all(['public/ui','public/world','art/world/previews'].map(dir => fs.mkdir(dir, {recursive:true})))

const rows=[]
for (let i=0;i<names.length;i++){
  const name=names[i]
  const source=sharp(raw(name))
  const {width,height}=await source.metadata()
  const file='public/world/'+name+'.webp'
  await source.resize(768,432,{fit:'fill',kernel:'lanczos3'}).sharpen({sigma:.72,m1:1.13,m2:1.75}).webp({quality:96,smartSubsample:true}).toFile(file)
  const input=await sharp(file).resize(384,216).png().toBuffer()
  rows.push({input,top:Math.floor(i/3)*216,left:i%3*384})
  console.log(name,width,height)
}
await sharp({create:{width:1152,height:Math.ceil(names.length/3)*216,channels:3,background:'#191920'}}).composite(rows).png().toFile('art/world/previews/rooms.png')

async function blocks(name,nx,ny) {
  const img = sharp(raw(name))
  const {width:w, height:h} = await img.metadata()
  console.log(name,w,h)
  return Array.from({length:nx*ny},(_,i)=>{
    const x=i%nx,y=Math.floor(i/nx)
    const bands = name==='bridgekit' ? [0,269,533,859,1254] : name==='scatter' ? [0,355,621,914,1254] : Array.from({length:ny+1},(_,k)=>Math.round(h*k/ny))
    const left=Math.round(w*x/nx),top=bands[y]
    const width=Math.round(w*(x+1)/nx)-left,height=bands[y+1]-top
    return img.clone().extract({left,top,width,height})
  })
}

for(const name of ['props','loot','fx','shrines','bridgekit','evocations','voices','scatter','inlays']){
  const wide=name==='voices'||name==='inlays'
  const cols=wide?3:4, rows=wide?2:4
  const cells=await blocks(name==='shrines'?'shrines-cut':name,cols,rows)
  const icon=name==='loot'||name==='voices'
  const additive=name==='fx'||name==='evocations'
  const size=icon?64:name==='inlays'?192:128
  const atlas=[]
  for(const [i,tile] of cells.entries()){
    let data=await tile.png().toBuffer()
    // Normalize the cutout matte before finding the sprite footprint.
    if(!additive) {
      const {data:bytes,info} = await sharp(data).ensureAlpha().raw().toBuffer({resolveWithObject:true})
      const base = 100
      for(let idx=3;idx<bytes.length;idx+=4) if(bytes[idx]<base) bytes[idx]=0
      data=await sharp(bytes,{raw:info}).png().toBuffer()
    }
    // Register the sprite to its own alpha footprint, with padding for a clean edge.
    const normalized = additive ?
      await sharp(data).resize(size,size,{fit:'fill'}).png().toBuffer() :
      await sharp(data).trim({background:'#00000000',threshold:50}).resize(size-4,size-4,{fit:'contain',background:'#00000000',position:['inlays','scatter'].includes(name)?'centre':'bottom'}).extend({top:2,bottom:2,right:2,left:2,background:'#00000000'}).sharpen(.65).png().toBuffer()
    if(name==='loot') await fs.writeFile('public/ui/item-'+i+'.png',normalized)
    if(name==='voices') await fs.writeFile('public/ui/voice-'+i+'.png',normalized)
    atlas.push({input:normalized,left:i%cols*size,top:Math.floor(i/cols)*size})
  }
  const image = sharp({create:{width:cols*size,height:rows*size,channels:4,background:'#00000000'}}).composite(atlas)
  const path = icon?'art/world/previews/'+name+'.png':'public/world/'+name+'.png'
  await image.png({palette:true,colours:256,dither:.2}).toFile(path)
}
const portrait = sharp('art/actors/raw/hero-seed.png')
const meta=await portrait.metadata()
const width=Math.floor(meta.width*.435)
await portrait.extract({left:Math.floor(meta.width*.335),top:6,width,height:width}).resize(40,40).sharpen(.7).png().toFile('public/ui/knight.png')

for(const name of ['tiles','chasms']){
  const size=name==='tiles'?192:480
  if(!await fs.stat(raw(name)).catch(()=>undefined))continue
  const tiles=await blocks(name,3,2)
  const cells=[]
  for(const [i,tile] of tiles.entries()){
    const img=await tile.png().toBuffer()
    const {width,height}=await sharp(img).metadata()
    const input=await sharp(img).extract({left:6,top:6,width:width-12,height:height-12}).resize(size,size,{fit:'fill'}).sharpen(.7).png().toBuffer()
    cells.push({input,left:i%3*size,top:Math.floor(i/3)*size})
  }
  await sharp({create:{width:3*size,height:2*size,channels:3,background:'#000000'}}).composite(cells).webp({quality:95}).toFile('public/world/'+name+'.webp')
}
