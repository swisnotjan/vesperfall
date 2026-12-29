import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { verses, players, locationName, sceneArt, heroArt } from '../src/verses.ts'
import { manuscript,refrains } from '../src/books/index.ts'
import { Chronicle,startText } from '../src/core/script.ts'

test('each of the 18 scenes has its own painting, location and opening',()=>{
  const paintings=new Set()
  for(let n=0;n<18;n++){
    const path='public/'+sceneArt(n)
    assert(readFileSync(path).length>60000,path)
    paintings.add(path)
    assert(readFileSync('public/'+heroArt(n)+'.png').length>3000)
  }
  assert.equal(paintings.size,18)
  for(const lang of ['ru','en']){
    assert.equal(verses[lang].length,6)
    assert.equal(players[lang].length,3)
    const locations=new Set(),openings=new Set()
    for(let i=0;i<18;i++){
      locations.add(locationName(lang,i))
      openings.add(manuscript(lang,i).split('\n')[0])
    }
    assert.equal(locations.size,18)
    assert.equal(openings.size,18)
  }
})

test('the translations share line addresses, accents and paragraph breaks',()=>{
  let lines=0,pages=0
  for(let n=0;n<18;n++){
    const a=new Chronicle('ru',n),b=new Chronicle('en',n)
    assert.equal(a.pages,b.pages)
    assert(a.pages>=4 && a.pages<=6)
    for(const [j,para] of a.source.entries()){
      assert.deepEqual(para.map(l=>l.tone),b.source[j].map(l=>l.tone),'tone '+n+'.'+j)
      lines+=para.length
      pages++
    }
  }
  assert(lines>=430 && pages===94)
  for(let i=0;i<6;i++)assert.deepEqual(...['ru','en'].map(lang=>refrains[lang][i].map(l=>l[0])))
})

for(const lang of ['ru','en'])test('printable letters, curly apostrophes, punctuation and accents · '+lang,()=>{
  const tones=new Set()
  let words=0,letters=0,joins=0
  for(let n=0;n<18;n++) {
    const b=new Chronicle(lang,n)
    const valid=lang==='ru'?/^[а-яё]+$/u:/^[a-z]+$/
    let count=0,lineNo=0
    const check=line=>{
      assert(!/[<>&]/u.test(line.copy))
      assert(!(lang==='ru'?/[a-z]/i:/[а-яё]/i).test(line.copy),line.copy)
      assert.equal(line.tokens.map(t=>t.raw).join(' ').replaceAll('\u00a0',' '),line.copy,line.copy)
      for(const token of line.tokens){
        assert.match(token.keys,valid)
        assert.equal(token.offsets.map(offset=>token.raw[offset]).join('').toLowerCase(),token.keys)
        assert.equal(token.tone,line.tone)
        assert(token.keys.length<=24)
        if(token.offsets.some((v,i)=>i && v-token.offsets[i-1]>1))joins++
      }
    }
    for(const line of b.source.flat()){
      check(line)
      assert.equal(line.number,lineNo++)
      tones.add(line.tone)
      words+=line.tokens.length
      count+=line.tokens.map(t=>t.keys).join('').length
    }
    if(n%3===2){
      const p=startText(b.pages-1)
      for(let trial=0;trial<refrains[lang][Math.floor(n/3)].length;trial++)check(b.line({...p,trial}))
    }
    assert(count>=700 && count<1400)
    letters+=count
  }
  assert(letters>16000 && words>3500 && joins>5)
  assert.deepEqual(tones,new Set(['voice','cry','thought','plain']))
})
