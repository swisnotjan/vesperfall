import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/core/game.ts'
import { gap,reach } from '../src/core/motion.ts'
import { distance,pos } from '../src/core/random.ts'
import { constrain } from '../src/core/map.ts'
import { planExit } from '../src/core/evasion.ts'
import { encodeSave,parseSave } from '../src/core/save.ts'

const arena=stage=>{
  const g=new Game()
  g.legacy.cleared=stage
  g.legacy.opened=Math.floor(stage/3)
  g.enter(stage,true)
  const {player:h,pace}=g.r
  h.x=h.y=0
  g.r.phase='fight'
  pace.rate=215
  pace.groups=6
  g.drain()
  return g
}

test('equally safe exits use a stable heading even with sub-pixel rounding differences',()=>{
  const g=arena(8)
  const h=g.r.player
  for(const radius of [46,56,60,68,72,104,157]){
    let first
    for(let i=-25;i<=25;i++){
      h.x=5.13877+i*1e-13
      h.y=-9.494+i*2e-13
      const zone={...pos(h),radius,delay:1.55,source:1,id:7}
      const p=planExit(h,g.map,[],[zone],1)
      const direction={x:p.x-h.x,y:p.y-h.y}
      first??=direction
      assert(distance(first,direction)<1e-7,'unstable exit at '+radius)
      assert(distance(p,h)>radius+3)
    }
  }
})

test('retreats through the last delayed impact, then releases every buffered letter',()=>{
  for(let stage=2;stage<18;stage+=3) {
    const g=arena(stage)
    const b=g.boss
    const {player:h}=g.r
    const start=pos(h)
    const firstHp=b.health
    g.cast(b)
    assert(h.evade)
    let steps=0,chars=0
    const points=[]
    while(g.r.threats.some(q=>q.boss) && steps<260){
      if(steps%11===0){
        assert(g.type(g.expected))
        chars++
      }
      g.update(1/60)
      points.push(pos(h))
      const events=g.drain()
      assert(!events.some(e=>['strike','swing'].includes(e.kind)),b.type)
      assert.equal(h.swing,0)
      assert.equal(g.r.strikes.length,chars)
      assert.equal(b.health,firstHp)
      steps++
    }
    assert(steps>25 && steps<260)
    assert(gap(start,h)>28,b.type+' stayed still')
    assert(h.evade?.moved)
    assert(h.evade?.resolved)
    assert(!h.evade?.clipped,b.type+' clipped')
    for(let i=1;i<points.length;i++)assert(gap(points[i-1],points[i])<=226/60+.001)
    for(let i=0;i<38;i++)g.update(1/60)
    assert(!h.evade)
    assert.equal(g.r.stats.dodges,1)
    assert.equal(g.r.strikes.length,0)
    assert(g.drain().some(e=>e.kind==='strike'))
    assert(b.health<firstHp,b.type+' did not counterattack')
  }
})

test('an impact that cannot be escaped still deals damage and never awards a dodge',()=>{
  const g=arena(2)
  g.cast(g.boss)
  for(const t of g.r.threats){t.radius=999;t.delay=.36}
  const hp=g.r.player.hp
  for(let n=0;n<40;n++)g.update(1/60)
  assert(g.r.player.hp<hp)
  assert.equal(g.r.stats.dodges,0)
  assert(!g.drain().some(e=>e.kind==='dodge'))
})

test('an uninterrupted summon can spawn guards but does not force a defensive run',()=>{
  const g=arena(2)
  g.boss.pattern=1
  g.cast(g.boss)
  assert(!g.r.player.evade)
  assert(g.type(g.expected))
  assert(g.r.player.swing>0)
  for(let n=0;n<145;n++)g.update(1/60)
  assert(g.r.enemies.length>1)
})

test('simultaneous tells are re-planned as a group and survive a save at the arena wall',()=>{
  for(const side of [-1,1]) {
    const g=arena(8)
    const h=g.r.player
    h.x=193*side;h.y=8
    g.boss.x=79*side
    g.cast(g.boss)
    g.type(g.expected)
    const group=g.r.threats
    assert(group.length>1)
    assert(group.at(-1).delay>group[0].delay)
    g.update(.1)
    const old=h.evade.id
    const t={...group[2],id:++g.r.sequence,delay:1.75,total:1.75,x:h.x-85*side}
    g.r.threats.push(t)
    g.update(.1)
    assert.notEqual(h.evade.id,old)
    assert.equal(h.evade.id,t.id)
    const twin=parseSave(encodeSave(g))
    assert(twin)
    for(let n=0;n<180;n++){
      for(const x of [g,twin]){
        if(n%14===0)x.type(x.expected)
        x.update(1/60)
      }
      assert.equal(encodeSave(g),encodeSave(twin))
      assert(Math.abs(h.x)<=211)
      assert(distance(h,constrain(g.map,pos(h),true))<.05)
      for(const e of g.r.enemies.filter(f=>f.health))assert(gap(e,h)>=reach(e)-2.01)
    }
  }
})

test('waiting on a single letter leaves the hero exposed even in a boss arena',()=>{
  const g=arena(2)
  g.type(g.expected)
  for(let i=0;i<2000 && g.r.phase==='fight';i++)g.update(.2)
  assert.equal(g.r.phase,'fallen')
  assert.equal(g.r.stats.chars,1)
})
