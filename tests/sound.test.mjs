import test from 'node:test'
import assert from 'node:assert/strict'
import { sound } from '../src/sound.ts'

const cueList=(event)=>{
  const cues=[]
  const mix=sound.play
  sound.play=(name,pan,gain)=>cues.push(name)
  try {sound.event(event,.5)}
  finally {sound.play=mix}
  return cues
}

test('type, fumble, equipment, victory and impacts keep their own sounds',()=>{
  for (const kind of ['key','miss','equip','salvage','loot','hurt','level','bell']) assert.deepEqual(cueList({kind}),[kind])
  assert.deepEqual(cueList({kind:'swing'}),['slash'])
  assert.deepEqual(cueList({kind:'strike',heavy:true,tag:'steel'}),['heavy'])
  assert.deepEqual(cueList({kind:'strike',heavy:true,tag:'fire'}),['fire'])
  assert.deepEqual(cueList({kind:'hit',tag:'steel'}),['hit'])
  assert.deepEqual(cueList({kind:'hit',tag:'gold',heavy:true}),[])
  assert.deepEqual(cueList({kind:'bell',tag:'ice'}),['ice','bell'])
  assert.deepEqual(cueList({kind:'bell',tag:'blood',heavy:true}),['bell'])
  assert.deepEqual(cueList({kind:'vow'}),['loot'])
  assert.deepEqual(cueList({kind:'win'}),['debt'])
  assert.deepEqual(cueList({kind:'clear',boss:true}),['penny'])
  assert.deepEqual(cueList({kind:'voice'}),['penny'])
  assert.deepEqual(cueList({kind:'toll'}),['debt'])
})

test('one multi-target spell plays once even across staggered impacts',()=>{
  sound.event({kind:'enter'})
  const t={kind:'attack',spell:'meteor',id:2,boss:true}
  assert.deepEqual(cueList(t),['fire'])
  assert.deepEqual(cueList(t),[])
  assert.deepEqual(cueList({...t,spell:'tide',id:3}),['tide'])
  assert.deepEqual(cueList({...t,spell:'roots',id:4}),['roots'])
  assert.deepEqual(cueList({...t,spell:'hail',id:5}),['ice'])
})
