import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game, defaults } from '../src/core/game.ts'
import { Chronicle, startText } from '../src/core/script.ts'
import { encodeSave, parseSave } from '../src/core/save.ts'

const scene=(stage,lang='ru')=>{
  const g=new Game({...defaults(),lang})
  g.legacy.opened=Math.floor(stage/3)
  g.legacy.cleared=stage
  g.restart(g.legacy.opened)
  g.enter(stage,true)
  return g
}
const load=g=>{
  const next=parseSave(encodeSave(g))
  assert(next,'reload '+g.r.stage+' '+g.r.phase)
  return next
}
const finish=game=>{
  for(let i=0;i<1600 && game.r.phase!=='clear';i++){
    assert(game.type(game.expected))
  }
  assert.equal(game.r.phase,'clear')
}

test('restarting through the hero selection restores exactly the same play and text',()=>{
  for(let chapter=0;chapter<6;chapter++){
    const g=scene(chapter*3)
    const view=()=>({map:g.map,enemies:g.r.enemies,book:g.book.lines,player:g.r.player,kit:g.r.kit})
    const first=structuredClone(view())
    for(let i=0;i<120;i++){g.type(g.expected);g.update(.175)}
    g.restart(chapter)
    assert.deepEqual(view(),first)
    assert.equal(g.r.stats.chars,0)
    g.restart(chapter+1)
    assert.deepEqual(view(),first)
  }
})

test('turning the translation on and off cannot walk backwards through a sentence',()=>{
  for(let stage=0;stage<18;stage++){
    const g=scene(stage)
    for(let i=0;i<32;i++)g.type(g.expected)
    const p=g.r.text
    const address=[p.scene,p.line,p.word,p.char,g.expected]
    const hp=g.boss?.health
    for(let i=0;i<8;i++){
      g.language('en')
      assert.equal(p.scene,address[0])
      assert.equal(p.line,address[1])
      g.restore(load(g))
      g.language('ru')
      assert.equal(g.boss?.health,hp)
      const q=g.r.text
      assert.deepEqual([q.scene,q.line,q.word,q.char,g.expected],address)
    }
  }
})

test('each paragraph, final word and final keystroke has exactly one address',()=>{
  for(const lang of ['ru','en'])for(let i=0;i<18;i++){
    const b=new Chronicle(lang,i),p=startText()
    const seen=[]
    do{
      seen.push(b.word(p))
      assert(b.remaining(p)>0)
      assert.equal(b.remaining(p)===1,b.endOfLine(p)&&p.line===b.source[p.scene].length-1)
      assert(b.fraction(p)>=0&&b.fraction(p)<1)
      assert.equal(b.lastWord(p),b.upcoming(p,2).length===1)
    }while(b.next(p))
    assert.deepEqual(seen,b.lines.flat(2))
    assert(!b.next(p))
    assert(b.lastWord(p))
  }
})

test('the ending stays sealed until a real killing strike, a started cry stays intact',()=>{
  for(let stage=2;stage<18;stage+=3){
    let g=scene(stage)
    const before=g.book.pages-2
    g.r.text=startText(before)
    let guard=0
    while(g.r.text.scene===before && guard++<700)assert(g.type(g.expected))
    assert.equal(g.r.text.trial,0)
    assert(g.livingBoss)
    assert(!g.book.lastLine(g.r.text))
    g.r.strikes=[]
    assert(g.type(g.expected))
    g=load(g)
    const cry=g.book.line(g.r.text).copy
    g.damage(g.boss,g.boss.max,'steel')
    assert.equal(g.book.line(g.r.text).copy,cry)
    g=load(g)
    g.language('en')
    assert.equal(g.r.text.trial,0)
    g.language('ru')
    const ending=g.book.source.at(-1)
    assert.equal(g.legacy.folio[stage],ending[0].number)
    for(let i=0;i<125 && g.r.text.trial!==undefined;i++)g.type(g.expected)
    assert.equal(g.r.text.trial,undefined)
    assert.equal(g.current,ending[0].tokens[0].keys)
    assert.equal(g.r.text.char,0)
    finish(g)
    assert.equal(g.legacy.folio[stage],ending.at(-1).number+1)
    const held=load(g)
    const beforeSkip=encodeSave(held)
    for(const key of [' ','a','1','ы','Enter'])assert(!held.type(key))
    assert.equal(encodeSave(held),beforeSkip)
    held.language('en')
    assert.equal(held.current.length,held.r.text.char)
    assert.equal(load(held).r.phase,'clear')
    assert(!held.skip())
    for(let i=0;i<22;i++)held.update(.25)
    assert.equal(held.r.phase,stage===17?'victory':'loot')
    assert.equal(held.legacy.opened,Math.floor(stage/3)+1)
  }
})

test('checkpoint restores position, level, kit and keeper injury, never pays for a paragraph twice',()=>{
  for(const stage of [0,1,2,7,10,14,17]){
    let g=scene(stage)
    const target=Math.floor(g.book.pages/2)
    if(g.boss)g.damage(g.boss,g.boss.max*.31,'steel')
    for(let i=0;i<1200 && g.r.text.scene<target;i++)assert(g.type(g.expected))
    assert.equal(g.checkpoint,target)
    const camp=g.r.camp
    const kit=structuredClone(g.r.kit)
    const reserve=g.legacy.ash
    g.r.player.invuln=0
    g.hurt(10000,g.r.enemies[0],'blood')
    assert.equal(g.r.phase,'fallen')
    g=load(g)
    g.retry()
    assert.equal(g.r.phase,'ready')
    assert.equal(g.r.text.scene,target)
    assert.equal(g.r.text.line,0)
    assert.equal(g.r.level,camp.level)
    assert.equal(g.r.xp,camp.xp)
    assert.deepEqual(g.r.kit,kit)
    assert(g.legacy.ash>=reserve)
    if(g.chamber===1)assert.equal(g.r.pack,target)
    if(g.boss)assert(Math.abs(g.boss.health/g.boss.max-camp.boss)<.0002)
    const bank=g.legacy.ash
    for(let i=0;i<target;i++)g.bounty(i)
    assert.equal(g.legacy.ash,bank)
    g=load(g)
    assert(g.type(g.expected))
  }
})
