import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, defaults } from '../src/core/game.ts'
import { itemSlot, newLegacy, price, rewards, scrap, starter, describe, attributes, bonus, inscription, remember, rarity } from '../src/core/items.ts'
import { loadGame, saveGame, SAVE_KEY, encodeSave, parseSave, MAX_SAVE_BYTES } from '../src/core/save.ts'
import { random } from '../src/core/random.ts'

const play=(lang='ru',strict=false,seed=423) => new Game({...defaults(),lang,strict},newLegacy(),undefined,seed)

test('rarity agrees with the slot in both equipment and loot',()=>{
  assert.deepEqual([0,5,10,15].map(id=>rarity({id,tier:4},'ru')),['Легендарный','Легендарный','Легендарное','Легендарная'])
  assert.equal(rarity({id:11,tier:1},'en'),'Uncommon')
})

test('a change of difficulty also affects the waiting enemies and respects wounds',()=>{
  const game=play()
  const map=game.map, rng=game.r.rng
  const before=game.r.enemies.map(e=>e.max)
  game.difficulty('nightmare')
  assert.ok(game.r.enemies.every((e,i)=>e.health===e.max && e.max>before[i]))
  const [a,b]=game.r.enemies
  game.type(game.expected)
  a.health=Math.ceil(a.max*.6)
  b.health=0
  game.difficulty('story')
  assert.ok(a.max<before[0] && Math.abs(a.health/a.max-.6)<.06)
  assert.equal(b.health,0)
  game.language('en')
  assert.equal(game.map,map)
  assert.equal(game.r.rng,rng)
})

test('every guardian relinquishes its own voice once, including after a save',()=>{
  for(let stage=2;stage<18;stage+=3) {
    const game=play()
    game.enter(stage,true)
    game.r.phase='clear'
    game.drain()
    for(let i=0;i<5;i++) game.update(.21)
    assert.equal(game.drain().filter(e=>e.kind==='wake').length,0)
    const local=store()
    saveGame(game,true,local)
    const resumed=loadGame(local)
    for(let i=0;i<6;i++)resumed.update(.1)
    const wakes=resumed.drain().filter(e=>e.kind==='wake')
    assert.equal(wakes.length,1)
    assert.equal(wakes[0].tag,['gold','poison','water','fire','ice','blood'][stage/3|0])
  }
})
const store=()=>{
  const data=new Map()
  return {setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)}
}
const serial=x=>JSON.parse(JSON.stringify(x))
test('portable save includes a pending attack and an independent chronicle',()=>{
  const source=play('en',true,8742)
  source.legacy.ash=728
  for(let i=0;i<9;i++)source.type(source.expected)
  const file=encodeSave(source)
  const active=play(), options=active.options
  const incoming=parseSave(file)
  assert.ok(incoming)
  assert.notEqual(active.legacy.ash,728)
  active.restore(incoming)
  assert.equal(encodeSave(active),file)
  assert.equal(active.options,options)
  assert.equal(active.expected,source.expected)
  assert.equal(active.drain().at(-1).kind,'enter')
  active.update(.23)
  source.update(.23)
  assert.deepEqual(serial(active.r),serial(source.r))
  assert.equal(parseSave(file.slice(2)),undefined)
  assert.equal(parseSave(file+' '.repeat(MAX_SAVE_BYTES)),undefined)
  assert.equal(parseSave(file.replace('"movingOn":false','"movingOn":true')),undefined)
})
function roundtrip(g){
  const memory=store()
  assert(saveGame(g,true,memory))
  const copy=loadGame(memory)
  assert.deepEqual(serial(copy.r),serial(g.r))
  assert.deepEqual(copy.legacy,g.legacy)
  assert.deepEqual(copy.options,g.options)
  assert.deepEqual(copy.map,g.map)
  assert.equal(copy.expected,g.expected)
  return copy
}

test('rewards use different slots, favour unfilled slots and roll all items and tiers',()=>{
  const ids=new Set(),tiers=new Set()
  for(let stage=0; stage<=15;stage++) for(let seed=0;seed<128;seed++){
    if(stage%3===1)continue
    const kit=starter(0,seed)
    const a=rewards(seed,stage,kit,.94,0,0)
    const b=rewards(seed,stage,kit,.99,0,0)
    assert.deepEqual(a,rewards(seed,stage,kit,.94,0,0))
    assert.notEqual(itemSlot(a[0]),itemSlot(a[1]))
    assert(!kit[itemSlot(a[0])])
    if(stage%3===2)assert(a[0].tier>=2)
    for (const [j,it] of a.entries()) {
      ids.add(it.id);tiers.add(it.tier)
      assert.notEqual(kit[itemSlot(it)]?.id,it.id)
      assert.equal(b[j].id,it.id)
      assert(b[j].tier>=it.tier)
      assert(describe(it,'ru').length && describe(it,'en').length)
    }
  }
  assert.equal(ids.size,15) // the sixteenth is the equipped starter
  assert.equal(tiers.size,5)
  assert(Array.from({length:50},(_,seed)=>rewards(seed,12,starter(4,seed),.95,0,0)).flat().some(q=>q.id===0))
})

