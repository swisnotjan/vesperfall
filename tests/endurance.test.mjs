import test from 'node:test'
import assert from 'node:assert/strict'
import { Game,defaults } from '../src/core/game.ts'
import { encodeSave,parseSave } from '../src/core/save.ts'
import { storyPages } from '../src/core/script.ts'
import { shop, simulate } from '../scripts/simulate.mjs'

const reload=g=>{
  const serialized=encodeSave(g)
  const copy=parseSave(serialized)
  assert(copy,`save rejected in ${g.r.stage} ${g.r.phase} ${g.r.text.scene} ${g.r.text.line}`)
  assert.equal(encodeSave(copy),serialized)
  return copy
}
for(const lang of ['ru','en'])for(const strict of [false,true])test('all books with real strikes, spending and saves · '+lang+(strict?' strict':' optional'),()=>{
  let g=new Game({...defaults(),lang,strict})
  const phases=new Set(),bosses=new Set(),stages=new Set(),heroes=new Set()
  let old='',deaths=0,frames=0,choices=0,active=0
  for(;frames<60000;frames++){
    const r=g.r
    const key=[r.phase,r.stage,r.text.scene,r.text.trial??'',g.coda].join('.')
    if(key!==old || frames%212===0)g=reload(g)
    old=key
    phases.add(r.phase)
    stages.add(r.stage)
    heroes.add(g.hero)
    if(g.boss)bosses.add(g.boss.type)
    if(r.phase==='victory')break
    if(r.phase==='fallen'){
      assert(++deaths<10,'repeated death at '+r.stage)
      shop(g)
      g.retry()
    }else if(r.phase==='clear'){
      g.update(.25)
    }else if(r.phase==='loot'){
      g.choose(choices++%2)
    }else{
      if(r.phase==='ready')shop(g)
      if(active++%199===129)assert(!g.type(g.expected==='x' || g.expected==='ч'?'b':'x'))
      assert(g.type(g.expected))
      g.update((strict?.15:.18)+(active%73===0?.31:0))
    }
    g.drain()
  }
  assert.equal(g.r.phase,'victory')
  assert.equal(choices,11)
  assert.equal(heroes.size,3)
  assert.equal(stages.size,18)
  assert.equal(bosses.size,6)
  assert.equal(g.legacy.cleared,18)
  assert.equal(g.legacy.opened,6)
  assert.equal(g.legacy.wins,1)
  assert.equal(g.legacy.catalogue.filter(Boolean).length,16)
  assert(g.r.stats.kills>1000)
  assert(g.r.stats.dodges>60)
  assert(g.r.stats.chars>16000)
  assert(g.legacy.upgrades.every(x=>x>=2))
  for(let i=0;i<18;i++)assert.equal(g.legacy.folio[i],storyPages(lang,i).flat().length)
  for(const phase of ['ready','fight','clear','loot','victory'])assert(phases.has(phase))
  const oldLegacy=structuredClone(g.legacy)
  g.restart(4)
  assert.equal(g.r.stage,12)
  assert.equal(g.r.phase,'ready')
  assert.equal(g.r.stats.chars,0)
  assert.equal(g.legacy.ash,oldLegacy.ash)
  assert.deepEqual(g.legacy.folio,oldLegacy.folio)
  assert.deepEqual(g.legacy.upgrades,oldLegacy.upgrades)
  reload(g)
})

test('same imperfect performance yields the same events, encounters and offers',()=>{
  const options={cpm:245,accuracy:.956,seed:1706,end:5,retries:1,quiet:true}
  const a=simulate(options),b=simulate(options)
  assert.deepEqual(a.snapshots,b.snapshots)
  assert.equal(encodeSave(a.g),encodeSave(b.g))
})

test('a fast typist cannot rely solely on speed and skip the forge',()=>{
  const {g,snapshots}=simulate({cpm:420,accuracy:.98,seed:12,quiet:true,strategy:'skip',retries:2})
  assert.equal(g.r.phase,'fallen')
  assert(snapshots.at(-1).stage>=2)
  assert(g.legacy.ash>60)
  assert(g.legacy.upgrades.every(n=>n===0))
  assert(g.upgrade(1))
  assert(g.upgrade(2))
  g.retry()
  assert.equal(g.r.phase,'ready')
  assert(g.r.player.hp===g.a.health)
})
