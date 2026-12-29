import {chromium,firefox} from 'playwright'
import {createServer} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const useFirefox=process.argv.includes('firefox')
const dir='qa/endings'+(useFirefox?'-firefox':'')
await mkdir(dir,{recursive:true})
const vite=await createServer({server:{port:0,host:'127.0.0.1'},logLevel:'error'})
await vite.listen()
const browser=await (useFirefox?firefox:chromium).launch({args:useFirefox?[]:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const issues=[]
  page.on('pageerror',e=>issues.push(e.message))
  await page.goto(vite.resolvedUrls.local[0]+'?test')
  await page.waitForSelector('#game[data-ready]')
  const shot=async n=>{ await page.waitForTimeout(200);await page.screenshot({path:dir+'/'+n+'.png'})}
  const jump=async(stage,remaining,lang='ru',scale=1,strict=false,seed=55071)=>page.evaluate(([stage,remaining,lang,scale,strict,seed])=>{
    const {game:g,hud,menu}=window.lab
    menu.go('')
    g.options.lang=lang
    g.options.strict=strict
    g.options.scale=scale
    g.options.muted=true
    g.restart(0,0,seed)
    g.enter(stage,true)
    const r=g.r, book=g.book,p=r.text
    r.phase='fight'
    let count=book.lines.flat(2).length
    while(count>remaining && book.next(p))count--
    if(g.boss){g.boss.health=15; p.finish=[book.pages-1, book.lines.at(-1).length-1]}
    else r.pack=p.scene
    r.between=strict
    g.dirty++
    hud.resize()
    return book.upcoming(p,15)
  },[stage,remaining,lang,scale,strict,seed])
  await shot('opening')
  for(const [stage,n,lang] of [[0,12,'ru'],[0,11,'ru'],[0,6,'ru'],[0,2,'ru'],[1,3,'ru'],[2,1,'ru'],[5,3,'en'],[17,2,'en']]){
    const words=await jump(stage,n,lang)
    assert.equal(words.length,n)
    assert.equal(await page.isVisible('#endpoint'),n<=11)
    assert.equal(await page.locator('#word').textContent(),words[0])
    assert.equal((await page.locator('#upcoming').textContent()).split(/[ ·]+/).filter(Boolean).join(' '),words.slice(1).join(' '))
    await shot('line-'+stage+'-'+n)
  }
  for(const stage of [0,1,2,17]){
    const [last]=await jump(stage,1)
    const converted=[...last].map(k=>"\x60qwertyuiop[]asdfghjkl;'zxcvbnm,."['ёйцукенгшщзхъфывапролджэячсмитьбю'.indexOf(k)]).join('')
    await page.keyboard.type(converted)
    assert.equal(await page.locator('.cursor,.spaceCursor').count(),0)
    await page.keyboard.type('next accidental text ')
    await shot('seal-'+stage)
    assert.equal(await page.evaluate(()=>window.lab.game.r.stats.words),1)
    await page.waitForTimeout(stage<2?1100:1620)
    const result=await page.evaluate(()=>{const {game:g,menu}=window.lab;return [menu.pane,g.r.stage,g.r.phase,g.r.stats.words]})
    assert.deepEqual(result,stage===1?['',2,'ready',1]:stage===17?['victory',17,'victory',1]:['loot',stage,'loot',1])
    if(stage===0){
      await page.keyboard.type('still typing ')
      assert.equal(await page.locator('.veil.loot').count(),1)
      await page.keyboard.press('1')
      assert.equal(await page.locator('.veil.loot').count(),0)
    }
  }
  let checks=0
  for(const [width,height] of [[1280,720],[1920,1080],[860,480],[641,400],[540,700],[390,844],[320,478]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(80)
    for(const lang of ['ru','en']) {
      const bad=await page.evaluate(lang=>{
        const {game:g,hud}=window.lab
        window.lab.menu.go('')
        const findings=[]
        for(const scale of [.8,1,1.35]) for(const stage of [0,1,2,17]) {
          g.options.lang=lang
          g.options.scale=scale
          g.options.reduced=true
          g.options.strict=true
          g.restart(0,0,877)
          g.enter(stage,true)
          const r=g.r,p=r.text,b=g.book
          r.phase='fight'
          let n=b.lines.flat(2).length
          while(n>11 && b.next(p))n--
          hud.resize()
          for(let offset=0;offset<11;offset++) {
            for(const between of [false,true]) {
              r.between=between
              p.char=between?0:g.current.length-1
              g.dirty++
              hud.update(true)
              const bounds=sel=>document.querySelector(sel)?.getBoundingClientRect()
              const h=bounds('#textWindow'),badge=bounds('#endpoint'),caret=bounds('.cursor,.spaceCursor')
              const msg=[scale,stage,offset,g.current,between]
              if(!badge.width||badge.left<h.left || badge.right>h.right+1||badge.bottom>h.bottom+2) findings.push(['badge',...msg,[h.width,badge.width,badge.left-h.left,badge.bottom-h.bottom]])
              if(!caret||caret.left<h.left+3 ||caret.right>badge.left-3) findings.push(['caret',...msg,[h.width,badge.width,caret?.left-h.left,caret?.right-badge.left]])
              if(offset===10 && document.querySelector('#upcoming').textContent.trim()) findings.push(['spill',...msg])
            }
            b.next(p)
          }
        }
        g.options.reduced=false
        return findings
      },lang)
      checks+=3*4*11*2
      if(bad.length)issues.push([width,lang,bad.length,bad.slice(0,3)])
    }
    await jump(2,2,'ru',1.35)
    await shot('size-'+width)
  }
  console.log('Boundary checks',checks,'issues',issues.length,JSON.stringify(issues).slice(0,950))
  await writeFile(dir+'/data.json',JSON.stringify({checks,issues},null,2))
  assert.equal(issues.length,0)
}finally{await browser.close(); await vite.close()}