test('salvage and replacement award exactly the value displayed, only once',()=>{
  for(const opt of [0,1,2]) {
    const g=play()
    g.r.player.hp=20
    g.settle()
    assert.equal(g.r.phase,'loot')
    const {offers,kit}=g.r,old=structuredClone(kit)
    const ash=offers.reduce((n,it,i)=>n+scrap(i===opt?kit[itemSlot(it)]:it),0)
    assert.equal(g.lootValue(opt),ash)
    for(const n of [undefined,3,-1,1.4]) g.choose(n)
    assert.equal(g.r.stage,0)
    g.choose(opt);g.choose(opt)
    assert.equal(g.r.stage,1)
    assert.equal(g.r.phase,'ready')
    assert.equal(g.legacy.ash,ash)
    assert.equal(g.r.stats.runes,ash)
    if(opt===2) {
      assert.deepEqual(kit,old)
      assert.equal(g.r.player.hp,56)
    }else {
      assert.deepEqual(kit[itemSlot(offers[opt])],offers[opt])
    }
  }
})

test('forge has four permanent paths, five ranks, no credit, and no purchase at cap',()=>{
  const g=play()
  assert(!g.upgrade(0))
  assert(!g.upgrade(9))
  const base=g.a
  const cost=[0,1,2,3,4].map(price).reduce((a,b)=>a+b,0)
  g.legacy.ash=cost*4+10
  for(let i=0;i<4;i++){
    for(let j=0;j<5;j++) assert(g.upgrade(i))
    assert.equal(g.legacy.upgrades[i],5)
    assert(!g.upgrade(i))
  }
  g.restart(5)
  assert.equal(g.r.stage,0)
  assert.equal(g.legacy.ash,10)
  assert.equal(g.a.health,base.health+40)
  assert.equal(g.r.player.hp,g.a.health)
  assert(g.a.crit>base.crit && g.a.attack>base.attack && g.a.shield>base.shield)
  roundtrip(g)
})

test('broken current snapshots fall back to the last good room, storage errors are harmless',()=>{
  const g=play('en',true,70000)
  const memory=store()
  assert(saveGame(g,true,memory))
  const raw=memory.getItem(SAVE_KEY)
  const changes=[
    s=>s.version=100, s=>s.run.enemies[0].type='unknown', s=>s.run.text.char=334, s=>s.run.kit[0]=null,
    s=>s.run.enemies[0].x=null, s=>s.run.player.hp=-5, s=>s.run.player.hp=200, s=>s.run.stage=18,
    s=>s.run.text.previous=['<i>bad</i>'], s=>s.run.phase='loot', s=>s.run.phase='victory',s=>s.run.threats=[{}],
    s=>s.legacy.ash=-1, s=>s.legacy.opened=8, s=>s.run.stats.best=null, s=>s.run.pack=5, s=>s.run.strikes=[{}],
    s=>s.run.recent.push(null), s=>s.options.lang=null,s=>s.legacy.upgrades=[0,0,6,0],
  ]
  for(const change of changes){
    const altered=JSON.parse(raw)
    altered.run.seed=99
    change(altered)
    memory.setItem(SAVE_KEY,JSON.stringify(altered))
    const result=loadGame(memory)
    if(altered.options.lang===null)assert.equal(result.options.lang,'ru')
    else assert.equal(result.r.seed,g.r.seed,change.toString())
  }
  memory.setItem(SAVE_KEY,'{"version":2,')
  assert.equal(loadGame(memory).r.seed,g.r.seed)
  memory.removeItem(SAVE_KEY+'.last')
  assert.equal(loadGame(memory).r.phase,'ready')
  const broken={getItem(){throw Error('disabled')},setItem(){throw Error('quota')}}
  assert.equal(saveGame(g,true,broken),false)
  assert.equal(loadGame(broken).r.phase,'ready')
})

test('in-flight strike, movement and cast resume exactly and remain deterministic',()=>{
  const a=play()
  a.enter(2,true)
  a.type(a.expected)
  a.cast(a.boss)
  a.update(.04)
  assert(a.r.strikes.length && a.r.threats.length && a.r.player.walking && a.r.player.vx>0)
  const b=roundtrip(a)
  for(let frame=0;frame<260;frame++){
    if(frame%10===0){a.type(a.expected);b.type(b.expected)}
    a.update(1/60); b.update(1/60)
  }
  assert.deepEqual(serial(a.r),serial(b.r))
  a.r.player.hp=1
  a.r.player.shield=a.r.player.invuln=0
  a.hurt(999,a.r.enemies[0],'fire')
  assert.equal(a.r.phase,'fallen')
  roundtrip(a)
})

