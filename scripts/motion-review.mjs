// Step the actual Phaser release loop at 60 Hz. Sample the contact point of
// each protagonist's boots in the composited frame as well as game coordinates.
import {chromium,firefox} from 'playwright'
import {createServer} from 'vite'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'motion'
const out='qa/'+tag
const compare=process.argv.find(s=>s.startsWith('compare='))?.slice(8)
await mkdir(out,{recursive:true})
const vite=await createServer({server:{port:0,host:'127.0.0.1',hmr:false},logLevel:'error'})
await vite.listen()
const browser=await (process.argv.includes('firefox')?firefox:chromium).launch({args:process.argv.includes('firefox')?[]:['--enable-unsafe-swiftshader']})
try {
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 await page.goto(vite.resolvedUrls.local[0]+'?test',{waitUntil:'domcontentloaded',timeout:60000})
 await page.waitForSelector('#game[data-ready]',{timeout:60000})
 const summary=[]
 const sync=[]
 for(const [stage,speed,frames] of [[0,360,600],[1,570,1020],[2,120,640],[4,340,540],[5,390,860],[6,320,720],[8,250,810],[11,460,980],[12,400,820],[14,415,800],[16,670,780],[17,465,1080]]){
  const res=await page.evaluate(([stage,speed,frames])=>{
    const {engine,game,view,menu}=window.lab
    engine.loop.sleep()
    menu.go('')
    game.legacy.opened=5
    game.legacy.cleared=15
    game.legacy.upgrades.fill(4)
    game.restart(Math.floor(stage/3))
    if (game.r.stage!==stage) game.enter(stage,true)
    const scene=engine.scene.scenes[0]
    const g=scene.raster??scene.surface.context,draw=g.drawImage
    let x,y,cell
    const trace=[], pics=[]
    const crop=document.createElement('canvas')
    crop.width=186;crop.height=119
    const ctx=crop.getContext('2d')
    g.drawImage=function(...args){
      if (args[0]===view.images[game.hero?'cast':'actors'] && args[3]===128 && this.globalAlpha>.96) {
        const tr=this.getTransform()
        const frame=args[1]/128+args[2]/128*16
        if(tr.d===1 && (game.hero || frame<32 || frame>=368)) {x=tr.e;y=tr.f;cell=frame}
      }
      return draw.apply(this,args)
    }
    const tick=(i)=>engine.step(3000+i*1000/60,1000/60)
    for(let i=0;i<30;i++)tick(i)
    view.theatre.skip()
    let next=0
    for(let i=0;i<frames;i++){
      if (game.r.phase!=='ready' && game.r.phase!=='fight') break
      const h=game.r.player
      let jump=0
      if(i>=next){
        const {x,y}=h
        game.type(game.r.between?' ':game.expected)
        next+=3600/speed
        jump=Math.hypot(h.x-x,(h.y-y)*.56)
      }
      tick(i+30)
      const live=game.r.enemies.filter(e=>e.health)
      const dist=Math.min(999,...live.map(e=>Math.hypot(e.x-h.x,(e.y-h.y)*.56)))
      trace.push({x,y,cell,heroX:h.x,heroY:h.y*.56,dist,jump,face:h.face,run:h.walking})
      if(i<45 && i%4===0){
        ctx.drawImage(g.canvas,Math.round(g.canvas.width/2)-90,Math.round(g.canvas.height*.525)-83,186,119,0,0,186,119)
        pics.push(crop.toDataURL('image/png').split(',')[1])
      }
    }
    g.drawImage=draw
    return {pics,trace}
  },[stage,speed,frames])
  const traces=res.trace
  assert.ok(traces.every(t=>Number.isFinite(t.x)&&Number.isFinite(t.y)))
  if(compare){
    const ref=JSON.parse(await readFile('qa/'+compare+'/trace-'+stage+'.json','utf8'))
    assert.equal(ref.length,traces.length)
    const error=traces.map((p,i)=>Math.max(Math.abs(p.heroX-ref[i].heroX),
      Math.abs(p.heroY-ref[i].heroY),Math.abs(p.dist-ref[i].dist)))
    sync.push({stage,peak:Math.max(...error),first:error.findIndex(v=>v>1e-5)})
  }
  const deltas=traces.slice(1).map((t,i)=>Math.hypot(t.x-traces[i].x,t.y-traces[i].y))
  const max=(numbers)=>+Math.max(...numbers).toFixed(2)
  const min=(numbers)=>+Math.min(...numbers).toFixed(2)
  const results={stage,speed,frames:traces.length,keyJump:max(traces.map(t=>t.jump)),maxPxFrame:max(deltas),over8:deltas.filter(d=>d>8).length,minGap:min(traces.map(t=>t.dist))}
  summary.push(results)
  if(stage<3 || stage%6===0) await sharp({create:{width:4*188,height:3*121,channels:3,background:'#191526'}})
    .composite(res.pics.map((b,i)=>({input:Buffer.from(b,'base64'),left:i%4*188,top:Math.floor(i/4)*121}))).png().toFile(out+'/step-'+stage+'.png')
  await writeFile(out+'/trace-'+stage+'.json',JSON.stringify(traces))
 }
 console.table(summary)
 await writeFile(out+'/summary.json',JSON.stringify(summary,null,2))
 assert.deepEqual(issues,[])
 if(compare){
   await writeFile(out+'/engines.json',JSON.stringify(sync,null,2))
   assert.deepEqual(sync.filter(v=>v.first>=0),[],'hero or nearest contact drifted at a fixed timestep')
   console.log('Largest physics difference at the same timestep',Math.max(...sync.map(v=>v.peak)))
 }
 if(!process.argv.includes('baseline')){
   assert.ok(summary.every(r=>r.keyJump===0 && r.over8===0 && r.minGap>=31))
 }
} finally {await browser.close();await vite.close()}
