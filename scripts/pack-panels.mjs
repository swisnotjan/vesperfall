import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

// The three original chapter portraits share a sheet. The theatre plays on
// the same 768 x 432 pixel grid as the game, including its dither and light.
await mkdir('public/ui',{recursive:true})
const cast=['jan','ruta','saven']
for(const [i,name] of cast.entries()){
  const portrait=sharp('art/panels/portraits.png').extract({left:i*512+2,top:2,width:508,height:1016})
  await portrait.clone().resize(216,432).webp({quality:98,smartSubsample:true}).toFile('public/ui/'+name+'.webp')
  await sharp('art/panels/portraits.png').extract({left:i*512+2,top:86,width:508,height:508}).resize(72,72).sharpen({sigma:.65})
    .png({palette:true,colours:128,dither:.2}).toFile('public/ui/'+name+'.png')
  for(const n of [1,2]){
    await sharp('art/panels/'+name+'-'+n+'.png').resize(768,432,{fit:'cover'}).sharpen({sigma:.66})
      .webp({quality:96,smartSubsample:true}).toFile('public/ui/plate-'+(i*2+n-1)+'.webp')
  }
  // Four scenes per painted sheet. Stages 0 and 9 use the alternate
  // framing from a two-shot sheet made after the first art review.
  for(const [j,offset] of [0,1,3,4].entries()){
    const stage=i*6+offset
    const alt=stage===0||stage===9
    const sheet=sharp('art/panels/'+(alt?'corrections':name+'-chapters')+'.png')
    const {width:w,height:h}=await sheet.metadata()
    const width=Math.floor(alt?w:w/2)
    const height=Math.floor(h/2)
    const x=alt?0:(j%2)*width
    const y=alt?Number(stage===9)*height:(j>>1)*height
    await sheet.extract({left:x+3,top:y+3,width:width-6,height:height-6})
      .resize(768,432,{fit:'cover'}).sharpen({sigma:.65})
      .webp({quality:95,smartSubsample:true}).toFile('public/ui/leaf-'+stage+'.webp')
  }
}
