import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/core/game.ts'
import { OMENS, buildMap } from '../src/core/map.ts'
import { encodeSave,parseSave } from '../src/core/save.ts'

const startingOmen=(omen,room=0)=>{
  const g=new Game()
  g.legacy.opened=5
  g.legacy.wins=1
  let seed=1
  while(buildMap(seed,room,1).omen!==omen)seed++
  g.restart(0,1,seed)
  g.enter(room,true)
  g.r.phase='fight'
  g.r.kit=[{id:0,tier:0,rank:0},null,null,null]
  g.r.player.hp=g.a.health-10
  g.r.player.shield=0
  g.drain()
  return g
}
const word=g=>{for(const key of g.current)assert.equal(g.type(key),true)}
test('omens are dealt once each, last a chapter, survive reload and only start on the second cycle',()=>{
  const first=new Set()
  for(let seed=1;seed<60;seed++){
    const order=new Set()
    for(let i=0;i<18;i+=3){
      assert.equal(buildMap(seed,i).omen,undefined)
      const om=buildMap(seed,i,3).omen
      assert(OMENS.includes(om))
      order.add(om)
      for(let j=1;j<=2;j++) assert.equal(buildMap(seed,i+j,3).omen,om)
    }
    assert.equal(order.size,6)
    first.add([...order][0])
  }
  assert.equal(first.size,6)
  for(const name of OMENS) {
    const g=startingOmen(name)
    assert.equal(parseSave(encodeSave(g)).map.omen,name)
  }
})
test('Toll costs an extra charge, the relic reduces it, and overcharge does not leak to a new chapter',()=>{
  const g=startingOmen('toll',2)
  assert.equal(g.a.bell,6)
  const {boss}=g
  g.ringBell(false)
  assert.equal(boss.max-boss.health,Math.round((23+g.r.level)*1.7))
  g.r.kit[3]={id:12,rank:1,tier:1}
  assert.equal(g.a.bell,5)
  g.r.charge=4
  g.enter(3)
  assert.equal(g.a.bell,4)
  assert.equal(g.r.charge,3)
})
test('Hunger exchanges incoming damage for life on kill',()=>{
  const g=startingOmen('hunger')
  const h=g.r.player, e=g.r.enemies[0], hp=h.hp
  g.hurt(20,e,'blood')
  assert.equal(hp-h.hp,24)
  g.damage(e,e.health,'gold')
  assert.equal(hp-h.hp,22)
})
test('Squall treats a six-letter word as a lightning finisher',()=>{
  const g=startingOmen('storm')
  word(g);word(g);word(g)
  const hits=g.drain().filter(e=>e.kind==='word')
  assert.deepEqual(hits.map(e=>e.long),g.r.text.previous.map(w=>w.length>=5))
  assert.equal(g.stormLength,5)
  g.r.enemies[0].health=g.r.enemies[0].max=800
  g.strike({target:g.r.enemies[0].id,heavy:true,perfect:true,fast:false,length:6,origin:g.r.player})
  assert(g.drain().some(e=>e.kind==='lightning'))
})
test('Wildfire consumes a stored charge on mistakes and ignites the entire pack on a triple',()=>{
  const g=startingOmen('cinder')
  word(g);word(g);word(g)
  assert(g.r.enemies.every(e=>e.fire>3))
  assert.equal(g.r.charge,3)
  assert(!g.type(g.expected==='ы'?'я':'ы'))
  assert.equal(g.r.charge,0)
})
test('Mirror parries require one extra letter and reflect frost damage before the next hit',()=>{
  const g=startingOmen('glass',2)
  const b=g.boss
  g.cast(b)
  assert.equal(g.r.threats[0].need,5)
  for(let i=0;i<4;i++)g.counter()
  assert.equal(b.health,b.max)
  g.counter()
  assert.equal(g.r.threats.length,0)
  assert.equal(b.max-b.health,Math.round(g.a.attack*18))
})
test('the Hunt places an elite at the head of each group with double ash',()=>{
  const g=startingOmen('hunt',1)
  const elite=g.r.enemies[0]
  assert(elite.elite)
  g.damage(elite,elite.health,'fire')
  assert.equal(g.legacy.ash,4)
  const next=g.r.enemies.length
  g.wave(1)
  assert(g.r.enemies[next].elite)
})
