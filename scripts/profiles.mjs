import { trial } from './balance.mjs'
import { writeFile, mkdir } from 'node:fs/promises'
import { performance } from 'node:perf_hooks'
import { fork } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { availableParallelism } from 'node:os'

const common=[
  [55,.07,'story'],[85,.06,'story'],
  [85,.06],[115,.05],[145,.05],[180,.04],[235,.035],[310,.035],[420,.03],[610,.025],
  [230,.045,'nightmare'],[320,.035,'nightmare'],[440,.03,'nightmare'],[610,.025,'nightmare']
]
const hard=[
  [110,.08],[160,.09],[205,.07],[260,.065],[310,.085],[440,.08],[610,.08],[420,.057,'nightmare'],[610,.05,'nightmare'],
  [310,.005],[460,.005],[610,.005],[740,.015,'nightmare']
]
const rhythm=[
  [1,.0,'normal'],[8,.0,'normal'],[24,.0,'normal'],[15,.0,'story'],[36,.07,'story'],
  [155,.04,'normal',{style:'slowdown'}],[290,.03,'normal',{style:'slowdown'}],[530,.02,'normal',{style:'slowdown'}],
  [145,.05,'normal',{style:'sprint'}],[260,.04,'normal',{style:'bursts'}],[420,.04,'normal',{style:'bursts'}],
  [260,.04,'normal',{style:'distracted'}],[420,.04,'normal',{style:'distracted'}],
  [180,.04,'normal',{spaces:false}],[260,.04,'normal',{strict:true}],[410,.035,'normal',{spaces:false}],
  [190,.04,'normal',{strategy:'first'}],[240,.04,'normal',{strategy:'scrap'}],[145,.055,'normal',{upgrade:true}]
]
const ng=[
  [165,.04,'normal',{},1,1],[190,.04,'normal',{},1,2],[280,.035,'normal',{},3,4],
  [440,.04,'normal',{},4,5],[380,.03,'nightmare',{},1,3],[580,.022,'nightmare',{},3,5]
]
const quick=[[58,.07,'story'],[115,.05],[155,.045],[210,.04],[315,.04],[460,.03],[620,.023],[315,.035,'nightmare'],[540,.03,'nightmare']]
const recover=[
  [55,.07,'story'],[115,.05,'normal'],[145,.05,'normal'],[180,.04,'normal'],[205,.07,'normal'],
  [310,.035,'normal'],[420,.03,'normal'],[320,.035,'nightmare'],[440,.03,'nightmare'],[610,.025,'nightmare']
].map(row=>[...row,{retries:3}])
const pools={common,hard,rhythm,ng,quick,recover,all:[...common,...hard,...rhythm,...ng]}
const count=Number(process.argv[2]||4)
const set=process.argv[3]||'common'
const cases=pools[set]
const name=process.argv[4]||'profiles'
const start=Number(process.argv[5]||0)
const stop=Number(process.argv[6]||18)
const seedBase=Number(process.env.VESPER_SEED||0x17a24)
const results=cases.map(([speed,errors,mode='normal',config={},cycle=0,upgrade=0])=>({speed,errors,mode,config,cycle,upgrade,res:[]}))
const begin=performance.now()
if(process.send){
  process.on('message',([idx,n])=>{
    const {speed,errors,mode,cycle,upgrade,config}=results[idx]
    const lang=n%2?'en':'ru'
    const seed=(seedBase+4157*Math.floor(n/2))>>>0
    const r=trial(speed,errors,seed,lang,mode,false,start,stop,cycle,upgrade,config)
    process.send({idx,n,r})
  })
}else{
  const path=fileURLToPath(import.meta.url), jobs=[]
  const mean=n=>n.length?Math.round(n.reduce((a,b)=>a+b,0)/n.length):0
  // Scatter longer and shorter trials among the workers without changing
  // seed, profile or output order. Every trial runs the actual 60 Hz code.
  for(let n=0;n<count*2;n++)for(let idx=0;idx<cases.length;idx++)jobs.push([idx,n])
  const total=jobs.length
  const report=r=>{
    const {speed,mode,cycle,errors,config,res}=r
    const wins=res.filter(x=>x.result==='victory'||stop<18 && x.stage>=stop)
    const rates=['ru','en'].map(l=>wins.filter(x=>x.lang===l).length)
    const first=res.filter(x=>x.stage>start || x.result==='victory')
    const low=res.map(x=>Math.min(...x.perRoom.map(y=>100*y.low/y.max)))
    const rate=mean(res.map(x=>x.speed))
    const room=mean(first.map(x=>x.perRoom[0].seconds))
    console.log(mode,cycle,speed,errors,JSON.stringify(config),'net',rate,'wins',rates.join('/'),'of',count,
      'pass 1',first.length,'stage',mean(res.map(x=>x.stage)),'hp%',mean(low),'dmg',mean(res.map(x=>x.dmg)),'first_s',room,'win_s',mean(wins.map(x=>x.time)))
  }
  await Promise.all(Array.from({length:Math.min(total,Number(process.env.VESPER_JOBS||Math.min(8,Math.max(1,availableParallelism()-2))))},()=>new Promise((resolve,reject)=>{
    const worker=fork(path,process.argv.slice(2),{windowsHide:true})
    const handoff=()=>jobs.length?worker.send(jobs.shift()):worker.disconnect()
    worker.on('message',({idx,n,r})=>{
      const group=results[idx]
      group.res[n]=r
      if(group.res.filter(Boolean).length===count*2)report(group)
      handoff()
    })
    worker.on('error',reject)
    worker.on('exit',code=>code===0?resolve():reject(new Error('worker exited with '+code)))
    handoff()
  })))
  await mkdir('qa',{recursive:true})
  await writeFile('qa/'+name+'.json',JSON.stringify({seed:seedBase,count,start,stop,results},null,2))
  console.log(total,'trials in',Math.round((performance.now()-begin)/1000),'seconds')
}
