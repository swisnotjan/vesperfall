import test from 'node:test'
import assert from 'node:assert/strict'
import { Game,defaults } from '../src/core/game.ts'
import { OMENS } from '../src/core/map.ts'
import { power,price } from '../src/core/items.ts'
import { random } from '../src/core/random.ts'
import { encodeSave,parseSave } from '../src/core/save.ts'

// The balance profiles start a hero on a selected cycle. Here, actually carry
// one hero through several consecutive victories with the same inventory.
for(const lang of ['ru','en'])test('four linked victories with an evolving kit, full forge and reloads · '+lang,t=>{
  const roll=random(719)
  t.mock.method(Math,'random',random(214))
  let game=new Game({...defaults(),lang,strict:true},undefined,undefined,27413)
  let attempts=0,offers=0,checkpoints=0
  for(let cycle=0;cycle<4;cycle++){
    const omens=new Set(), stages=new Set()
    let lastCharacters=0
    const cycleStart=game.r.stats.time
    while(game.r.phase!=='victory' && game.r.stats.time-cycleStart<4300) {
      const r=game.r
      assert.notEqual(r.phase,'fallen','fallen on stage '+r.stage+' of cycle '+cycle)
      assert.equal(r.cycle,cycle)
      assert(r.charge>=0 && r.charge<game.a.bell)
      assert(r.player.hp>0 && r.player.hp<=game.a.health)
      assert(r.player.shield>=0 && r.player.shield<=game.a.shield)
      assert(r.enemies.length<48)
      stages.add(r.stage)
      if(game.map.omen)omens.add(game.map.omen)
      if (r.phase==='loot'){
        offers++
        const gain=r.offers.map(item=>{
          const wearing=r.kit[item.id>>2]
          return wearing?power(item)-power(wearing):6+item.tier
        })
        game.choose(Math.max(...gain)<.001?2:gain[0]>gain[1]?0:1)
        while(true){
          const rank=Math.min(...game.legacy.upgrades)
          if (price(rank)>game.legacy.ash) break
          const ok=game.upgrade(game.legacy.upgrades.indexOf(rank))
          assert(ok)
        }
      } else if (r.phase==='ready' || r.phase==='fight') {
        if(++attempts%43===0) game.type(game.expected==='x'?'z':'x')
        assert(game.type(game.expected))
      }
      game.update(.155+roll()*.047)
      game.drain()
      if (r.stats.chars>lastCharacters+71 || r.phase==='loot'){
        const before=encodeSave(game)
        assert(before.length<70000)
        game=parseSave(before)
        assert.ok(game)
        assert.equal(encodeSave(game),before)
        lastCharacters=r.stats.chars
        checkpoints++
      }
    }
    assert.equal(game.r.phase,'victory')
    assert.equal(game.r.stats.bosses,(cycle+1)*6)
    assert.equal(game.legacy.wins,cycle+1)
    assert.equal(game.legacy.bestCycle,cycle+1)
    assert.equal(stages.size,18)
    assert.deepEqual(omens,cycle?new Set(OMENS):new Set())
    const kit=structuredClone(game.r.kit), level=game.r.level
    const prior=game.r.seed
    game.advanceCycle()
    assert.equal(game.r.stage,0)
    assert.equal(game.r.level,level)
    assert.deepEqual(game.r.kit,kit)
    assert.notEqual(game.r.seed,prior)
  }
  assert.equal(offers,44)
  assert.equal(game.r.stats.bosses,24)
  assert(checkpoints>80)
  assert.deepEqual(game.legacy.upgrades,[5,5,5,5])
  assert(game.legacy.killed>1200)
  assert(game.legacy.catalogue.every(Boolean))
})
