// Count whole casts, including their delayed circles, in unmodified campaigns.
// A "threatened" starting point would be caught by at least one of the impacts.
// We keep this separate from health loss (a barrier can absorb the damage).
import {mkdir, writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {Game,defaults} from '../src/core/game.ts'
import {simulate} from './simulate.mjs'

const rows=[],delays=[]
const inside=(pos,t)=>Math.hypot(pos.x-t.x,pos.y-t.y)<=t.radius+3
const hazardous=t=>t.boss&&t.radius>0
const ranges=[170,240,410,670]
for(const lang of ['ru','en'])for(const [i,cpm] of ranges.entries()){
  const strict=(lang==='en')!==(i%2===1)
  const g=new Game({...defaults(),strict,lang})
  const owner=new WeakMap(),owed=new Map()
  const cast=g.cast.bind(g),resolve=g.resolve.bind(g),strike=g.strike.bind(g),swing=g.swing.bind(g),type=g.type.bind(g)
  const active=()=>g.r.threats.some(t=>hazardous(t)&&t.delay>0)
  const finalize=()=>{
    if(!owed.size)return
    assert(!g.livingBoss||g.r.phase==='fallen','unanswered letters during live combat')
    for(const entry of owed.values()){
      if(g.r.phase==='fallen')entry.onDeath++
      else entry.onKill++
    }
    owed.clear()
  }
  g.cast=(e,clock)=>{
    const r=g.r,h=r.player,n=r.threats.length
    const x=h.x,y=h.y
    cast(e,clock)
    const group=r.threats.slice(n)
    if(!group.some(hazardous))return
    const row={lang,strict,cpm,stage:r.stage+1,spell:group[0].spell,circles:group.length,
      threatened:group.some(t=>inside({x,y},t)),impacts:0,clipped:false,typed:0,returned:0,onKill:0,onDeath:0}
    rows.push(row)
    for(const t of group)owner.set(t,row)
  }
  g.resolve=t=>{
    const row=owner.get(t)
    if(row&&g.livingBoss){
      row.impacts++
      if(row.impacts===row.circles)row.end=g.r.stats.time
      row.clipped||=inside(g.r.player,t)
    }
    resolve(t)
  }
  g.swing=(...args)=>{
    assert(!active(),'new hero swing during a damaging boss telegraph')
    return swing(...args)
  }
  g.type=key=>{
    const tell=g.r.threats.find(t=>hazardous(t)&&t.delay>0)
    const count=g.r.strikes.length
    const ok=type(key)
    if(ok&&key!==' '&&tell){
      const row=owner.get(tell)
      assert.equal(g.r.strikes.length,count+1)
      row.typed++
      owed.set(g.r.strikes.at(-1),row)
    }
    return ok
  }
  g.strike=hit=>{
    assert(!active(),'queued blow landed before the last impact')
    const row=owed.get(hit)
    if(row){
      assert.equal(row.impacts,row.circles)
      const delay=g.r.stats.time-row.end
      assert(delay>0)
      delays.push(delay)
      row.returned++
      owed.delete(hit)
    }
    return strike(hit)
  }
  const {snapshots}=simulate({game:g,cpm,accuracy:.97,strict,spaces:strict,quiet:true,
    variation:.27,retries:3,seed:960+i,onTick:()=>{
      if(g.r.phase==='fallen'||!g.livingBoss)finalize()
    }})
  finalize()
  assert.equal(g.r.phase,'victory')
  console.log(lang,cpm,strict?'required':'optional',snapshots.length,'scenes with retries')
}
const sum=(list,field)=>list.reduce((total,row)=>total+row[field],0)
const summarize=list=>{
  const complete=list.filter(x=>x.impacts===x.circles)
  const threatened=complete.filter(x=>x.threatened)
  return {casts:list.length,complete:complete.length,threatened:threatened.length,
    escaped:threatened.filter(x=>!x.clipped).length,
    entered:complete.filter(x=>!x.threatened&&x.clipped).length,
    typed:sum(list,'typed'),returned:sum(list,'returned'),onKill:sum(list,'onKill'),onDeath:sum(list,'onDeath')}
}
const report=summarize(rows)
delays.sort((a,b)=>a-b)
report.returnMs=[.5,.95,.99,1].map(q=>Math.round(1000*delays[Math.ceil(delays.length*q)-1]))
console.log(report)
console.table(Array.from({length:6},(_,i)=>({stage:i*3+3,...summarize(rows.filter(x=>x.stage===i*3+3))})))
console.table(ranges.map(cpm=>({cpm,...summarize(rows.filter(x=>x.cpm===cpm))})))
assert.equal(report.typed,report.returned+report.onKill+report.onDeath)
assert.equal(new Set(rows.map(x=>x.spell)).size,8)
assert(report.threatened>1500&&report.typed>7500)
assert(report.escaped>report.threatened*.90)
assert(report.returnMs[1]<650)
await mkdir('qa',{recursive:true})
await writeFile('qa/retreats.json',JSON.stringify({report,rows}))
