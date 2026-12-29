/** Check reveal order, caption bounds and skip keys in the dev build. */
import {chromium,firefox,webkit} from 'playwright'
import {createServer} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const driver={chromium,firefox,webkit}[process.argv[2]||'chromium']
const dir='qa/stage-'+driver.name()
await mkdir(dir,{recursive:true})
const vite=await createServer({server:{port:0,host:'127.0.0.1',hmr:false},logLevel:'error'})
await vite.listen()
const browser=await driver.launch({args:driver===chromium?['--enable-unsafe-swiftshader']:[]})
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(vite.resolvedUrls.local[0]+'?test',{timeout:45000})
  await page.waitForSelector('#game[data-ready]',{timeout:30000})
  const shot=async n=>{
    await page.waitForTimeout(170)
    await page.screenshot({path:dir+'/'+n+'.png'})
  }
  await page.keyboard.press('p')
  await page.evaluate(()=>{
    const {game:g,view}=window.lab
    g.update=()=>{}
    Object.assign(g.legacy,{opened:6,cleared:18,ash:100})
    g.options.reduced=false
    const th=view.theatre,draw=th.draw.bind(th)
    th.draw=(ctx,game,dt,t)=>{
      if(window.beat!==undefined){th.elapsed=window.beat;dt=0}
      draw(ctx,game,dt,t)
    }
  })
  for(const i of [1,2,6,12,17]){
    await page.evaluate(i=>{
      const {game:g,hud,menu}=window.lab
      menu.go('')
      window.beat=.22
      g.enter(i,true)
      hud.update(true)
    },i)
    await page.waitForSelector('#game.changing')
    if(i===1)await shot('shutters')
    await page.keyboard.press('Shift')
    assert(await page.locator('#game.changing').count(),'Shift advanced the title')
    await page.evaluate(()=>window.beat=1.18)
    await shot('title'+i)
    if(i===6){
      await page.keyboard.press('v')
      const snap=await page.evaluate(()=>[lab.game.r.stats.chars,lab.game.r.phase])
      assert.deepEqual(snap,[2,'fight'],'retained the first key through the title')
    }else{
      await page.keyboard.press('Space')
      assert.equal(await page.evaluate(()=>lab.game.r.phase),'ready')
    }
    await page.waitForSelector('#game.changing',{state:'detached'})
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.evaluate(()=>{window.beat=undefined;lab.game.enter(0,true)})
  await page.waitForTimeout(350)
  assert.equal(await page.locator('#game.changing').count(),0)
  await page.emulateMedia({reducedMotion:'no-preference'})
  const result=[]
  for(const [w,h] of [[1280,720],[1024,768],[320,478],[350,255],[390,844],[768,1024],[430,306],[568,320],[854,480],[1536,500],[2560,800]]){
    await page.setViewportSize({width:w,height:h})
    await page.waitForTimeout(180)
    const details=await page.evaluate(()=>{
      const {game:g,hud,view}=window.lab
      const th=view.theatre
      const canvas=document.querySelector('#world canvas')
      const width=canvas.width,height=canvas.height
      const drawing=document.createElement('canvas')
      drawing.width=width;drawing.height=height
      const c=drawing.getContext('2d')
      let captures=[],count=0,issues=[]
      const write=c.fillText
      c.fillText=function(text,x,y,...args){
        const span=c.measureText(text).width
        const box={text,left:x-span/2,right:x+span/2,top:y-parseInt(c.font)*.56,bottom:y+parseInt(c.font)*.56}
        captures.push(box)
        write.call(this,text,x,y,...args)
      }
      g.options.scale=1.35
      for(const lang of ['ru','en']){
        g.language(lang)
        for(let stage=0;stage<18;stage++){
          g.enter(stage,true)
          const b=g.book
          const p=g.r.text
          const measure=(kind,str,cap)=>{
            const boxes=captures.filter((_,i)=>i%2===1)
            const reason=[]
            if(boxes.map(q=>q.text).join(' ')!==str)reason.push('missing text')
            if(boxes.some(q=>q.left<0||q.right>width||q.top<0||q.bottom>cap))reason.push('bounds')
            if(reason.length)issues.push([stage,lang,kind,reason,Math.round(cap),Math.round(boxes.at(-1)?.bottom||0)])
            captures=[]
            count++
          }
          if(stage%3===2){
            g.r.phase='fight'
            g.damage(g.boss,g.boss.max*2,'steel')
            g.boss.dead=3
            th.skip()
            hud.update(true)
            const top=document.querySelector('#textWindow').getBoundingClientRect().top
            const rect=canvas.getBoundingClientRect()
            const limit=(top-rect.top)/rect.height*height-3
            const all=b.source.slice(0,-1).flat()
            for(let scene=0;scene<b.pages-1;scene++){
              for(let line=0;line<b.source[scene].length;line++){
                Object.assign(p,{scene,line,word:0,char:0})
                const n=b.line(p).number
                th.echo(c,g,0,1)
                measure('echo',n?all[n-1].copy:'',limit)
              }
            }
          }
          Object.assign(p,{scene:b.pages-1,line:b.source.at(-1).length-1,word:0,char:0})
          g.r.phase='clear'
          g.r.clearTime=1.5
          th.draw(c,g,.1,1)
          measure('plate',b.line(p).copy,height-3)
        }
      }
      g.language('ru')
      g.options.scale=1
      g.enter(2,true)
      g.r.phase='fight'
      g.damage(g.boss,g.boss.max*2,'steel')
      g.boss.dead=3
      const lines=g.book.source.slice(0,-1).flat().slice(0,-1)
      const longest=lines.reduce((x,y)=>x.copy.length>y.copy.length?x:y)
      const p=g.r.text
      while(g.book.line(p).number<=longest.number)g.book.next(p)
      th.skip()
      hud.update(true)
      return {width,height,count,issues}
    })
    result.push({w,h,...details})
    if([1280,320,350,1536].includes(w))await shot('echo'+w)
  }
  const flaws=result.flatMap(row=>row.issues.map(f=>[row.w,row.h,...f]))
  console.log(driver.name(),result.reduce((a,b)=>a+b.count,0),'captions checked,',flaws.length,'issues',flaws.slice(0,5),errors)
  await writeFile(dir+'/theatre.json',JSON.stringify({result,errors},null,2))
  assert.deepEqual(errors,[])
  assert.equal(flaws.length,0)
}finally{await browser.close();await vite.close()}
