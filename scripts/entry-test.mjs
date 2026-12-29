import assert from 'node:assert/strict'
import {chromium,firefox} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import {Game,defaults} from '../src/core/game.ts'
import {storyPages} from '../src/core/script.ts'
import {locationName} from '../src/verses.ts'
import {encodeSave} from '../src/core/save.ts'

const uri=name=>pathToFileURL(resolve(name)).href
const target=uri('Vesperfall.html')
await mkdir('qa/entry',{recursive:true})
const click=(page,act)=>page.locator('.panel [data-action="'+act+'"]').click()
for (const type of [chromium,firefox]){
  const browser=await type.launch(type===chromium?{args:['--enable-unsafe-swiftshader']}:{})
  try{
    const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message.slice(0,200)))
    try { await page.goto(uri('index.html')) } catch(e) {
      if (!/ABORTED|interrupted/.test(e.message))throw e
    }
    await page.waitForURL(target)
    await page.waitForSelector('#game[data-ready]')
    assert.equal(page.url(),target)
    await page.keyboard.press('Tab')
    await click(page,'archive')
    assert.equal(await page.locator('[data-action="letters"]').count(),0)
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    console.log(type.name(),'source index opens portable edition')
    for (const n of [1,6,18]){
      const lang=n===6?'ru':'en'
      const game=new Game({...defaults(),lang,reduced:true})
      game.legacy.cleared=n
      game.legacy.opened=Math.floor(n/3)
      game.legacy.wins=n===18?1:0
      for(let i=0;i<n;i++)game.legacy.folio[i]=storyPages(lang,i).flat().length
      game.restart(Math.min(5,game.legacy.opened))
      await page.keyboard.press('Escape')
      await click(page,'settings')
      await click(page,'files')
      await page.setInputFiles('#saveFile',{name:'chapter.json',mimeType:'application/json',buffer:Buffer.from(encodeSave(game))})
      await click(page,'apply-save')
      await page.keyboard.press('Escape')
      await page.keyboard.press('Tab')
      await click(page,'archive')
      await click(page,'letters')
      await page.waitForSelector('.reading')
      assert.equal(await page.locator('.pageTurn').count(),n===1?0:2)
      const names=new Set()
      for(let i=0;i<n;i++){
        const name=await page.locator('.leafTitle').textContent()
        names.add(name)
        const pageIndex=Number((await page.locator('.leafCount').textContent()).split('/')[0])-1
        assert(name.includes(locationName(lang,pageIndex)))
        await page.waitForFunction(()=>document.querySelector('.folioArt')?.naturalWidth>0)
        const prose=storyPages(lang,pageIndex)
        assert.equal(await page.locator('.prose p').count(),prose.length)
        assert.deepEqual(await page.locator('.prose p span').allTextContents(),prose.flat().map(line=>line.copy))
        if(i===0){
          await page.waitForTimeout(280)
          await page.screenshot({path:'qa/entry/'+type.name()+'-'+lang+'-'+n+'.png'})
        }
        await page.keyboard.press('ArrowLeft')
      }
      assert.equal(names.size,n)
      await page.keyboard.press('Escape')
      await page.waitForSelector('.veil.archive')
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('.veil').count(),0)
      console.log(type.name(),lang,n,'unlocked letters and navigation passed')
    }
    const staticPage=await browser.newPage({offline:true})
    await staticPage.goto(uri('dist/index.html'))
    await staticPage.waitForSelector('#loading.error')
    assert((await staticPage.locator('#loading').textContent()).includes('Vesperfall.html'))
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
