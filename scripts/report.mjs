// Small portable visual report. Aggregates contain no identifiers or game saves.
import { readFile,writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const [original,current]=await Promise.all(process.argv.slice(2,4).map(async name=>JSON.parse(await readFile(name,'utf8'))))
assert.equal(original.seed,current.seed)
assert.equal(original.count,current.count)
const mean=values=>values.length ? Math.round(values.reduce((a,b)=>a+b,0)/values.length) : null
const summarize=res=>{
  const wins=res.filter(x=>x.result==='victory')
  const rooms=res.filter(x=>x.stage>0)
  return [mean(rooms.map(x=>x.perRoom[0].seconds)),mean(wins.map(x=>x.time)),mean(wins.map(x=>x.words)),wins.length,res.length,mean(res.map(x=>x.speed)),rooms.length]
}
const data=original.results.map((a,i)=>{
  const b=current.results[i]
  for(const key of ['speed','errors','mode','cycle'])assert.equal(a[key],b[key])
  const stats=['both','ru','en'].map(lang=>{
    const f=z=>lang==='both'||z.lang===lang
    return [summarize(a.res.filter(f)),summarize(b.res.filter(f))]
  })
  return {mode:a.mode,speed:a.speed,errors:a.errors,stats}
})
const template=await readFile('docs/tempo.template','utf8')
await writeFile('docs/tempo.html',template.replace('/*RESULTS*/[]',JSON.stringify(data)))
console.log(data.length+' matched profiles, '+original.count+' maps each, two languages.')

// Keep the full set of scenarios, including pauses and gear strategies,
// available without requiring a local Node installation or a test profile.
const name={story:'Сказание',normal:'Поход',nightmare:'Кошмар'}
const pattern={natural:'Обычный набор',slowdown:'Замедление после старта',sprint:'Ускорение после старта',
  distracted:'Паузы по 5,5 с',bursts:'Серии с перерывами по 2,6 с'}
const columns=['Условия','Язык','Режим','Круг','Уровень веток кузни на старте','Темп на входе','Вероятность опечатки, %',
  'Средний темп','Попыток','Прошли первый зал','Первый зал, с','Побед без повторов','До победы, с','Слов до победы',
  'Букв до победы','Врагов до победы']
const rows=[columns]
for(const {speed,mode,errors,config:c,cycle,upgrade,res} of current.results) {
  const label=c.upgrade?'Улучшения в кузне':c.strategy==='first'?'Первая вещь':c.strategy==='scrap'?'Всегда разобрать':
    c.strict?'Обязательные пробелы':c.spaces===false?'Без пробелов':pattern[c.style||'natural']
  for(const lang of ['ru','en','both']){
    const subset=res.filter(x=>lang==='both'||x.lang===lang)
    const [hall,seconds,words,wins,count,rate,passes]=summarize(subset)
    const won=subset.filter(x=>x.result==='victory')
    rows.push([label,lang==='both'?'RU + EN':lang.toUpperCase(),name[mode],cycle+1,upgrade,speed,
      (Math.round(1000*errors)/10).toLocaleString('ru-RU'),rate,count,passes,hall,wins,seconds,words,
      mean(won.map(x=>x.letters)),mean(won.map(x=>x.kills))])
  }
}
assert(rows.every(r=>r.length===columns.length))
await writeFile('docs/runs.csv','\ufeff'+rows.map(row=>row.join(';')).join('\r\n')+'\r\n')