for (const lang of ['ru','en']) for(const strict of [false,true]) {
  test('full campaign via keys, save at every phase, cycle and retry · '+lang+(strict?' strict':' optional'),()=>{
    let g=play(lang,strict,148877)
    const roll=random(388)
    const phases=new Set(),stages=new Set(),bosses=new Set()
    let last='',due=0,offers=0
    for(let step=0;step<120000;step++) {
      if(last!==g.r.stage+g.r.phase) {
        last=g.r.stage+g.r.phase
        phases.add(g.r.phase);stages.add(g.r.stage)
        if(g.boss) bosses.add(g.boss.type)
        g=roundtrip(g)
      }
      const r=g.r
      if(r.phase==='victory')break
      assert.notEqual(r.phase,'fallen')
      if(r.phase==='loot'){
        assert.equal(r.offers.length,2)
        g.choose(offers++%3)
        continue
      }
      if((r.phase==='fight'||r.phase==='ready')&&due<=step){
        if(r.phase==='fight'&&roll()<.03) g.type(g.expected==='я'?'ю':'я')
        assert(g.type(g.expected))
        due=step+3+Math.floor(roll()*4)
      }
      g.update(1/30)
      g.drain()
      if(step%231===0)g=roundtrip(g)
      assert(Number.isFinite(r.player.hp+r.player.x+r.player.y))
      assert(r.player.hp<=g.a.health && r.player.hp>=0)
      assert(r.player.shield<=g.a.shield)
      assert(r.enemies.every(e=>Number.isFinite(e.health+e.x+e.y)))
    }
    assert.equal(stages.size,18)
    assert.equal(phases.size,5)
    assert.equal(g.r.phase,'victory')
    assert.equal(offers,11)
    assert.equal(bosses.size,6)
    assert.equal(g.r.stats.bosses,6)
    assert(g.r.stats.kills>280)
    assert.equal(g.legacy.opened,5)
    assert.equal(g.voices,6)
    const level=g.r.level,kit=structuredClone(g.r.kit),earned=g.legacy.ash
    g.advanceCycle()
    assert.equal(g.r.cycle,1)
    assert.equal(g.r.level,level)
    assert.deepEqual(g.r.kit,kit)
    assert.equal(g.r.stage,0)
    assert(g.r.enemies[0].max>play().r.enemies[0].max*1.8)
    assert.equal(g.r.phase,'ready')
    roundtrip(g)
    g.tune(3)
    g.restart(3,1)
    assert.equal(g.voice,3)
    assert.equal(g.r.stage,9)
    assert.equal(g.r.cycle,1)
    assert(g.r.level>16)
    assert.equal(g.legacy.ash,earned)
    assert.equal(g.r.stats.words,0)
    roundtrip(g)
  })
}


test('engravings match displayed values, stack across gear and archive only the finest copy',()=>{
  const legacy=newLegacy()
  for(let mark=0;mark<6;mark++){
    const kit=[0,5,10,12].map(id=>({id,tier:4,rank:5,mark}))
    const amount=[10,5,3,6,13,3][mark]
    for(const it of kit) {
      assert(inscription(it,'en').includes('+'+amount))
      assert(inscription(it,'ru').includes('+'+amount))
      assert.equal(inscription({...it,tier:1},'en'),'')
    }
    assert.equal(bonus(kit,mark),amount*4)
    if(mark===0)assert.equal(attributes(kit,1,legacy).health,140)
    if(mark===3)assert.equal(attributes(kit,1,legacy).shield,42)
    if(mark===2)assert.equal(Math.round(attributes(kit,1,legacy).crit*1000),185)
  }
  const found={id:6,tier:4,rank:1,mark:3}
  remember(legacy,found)
  remember(legacy,{...found,tier:3,rank:5})
  assert.deepEqual(legacy.catalogue[6],found)
  assert.notStrictEqual(legacy.catalogue[6],found)
  const g=play()
  g.legacy=legacy
  g.restart()
  assert.deepEqual(g.legacy.catalogue[6],found)
  roundtrip(g)
})

test('causeway vows never block progress and pay exactly once',()=>{
  const g=play('en')
  for(const kind of ['chain','precise','swift']){
    g.enter(1,true)
    const r=g.r
    r.vow={kind,goal:3,count:0}
    const typeOne=()=>{ for(const k of g.current) g.type(k) }
    typeOne()
    assert.equal(r.vow.count,1)
    g.type(g.expected==='z'?'x':'z')
    assert.equal(r.vow.count,kind==='chain'?0:1)
    const balance=g.legacy.ash
    const completed=g.legacy.vows
    for(let i=0;i<14;i++)typeOne()
    assert.equal(r.vow.count,3)
    assert.equal(g.legacy.ash,balance+6)
    assert.equal(g.legacy.vows,completed+1)
    assert.equal(g.drain().filter(e=>e.kind==='vow').length,1)
    roundtrip(g)
    g.enter(2,true)
    assert.equal(g.r.vow,undefined)
  }
  g.options.difficulty='story'
  g.r.bestCpm=320
  for(let i=0;i<40;i++){g.r.seed=i;g.enter(1,true);assert.notEqual(g.r.vow.kind,'swift')}
})
