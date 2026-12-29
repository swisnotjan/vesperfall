import { ACTORS, actorFrame, heroFrame, type ActorId, type ActorPose } from '../actors'
import { isBoss, type Effect, type Foe, type Game } from '../core/game'
import { iso, mapX, mapY, type GameMap } from '../core/map'
import { clamp, lerp } from '../core/random'
import { diamond, effect, frame, glow, line, oval, pixel, ring, star, tau, type Ctx, type Images } from './draw'
import { BattleFx } from './effects'
import { Theatre } from './theatre'
import { Scenery, weather } from './scenery'
import type { Prop } from './bridge'

interface Label { x:number; y:number; age:number; life:number; content:string; color:string; big:boolean; id:number }
type DrawObject = { depth:number; x:number; foe?:Foe; prop?:Prop }
export class WorldView {
  scene: Scenery
  fx: BattleFx
  theatre: Theatre
  current?: GameMap
  cameraX = 0
  cameraY = 0
  time = 0
  lookAway = false
  lastFoot = 0
  labels: Label[] = []
  constructor(public images: Images, public sim: Game, public footstep: ()=>void) {
    this.scene = new Scenery(images)
    this.fx = new BattleFx(images)
    this.theatre = new Theatre(images)
  }
  event(e: Effect) {
    this.fx.event(e,this.sim)
    if (e.kind==='enter') this.labels.length=0
    if(!this.sim.options.numbers || !e.value) return
    const crit = e.kind==='crit'
    if (e.kind==='hit' || crit || e.kind==='hurt' || e.kind==='heal' || e.kind==='guard') {
      const positive=e.kind==='heal'
      const taken=e.kind==='hurt'
      const guard=e.kind==='guard'
      const big=crit || (e.kind==='hit' && !!e.heavy && e.value>32)
      const id=e.id??0
      const color=positive?'#a1f0a3':taken?'#ff7b71':guard?'#a2deff':big?'#ffce65':'#ece1c7'
      const other=this.labels.find(l=>l.id===id && l.age<.14 && l.color===color)
      if(other && !id) return
      if(other && !big) {
        other.content = String(parseInt(other.content) + e.value)
        other.age = .075
        return
      }
      const dx = (id ? 1 : -1) * (10+(id*47+this.fx.serial*7)%13) + (other?-22:0)
      const content=(positive?'+':taken?'−':'')+String(e.value)
      this.labels.push({id,x:e.x+dx,y:e.y*iso-(e.boss?83:42),age:0,life:big?.72:.57,color,big,content})
      if(this.labels.length>24) this.labels.shift()
    }
  }

