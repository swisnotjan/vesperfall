import type { Foe, Hero } from './game'
import { constrain, iso, type GameMap } from './map'
import type { Point } from './random'

// Footprints are measured on the projected ground. In world coordinates a
// vertical gap used to be just over half as legible as a horizontal gap.
export const axis = iso * 1.10
export const gap = (a:Point,b:Point) => Math.hypot(a.x-b.x,(a.y-b.y)*axis)
export const reach = (e:Foe) => e.role===3 ? 73 : e.role===2 ? 55 : 48
export type Gait = { vx?:number; vy?:number; stride?:number }

export function plant(body:Gait & {walking:boolean}) {
  body.walking=false
  body.vx=body.vy=0
}

// Clip only the proposed footstep. Contact can stop a step or deflect it
// along the tangent, but it never writes to the other actor's coordinates.
function slide(origin:Point, step:Point, wall:Point, clearance:number) {
  const x=wall.x-origin.x, y=(wall.y-origin.y)*axis
  if (Math.abs(x)>clearance+10 || Math.abs(y)>clearance+10) return
  const square=x*x+y*y
  const toward=x*step.x+y*step.y
  if (toward<=0 || square<.00001) return
  const d=Math.sqrt(square)
  const excess=toward/d - Math.max(0,d-clearance)
  if (excess<=0) return
  step.x-=excess*x/d
  step.y-=excess*y/d
}

const separation=(a:Foe,b:Foe)=>(a.role===3 || b.role===3) ? 55 : (a.role===2 || b.role===2) ? 39 : 33

// Sliding past a second neighbour, or being clipped to a parapet, can
// invalidate the first tangent. Intersect the FINAL direction with every
// nearby half-plane at once. Scaling a legal step down keeps it legal.
function freeFraction(p:Point, x:number, y:number, other:Point, clearance:number) {
  const dx=other.x-p.x, dy=(other.y-p.y)*axis
  if(Math.abs(dx)>clearance+9 || Math.abs(dy)>clearance+9)return 1
  const dot=x*dx+y*dy
  if(dot<=0)return 1
  const d=Math.sqrt(dx*dx+dy*dy)
  return Math.max(0,d*(d-clearance)/dot)
}

function walk(body:Hero|Foe, goal:Point, stop:number, speed:number, seconds:number,
              map:GameMap, crowd:Foe[], knight?:Hero) {
  const foe=knight ? body as Foe : undefined
  const dx=goal.x-body.x, dy=(goal.y-body.y)*axis
  const distance=Math.hypot(dx,dy)
  const left=distance-stop
  if (left<=.32 || seconds<=0) { plant(body);return }
  // Ease in, then decelerate within the braking distance. The velocity is
  // integrated once per simulation step, never by key or render events.
  const cruising=Math.min(speed,left*(foe?5.8:8.6))
  const blend=1-Math.exp(-seconds*(foe?14:18))
  let vx=(body.vx??0), vy=(body.vy??0)
  vx+=(dx/distance*cruising-vx)*blend
  vy+=(dy/distance*cruising-vy)*blend
  const scale=Math.min(seconds,left/Math.max(.001,Math.hypot(vx,vy)))
  const proposed={x:vx*scale,y:vy*scale}
  if (foe && knight) {
    // Melee ranks peel around a standing ally instead of shoving it forward.
    for(const other of crowd) {
      if(other===foe || !other.health) continue
      const space=separation(foe,other)
      const ox=other.x-body.x, oy=(other.y-body.y)*axis
      if(Math.abs(ox)>space+20 || Math.abs(oy)>space+20)continue
      const d=Math.hypot(ox,oy)
      const dot=ox*dx+oy*dy
      if (dot>distance*d*.65 && d<space+17 && d>.2 && left>10) {
        const cross=dx*oy-dy*ox
        const flank=(Math.abs(cross)<.01 ? (foe.id%2 ? 1:-1) : Math.sign(cross))*
          Math.min(.68,(space+17-d)/24)*cruising*scale/d
        proposed.x+=oy*flank
        proposed.y-=ox*flank
      }
      slide(body,proposed,other,space)
    }
    slide(body,proposed,knight,reach(foe)-1)
  } else {
    for(const other of crowd) if(other.health) slide(body,proposed,other,reach(other)-1)
  }
  const cap=seconds*speed
  const limit=Math.min(1,cap/Math.max(.00001,Math.hypot(proposed.x,proposed.y)))
  const p=constrain(map,{x:body.x+proposed.x*limit,y:body.y+proposed.y*limit/axis},!foe)
  const step=Math.hypot(p.x-body.x,(p.y-body.y)*axis)
  // Contact on a curved arena edge can clip a step a second time.
  const mx=p.x-body.x,my=(p.y-body.y)*axis
  let fraction=Math.min(1,cap/Math.max(step,.00001))
  for(const other of crowd) {
    if(other===foe || !other.health)continue
    const min=foe?separation(foe,other)-1:reach(other)-1.5
    fraction=Math.min(fraction,freeFraction(body,mx,my,other,min))
  }
  if(foe && knight)fraction=Math.min(fraction,freeFraction(body,mx,my,knight,reach(foe)-1.5))
  body.vx=(p.x-body.x)*fraction/seconds
  body.vy=(p.y-body.y)*axis*fraction/seconds
  body.x+=(p.x-body.x)*fraction
  body.y+=(p.y-body.y)*fraction
  const moved=step*fraction
  body.walking=moved>seconds*(body.walking?4:9)
  if(body.walking)body.stride=((body.stride??0)+moved/(foe?35:88))%1
}

export function approach(h:Hero, foe:Foe|undefined, waypoint:Point|undefined, dt:number, map:GameMap, crowd:Foe[]) {
  if (waypoint) walk(h,waypoint,8,189,dt,map,crowd)
  else if (foe) walk(h,foe,reach(foe)+4,160,dt,map,crowd)
  else plant(h)
}

export function sidestep(h:Hero, waypoint:Point, dt:number, map:GameMap, crowd:Foe[]) {
  // A run, not a displacement or a period of invulnerability.
  walk(h,waypoint,1,226,dt,map,crowd)
}

export function pursue(e:Foe, hero:Hero, dt:number, map:GameMap, crowd:Foe[], charge?:Point) {
  const speed=charge?215:e.speed*(e.fury>0?1.19:1)
  walk(e,charge??hero,charge?4:e.role===1?138:reach(e),speed,dt,map,crowd,hero)
}
