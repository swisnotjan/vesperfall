import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,defaults} from '../src/core/game.ts'
import {Chronicle,startText} from '../src/core/script.ts'
import {encodeSave,parseSave} from '../src/core/save.ts'

const scene=(stage=0,lang='ru')=>{
  const g=new Game({...defaults(),lang})
  g.legacy.cleared=stage
  g.legacy.opened=Math.floor(stage/3)
  g.enter(stage,true)
  g.drain()
  return g
}

test('recasting refunds each coin once and cannot farm health or barrier, even after reloading',()=>{
  let g=scene()
  g.legacy.ash=900
  for(const key of [0,0,0,2,2,2])assert(g.upgrade(key))
  const ash=g.legacy.ash
  for(const [hp,shield] of [[152,31.25],[79,13.8],[5,.3],[1,0]]){
    g.r.player.hp=hp
    g.r.player.shield=shield
    delete g.r.recast
    for(let n=0;n<6;n++) {
      assert(g.refund())
      assert.equal(g.legacy.ash,900)
      assert(!g.refund())
      g=parseSave(encodeSave(g))
      assert(g)
      for(const key of [2,0,2,0,2,0])assert(g.upgrade(key))
      assert.equal(g.r.player.hp,hp)
      assert(Math.abs(g.r.player.shield-shield)<1e-8)
      assert.equal(g.legacy.ash,ash)
    }
  }
  g.type(g.expected)
  assert(!g.r.recast)
  assert(!g.refund())
})

test('idle deaths do not spend a later attempt’s consolation, payouts stop at two',()=>{
  const g=scene()
  for (const [letters,payout] of [[1,0],[1,0],[25,8],[33,8],[40,0]]) {
    for(let j=0;j<letters;j++)g.type(g.expected)
    const ash=g.legacy.ash
    g.hurt(9999,g.r.enemies[0],'blood')
    assert.equal(g.r.phase,'fallen')
    assert.equal(g.r.cause,'hit')
    assert.equal(g.legacy.ash-ash,payout)
    assert.equal(parseSave(encodeSave(g)).r.reserve,payout)
    g.retry()
    assert.equal(g.r.reserve,0)
    assert.equal(g.r.cause,undefined)
  }
})

test('every word and battle cry keeps its exact address after translating back',()=>{
  for(let stage=0;stage<18;stage++)for(const lang of ['ru','en']){
    const a=new Chronicle(lang,stage)
    const b=new Chronicle(lang==='ru'?'en':'ru',stage)
    let p=startText()
    const roundtrip=()=>{
      p.char=a.word(p).length-1
      const {word,char,trial}=p
      const n=a.line(p).number
      p.fumbled=true
      b.changeLanguage(p,a)
      assert.equal(b.line(p).number,n)
      assert(b.word(p))
      a.changeLanguage(p,b)
      assert.equal(p.word,word)
      assert.equal(p.char,char)
      assert.equal(p.trial,trial)
      assert(p.fumbled)
    }
    do{ roundtrip() }while(a.next(p))
    if(stage%3===2){
      p={...startText(a.pages-1),trial:0}
      while(p.trial<18){roundtrip();a.next(p,true)}
    }
  }
})

test('in both alphabets the journal unlocks a line only with its last letter',()=>{
  for(let stage=0;stage<18;stage++)for(const lang of ['ru','en']){
    const g=scene(stage,lang)
    for(let i=0;i<2;i++){
      const n=g.book.source[0][i].tokens.reduce((sum,t)=>sum+t.keys.length,0)
      for(let j=0;j<n-1;j++)g.type(g.expected)
      assert.equal(g.legacy.folio[stage],i)
      g.type(g.expected)
      assert.equal(g.legacy.folio[stage],i+1)
      const copy=parseSave(encodeSave(g))
      assert(copy)
      copy.language(lang==='ru'?'en':'ru')
      assert.equal(copy.legacy.folio[stage],i+1)
      assert.equal(copy.book.line(copy.r.text).number,i+1)
    }
  }
})

test('Jan executes only with a clean finisher, Ruta and Saven have distinct streak cadences',()=>{
  const damage=(hp,perfect=true)=>{
    const g=scene()
    const foe=g.r.enemies[0]
    foe.health=hp
    foe.max=1000
    g.strike({target:foe.id,heavy:true,length:4,perfect,origin:g.r.player})
    return hp-foe.health
  }
  assert(Math.abs(damage(499)/damage(500)-1.3)<.05)
  assert.equal(damage(499,false),damage(500,false))
  for(const stage of [0,6,12]){
    const g=scene(stage)
    const strikes=[]
    for(let i=1;i<=6;i++){
      do{g.type(g.expected)}while(g.r.text.char)
      const heavy=g.r.strikes.at(-1)
      assert(heavy.heavy)
      if(heavy.harmony)strikes.push(i)
    }
    assert.deepEqual(strikes,[[],[2,4,6],[3,6]][stage/6])
    g.r.player.shield=0
    const target=g.r.enemies[0]
    target.max=target.health=10000
    const prior=g.r.enemies.length
    g.drain()
    g.strike({target:target.id,heavy:true,length:4,perfect:true,accent:'thought',harmony:true})
    const events=g.drain()
    assert.equal(g.r.player.shield,10)
    assert.equal(events.filter(x=>x.kind==='strike').length,stage===6?2:1)
    if(stage===12)assert.equal(events.filter(x=>x.kind==='lightning').length,prior)
  }
})

test('the last six words silence a crossing, only soften a guardian, and scale across books',()=>{
  for(const stage of [4,5,7,8,13,14,16,17]){
    const deflect=(errors)=>{
      const g=scene(stage)
      const {r,book}=g
      assert.equal(g.tollGoal,4+g.hero)
      r.phase='fight'
      const p=r.text
      while(book.remaining(p)>7)book.next(p)
      assert(!g.answering)
      book.next(p)
      for(let i=0;i<6;i++) {
        assert(g.answering)
        if(i<errors)g.type(g.expected==='я'?'м':'я')
        do{g.type(g.expected)}while(p.char)
      }
      assert.equal(r.text.scene,1)
      assert.equal(r.ringing,Math.min(g.tollGoal,6-errors))
      g.update(.165)
      return g.drain().find(e=>e.kind==='toll')?.value??0
    }
    const clean=deflect(0),fumbled=deflect(4)
    if(stage%3===1)assert.equal(clean,0)
    else assert(clean>0)
    assert(fumbled>clean)
  }
})