  private drawActor(g: Ctx, x: number,y: number,e?:Foe) {
    const { r } = this.sim
    const hero = r.player
    const id: ActorId=e?.type ?? 'hero'
    const face = e?.face ?? hero.face
    const height=ACTORS[id].height
    const boss = !!e && isBoss(e)
    const dead = e ? e.dead : hero.death
    const duration = e ? (boss?.95:.61) : .74
    if(e && dead>=duration)return
    let size = boss ? 1.19 : e?.elite ? 1.12 : 1
    const float = id==='wisp'||id==='ember'||id==='seraph'||id==='oracle'||id==='siren'
    const lift = float && !dead ? 4+pixel(1.7*Math.sin(this.time*3+(e?.id||0))) : 0
    const key=e?.id??0
    const blink=this.fx.blink.get(key)||0
    const walking=e?.walking??hero.walking
    const t=this.time
    let pose:ActorPose='idle'
    let phase=(t*(e?.83:1.04)+key*.173)%1
    if(dead) {
      pose='death'
      phase=clamp(dead/duration,0,1)
    } else if(!e && walking && Math.hypot(hero.vx??0,hero.vy??0)>52) {
      // A blade wave can land on the run. Show the matching footfalls
      // throughout the approach instead of sliding on a planted attack cel.
      pose='run'
      phase=hero.stride??0
    } else if(!e && hero.swing>0) {
      pose=hero.heavy?'heavy':'attack'
      phase=1-hero.swing/(hero.heavy?.34:.24)
    } else if (e && (e.wind>0 || e.attack>0)) {
      pose=boss && e.pattern%2 ? 'heavy':'attack'
      phase=e.wind>0 ? .045+.52*(1-clamp(e.wind/(boss?1.85:1.1),0,1)) : 1-e.attack/.295*.44
    } else if(!e && blink>0 || (e && e.stun>.2 && !boss)) {
      pose='hit'
      phase=blink ? 1-blink/.1 : .65
    } else if(walking) {
      pose='run'
      phase=((e?.stride??hero.stride??0)+key*.21)%1
    }
    const who=e?0:this.sim.hero
    const n=e ? actorFrame(id,pose,phase) : heroFrame(who,pose,phase,this.lookAway)
    const atlas=this.images[who?'cast':'actors']
    const sizeShadow=boss ? 35 : !e || e.role===2 ? 19 : 14
    g.save()
    if(dead && e) g.globalAlpha = clamp((1-phase)*2.1,0,1)
    if (e && e.age<.45) g.globalAlpha *= clamp(e.age/.39,0,1)
    const alpha=g.globalAlpha

    // Place a soft penumbra beneath a hard contact shadow. An upside-down
    // echo is visible only in rooms whose stone holds water or ice.
    if ([0,2,4,5].includes(this.sim.biome) && this.sim.chamber!==1 && !dead) {
      g.globalAlpha=alpha*(this.sim.biome===4?.18:.093)
      frame(g,atlas,n,x,y+lift*.5,face,size,true)
      g.globalAlpha=alpha
    }
    glow(g,x,y,sizeShadow*2,sizeShadow*.8,'#02010d',.87,'source-over')
    oval(g,x,y,sizeShadow,sizeShadow*.34,'#040511a2')
    if(!e && !dead) {
      glow(g,x,y-9,58,43,'#ff9348',.165)
      glow(g,x-9*face,y-20,31,31,['#af1123','#1cbbc3','#8e5cbf'][who],.17)
      if(hero.shield>2) {
        const a = clamp(hero.shield/this.sim.a.shield,0,1)
        ring(g,x,y,18,8,'#8dcfff95',.8,-Math.PI/2,tau*a)
        glow(g,x,y,31,16,'#3b99fe',a*.28)
      }
    } else if (e && !dead) {
      if (r.target===e.id) {
        glow(g,x,y-18,38*size,36*size,this.sim.biome===5?'#6da4d7':'#f77a3b',.21)
        if (r.phase==='fight') {
          const r0=boss ? 40 : 19
          ring(g,x,y,r0,r0*.43,'#ffb9669c',.85,-.07*tau,.19*tau)
          ring(g,x,y,r0,r0*.43,'#ffb9669c',.85,.43*tau,.19*tau)
        }
      }
      if(e.elite) glow(g,x,y,30,18,'#d58b39',.35)
      if (e.frost>0) glow(g,x,y,32,14,'#5edaff',.5)
      if(e.wind>0) glow(g,x,y-12,32*size,36*size,'#e12718',.24)
      if(e.type==='wisp') glow(g,x,y-13,30,30,'#19fbb2',.5)
      if(e.type==='ember') glow(g,x,y-15,37,32,'#fc5b24',.41)
    }
    frame(g,atlas,n,x,y-lift,face,size)
    if (blink>0) {
      g.globalAlpha = alpha*clamp(blink*10,0,.91)
      frame(g,this.images[who?'castMask':'actorsMask'],n,x,y-lift,face,size)
      g.globalAlpha = alpha
    }
    if (!dead && !e) {
      if (pose==='idle' && !this.lookAway) {
        const sparkle = Math.max(0,Math.sin(t*2.8-1.6))**13
        glow(g,x+22*face,y-7,14,9,'#ffd9a1',.19+sparkle*.44)
        if(sparkle>.3) star(g,x+22*face,y-7,sparkle*3,'#fff6bc')
      }
      // A single, small waymark keeps the knight visible in dense packs.
      if (r.phase==='ready' || r.enemies.length>=4 || hero.invuln>0) {
        const top=y-64+pixel(Math.sin(t*3)*1.5)
        glow(g,x,top,10,9,'#fb920c',.35)
        diamond(g,x,top,4,'#291909','#f2ba5d')
        diamond(g,x,top,1,'#fff2b0')
        g.fillStyle='#ffdc87'
        g.fillRect(x-1,top+5,3,1)
        g.fillRect(x,top+6,1,1)
      }
    } else if(!dead && e) {
      const top=pixel(y-size*height-lift-8)
      if (e.elite) {
        star(g,x,top-5,4,'#ffcb71')
      }
      if (!boss && (e.health<e.max || e.elite)) {
        const w=e.role===2||e.elite?30:23
        const l=pixel(x-w/2)
        g.fillStyle='#160c19'
        g.fillRect(l-1,top-1,w+2,4)
        g.fillStyle=e.elite?'#ecab45':'#c23042'
        g.fillRect(l,top,Math.ceil(w*e.health/e.max),2)
        g.fillStyle='#ff977d'
        g.fillRect(l,top,Math.ceil(w*e.health/e.max),1)
      }
      if(e.fire>0) {
        glow(g,x,y-13,24,18,'#e55c1b',.37)
        effect(g,this.images,8+Math.floor(t*9)%4,x-5,y-12,26,34,.86)
      }
      if(e.frost>0) effect(g,this.images,12,x,y-4,38,19,.65)
      const cast = r.threats.find(th=>th.source===e.id && th.need)
      if(cast){
        const n = cast.need
        const dy=top-6
        const x0=x-(n-1)*3
        for(let i=0;i<n;i++) diamond(g,x0+i*6,dy,2,'#281629',i<cast.counter?'#86defb':'#f67b55')
      }
    }
    g.restore()
  }

