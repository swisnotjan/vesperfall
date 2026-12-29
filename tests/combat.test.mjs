import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, defaults, accuracy, avgCpm, localCpm } from '../src/core/game.ts'
import { BOSSES } from '../src/core/map.ts'
import { Chronicle, equivalent, normalizeKey, startText } from '../src/core/script.ts'

const load = (stage=0, options={}) => {
  const game=new Game({...defaults(),...options})
  if(stage) game.enter(stage,true)
  game.drain()
  return game
}
const seconds=(g,n)=>{ for(let i=0;i<Math.round(60*n);i++) g.update(1/60) }
function word(g) { for(const c of g.current.slice(g.r.text.char)) assert(g.type(c)) }
function bareBell(g) {
  g.strike({ring:true,heavy:true,perfect:true,fast:false,target:-1,origin:g.r.player,length:5,delay:0})
}

test('nothing runs before the first matching letter and a strike lands at contact',()=>{
  const game=load()
  const before=structuredClone(game.r)
  seconds(game,20)
  for(const key of ['9',' ', 'Escape','Z','ж','/','много','x','М']) assert.equal(game.type(key),false)
  assert.deepEqual(game.r,before)
  game.drain()
  assert.equal(game.type('З'),true)
  assert.equal(game.r.phase,'fight')
  const enemy=game.target,hp=enemy.health
  assert.deepEqual(game.drain().map(e=>e.kind),['start','key','swing'])
  assert.equal(game.r.player.x,before.player.x)
  assert.equal(game.r.player.y,before.player.y)
  seconds(game,.067)
  assert.equal(enemy.health,hp)
  seconds(game,.035)
  assert(enemy.health<hp)
  assert(game.drain().some(e=>e.kind==='strike' && !e.heavy))
  word(game)
  assert.equal(game.r.stats.words,1)
  assert.equal(game.r.stats.streak,1)
  assert.equal(game.r.charge,1)
  assert(game.r.player.shield>0)
  seconds(game,.26)
  assert(game.drain().some(e=>e.kind==='strike' && e.heavy))
})

test('normalizes native and mismatched layouts, supports optional or strict spaces',()=>{
  assert.equal(normalizeKey('V','ru'),'м')
  assert.equal(normalizeKey('ь','en'),'m')
  assert.equal(normalizeKey('ё','en'),'')
  assert.equal(normalizeKey('Ж','ru'),'ж')
  assert.equal(normalizeKey('Ё','ru'),'ё')
  assert(equivalent('е','ё') && equivalent('ё','е'))
  assert(!equivalent('ж','з'))
  for (const lang of ['ru','en']) {
    const game=load(0,{lang,strict:true})
    word(game)
    assert.equal(game.expected,' ')
    const n=game.r.stats.chars
    assert(!game.type(game.current[0]))
    assert.equal(game.r.stats.errors,1)
    assert.equal(game.r.text.char,0)
    assert.equal(game.r.stats.chars,n)
    assert.equal(game.r.stats.streak,0)
    assert.equal(game.r.charge,0)
    assert(game.type(' '))
    assert.equal(game.r.stats.chars,n+1)
    assert(game.type(game.current[0]))
    word(game)
    assert.equal(game.r.stats.perfect,1)
    game.options.strict=false
    assert(game.type(game.current[0]))
    assert(!game.type(' '))
    const was=game.r.stats.chars
    game.language(lang==='en'?'ru':'en')
    assert.equal(game.r.text.char,0)
    assert.equal(game.r.stats.chars,was)
    assert(game.type(game.expected))
  }
})

test('reading ahead is side effect free and language switching stays in bounds',()=>{
  for (let b=0;b<18;b++){
    const ru=new Chronicle('ru',b)
    const en=new Chronicle('en',b)
    const p=startText()
    let current=ru
    for (let i=0;i<620;i++) {
      if(i%13===1){
        const from=current
        current=from===ru?en:ru
        current.changeLanguage(p,from)
      }
      const prev=structuredClone(p)
      const upcoming=current.upcoming(p,9)
      assert.deepEqual(prev,p)
      assert(upcoming.every(w=>!!w))
      assert.equal(current.word(p),upcoming[0])
      if(!current.next(p)) {
        assert.equal(upcoming.length,1)
        assert.equal(current.lastWord(p),true)
        break
      }
      assert.equal(current.word(p),upcoming[1])
    }
    assert(current.lastWord(p))
  }
})

test('mistakes consume at most one charge per word and never move the caret',()=>{
  const g=load()
  word(g);word(g);word(g)
  assert.equal(g.r.charge,3)
  const expected=g.expected
  for (let i=0;i<3;i++) {
    assert(!g.type(expected==='х'?'я':'х'))
    assert.equal(g.expected,expected)
  }
  assert.equal(g.r.charge,2)
  assert.equal(g.r.stats.streak,0)
  assert.equal(g.r.stats.errors,3)
  word(g)
  assert.equal(g.r.charge,2)
  word(g);word(g);word(g)
  assert.equal(g.r.charge,0)
  assert.equal(g.r.strikes.filter(x=>x.ring).length,1)
  assert.equal(g.r.stats.words,7)
  assert.equal(g.r.stats.perfect,6)
  assert(accuracy(g.r)<1)
  seconds(g,.42)
  assert.equal(g.drain().filter(e=>e.kind==='bell').length,1)
  assert.equal(g.r.strikes.length,0)
  assert(localCpm(g.r)>0)
  assert(avgCpm(g.r)>0)
})

