import {Game,defaults} from '../src/core/game.ts'
import {iso} from '../src/core/map.ts'
import {random} from '../src/core/random.ts'
import {gap,reach} from '../src/core/motion.ts'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const trials=+process.argv[2]||7
const stats={stages:0,steps:0,crowded:0,typed:0,turns:0,keysMovingActors:0,fastest:0,maxStep:0,minGap:Infinity,minBoss:Infinity,minEnemy:Infinity,close:0,small:0,swaps:0,largest:0,minAt:null}
const planar=(x,y)=>Math.hypot(x,y*iso)
for(let i=0;i<trials;i++)for(let stage=0;stage<18;stage++){
 const seed=(i*4147+0x576123)>>>0
 const rand=random(seed*4+stage)
 const g=new Game({...defaults(),lang:i%2?'ru':'en',difficulty:i%3===0?'nightmare':'normal'},undefined,undefined,seed)
 const cp=[675,330,170,540,470,610,290][i%7]
 g.legacy.opened=5
 g.legacy.upgrades.fill(3)
 g.restart(Math.floor(stage/3),i%2,seed)
 g.enter(stage,true)
 const h=g.r.player
 const dt=1/60
 let next=0,turn=0
 let oldFace=h.face
 const positions=new Map()
 for(let n=0;n<60000 && (g.r.phase==='ready'||g.r.phase==='fight');n++){
  stats.steps++
  // Restore health only; the objective is to traverse *all* map sections
  // even when testing a very slow hand in a nightmare crowd.
  h.hp=g.a.health
  if(n>=next){
    const x=h.x,y=h.y
    const before=g.r.enemies.map(e=>[e,e.x,e.y])
    if(rand()<.041)g.type(g.expected==='z'?'x':'z')
    g.type(g.r.between?' ':g.expected)
    next+=3600/cp*(.52+.96*rand())
    if(h.x!==x||h.y!==y||before.some(([e,x,y])=>e.x!==x||e.y!==y))stats.keysMovingActors++
    stats.typed++
  }
  const x=h.x,y=h.y
  g.update(dt)
  g.drain()
  stats.maxStep=Math.max(stats.maxStep,planar(h.x-x,h.y-y))
  if(h.face!==oldFace){oldFace=h.face;stats.turns++;if(n-turn<6 && turn)stats.swaps++;turn=n}
  const live=g.r.enemies.filter(e=>e.health)
  if(live.length>5)stats.crowded++
  stats.largest=Math.max(stats.largest,live.length)
  for(const [j,e] of live.entries()){
    if(positions.has(e.id)){
      const [x,y]=positions.get(e.id)
      stats.fastest=Math.max(stats.fastest,planar(e.x-x,e.y-y))
    }
    positions.set(e.id,[e.x,e.y])
    const d=planar(e.x-h.x,e.y-h.y)
    if(d<stats.minGap){
      stats.minGap=d
      stats.minAt={stage,cp,seed,n,e:e.type,d:gap(e,h),hero:[h.x,h.y],enemy:[e.x,e.y]}
    }
    if(e.role===3)stats.minBoss=Math.min(stats.minBoss,d)
    if(gap(e,h)<reach(e)-2.5)stats.close++
    for(let k=0;k<j;k++){
      const other=live[k]
      const space=planar(e.x-other.x,e.y-other.y)
      if(space<stats.minEnemy){
        const info=v=>[v.type,v.age,v.x,v.y,v.walking]
        stats.tightAt={stage,cp,seed,n,e:info(e),other:info(other)}
        stats.minEnemy=space
      }
      if(space<24)stats.small++
    }
  }
 }
 assert.equal(g.r.phase,'clear','stalled '+stage)
 stats.stages++
}
console.log(stats)
await mkdir('qa',{recursive:true})
await writeFile('qa/crowds.json',JSON.stringify(stats,null,2))
assert.equal(stats.keysMovingActors,0)
assert(stats.maxStep<=189/60+.001 && stats.fastest<=215/60+.001)
assert(stats.minGap>38 && stats.minBoss>59 && stats.minEnemy>22)
