/** Stress the dev-only scene controls. Does not read or write a user's browser profile. */
import { chromium, firefox, webkit } from 'playwright'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const args=process.argv.slice(2)
const output='qa/'+(args.find(s=>s.startsWith('out='))?.slice(4)||'screens')
await mkdir(output,{recursive:true})
const driver=args.includes('firefox')?firefox:args.includes('webkit')?webkit:chromium
const server=await createServer({server:{port:0,host:'127.0.0.1',hmr:false},logLevel:'error'})
await server.listen()
const browser=await driver.launch(driver===chromium?{args:args.includes('cpu')?['--disable-webgl']:['--enable-unsafe-swiftshader']}:{})

const errors=[],issue=[],metrics=[]
const start=async (width,height,touch=false)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch&&driver===chromium,deviceScaleFactor:1})
  page.on('pageerror',e=>{errors.push(e.message.slice(0,200));console.error('page',e.message.slice(0,200))})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
  page.setDefaultTimeout(12000)
  page.setDefaultNavigationTimeout(30000)
  await page.goto(server.resolvedUrls.local[0]+'?test')
  await page.waitForSelector('#game[data-ready]',{timeout:45000})
  await page.waitForTimeout(500)
  return page
}
const shot=async(page,name,t=300)=>{
  await page.waitForTimeout(t)
  await page.screenshot({path:output+'/'+name+'.png',timeout:12000})
}
const act=async(page,name)=>page.locator('.panel [data-action="'+name+'"]').first().click()
const peek=async(page)=>page.evaluate(()=>{const {game}=window.lab;return {phase:game.r.phase,pane:window.lab.menu.pane,chars:game.r.stats.chars,lang:game.options.lang,strict:game.options.strict,letter:game.expected,mark:game.legacy.hymn}})
const check=async(page,label)=>{
  const result=await page.evaluate(()=>{
    const $=s=>document.querySelector(s)
    const dimensions=e=>e&&e.getBoundingClientRect()
    const problems=[]
    const {clientWidth:w,clientHeight:h}=document.documentElement
    const overlapping=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
    const within=(a)=>a.left>=-1&&a.top>=-1&&a.right<=w+1&&a.bottom<=h+1
    const menu=$('.veil')
    if(menu) {
      if(menu.scrollWidth>menu.clientWidth+1)problems.push('modal overflow '+menu.scrollWidth+'>'+menu.clientWidth)
      for(const ctrl of menu.querySelectorAll('button,.panel,.codex,.opt, .kit, .worn, .numbers, .desc, h1')){
        const box=dimensions(ctrl)
        if(box.left<-.5||box.right>w+.5)problems.push('outside '+ctrl.className+':'+Math.round(box.left)+'..'+Math.round(box.right))
        if(ctrl.scrollWidth>ctrl.clientWidth+7)problems.push('wide '+ctrl.className+' '+ctrl.scrollWidth+'>'+ctrl.clientWidth)
      }
    } else {
      const top=['#status','#location','#actions'].map(n=>dimensions($(n)))
      for(const [i,a] of top.entries()){
        if(!within(a))problems.push('off screen: '+i)
        if(top.some((b,k)=>k!==i && overlapping(a,b)))problems.push('top overlap: '+i)
      }
      for(const s of ['#place','#prompt','#readyHint','#charges','#hpText']){
        const box=dimensions($(s))
        if(box?.width&&!within(box))problems.push('off screen '+s)
      }
      const cards=['#chapterCard','#cadenceNote','#readyForge','#textWindow','#readyHint'].map(s=>[s,dimensions($(s))]).filter(([,b])=>b?.height>0)
      for(const [id,b] of cards){
        if(!within(b))problems.push('outside '+id)
        for(const [tag,k] of cards)if(id<tag && overlapping(b,k))problems.push('overlap '+id+' / '+tag)
      }
      const c=dimensions($('.cursor,.spaceCursor'))
      const host=dimensions($('#textWindow'))
      if (!c||c.left<host.left+4||c.right>host.right-4)problems.push('letter outside prompt')
      const canvas=$('canvas')
      if(!canvas||!canvas.width||!canvas.height)problems.push('missing canvas')
    }
    return {w,h,problems,renderer:$('#world').dataset.renderer,scroll:menu?menu.scrollHeight-menu.clientHeight:0}
  })
  metrics.push({label,...result})
  if(result.problems.length)issue.push([label,result.w,result.h,result.problems.slice(0,5)])
}
const prepare=async(page,stage,lang='ru')=>page.evaluate(([stage,lang])=>{
    const {game:g,menu,hud}=window.lab
    menu.go('')
    g.language(lang)
    g.options.reduced=true
    window.lab.view.theatre.skip()
    g.legacy.opened=6
    g.legacy.cleared=18
    g.legacy.wins=1
    g.legacy.ash=180
    g.legacy.folio=g.legacy.folio.map((_,i)=>new g.book.constructor(lang,i).source.flat().length)
    g.restart(Math.floor(stage/3))
    g.enter(stage,true)
    const r=g.r
    r.kit=[0,5,10,15].map((id,i)=>({id,rank:5,tier:4,mark:i}))
    r.player.hp=g.a.health-11
    r.player.shield=7
    g.legacy.catalogue=Array.from({length:16},(_,i)=>i===14?null:{id:i,tier:i%5,rank:i%6,mark:i%5>=3?i%6:undefined})
    hud.update(true)
},[stage,lang])

