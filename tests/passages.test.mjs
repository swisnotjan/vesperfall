import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game, defaults } from '../src/core/game.ts'
import { Chronicle, startText } from '../src/core/script.ts'
import { encodeSave, parseSave } from '../src/core/save.ts'
import { verses } from '../src/verses.ts'
import { dawn } from '../src/passages-dawn.ts'
import { dusk } from '../src/passages-dusk.ts'

const scores=lang=>[...dawn[lang],...dusk[lang]]
for(const lang of ['ru','en'])test('all 1152 printed lines are original and keyboard-safe · '+lang,()=>{
  const text=new Set()
  const check=line=>{
    assert.match(line,lang==='ru'?/^[а-яё]+(?: [а-яё]+)*$/u:/^[a-z]+(?: [a-z]+)*$/)
    const words=line.split(' ')
    assert.ok(words.length>=5 && words.length<=11 && words.every(w=>w.length<=12),line)
    assert(!text.has(line),line)
    text.add(line)
  }
  for(const [i,chapter] of scores(lang).entries()){
    const b=verses[lang][i]
    for(const sentence of [...b.intro,...b.lines,...b.boss])check(sentence)
    for(const [field,count,length] of [['openings',5,3],['scenes',20,4],['duels',9,4]]){
      const snippets=chapter[field]
      assert.equal(snippets.length,count)
      for(const snippet of snippets){
        assert.equal(snippet.length,length)
        for(const sentence of snippet)check(sentence)
      }
    }
  }
  assert.equal(text.size,1152)
})

test('consecutive visits have disjoint decks even if the RNG returns the same seed',()=>{
  let shortest=Infinity, longest=0
  for(const lang of ['ru','en'])for(let biome=0;biome<6;biome++){
    const seed=4528+biome
    let previous=new Set()
    const openings=new Set()
    for(let visit=0;visit<36;visit++) {
      const current=new Set(), edition={key:seed,visit}
      for(const room of [0,1,2]) {
        const book=new Chronicle(lang,biome,seed,room,edition)
        const lines=book.lines.flat().map(x=>x.join(' '))
        const chars=lines.join(' ').length
        if(room!==2) {
          shortest=Math.min(shortest,chars)
          longest=Math.max(longest,chars)
        }
        if(room===0)openings.add(lines[0])
        for(const line of lines){
          assert(!previous.has(line) && !current.has(line),line)
          current.add(line)
        }
      }
      previous=current
    }
    assert.equal(openings.size,6)
  }
  assert(shortest>=395 && longest>=800,[shortest,longest].join('–'))
})

test('each passage has exactly one final word, no repeat, and a stable bilingual seal',()=>{
  for(let stage=0;stage<18;stage++) for(const lang of ['ru','en']){
    const b=new Chronicle(lang,stage/3|0,875,stage%3)
    const p=startText(stage)
    const all=b.lines.flat(2)
    for(let i=0;i<all.length;i++){
      if(i>=all.length-13)assert.deepEqual(b.upcoming(p,12),all.slice(i,i+12))
      assert.equal(b.word(p),all[i])
      assert.equal(b.lastWord(p),i===all.length-1)
      assert.equal(b.next(p),i<all.length-1)
    }
    assert.equal(b.next(p),false)
    assert.equal(b.upcoming(p,25).length,1)
  }
})

test('the last blow accepts neither a postscript nor an accidental space',()=>{
  const g=new Game({...defaults(),strict:true})
  for(const stage of [0,1,2,5,11,16,17]){
    g.enter(stage,true)
    const r=g.r
    while(!g.book.lastWord(r.text))g.book.next(r.text)
    r.phase='fight'
    r.between=true
    const n=r.stats.words
    assert(g.type(' '))
    for(const c of g.current)assert(g.type(c))
    assert.equal(r.phase,'clear')
    assert.equal(r.stats.words,n+1)
    assert.equal(r.between,false)
    const state=encodeSave(g)
    for(const c of 'продолжай печатать next 12')assert.equal(g.type(c),false)
    assert.equal(encodeSave(g),state)
    const copy=parseSave(state)
    assert(copy)
    for(let i=0;i<19;i++)copy.update(.1)
    const expected=stage===17?'victory':stage%3===1?'ready':'loot'
    assert.equal(copy.r.phase,expected)
    assert.equal(copy.r.stats.words,n+1)
  }
})

test('a critical hit on a guardian keeps the promised finale visible across reload and language changes',()=>{
  const g=new Game()
  for(let i=2;i<18;i+=3){
    g.enter(i,true)
    const r=g.r
    r.phase='fight'
    for(let n=0;n<11;n++)g.book.next(r.text)
    r.text.char=Math.floor(g.current.length*.5)
    g.damage(g.boss,g.boss.max*.89,'fire',true,true)
    const end=structuredClone(r.text.finish)
    assert(end)
    const final=g.book.upcoming(r.text,50)
    assert(final.join('').length-r.text.char>=25)
    g.damage(g.boss,g.boss.max,'steel')
    for(let n=0;n<40;n++)g.update(.1)
    assert.equal(r.phase,'fight')
    assert.deepEqual(end,r.text.finish)
    const copy=parseSave(encodeSave(g))
    assert(copy)
    assert.deepEqual(copy.book.upcoming(copy.r.text,50),final)
    copy.language('en')
    assert.deepEqual(end,copy.r.text.finish)
    assert(copy.current)
    for(let n=0;n<150 && copy.r.phase==='fight';n++)copy.type(copy.expected)
    assert.equal(copy.r.phase,'clear')
  }
})

test('retry restarts this room with the same gear, rolls back room XP and changes the story',()=>{
  const g=new Game()
  for(const stage of [0,1,2,10,14,17]){
    g.enter(stage,true)
    const r=g.r, before=g.book.lines.flat().map(l=>l.join(' ')), gear=structuredClone(r.kit),level=r.level
    const stats={...r.stats,streak:0}
    g.type(g.expected)
    r.level++
    r.xp+=4
    g.hurt(999,r.enemies[0],'blood')
    assert.equal(r.phase,'fallen')
    const copy=parseSave(encodeSave(g))
    assert(copy)
    copy.retry()
    assert.equal(copy.r.stage,stage)
    assert.equal(copy.r.phase,'ready')
    assert.equal(copy.r.level,level)
    assert.equal(copy.r.player.hp,copy.a.health)
    assert.deepEqual(copy.r.stats,stats)
    assert.deepEqual(copy.r.kit,gear)
    for(const line of copy.book.lines.flat())assert(!before.includes(line.join(' ')))
    assert.equal(parseSave(encodeSave(copy)).current,copy.current)
  }
})
