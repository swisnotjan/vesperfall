/** Exercise save transfer, correction, death and retry through the packaged UI. */
import assert from 'node:assert/strict'
import { chromium,firefox } from 'playwright'
import { readFile,mkdir,writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const args=process.argv.slice(2)
const driver=args.includes('firefox')?firefox:chromium
const out=path.resolve('qa/fate-'+driver.name())
await mkdir(out,{recursive:true})
const url=pathToFileURL(path.resolve('Vesperfall.html')).href
const browser=await driver.launch(driver===chromium ? {args:['--enable-unsafe-swiftshader']} : {})
const errors=[],requests=[]
const open=async lang=>{
  const page=await browser.newPage({offline:true,viewport:{width:1280,height:720},acceptDownloads:true})
  page.on('pageerror',e=>errors.push(e.message.slice(0,200)))
  page.on('request',req=>{if(req.url().startsWith('http'))requests.push(req.url())})
  await page.goto(url)
  await page.waitForSelector('#game[data-ready]')
  if(lang==='en')await page.click('#btn-lang')
  return page
}
const read=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('vesperfall.save.2')))
const act=(page,action)=>page.click('.panel [data-action="'+action+'"]')
const shot=async(page,name)=>{await page.waitForTimeout(320);await page.screenshot({path:path.join(out,name+'.png')})}
const choose=async(page,name,buffer)=>{
  const picker=page.waitForEvent('filechooser')
  await act(page,'upload')
  await (await picker).setFiles({name,buffer,mimeType:'application/json'})
}
const files=async page=>{await page.keyboard.press('Escape');await act(page,'settings');await act(page,'files')}
const download=async page=>{
  const promise=page.waitForEvent('download')
  await act(page,'download')
  const download=await promise
  assert.match(download.suggestedFilename(),/^Vesperfall-.*\.json$/)
  return readFile(await download.path())
}
try{
  const first=await open('en')
  await first.keyboard.type('my swor')
  await files(first)
  const data=await download(first)
  const saved=JSON.parse(data.toString('utf8'))
  assert.equal(saved.options.lang,'en')
  assert.equal(saved.run.stats.chars,7)
  assert.equal(saved.run.phase,'fight')
  assert.deepEqual(saved,await read(first))
  await first.close()
  const second=await open('ru')
  await files(second)
  const before=await read(second)
  assert.equal(before.options.lang,'ru')
  await choose(second,'invalid.json',Buffer.from('{}'))
  await second.waitForSelector('#fileStatus:not(:empty)')
  assert.deepEqual(await read(second),before)
  await shot(second,'invalid')
  await choose(second,'valid.json',data)
  await second.waitForSelector('.veil.restore')
  await shot(second,'restore')
  await second.keyboard.press('Escape')
  assert.deepEqual(before,await read(second))
  await choose(second,'valid.json',data)
  await second.waitForSelector('.veil.restore')
  assert.deepEqual(JSON.parse((await download(second)).toString()),before)
  await act(second,'apply-save')
  await second.waitForSelector('.veil.pause')
  assert.deepEqual(await read(second),saved)
  await second.reload()
  await second.waitForSelector('.veil.pause')
  assert.deepEqual(await read(second),saved)
  await act(second,'settings')
  await act(second,'mode')
  assert.equal((await read(second)).options.difficulty,'nightmare')
  await second.keyboard.press('Escape')
  await second.keyboard.press('Escape')
  await second.keyboard.press('d')
  await second.keyboard.press('Escape')
  assert.equal((await read(second)).run.stats.chars,8)
  await second.keyboard.press('Escape')
  await second.waitForSelector('.veil.fallen',{timeout:65_000})
  await shot(second,'defeat')
  const loss=await read(second)
  assert.equal(loss.run.phase,'fallen')
  assert.equal(loss.run.player.hp,0)
  assert.equal(loss.legacy.deaths,1)
  await second.reload()
  await second.waitForSelector('.veil.fallen')
  await second.waitForTimeout(350)
  assert.equal((await read(second)).legacy.deaths,1)
  await second.keyboard.press('Enter')
  await second.waitForSelector('#hud.ready')
  await shot(second,'retry')
  const after=await read(second)
  assert.equal(after.run.phase,'ready')
  assert.equal(after.run.stats.chars,0)
  assert.equal(after.run.player.hp,100)
  assert.equal(after.options.lang,'en')
  assert.equal(after.options.difficulty,'nightmare')
  const updated=structuredClone(loss.legacy)
  updated.editions[0].visit++
  assert.deepEqual(after.legacy,updated)
  assert.ok(!(await second.locator('#sentence').textContent()).startsWith('my sword recalls'))
  await second.keyboard.press(await second.locator('.cursor').textContent())
  await second.keyboard.press('Escape')
  assert.equal((await read(second)).run.stats.chars,1)
  const report={browser:driver.name(),bytes:data.length,foreignFileRejected:true,transfer:saved.run.stats.chars,restored:true,
    deathAt:Math.round(loss.run.stats.time),retry:after.run.phase,errors,requests}
  console.log(report)
  await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2))
  assert.deepEqual(errors,[])
  assert.deepEqual(requests,[])
} finally{await browser.close()}
