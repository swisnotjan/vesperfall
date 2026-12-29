import type { Foe, Hero, Threat } from './game'
import type { GameMap } from './map'
import { constrain } from './map'
import { axis, gap, reach } from './motion'
import { clamp, distance, pos, type Point } from './random'

export type Escape = Point & {
  id:number
  check:number
  start:Point
  moved:boolean
  resolved:boolean
  clipped:boolean
}
export const danger=(t:Threat)=>t.radius>0 && t.spell!=='mend' &&
  (t.boss || ['nova','meteor','hail','roots','tide','cross','charge'].includes(t.spell) && !!t.need)

// The circles are painted in world units. Bodies occupy projected space.
// A safe end point behind an enemy is useless if its feet block the run.
function obstruction(h:Hero, q:Point, foes:Foe[]) {
  const x=q.x-h.x, y=(q.y-h.y)*axis, v=x*x+y*y
  let penalty=0
  for(const e of foes) {
    if(!e.health)continue
    const a=e.x-h.x,b=(e.y-h.y)*axis
    const t=clamp((a*x+b*y)/v,0,1)
    if(t<=0)continue
    const clearance=reach(e)-1-Math.hypot(a-x*t,b-y*t)
    if(clearance>0)penalty+=165+clearance*23
  }
  return penalty
}

const directions=Array.from({length:24},(_,i)=>({
  x:Math.cos(i*Math.PI/12),y:Math.sin(i*Math.PI/12)/axis,
}))
// Equal-length exits often tie in an open arena. Keep the first heading in
// the fan when only trig/hypot roundoff separates two otherwise equal paths.
const tieTolerance=1e-6

// Evaluate a fan only when a new spell lands or a path gets obstructed.
// Simultaneous circles share a destination. Once clear, hold it through
// the LAST delayed impact instead of chasing the caster back inside.
export function planExit(h:Hero,map:GameMap,foes:Foe[],zone:Threat[],clock:number): Escape {
  const id=zone[zone.length-1].id
  const destination = {...pos(h),id,check:.19,start:h.evade?.start??pos(h),
    moved:h.evade?.moved??false,resolved:h.evade?.resolved??false,clipped:h.evade?.clipped??false}
  const risk=(q:Point)=>zone.reduce((max,t)=>Math.max(max,t.radius+14-distance(q,t)),0)
  const here=risk(h)
  if(here<=0)return destination
  const caster=foes.find(f=>f.id===zone[0].source)
  let best=here*28+(here>10?440:0)
  for(const dir of directions){
    for(const d of [38,56,74,96,118,144,177,215]){
      const q=constrain(map,{x:h.x+d*dir.x,y:h.y+d*dir.y},true)
      const length=gap(h,q)
      if(length<9)continue
      const danger=risk(q)
      // Prefer an exit that leaves room for the next wind-up. Running
      // along the rim lets a charging foe seal off the only way back.
      const wall=map.room===2?Math.max(0,Math.hypot(q.x/175,q.y/116)-.82)*120:0
      let cost=(danger>10?385:0)+danger*20+length*.84+wall
      if(cost>=best-tieTolerance)continue
      cost+=obstruction(h,q,foes)
      if(cost>=best-tieTolerance)continue
      // Account for acceleration, the current enemy clock and staggered
      // impact times. At a wall take the least harmful of the reachable exits.
      for(const t of zone) {
        const f=clamp((t.delay/clock-.046)*224/length,0,1)
        if(f>=1)continue
        const dx=h.x+(q.x-h.x)*f-t.x,dy=h.y+(q.y-h.y)*f-t.y
        cost+=Math.max(0,t.radius+5-Math.hypot(dx,dy))*12
      }
      if(caster)cost+=Math.max(0,gap(caster,q)-115)*.22
      if(cost<best-tieTolerance){
        best=cost
        destination.x=q.x
        destination.y=q.y
      }
      if(!danger && cost<length+12)break
    }
  }
  return destination
}
