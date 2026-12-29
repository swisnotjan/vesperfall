import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/core/game.ts'
import { buildMap, constrain, entrance, iso, roadBand, roadY, spanAt } from '../src/core/map.ts'
import { xy, pos } from '../src/core/random.ts'

test('each chapter has a repeatable, distinct route from start to guardian',()=>{
  const keys = new Set()
  for (let stage=0; stage<18; stage++) {
    const m=buildMap(stage)
    assert.deepEqual(m,buildMap(stage))
    assert.equal(m.biome,Math.floor(stage/3))
    assert.equal(m.room,stage%3)
    const start=entrance(m)
    assert.deepEqual(constrain(m,pos(start),true),start)
    assert(m.nodes.length>0)
    assert(m.packs.every(n=>n>0))
    if (m.room===2) assert.deepEqual(m.packs,[1])
    else {
      assert(m.packs.at(-1)>m.packs[0])
      const g=new Game()
      g.enter(stage,true)
      assert.equal(g.book.pages,m.packs.length)
      for(let repeat=0;repeat<3;repeat++){
        const other=new Game()
        other.enter(stage,true)
        assert.deepEqual(other.r.enemies,g.r.enemies)
        assert.deepEqual(other.map,m)
      }
    }
    if (m.room===1) keys.add(JSON.stringify(m.nodes))
  }
  assert.equal(keys.size,6)
})

test('all roads are connected, walkable and lie on the two isometric axes',()=>{
  for (let stage=1; stage<18; stage+=3) {
    const map=buildMap(stage)
    const {nodes}=map
    for(let i=1;i<nodes.length;i++){
      const a=nodes[i-1],b=nodes[i]
      assert(b.x>a.x)
      assert.equal((b.x-a.x)%32,0)
      assert(Math.abs(Math.abs(b.y-a.y)*iso-(b.x-a.x)*.5)<.001)
      assert.equal(spanAt(nodes,(a.x+b.x)*.5),i-1)
    }
    for (let x=-80; x<=nodes.at(-1).x+80; x+=4){
      const y=roadY(nodes,x)
      const band=roadBand(nodes,x)
      assert(y*iso>band.top+55 && y*iso<band.bottom-55)
      assert.deepEqual(constrain(map,xy(x,y),true),xy(x,y))
      for(const sign of [-1,1]) {
        const p=constrain(map,xy(x,sign*1e5))
        assert(p.y*iso>=band.top+28.99 && p.y*iso<=band.bottom-28.99)
        assert.deepEqual(constrain(map,pos(p)),p)
      }
    }
  }
})

test('each new group is distinct from the knight and from other silhouettes',()=>{
  const clearance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*iso)
  for(const difficulty of ['story','normal','nightmare']) {
    const g=new Game()
    g.difficulty(difficulty)
    for (let stage=0;stage<18;stage++){
      g.enter(stage,true)
      const r=g.r
      assert.equal(r.enemies.length,g.map.packs[0])
      assert(r.enemies.every(e=>clearance(e,r.player)>60))
      for(const e of r.enemies) {
        assert.deepEqual(constrain(g.map,pos(e)),pos(e))
        assert(r.enemies.every(q=>q.id===e.id || clearance(q,e)>38))
      }
    }
  }
})

test('enemy groups grow along both axes of the journey',()=>{
  for(const room of [0,1]) {
    const counts=Array.from({length:6},(_,i)=>buildMap(i*3+room).packs.reduce((a,b)=>a+b,0))
    assert(counts.at(-1)>=counts[0]*2)
    assert(counts.every((v,i)=>!i||v>=counts[i-1]))
  }
})
