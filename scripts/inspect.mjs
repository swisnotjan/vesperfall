import { chromium,firefox,webkit } from 'playwright'
import { createServer } from 'vite'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const params=process.argv.slice(2)
const prod=params.includes('file')
const browserType=params.includes('firefox')?firefox:params.includes('webkit')?webkit:chromium
const prefix=params.find(x=>x.startsWith('out='))?.slice(4)||'review'
const out='qa/'+prefix
await mkdir(out,{recursive:true})
const vite = prod ? null : await createServer({server:{port:0,host:'127.0.0.1'},logLevel:'error'})
if(vite)await vite.listen()
const url=prod?pathToFileURL(path.resolve('Vesperfall.html')).href:vite.resolvedUrls.local[0]+'?test'
const browser = await browserType.launch(browserType===chromium?{args:params.includes('cpu')?['--disable-webgl']:['--enable-unsafe-swiftshader']}:{})
try{
  const w=Number(params.find(x=>x.startsWith('w='))?.slice(2)||1440)
  const h=Number(params.find(x=>x.startsWith('h='))?.slice(2)||900)
  const page=await browser.newPage({viewport:{width:w,height:h}})
  const errors=[]
  page.on('console',m=>{if(['warning','error'].includes(m.type())) console.log(m.type(),m.text().slice(0,400))})
  page.on('pageerror',e=>{if(errors.length<3)console.log(e.message.slice(0,320));errors.push(e.message.slice(0,320))})
  page.on('requestfailed',q=>{if(q.failure()?.errorText!=='net::ERR_ABORTED')console.log(q.url().slice(0,120),q.failure())})
  const shot=async(name,delay=310)=>{
    await page.waitForTimeout(delay)
    await page.screenshot({path:out+'/'+name+'.png',timeout:12000})
  }
  await page.goto(url)
  await page.waitForSelector('#game[data-ready]',{timeout:18000}).catch(()=>{})
  await shot('01-open',630)
  console.log(await page.evaluate(()=>({
    graphics:document.querySelector('#world').dataset.renderer,canvas:[...document.querySelectorAll('canvas')].map(e=>[e.width,e.height,e.clientWidth,e.clientHeight]),
    css:document.querySelector('#sentence')?.innerText,loading:document.querySelector('#loading')?.textContent,
    enabled:!!window.lab?.game,count:window.lab?.drawn(), box:document.querySelector('#sentence')?.getBoundingClientRect()
  })))
  if(params.includes('areas') && !prod) {
    for(let i=0;i<6;i++) {
      for(const type of ['hall','alt','road','boss']){
        await page.evaluate(([i,type])=>{
          const {game,menu}=window.lab
          menu.go('')
          game.legacy.opened=i
          game.restart(i,i===0&&type==='alt'?1:0,11355)
          const stage=i*3+(type==='road'?1:type==='boss'?2:0)
          game.enter(stage,true)
          if(type==='hall'||type==='alt'){
            while (game.map.alternate!==(type==='alt')){
              game.r.seed++
              game.enter(stage,true)
            }
          }
        },[i,type])
        await shot(type+'-'+i,465)
      }
    }
  }
  if(params.includes('rooms') && !prod) {
    for(let i=0;i<18;i++) {
      await page.evaluate(stage=>{
        const {game,menu}=window.lab
        menu.go('')
        game.restart(0,0,6255)
        game.enter(stage,true)
      },i)
      await shot('scene-'+i,570)
    }
  }
  if(!params.includes('open')){
    if(!prod)await page.evaluate(()=>{window.lab.game.restart(0,0,6255)})
    await page.keyboard.press('Escape')
    await shot('02-pause')
    await page.locator('[data-action="settings"]').first().click({timeout:2000})
    await shot('03-settings')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await page.locator('#btn-lang').click()
    await shot('04-en')
    await page.keyboard.type('my sword rec',{delay:146})
    await shot('05-slash',84)
    await page.keyboard.type('alls the first bell ',{delay:159})
    await shot('06-strike',50)
    await page.keyboard.press('Tab')
    await shot('07-bag')
    await page.keyboard.press('Escape')
    if(!prod){
      const warp=async(n,seed=1545)=>page.evaluate(([stage,seed])=>{
        const {game,menu}=window.lab
        menu.go('')
        game.restart(0,0,seed)
        game.enter(stage,true)
      },[n,seed])
      await page.evaluate(()=>{const {game}=window.lab; game.settle()})
      await shot('08-loot',440)
      await page.keyboard.press('1')
      await shot('09-bridge',760)
      await page.keyboard.type('the',{delay:200})
      await shot('10-road',60)
      for (const n of [2,3,7,10,14,15,17]){
        await warp(n)
        await shot('room-'+n,550)
      }
      await page.evaluate(()=>{const {game}=window.lab;game.settle()})
      await shot('11-end',450)
      await warp(0)
    }
  }
  if(params.includes('sizes'))for(const [width,height]of [[1920,1080],[1366,768],[1024,768],[854,480],[390,844],[360,650],[768,1024],[320,568],[2560,1080],[1536,500]]){
    await page.setViewportSize({width,height})
    await shot('open-'+width+'x'+height,340)
  }
  console.log('Page errors:',errors.length,errors[0])
  if(errors.length>0)process.exitCode=1
}finally{
  await browser.close()
  await vite?.close()
}