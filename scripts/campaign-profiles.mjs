import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {mkdirSync,writeFileSync} from 'node:fs'
import {cpus} from 'node:os'
import {simulate} from './simulate.mjs'

const args=process.argv.slice(2)
const trials=+args[0]||1
const mode=args[1]||'mix'
const folder=args[2]||mode
const limit=Math.min(+args[3]||6,cpus().length)
const group=(cpm,acc,strategy='balanced',difficulty='normal',retries=2,gear='first',spaces=true)=>
  ({cpm,accuracy:acc,strategy,difficulty,retries,gear,spaces})
const modes={
  mix:[group(90,.92),group(120,.93),group(160,.94),group(220,.96),group(300,.97),group(450,.98),group(650,.99),
    group(110,.96,'balanced','story'),group(480,.99,'balanced','nightmare'),group(310,.98,'skip','normal',1),group(650,.995,'skip','normal',1),
    group(240,.95,'simple'),group(240,.95,'guard'),group(240,.95,'blade'),group(240,.95,'balanced','normal',2,'second'),group(240,.95,'balanced','normal',2,'mix')],
  gear:['balanced','simple','guard','blade','skip'].flatMap(s=>['first','second','alternate','mix','salvage'].map(k=>group(260,.96,s,'normal',2,k))),
  skills:[group(65,.94,'balanced','story'),group(85,.88,'balanced','story'),group(120,.94,'balanced','story'),
    ...[85,110,135,155,185,235,310,430,580,740].flatMap(c=>[.90,.94,.98].map(a=>group(c,a))),
    ...[260,340,440,575,690].flatMap(c=>[.95,.99].map(a=>group(c,a,'balanced','nightmare')))],
  stress:[group(80,.90,'balanced','story'),group(140,.97),group(195,.96),group(250,.97),group(440,.98),group(660,.99),
    group(410,.96,'balanced','nightmare'),group(610,.99,'balanced','nightmare')].flatMap(p=>['first','second','mix','alternate'].map(gear=>({...p,gear}))),
  bare:[120,160,225,320,510,700].flatMap(c=>['balanced','skip'].map(s=>group(c,.98,s,'normal',2))),
}

if(isMainThread){
  const profiles=modes[mode]
  if(!profiles)throw new Error('Choose a profile group from '+Object.keys(modes).join(', '))
  const jobs=profiles.flatMap((p,i)=>['ru','en'].flatMap(lang=>Array.from({length:trials},(_,j)=>({
    ...p,lang,i,trial:j,seed:12+127*j,spaces:mode==='stress'?j%2===0:p.spaces,variation:mode==='stress'?.39:.2
  }))))
  const out=[],start=Date.now()
  mkdirSync('qa',{recursive:true})
  const tasks=Array.from({length:Math.min(limit,jobs.length)},()=>new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:true})
    worker.on('error',reject)
    worker.on('exit',code=>code===0?resolve():reject(Error('worker '+code)))
    worker.on('message',result=>{
      out.push(result)
      if(out.length%20===0)console.log(out.length,'done',Math.round((Date.now()-start)/1000)+'s')
      worker.postMessage(jobs.shift()??null)
    })
    worker.postMessage(jobs.shift())
  }))
  await Promise.all(tasks)
  out.sort((a,b)=>a.job.i-b.job.i||b.job.lang.localeCompare(a.job.lang)||a.job.trial-b.job.trial)
  writeFileSync('qa/'+folder+'.json',JSON.stringify(out))
  for(const [i,p]of profiles.entries()){
    const results=out.filter(r=>r.job.i===i)
    const pr=results.map(r=>r.result)
    const fin=pr.filter(n=>n===18).length
    const stages=Array.from({length:18},(_,s)=>{
      const entries=results.flatMap(r=>r.snapshots.filter(v=>v.stage===s && v.attempt===1))
      if(!entries.length)return ' '
      const ko=entries.filter(a=>!a.pass).length
      const hp=entries.reduce((n,a)=>n+a.low/a.max,0)/entries.length
      return ko>0?(ko===entries.length?'X':ko>=entries.length*.5?'!':'?'):Math.floor(hp*9.99)
    }).join('')
    console.log([p.cpm,p.accuracy,p.difficulty,p.strategy,p.gear].join(' ').padEnd(40),String(fin+'/'+results.length).padEnd(6),stages,pr.length<=10?pr.join(','):pr.reduce((s,n)=>s+n,0)/pr.length)
  }
  console.log(out.length,'campaigns,',Math.round((Date.now()-start)/1000)+'s')
}else if(workerData){
  parentPort.on('message',job=>{
    if(!job){parentPort.close();return}
    const {snapshots}=simulate({...job,quiet:true})
    const t=snapshots.at(-1)
    parentPort.postMessage({job,snapshots,result:t.stage+(t.pass?1:0)})
  })
}
