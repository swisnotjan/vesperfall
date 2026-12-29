import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, defaults } from '../src/core/game.ts'
import { itemSlot, newLegacy, price, rewards, scrap, starter, describe, attributes, bonus, inscription, remember, rarity } from '../src/core/items.ts'
import { loadGame, saveGame, SAVE_KEY, encodeSave, parseSave, MAX_SAVE_BYTES } from '../src/core/save.ts'


const play=(lang='ru',strict=false) => new Game({...defaults(),lang,strict},newLegacy())

test('rarity agrees with the slot in both equipment and loot',()=>{
  assert.deepEqual([0,5,10,15].map(id=>rarity({id,tier:4},'ru')),['Легендарный','Легендарный','Легендарное','Легендарная'])
  assert.equal(rarity({id:11,tier:1},'en'),'Uncommon')
})

test('a change of difficulty also affects the waiting enemies and respects wounds',()=>{
  const game=play()
  const map=game.map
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
  assert(!("rng" in game.r))
})

test('the six voices unlock only after the coda and survive a reload',()=>{
  const game=play()
  for(let stage=2;stage<18;stage+=3) {
    game.legacy.cleared=stage
    game.enter(stage,true)
    const b=game.biome
    const r=game.r
    r.phase='fight'
    game.damage(game.boss,game.boss.max,'steel')
    assert.equal(game.voices,b)
    for(let i=0;i<8;i++)game.update(.2)
    assert(game.boss.dead>1)
    roundtrip(game)
    r.text.scene=game.book.pages-1
    while(r.phase==='fight')assert(game.type(game.expected))
    assert.equal(r.phase,'clear')
    assert.equal(game.voices,b)
    assert(!game.skip())
    const restored=roundtrip(game)
    for(let i=0;i<4;i++)restored.update(.2)
    assert(restored.skip())
    assert(!restored.skip())
    assert.equal(restored.voices,b+1)
    assert.equal(restored.voice,b)
    game.restore(roundtrip(restored))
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

test('all sixteen items, five rarities and fixed offers in two distinct slots',()=>{
  const ids=new Set([starter(0)[0].id]),tiers=new Set([0])
  for(let stage=0;stage<17;stage++){
    if(stage%3===1)continue
    const items=rewards(stage)
    assert.deepEqual(items,rewards(stage))
    assert.notEqual(itemSlot(items[0]),itemSlot(items[1]))
    for(const it of items){
      ids.add(it.id)
      tiers.add(it.tier)
      assert(describe(it,'ru').length && describe(it,'en').length)
      assert.equal(!!inscription(it,'ru'),it.tier>=3)
    }
  }
  assert.equal(ids.size,16)
  assert.equal(tiers.size,5)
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
      assert.equal(g.r.player.hp,Math.ceil(g.a.health*.74))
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
  assert.equal(g.a.health,base.health+110)
  assert.equal(g.r.player.hp,g.a.health)
  assert(g.a.crit>base.crit && g.a.attack>base.attack && g.a.shield>base.shield)
  roundtrip(g)
  assert(g.refund())
  assert.equal(g.legacy.ash,cost*4+10)
  assert.deepEqual(g.a,base)
  assert(!g.refund())
  assert(g.upgrade(0))
  g.type(g.expected)
  assert(!g.refund())
  assert.equal(g.legacy.ash,cost*4+10-price(0))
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
    altered.run.stats.words=99
    change(altered)
    memory.setItem(SAVE_KEY,JSON.stringify(altered))
    const result=loadGame(memory)
    if(altered.options.lang===null)assert.equal(result.options.lang,'ru')
    else assert.equal(result.r.stats.words,g.r.stats.words,change.toString())
  }
  memory.setItem(SAVE_KEY,'{"version":2,')
  assert.equal(loadGame(memory).r.stats.words,g.r.stats.words)
  memory.removeItem(SAVE_KEY+'.last')
  assert.equal(loadGame(memory).r.phase,'ready')
  const broken={getItem(){throw Error('disabled')},setItem(){throw Error('quota')}}
  assert.equal(saveGame(g,true,broken),false)
  assert.equal(loadGame(broken).r.phase,'ready')
})

test('in-flight strike, movement and cast resume exactly and remain deterministic',()=>{
  const a=play()
  a.legacy.cleared=2
  a.enter(2,true)
  a.boss.pattern=2
  a.type(a.expected)
  a.cast(a.boss)
  a.update(.04)
  assert(a.r.strikes.length && a.r.threats.length && a.r.player.walking && a.r.player.evade && Math.hypot(a.r.player.vx,a.r.player.vy)>0)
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
    if(mark===3)assert.equal(attributes(kit,1,legacy).shield,40)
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

test('causeway vows are optional, only pay once, and survive the next attempt',()=>{
  for(const [chapter,kind] of ['chain','precise','precise','chain','swift','chain'].entries()){
    const g=play('en')
    g.legacy.cleared=chapter*3+1
    g.legacy.opened=chapter
    for(let repeat=0;repeat<2;repeat++){
      g.enter(chapter*3+1,true)
      const r=g.r
      assert.equal(r.vow.kind,kind)
      const balance=g.legacy.ash
      for(let i=0;i<25;i++){
        for(const k of g.current)g.type(k)
      }
      assert.equal(r.vow.count,r.vow.goal)
      assert.equal(g.legacy.ash,balance+(repeat?0:6+chapter*2))
      assert.equal(g.drain().filter(e=>e.kind==='vow').length,1)
      roundtrip(g)
    }
    g.difficulty('story')
    g.enter(chapter*3+1,true)
    assert.notEqual(g.r.vow.kind,'swift')
    g.enter(chapter*3+2,true)
    assert.equal(g.r.vow,undefined)
  }
})
