import assert from 'node:assert/strict'
import test from 'node:test'
import { verses } from '../src/verses.ts'
import { letters } from '../src/letters.ts'

const sections = ['intro', 'lines', 'boss']
test('each voice unlocks the same illustrated letter in both languages',()=>{
  for(const lang of ['ru','en']){
    assert.equal(letters[lang].length,verses[lang].length)
    for (const letter of letters[lang]){
      assert.equal(letter.length,3)
      for (const line of letter) assert(line.length>35 && !/[<>]/.test(line))
    }
  }
})
const alphabets = {
  ru: /^[а-яё]+(?: [а-яё]+)*$/u,
  en: /^[a-z]+(?: [a-z]+)*$/,
}

test('every bell has a chapter and matching scenes in both languages', () => {
  assert.equal(verses.ru.length, 6)
  assert.equal(verses.en.length, verses.ru.length)
  for (const [i, chapter] of verses.ru.entries()) {
    for (const section of sections) {
      assert.equal(chapter[section].length, verses.en[i][section].length, chapter.name)
    }
    assert.ok(chapter.intro.length >= 2)
    assert.ok(chapter.lines.length >= 36)
    assert.equal(chapter.lines.length % 4, 0, 'a scene must contain four lines')
    assert.ok(chapter.boss.length >= 8)
  }
})

for (const [language, book] of Object.entries(verses)) {
  test(`all ${language} lines are unique, short and typeable without modifiers`, () => {
    const seen = new Set()
    for (const chapter of book) {
      for (const field of ['name', 'title', 'outro']) {
        assert.ok(chapter[field].trim().length, field)
      }
      for (const section of sections) {
        for (const line of chapter[section]) {
          assert.match(line, alphabets[language])
          assert.ok(!seen.has(line), `duplicate line "${line}"`)
          seen.add(line)
          const words = line.split(' ')
          assert.ok(words.length >= 5 && words.length <= 11, line)
          assert.ok(words.every(word => word.length <= 12), line)
        }
      }
    }
  })
}