  draw(g: Ctx, dt: number) {
    const { sim, fx, scene } = this
    const { r, map, options } = sim
    const h = r.player
    const changed = this.current!==map
    if (changed) {
      this.theatre.enter(g,sim,this.current)
      if(!this.current) fx.sinceEnter=1
      this.current=map
      scene.reset(map)
      this.lookAway=false
    }
    fx.tick(dt)
    this.time+=dt
    const t=this.time
    const w=g.canvas.width, height=g.canvas.height
    const bridge=map.room===1
    if(!h.death) this.lookAway=!!h.away
    if(h.walking && t-this.lastFoot>.263 && r.phase==='fight') {
      this.footstep()
      this.lastFoot=t
    }

    const portrait = w<480
    // The camera follows the same continuous position as the sprite. A small
    // dead zone keeps the floor still for attacks within the current group.
    const bias = bridge ? clamp(w*.092,25,55) : 0
    const deadZone=(d:number,falloff:number)=>Math.sign(d)*Math.max(0,Math.abs(d)-falloff)
    const aimX=bridge ? h.x+bias : portrait?h.x*.85:options.reduced ? 0 : deadZone(h.x,38)*.36
    const aimY=bridge ? h.y*iso : options.reduced ? 0 : deadZone(h.y*iso,22)*.47
    const follow=changed ? 1 : 1-Math.exp(-dt*(bridge?5.8:portrait?4.8:3.9))
    this.cameraX=lerp(this.cameraX,aimX,follow)
    this.cameraY=lerp(this.cameraY,aimY,follow)
    const shake=options.reduced?0:fx.trauma
    const offsetX=shake*Math.sin(t*46)
    const offsetY=shake*Math.cos(t*58)*.6
    let cx = pixel(this.cameraX + offsetX), cy=pixel(this.cameraY+offsetY)
    const originY = Math.round(height*(height<300 ? .505 : .525))
    if(!bridge) {
      cx=clamp(cx,-mapX+w/2,mapX-w/2)
      cy=height>432 ? Math.round((cy*.46 + 2)*clamp((height-432)/88,0,1)) : clamp(cy,originY-mapY,432-mapY-height+originY)
    }
    g.imageSmoothingEnabled=false
    g.globalAlpha=1
    g.globalCompositeOperation='source-over'
    g.fillStyle='#090917'
    g.fillRect(0,0,w,height)
    g.save()
    g.translate(pixel(w/2-cx),pixel(originY-cy))
    scene.floor(g,map,cx,cy,w,height,t)
    fx.floor(g,sim,t)
    const layers: DrawObject[] = [{depth:h.y*iso, x:h.x}]
    for(const e of r.enemies) layers.push({depth:e.y*iso,x:e.x,foe:e})
    for(const p of scene.props) {
      if(Math.abs(p.x-cx)<w*.5+p.size) layers.push({depth:p.y,x:p.x,prop:p})
    }
    layers.sort((a,b)=>a.depth-b.depth)
    for (const layer of layers) {
      const {x,depth,foe,prop}=layer
      if(prop) {
        const occluding= layers.some(q => !q.prop && !q.foe?.dead && depth>q.depth && depth<q.depth+prop.size+8 && Math.abs(prop.x-q.x)<prop.size*.42+15)
        scene.prop(g,prop,t,occluding)
      } else {
        this.drawActor(g,pixel(x),pixel(depth),foe)
      }
    }
    fx.above(g,sim)
    if(sim.coda)fx.releaseVoice(g,sim)
    if(r.phase==='clear' && sim.chamber===0) {
      const p=clamp((r.clearTime-.21)*3,0,1)
      const x=h.x+h.face*34,y=h.y*iso+14
      g.globalAlpha=p
      glow(g,x,y-16,38,53,'#ffaf2b',.64*p)
      scene.prop(g,{id:4,x,y,size:35,flip:false},t,false)
      g.globalAlpha=1
    }
    this.labels=this.labels.filter(l=>(l.age+=dt)<l.life)
    for(const label of this.labels) {
      const p=label.age/label.life
      g.globalAlpha=Math.min(1,(1-p)*3)
      const x=pixel(label.x+4*p), y=pixel(label.y-23*(1-(1-p)**3))
      g.font=(label.big?'16px':'12px')+' Pixellari, monospace'
      g.textBaseline='bottom'
      g.textAlign='center'
      g.fillStyle='#140d1a'
      g.fillText(label.content,x+1,y+1)
      g.fillStyle=label.color
      g.fillText(label.content,x,y)
    }
    g.restore()
    weather(g,map,t,w,height,cx,cy,options.reduced)
    const injury=clamp((.31-h.hp/sim.a.health)*2,0,.46)
    if (!sim.coda && (fx.wound>0||injury)) {
      const alpha=clamp(fx.wound*(options.reduced?.32:1)+injury*(.72+Math.sin(t*4)*.26),0,1)
      g.globalAlpha=alpha
      const edge=g.createRadialGradient(w/2,height/2,36,w/2,height/2,Math.max(w*.6,height*.6))
      edge.addColorStop(0,'#bf0d1100')
      edge.addColorStop(.55,'#c0202144')
      edge.addColorStop(1,'#cc0a14')
      g.fillStyle=edge
      g.fillRect(0,0,w,height)
      g.globalAlpha=1
    }
    if(fx.screenLight>0) {
      g.globalAlpha=fx.screenLight
      g.fillStyle='#ffd786'
      g.fillRect(0,0,w,height)
      g.globalAlpha=1
    }
    const a=clamp(1-fx.sinceEnter*3.1,0,1)
    if(a>0 && !options.reduced && r.stage>0 && !this.theatre.active) {
      g.globalAlpha=a
      g.fillStyle='#080817'
      g.fillRect(0,0,w,height)
      g.globalAlpha=1
    }
    this.theatre.draw(g,sim,dt,t)
  }
}
