/** Pure offline release interaction, no test hooks or clock overrides. */
import assert from 'node:assert/strict'
import { chromium,firefox } from 'playwright'
import { mkdir,writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const driver=process.argv.includes('firefox') ? firefox : chromium
const folder=path.resolve('qa/begin-'+driver.name())
await mkdir(folder,{recursive:true})
const url=pathToFileURL(path.resolve('Vesperfall.html')).href
const browser=await driver.launch(driver===chromium?{args:['--enable-unsafe-swiftshader']}:{})
try {
  const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,200)))
  page.on('request',req=>{if(/^http/.test(req.url()))errors.push(req.url())})
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vesperfall.campaign.1')))
  const shot=name=>page.screenshot({path:path.join(folder,name+'.png')})
  const sentence=()=>page.locator('#sentence').textContent()
  const key=async()=>{
    const letter=(await page.locator('.cursor').textContent()).toLowerCase()
    const pos='ёйцукенгшщзхъфывапролджэячсмитьбю'.indexOf(letter)
    assert.notEqual(pos,-1)
    await page.keyboard.press("\x60qwertyuiop[]asdfghjkl;'zxcvbnm,."[pos])
  }
  await page.goto(url)
  await page.waitForSelector('#game[data-ready]')
  const initial=await sentence()
  assert.match(initial,/За мать мне дали семь грошей/)
  await page.keyboard.type('zzz ')
  await page.waitForTimeout(3300)
  assert.equal(await sentence(),initial)
  assert.equal(await page.locator('#hud.ready').count(),1)
  await key()
  await page.waitForSelector('#paceWarning:visible',{timeout:15000})
  const warning=(await page.locator('#paceWarning').textContent()).trim()
  assert.match(warning,/63/)
  await shot('warning')
  await page.keyboard.press('Escape')
  const paused=await read()
  assert.equal(paused.run.stats.chars,1)
  assert.equal(paused.run.stats.errors,0)
  await page.waitForTimeout(1950)
  assert.deepEqual((await read()).run,paused.run)
  await page.keyboard.press('Escape')
  await page.waitForSelector('.veil.fallen',{timeout:90000})
  await page.waitForTimeout(490)
  await shot('fallen')
  const loss=await read()
  assert.equal(loss.run.stats.chars,1)
  assert.equal(loss.run.phase,'fallen')
  assert.equal(loss.options.difficulty,'normal')
  await page.locator('[data-action="assist"]').click()
  await page.waitForSelector('#hud.ready')
  await shot('assist')
  const retry=await read()
  const next=await sentence()
  assert.equal(initial,next)
  assert.equal(retry.options.difficulty,'story')
  assert.equal(retry.run.stage,loss.run.stage)
  assert.equal(retry.run.stats.time,0)
  assert.equal(retry.run.stats.chars,0)
  assert.equal(retry.run.player.hp,100)
  assert.deepEqual(retry.run.kit,loss.run.kit)
  assert.equal(retry.legacy.deaths,1)
  await key()
  await page.keyboard.press('Escape')
  assert.equal((await read()).run.stats.chars,1)
  assert.deepEqual(errors,[])
  const report={warning,warningAt:paused.run.stats.time,defeatAt:loss.run.stats.time,
    firstText:initial,nextText:next,difficulty:retry.options.difficulty,errors}
  console.log(driver.name(),JSON.stringify(report))
  await writeFile(path.join(folder,'report.json'),JSON.stringify(report,null,2))
} finally { await browser.close() }
