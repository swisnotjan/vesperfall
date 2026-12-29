/** Drive identical 60 Hz fight traces in all engines without involving the
 * renderer, real-time scheduling or storage. Motion-review covers rendering. */
import {build} from 'esbuild'
import {chromium,firefox,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const {outputFiles}=await build({
  stdin:{contents:"export {Game,defaults} from './src/core/game.ts'",resolveDir:process.cwd()},
  bundle:true,platform:'browser',format:'iife',globalName:'VesperTest',write:false
})

async function capture(driver){
  const browser=await driver.launch()
  try{
    const page=await browser.newPage()
    await page.addScriptTag({content:outputFiles[0].text})
    const sequences=await page.evaluate(()=>{
      const {Game,defaults}=window.VesperTest
      const cases=[]
      for(const cpm of [138,254,320,450,670])for(let stage=0;stage<18;stage++){
        const g=new Game({...defaults(),lang:cpm===138||cpm===450?'en':'ru',strict:false})
        g.legacy.opened=Math.floor(stage/3)
        g.legacy.cleared=stage
        g.legacy.upgrades.fill(4)
        g.restart(Math.floor(stage/3))
        if(g.r.stage!==stage)g.enter(stage,true)
        let due=0,letters=0
        const positions=[],h=g.r.player
        for(let i=0;i<1200;i++){
          if(g.r.phase!=='ready'&&g.r.phase!=='fight')break
          if(i>=due){g.type(g.r.between?' ':g.expected);letters++;due+=3600/cpm}
          g.update(1/60)
          g.drain()
          if(i%6===5)positions.push([h.x,h.y,h.shield,h.hp,g.r.enemies.length,g.r.stats.kills,g.boss?.health??0,h.face])
        }
        cases.push({stage,cpm,letters,positions})
      }
      return cases
    })
    console.log(driver.name(),sequences.length,'sequences,',sequences.reduce((n,s)=>n+s.positions.length,0),'samples')
    return sequences
  }finally{await browser.close()}
}
const reference=await capture(chromium)
assert.equal(reference.length,90)
const differences=[]
for(const driver of [firefox,webkit]){
  const batch=await capture(driver)
  assert.equal(batch.length,reference.length)
  for(const [j,test] of batch.entries()){
    const ref=reference[j]
    assert.equal(test.letters,ref.letters)
    assert.equal(test.positions.length,ref.positions.length)
    const diff=test.positions.findIndex((sample,t)=>sample.some((n,k)=>
      !Number.isFinite(n)||Math.abs(n-ref.positions[t][k])>(k<3 ? .0001 : 0)))
    if(diff!==-1)differences.push({engine:driver.name(),stage:test.stage,cpm:test.cpm,frame:diff*6+5,
      expected:ref.positions[diff],actual:test.positions[diff]})
  }
}
await mkdir('qa',{recursive:true})
await writeFile('qa/compare-physics.json',JSON.stringify(differences))
assert.deepEqual(differences,[])
console.log('All 90 sequences match across Chromium, Firefox and WebKit.')
