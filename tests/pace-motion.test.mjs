import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,defaults} from '../src/core/game.ts'
import {gap,reach} from '../src/core/motion.ts'
import {freshPace,noteLetter,targetPace,tempo} from '../src/core/pace.ts'
import {encodeSave,parseSave} from '../src/core/save.ts'
const seconds=(g,n)=>{while(n>1e-8){const t=Math.min(.25,n);g.update(t);n-=t}}
const g0=()=>new Game(defaults())
const point=({x,y})=>({x,y})

test('normal movement is bounded at 24, 30, 60 and 144 frames/s, including slow frames',()=>{
  for (const hz of [24,30,60,144]){
    for (const stage of [0,1,2,8,16]){
      const g=g0()
      g.legacy.opened=5
      g.restart(stage/3|0)
      g.enter(stage,true)
      const r=g.r,h=r.player
      let time=0,due=0
      for(let j=0;j<hz*13;j++){
        const was=point(h)
        if(time>=due) {
          const enemies=r.enemies.map(point)
          g.type(g.expected)
          assert.deepEqual(point(h),was)
          assert.deepEqual(r.enemies.map(point),enemies)
          due+=.114
        }
        const dt=j===120?.113:1/hz
        g.update(dt)
        g.drain()
        time+=dt
        assert(gap(was,h)<=226*dt+.0001,'unbounded motion, including a sidestep')
        for(const e of r.enemies)if(e.health>0)assert(gap(e,h)>reach(e)-2.5)
      }
    }
  }
})

test('hard hits and crowd contact never write to the target position',()=>{
  const g=g0(),r=g.r
  const caster=r.enemies.find(e=>e.role===1)
  r.enemies=[caster]
  r.target=caster.id
  caster.max=caster.health=100000
  caster.cooldown=20
  caster.x=61;caster.y=0
  const original=point(caster)
  for(let i=0;i<42;i++){
    g.type(g.expected)
    seconds(g,.137)
    if(i===18)g.damage(caster,25,'steel',true,true)
    assert.deepEqual(point(caster),original)
  }
  assert(gap(caster,r.player)>reach(caster))
  assert(!r.player.walking)
})

test('faster input queues the next pose rather than rewinding a swing',()=>{
  const g=g0(),h=g.r.player
  g.r.text.word=1 // мать
  g.type(g.expected)
  const length=h.swing
  seconds(g,.078)
  g.type(g.expected)
  const middle=h.swing
  assert(middle<length)
  assert.equal(h.queued,1)
  g.type(g.expected)
  g.type(g.expected)
  assert.equal(h.queued,2)
  assert.equal(h.swing,middle)
  seconds(g,.17)
  assert(h.heavy && h.swing>.25)
  assert.equal(h.queued,0)
})

test('the first line waits, a single key cannot sustain combat, menu and reload do not reset pressure',()=>{
  const g=g0()
  const before=encodeSave(g)
  seconds(g,120)
  assert.equal(encodeSave(g),before)
  g.type(g.expected)
  seconds(g,3.8)
  assert(g.r.pace.strain>3)
  const copy=parseSave(encodeSave(g))
  assert.deepEqual(copy.r.pace,g.r.pace)
  seconds(copy,54)
  assert.equal(copy.r.phase,'fallen')
  assert.equal(copy.r.stats.chars,1)
})

test('a short burst or pause cannot ratchet the baseline to a new speed',()=>{
  const p=freshPace()
  let now=0
  for(let i=0;i<=72;i++){
    noteLetter(p,now,140)
    now+=.25
  }
  assert.equal(p.rate,288)
  const old=tempo(p,'normal',0)
  for(let i=0;i<6;i++)noteLetter(p,now+=.07,140)
  assert.equal(p.rate,288)
  for(let i=0;i<6;i++)noteLetter(p,now+=.89,140)
  assert(p.rate>257 && p.rate<288)
  p.strain=1.5
  assert(tempo(p,'normal',0)<old)
  p.strain=5
  assert(tempo(p,'normal',0)>old)
  assert(targetPace(p,'story',3)<targetPace(p,'normal',3))
  assert(targetPace(p,'nightmare',3)>targetPace(p,'normal',3))
})

test('a completed passage ends a wave, preserves the next sentence, and advances to the next bridge span',()=>{
  const g=g0()
  for (const stage of [0,1,4,10,16]){
    g.enter(stage,true)
    const r=g.r
    while(r.text.scene===0 && r.phase!=='fallen'){
      g.type(g.expected)
      seconds(g,.082)
    }
    const next=g.current
    assert(r.turnIn>0)
    seconds(g,.11)
    assert.equal(g.current,next)
    seconds(g,5)
    assert.equal(r.pack,1)
    assert.equal(r.phase,'fight')
    assert(!r.movingOn)
    assert(g.progress>0 && g.progress<1)
    assert(r.enemies.some(e=>e.health>0))
  }
})

test('changing mode never cuts passages or alters an active word',()=>{
  const g=g0()
  for(const stage of [0,1,4,9,13]){
    g.legacy.cleared=stage
    g.legacy.opened=Math.floor(stage/3)
    g.difficulty('normal')
    g.enter(stage,true)
    const n=g.book.pages
    g.difficulty('story')
    assert.equal(g.book.pages,n)
    assert.equal(g.book.pages,g.map.packs.length)
    g.type(g.expected)
    const r=g.r, before=structuredClone(r.text)
    const input=g.current
    g.difficulty('nightmare')
    assert.deepEqual(r.text,before)
    assert.equal(g.current,input)
    assert.equal(g.book.pages,n)
    const copy=parseSave(encodeSave(g))
    assert.equal(copy.expected,g.expected)
    assert.deepEqual(copy.map,g.map)
  }
})

test('malformed pace, script and motion snapshots fail closed',()=>{
  const g=g0()
  const raw=encodeSave(g)
  for (const damage of [
    s=>s.run.pace.rate=-1, s=>s.run.pace.letters=12,s=>s.run.pace.strain=70,
    s=>s.run.camp.level=44,s=>s.run.player.stride=-2,s=>s.run.player.vx=1000,
    s=>s.run.enemies[0].vy='bad',s=>s.run.text.trial=0,s=>s.legacy.folio[4]=10000,
  ]){
    const altered=JSON.parse(raw)
    damage(altered)
    assert.equal(parseSave(JSON.stringify(altered)),undefined)
  }
})

test('slow, accurate long words build more barrier, even below the speed bonus',()=>{
  const g=g0()
  const barrier=n=>{
    const h=g.r.player
    g.r.charge=0
    h.shield=0
    g.r.text.char=g.current.length-1
    g.r.wordStart=-10
    assert.equal(g.current.length,n)
    assert(g.type(g.expected))
    return h.shield
  }
  const small=barrier(2)
  assert(small>0)
  g.r.text.word=5
  const large=barrier(6)
  assert(large>small)
})

test('a passage adjusts attack timing within tight bounds and never recalculates on a key or a reload',()=>{
  const seen=[]
  const g=g0()
  for (const language of ['ru','en']) {
    g.language(language)
    for(let i=0;i<18;i++) {
      g.legacy.cleared=18
      g.legacy.opened=6
      g.enter(i,true)
      const {attackTempo}=g.book
      assert(attackTempo>=.94 && attackTempo<=1.055)
      seen.push(attackTempo)
      g.type(g.expected)
      seconds(g,.37)
      assert.equal(g.book.attackTempo,attackTempo)
      assert.equal(parseSave(encodeSave(g)).book.attackTempo,attackTempo)
    }
  }
  assert(Math.min(...seen)<1 && Math.max(...seen)>1)
})
