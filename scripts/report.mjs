/** Rebuild the portable report from simulated keystrokes, with no live player data. */
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {locationName} from '../src/verses.ts'

const results=[]
for(const suite of ['skills','gear','bare','stress']){
  const rows=JSON.parse(await readFile('qa/'+suite+'.json','utf8'))
  assert(rows.length && rows.some(r=>r.job.lang==='ru') && rows.some(r=>r.job.lang==='en'),suite)
  for(const row of rows){
    const {job,snapshots:ss,result}=row
    const sum=k=>ss.reduce((s,n)=>s+n[k],0)
    const levels=ss.filter(s=>s.attempt===1)
    assert.equal(ss.filter(s=>s.pass).length,result)
    assert.equal(levels.length,Math.min(18,result+1))
    assert(levels.every((s,i)=>s.stage===i && s.low>=0 && s.max>0 && s.low<=s.max))
    results.push({
      suite,lang:job.lang,cpm:job.cpm,accuracy:job.accuracy,difficulty:job.difficulty,
      strategy:job.strategy,gear:job.gear,strict:+job.spaces,jitter:job.variation,seed:job.seed,
      cleared:result,beforeFirstDefeat:ss.find(s=>!s.pass)?.stage??18,defeats:ss.length-result,
      seconds:sum('seconds'),chars:sum('letters'),errors:sum('errors'),kills:sum('kills'),
      dodges:sum('dodges'),markedImpacts:sum('impact'),inArea:sum('unsafe'),overtimeLetters:sum('trial'),
      ...Object.fromEntries(Array.from({length:18},(_,i)=>['hp'+(i+1),
        levels[i]?Math.round(1000*levels[i].low/levels[i].max)/10:'']))
    })
  }
}
const columns=Object.keys(results[0])
assert(results.every(r=>columns.every(k=>typeof r[k]==='string'||Number.isFinite(r[k]))))
await writeFile('docs/runs.csv',[columns.join(','),...results.map(row=>columns.map(k=>row[k]).join(','))].join('\n')+'\n')

const paired=results.filter(r=>r.suite==='bare')
const rematch=JSON.parse(await readFile('qa/rematches.json','utf8'))
const choices=['skip','balanced','simple','guard','blade']
assert(rematch.length>0&&rematch.every(r=>choices.every(k=>[0,1].includes(r[k+'Pass']))))
await writeFile('docs/rematches.csv',await readFile('qa/rematches.csv','utf8'))
const skill=results.filter(r=>r.suite==='skills' && r.difficulty==='normal')
const match=(a,b)=>a.cpm===b.cpm && a.accuracy===b.accuracy && a.seed===b.seed && a.lang===b.lang
assert(paired.every(a=>paired.some(b=>a.strategy!==b.strategy && match(a,b))))
const data={
  rematch:rematch.map(r=>[r.lang,r.stage,...choices.map(k=>r[k+'Pass'])]),
  paired:paired.map(r=>[r.lang,r.cpm,r.strategy,r.cleared,r.beforeFirstDefeat]),
  skill:skill.map(r=>[r.lang,r.cpm,Math.round(r.accuracy*100),r.cleared,r.defeats,r.seconds,
    ...Array.from({length:18},(_,i)=>r['hp'+(i+1)])]),
  locations:Array.from({length:18},(_,i)=>locationName('ru',i))
}
const template=await readFile('docs/tempo.template','utf8')
await writeFile('docs/tempo.html',template.replace('/*DATA*/',()=>JSON.stringify(data)))
console.log(results.length,'campaigns,',paired.length/2,'paired campaigns,',rematch.length,'five-way rematches,',skill.length,'skill tests on normal difficulty')