test('all six bosses lead with different attacks and have two fury thresholds',()=>{
  const g=load(),spells=[]
  for(let i=0;i<6;i++){
    g.enter(i*3+2,true)
    const boss=g.boss
    assert.equal(boss.type,BOSSES[i])
    g.r.phase='fight'
    g.cast(boss)
    const attack=g.r.threats[0]
    spells.push(attack.spell)
    assert.equal(attack.need,0)
    assert(g.r.player.evade)
    assert(attack.radius>0)
    g.damage(boss,boss.max*.45,'steel')
    assert.equal(boss.fury,1)
    assert(g.r.enemies.length>1)
    g.damage(boss,boss.max*.36,'steel')
    assert.equal(boss.fury,2)
    g.damage(boss,boss.max,'steel')
    assert(g.r.enemies.every(e=>e.health===0))
    assert.equal(g.r.stats.bosses,i+1)
    assert.equal(g.legacy.opened,0,'the final paragraph is still unread')
  }
  assert.equal(new Set(spells).size,6)
})

test('a spell with diamonds is interrupted on the indicated letter',()=>{
  const g=load(2)
  g.boss.pattern=1
  g.cast(g.boss)
  const t=g.r.threats[0]
  assert.equal(t.spell,'summon')
  assert(t.need>=4)
  for(let n=1;n<t.need;n++){
    assert(g.type(g.expected))
    assert(g.r.threats.every(t=>t.counter===n))
  }
  assert(g.type(g.expected))
  assert.equal(g.r.threats.length,0)
  assert.equal(g.boss.wind,0)
  assert(g.boss.stun>0)
  assert.equal(g.r.stats.parries,1)
})

test('a defensive supporter heals living allies only, and the cast can be stopped',()=>{
  const g=load(6)
  const caster=g.spawn(1,{x:20,y:10})
  const e=g.r.enemies[0]
  assert.equal(caster.type,'siren')
  e.health=1
  g.cast(caster)
  let t=g.r.threats[0]
  assert.equal(t.spell,'mend')
  assert.equal(t.ally,e.id)
  g.resolve(t)
  assert(e.health>1 && e.health<e.max)
  const hp=g.r.player.hp
  e.health=0
  g.resolve(t)
  assert.equal(e.health,0)
  assert.equal(g.r.player.hp,hp)
})

test('six recovered bell voices have different physical effects and survive death',()=>{
  const g=load()
  assert.equal(g.voice,-1)
  assert(!g.tune(0))
  g.legacy.opened=6
  g.legacy.wins=1
  assert.equal(g.voice,5)
  for(let i=0;i<6;i++){
    assert(g.tune(i))
    g.restart(0)
    const r=g.r
    assert.equal(g.voice,i)
    assert.equal(r.charge,i===0?1:0)
    r.phase='fight'
    for(const e of r.enemies) e.health=e.max=1500
    const e=r.enemies[0]
    g.cast(e)
    r.player.hp=50
    bareBell(g)
    if(i===0) assert.equal(r.player.shield,12)
    if(i===1) assert(e.stun>2)
    if(i===2) assert.equal(r.player.hp,55)
    if(i===3) assert(e.fire>4)
    if(i===4) {
      assert(e.frost>3)
      assert.equal(r.threats.length,0)
    }
    if(i===5) {
      assert(r.echo>.6)
      const after=e.health
      seconds(g,.8)
      assert(e.health<after)
      assert.equal(r.echo,0)
      assert.equal(g.drain().filter(e=>e.kind==='bell').length,2)
    }
  }
  assert(!g.tune(6))
  assert(g.tune(-1))
  assert.equal(g.voice,5)
})

test('Little Sun saves the knight once per chapter, death is final until retry',()=>{
  const g=load()
  g.r.phase='fight'
  g.r.kit[3]={id:15,rank:0,tier:0}
  const source=g.r.enemies[0]
  g.hurt(500,source,'blood')
  assert.equal(g.r.player.hp,42)
  assert.equal(g.r.phase,'fight')
  g.hurt(500,source,'fire')
  assert.equal(g.r.player.hp,42)
  g.r.player.invuln=0
  g.hurt(500,source,'blood')
  assert.equal(g.r.phase,'fallen')
  assert.equal(g.r.player.hp,0)
  assert.equal(g.legacy.deaths,1)
  const count=g.r.stats.chars
  assert(!g.type(g.expected))
  seconds(g,8)
  assert.equal(g.r.stats.chars,count)
  assert.equal(g.legacy.deaths,1)
  g.restart()
  assert.equal(g.r.phase,'ready')
  assert(g.r.player.hp>0)
  assert.equal(g.legacy.deaths,1)
})

test('invalid time steps are ignored and complete inactivity costs the fight',()=>{
  const g=load(0,{difficulty:'nightmare'})
  g.type(g.expected)
  g.update(NaN);g.update(Infinity);g.update(-3)
  assert.equal(g.r.stats.time,0)
  seconds(g,160)
  assert.equal(g.r.phase,'fallen')
  assert.equal(g.r.player.hp,0)
  assert.equal(localCpm(g.r),0)
})