try{
 if(!args.includes('touch')){
 const page=await start(1366,768)
 if(!args.includes('sizes')){
   await check(page,'start')
   await page.keyboard.press('Escape')
   await act(page,'settings')
   await page.keyboard.press('ArrowDown')
   await page.keyboard.press('ArrowDown')
   assert.equal(await page.evaluate(()=>document.activeElement?.dataset.setting),'music')
   const initial=await page.evaluate(()=>window.lab.game.options.music)
   await page.keyboard.press('ArrowLeft')
   assert((await page.evaluate(()=>window.lab.game.options.music))<initial)
   await act(page,'toggle-strict')
   assert((await peek(page)).strict)
   await act(page,'lang')
   assert.equal((await peek(page)).lang,'en')
   await page.keyboard.press('Escape')
   await page.keyboard.press('Escape')
   await page.keyboard.type('i')
   assert.equal((await peek(page)).letter,' ')
   await page.keyboard.press('Space')
   await page.keyboard.down('g');await page.keyboard.down('g');await page.keyboard.up('g')
   assert.equal((await peek(page)).chars,3)
   const audit=await peek(page)
   await page.keyboard.press('Tab')
   await page.keyboard.type('word')
   assert.equal((await peek(page)).chars,audit.chars)
   await page.keyboard.press('Escape')
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
   assert.equal((await peek(page)).pane,'pause')
   await act(page,'again')
   await act(page,'chapter-0')
   assert.equal((await peek(page)).pane,'confirm')
   await page.keyboard.press('Escape')
   assert.equal((await peek(page)).pane,'again')
   await page.keyboard.press('Escape')
   assert.equal((await peek(page)).pane,'pause')
   await page.keyboard.press('Escape')
   await page.evaluate(()=>{window.lab.game.options.strict=false})
   await prepare(page,15)
   await page.keyboard.press('Tab')
   await check(page,'bag')
   await shot(page,'bag')
   await act(page,'archive')
   await page.keyboard.press('ArrowDown')
   await page.keyboard.press('ArrowRight')
   assert.equal(await page.evaluate(()=>window.lab.menu.entry),5)
   await act(page,'read-14')
   assert(await page.locator('#record .yet').count())
   await act(page,'read-8')
   await shot(page,'archive')
   await page.keyboard.press('Escape')
   await act(page,'voices')
   await check(page,'voices')
   await shot(page,'voices')
   await act(page,'tune-3')
   assert.equal((await peek(page)).mark,3)
   await act(page,'voices')
   await act(page,'tune-auto')
   assert.equal((await peek(page)).mark,-1)
   await page.keyboard.press('Escape')
   await prepare(page,17)
   await page.keyboard.press('Tab')
   await act(page,'archive')
   await act(page,'letters')
   assert.equal(await page.locator('.leafCount').textContent(),'18 / 18')
   await page.keyboard.press('ArrowRight')
   assert.equal(await page.locator('.leafCount').textContent(),'1 / 18')
   await act(page,'leaf-left')
   assert.equal(await page.locator('.leafCount').textContent(),'18 / 18')
   await page.keyboard.press('Escape')
   assert.equal((await peek(page)).pane,'archive')
   await page.keyboard.press('Escape')
   await page.keyboard.press('Escape')
   await page.evaluate(()=>{window.lab.game.update=()=>{}})
   for(let b=0;b<6;b++){
      await prepare(page,b*3+2)
      await page.waitForTimeout(390)
      await page.evaluate(()=>{
        const {game,view}=window.lab,{r}=game
        r.phase='fight'
        game.cast(game.boss)
        for(const t of r.threats) {t.delay=t.total*(t.spell==='meteor'||t.spell==='hail'?.18:.48);t.counter=2}
        game.boss.wind=.81
        game.dirty++
        view.fx.sinceEnter=1
      })
      await shot(page,'cast-'+b,245)
      await page.evaluate(()=>{
        const {game}=window.lab
        for(const t of game.r.threats)game.resolve(t)
        game.r.threats=[]
        game.boss.wind=0
      })
      await shot(page,'impact-'+b,60)
      await page.evaluate(i=>{
        const {game}=window.lab
        game.tune(i);game.ringBell(false)
      },b)
      await shot(page,'chime-'+b,155)
      await page.evaluate(()=>{
        const {game,view}=window.lab
        game.boss.health=0
        game.boss.dead=.57
        game.r.phase='fight'
        game.r.clearTime=0
        game.r.player.face=1
        game.dirty++
        view.fx.flashes.length=0
        view.fx.dust.length=0
        view.fx.blink.clear()
      })
      await shot(page,'liberation-'+b,140)
      if(b===5){
        for(const [i,t] of [.26,.86,1.08,1.28].entries()){
          await page.evaluate(time=>{
            const {game}=window.lab
            game.boss.dead=time
          },t)
          await shot(page,'arc-'+i,80)
        }
      }
   }
   await page.evaluate(()=>{delete window.lab.game.update})
 }
 const sets=args.includes('fx')?[]:[[1280,720],[1920,1080],[1024,768],[854,480],[600,350],[575,376],[568,320],[430,306],[350,255],[320,478],[414,896],[700,600],[390,844],[360,488],[320,568],[768,1024],[1536,500],[2560,1080]]
 for (const [w,h] of sets) {
   await page.setViewportSize({width:w,height:h})
   for(const stage of [0,16,17]){
     await prepare(page,stage)
     await page.waitForTimeout(440)
     await check(page,'scene'+stage)
     if(stage===17||w===390)await shot(page,'view-'+w+'-'+stage,15)
   }
   await prepare(page,14)
   for (const pane of ['bag','voices','pause','settings','files','restore','help','forge','archive','letters','loot','victory','fallen','again','confirm']) {
     await page.evaluate(key=>{
       const {game:g,menu}=window.lab
       g.r.offers=[{id:2,rank:5,tier:4,mark:4},{id:12,rank:5,tier:3,mark:5}]
       if(key==='restore') menu.incoming=g
       if(key==='fallen')g.r.cause='pace'
       menu.go(key)
     },pane)
     await page.waitForTimeout(85)
     await check(page,pane)
     if(['bag','voices','loot','settings','archive','victory','files','restore','letters'].includes(pane)&&[1280,390,568,320].includes(w))await shot(page,pane+'-'+w,176)
     if(pane==='letters' && [1280,320].includes(w)){
        for(const lang of ['ru','en']) {
          await page.evaluate(l=>{window.lab.game.language(l);window.lab.menu.render()},lang)
          for(let index=0;index<18;index++){
             await page.keyboard.press('ArrowRight')
             await check(page,'letter-'+lang+'-'+index)
             if(w===1280 && index===0)await shot(page,'letter-1-'+lang)
          }
        }
        await page.evaluate(()=>window.lab.game.language('ru'))
     }
   }
   await page.evaluate(()=>{
     const {game:g,menu,hud}=window.lab
     menu.go('')
     g.options.scale=1.35
     g.options.reduced=true
     g.enter(0,true)
     g.r.phase='fight'
     const p=g.r.text
     const book=g.book
     const words=book.lines.flat(2)
     const longest=words.sort((a,b)=>b.length-a.length)[0]
     const scene=book.lines.findIndex(s=>s.flat().includes(longest))
     const line=book.lines[scene].findIndex(s=>s.includes(longest))
     Object.assign(p,{scene,line,word:book.lines[scene][line].indexOf(longest),char:longest.length-1,previous:['вот','оно']})
     hud.update(true)
   })
   await page.waitForTimeout(210)
   await check(page,'maxfont')
   if (w<700)await shot(page,'font-'+w,10)
   await page.evaluate(()=>{const {game}=window.lab;game.options.reduced=false;game.options.scale=1})
   if([320,1280,390,568].includes(w)){
     for(const lang of ['ru','en'])for(let i=0;i<6;i++) {
       const name=await page.evaluate(([i,l])=>{
         const {game,menu,hud}=window.lab
         menu.go('')
         game.language(l)
         game.options.reduced=true
         game.restart(i)
         hud.update(true)
         return game.r.stage
       },[i,lang])
       await check(page,'chapter-'+lang+'-'+name)
       if(i===0&&w===1280&&lang==='ru')await shot(page,'new-book',420)
       await page.evaluate(()=>window.lab.menu.go('pause'))
       await check(page,'pause-'+lang+'-'+name)
       if(i===0&&w===1280&&lang==='ru')await shot(page,'book-pause')
     }
   }
 }
 await page.close()
 }
 if(!args.includes('fx')) {
   const touch=await start(390,844,true)
   await touch.touchscreen.tap(155,477)
   await touch.locator('#touchkeys:focus').waitFor({state:'attached'})
   assert.equal(await touch.evaluate(()=>document.activeElement?.id),'touchkeys')
   await touch.keyboard.insertText('зам')
   assert.equal((await peek(touch)).chars,0)
   await touch.keyboard.insertText('з')
   assert.equal((await peek(touch)).chars,1)
   await touch.setViewportSize({width:390,height:414})
   await touch.keyboard.insertText('а')
   await touch.keyboard.insertText('м')
   assert.equal((await peek(touch)).chars,3)
   await shot(touch,'mobile-keyboard')
   await check(touch,'touch-typing')
   await touch.locator('#btn-pause').tap()
   assert.equal((await peek(touch)).pane,'pause')
   await touch.locator('[data-action="resume"]').tap()
   assert.equal(await touch.evaluate(()=>document.activeElement.id),'touchkeys')
   await touch.close()
 }
 console.log(driver.name(),metrics.length,'layout states',issue.length,'layout issues',errors.length,'browser errors')
 console.log(JSON.stringify(issue.slice(0,14)))
 await writeFile(output+'/layouts.json',JSON.stringify({metrics,issue,errors},null,2))
 assert.equal(errors.length,0)
 assert.equal(issue.length,0)
}finally {
 await browser.close()
 await server.close()
}
