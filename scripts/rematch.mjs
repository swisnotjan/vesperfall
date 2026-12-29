// Lose with an unopened forge. Split a real death save into five parallel
// attempts at exactly that room. No grants, stat edits, or taste of the next room.
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {encodeSave,parseSave} from '../src/core/save.ts'
import {simulate,shop} from './simulate.mjs'

const strategies=['skip','balanced','simple','guard','blade']
const report=[]
const command=(o,s)=>simulate({...o,strategy:s,quiet:true,retries:0})
for(const lang of ['ru','en'])for(const cpm of [160,235,390,680])for(const accuracy of [.95,.98]){
  for(const [i,gear] of ['first','second','mix'].entries()){
    const seed=917+181*i
    const base={cpm,accuracy,lang,gear,seed,spaces:i!==1,variation:.25}
    const {g}=command(base,'skip')
    assert.equal(g.r.phase,'fallen')
    assert.equal(g.r.player.hp,0)
    assert.equal(g.legacy.upgrades.join(''),'0000')
    const fallen=encodeSave(g)
    const {stage,camp}=g.r
    const sample={lang,cpm,accuracy,gear,seed,stage:stage+1,paragraph:camp.scene+1,death:g.r.cause,ash:g.legacy.ash}
    for(const s of strategies){
      const game=parseSave(fallen)
      assert(game)
      shop(game,s)
      const reloaded=parseSave(encodeSave(game))
      assert(reloaded)
      assert.equal(reloaded.r.phase,'fallen')
      assert.equal(reloaded.r.player.hp,0)
      assert.deepEqual(reloaded.r.camp,JSON.parse(fallen).run.camp)
      assert.deepEqual(reloaded.r.kit,JSON.parse(fallen).run.kit)
      const {snapshots}=command({...base,seed:seed+17,game:reloaded,end:stage},'skip')
      assert.equal(snapshots.length,1)
      const x=snapshots[0]
      assert.equal(x.stage,stage)
      assert.equal(x.hp,x.max)
      assert.equal(x.letters>0,true)
      sample[s+'Cost']=sample.ash-x.ash
      sample[s+'Ranks']=x.forge.split('').join('/')
      sample[s+'Pass']=+x.pass
    }
    report.push(sample)
  }
  console.log(lang,cpm,accuracy,'checked',report.length)
}
const cols=Object.keys(report[0])
const file=[cols.join(','),...report.map(row=>cols.map(k=>row[k]).join(','))].join('\n')+'\n'
await mkdir('qa',{recursive:true})
await writeFile('qa/rematches.csv',file)
await writeFile('qa/rematches.json',JSON.stringify(report))
for(const s of strategies){
  const n=report.filter(r=>r[s+'Pass']).length
  console.log(s,n,'/',report.length,'cases,',report.filter(r=>!r.skipPass&&r[s+'Pass']).length,'additional wins,',
    report.filter(r=>r.skipPass&&!r[s+'Pass']).length,'reversals')
}
assert(report.some(r=>!r.skipPass&&r.balancedPass))
assert(report.filter(r=>r.balancedPass).length>report.filter(r=>r.skipPass).length)
