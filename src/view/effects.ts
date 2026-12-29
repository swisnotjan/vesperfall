import { attackTag, type Effect, type Element, type Game, type Threat, type Spell } from '../core/game'
import { iso } from '../core/map'
import { clamp, lerp, random, type Point } from '../core/random'
import { diamond, effect, glow, line, oval, palette, pixel, ring, star, tau, type Ctx, type Images } from './draw'

type Flash = Effect & { age: number; life: number; seed: number }
type Particle = Point & { vx: number; vy: number; age: number; life: number; color:string; length:number; size:number; gravity:number }
type Mark = Point & { seed: number; radius: number; life: number }
const bursts: Partial<Record<Element,number>> = { ice:12, fire:13, storm:14, blood:15, water:12, poison:15 }
const times: Partial<Record<Effect['kind'], number>> = {
  dash:.19, hit:.12, crit:.24, strike:.23, lightning:.32, word:.42, parry:.34, hurt:.46, attack:.41,
  vow:1.04, guard:.37, burst:.86, kill:.9, spawn:.46, bell:.72, burn:.25, anger:.72, revive:.85, level:.72, heal:.67,
  voice:.83, thought:.69, cry:.43, toll:.79, dodge:.37, checkpoint:.87,
}
// The last four frames are ground seals. The other motifs have a separate
// strike point, so e.g. a meteor lands at the indicated spot, not its tail.
const glyphs = { bell:16, root:17, crest:18, meteor:19, spear:20, blades:21, spirit:22, leaf:23,
  ray:24, spray:25, pillar:26, spikes:27, dawn:28, briar:29, ice:30, blood:31 }
const seals = [glyphs.dawn, glyphs.briar, glyphs.ice, glyphs.blood, glyphs.ice, glyphs.blood]
const motif = [glyphs.bell,glyphs.leaf,glyphs.crest,glyphs.pillar,glyphs.spikes,glyphs.blades]
const impacts: Partial<Record<Spell,number>> = { roots:glyphs.root, hail:glyphs.spikes, meteor:glyphs.pillar, tide:glyphs.spray,
  cross:glyphs.blades, summon:glyphs.spirit, mend:glyphs.leaf, nova:glyphs.ray }
const easeOut = (t: number) => 1-(1-t)**3

export class BattleFx {
  flashes: Flash[] = []
  dust: Particle[] = []
  marks: Mark[] = []
  trauma = 0
  wound = 0
  screenLight = 0
  sinceEnter = 0
  blink = new Map<number, number>()
  serial = 0
  private next = random(1)
  constructor(public images: Images) {}
  reset() {
    this.flashes.length = this.dust.length = this.marks.length = 0
    this.blink.clear()
    this.serial=0
    this.next=random(1)
    this.trauma = this.wound = this.screenLight = this.sinceEnter = 0
  }

  sparks(x: number, y: number, n: number, color: string, speed: number, angle?: number) {
    for(let i=0;i<n;i++) {
      if (this.dust.length > 420) return
      const a = angle == null ? this.next()*tau : angle + (this.next()-.5)*1.99
      const v = (this.next()*.75+.25)*speed
      const life = .12+.28*this.next()
      const large = this.next()<.22
      this.dust.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-16,age:0,life,
        color:i%4===0?'#fff5b8':color,length:this.next()*.062+.009,size:large?2:1,gravity:145})
    }
  }

  event(e: Effect, game: Game) {
    const {x, kind} = e
    const y = e.y*iso
    const life = times[kind]
    const color = palette[e.tag || 'gold']
    if (life && (kind!=='word' || e.fast || e.long)) {
      this.flashes.push({...e,age:0,life,seed:++this.serial})
    }
    const reduced = game.options.reduced
    const bump = (p: number) => {if (!reduced) this.trauma = Math.max(this.trauma,p)}
    switch(kind) {
      case 'enter': this.reset(); break
      case 'voice':case 'thought':
        this.sparks(x,y-48,11,color,62,-Math.PI/2)
        break
      case 'cry':this.sparks(x,y-25,17,color,153,-Math.PI/2);break
      case 'dodge':this.sparks(x,y-5,8,color,84);break
      case 'strike': {
        const angle = Math.atan2((e.y-e.from!.y)*iso, x-e.from!.x)
        this.sparks(x,y-20,e.heavy?19:7,color,e.heavy?249:178,angle)
        if (e.heavy) this.sparks(x,y-19,9,color,133)
        if(e.heavy)bump(e.long?1.75:1.08)
        break
      }
      case 'crit': case 'hit':
        if (e.id) this.blink.set(e.id,kind==='crit'?.1:.072)
        if (kind==='crit') {
          bump(1.34)
          this.sparks(x,y-20,14,'#ffd85b',194)
        }
        break
      case 'parry': this.sparks(x,y-19,17,'#79d5fa',166); bump(1.3);break
      case 'guard':this.sparks(x,y-22,10,'#7ecaff',111);break
      case 'hurt':
        this.blink.set(0,.1)
        this.wound = Math.max(this.wound, .61)
        this.sparks(x,y-23,13,'#ed3d3f',115)
        bump(1.85)
        break
      case 'kill':
        this.marks.push({x,y,seed:this.serial,radius:e.boss?30:14,life:8})
        this.sparks(x,y-11,e.boss?46:10,'#e7954c',e.boss?240:103)
        if(e.boss)bump(3.8)
        break
      case 'attack': if(e.boss) bump(1.26); break
      case 'bell': case 'revive':
        this.sparks(x,y-18,e.heavy?24:54,color,264)
        this.screenLight = reduced ? .02 : .14
        bump(2.58)
        break
      case 'vow': this.sparks(x,y-38,43,'#ffcb64',111); break
      case 'level': this.sparks(x,y-35,40,'#ffda78',131); break
      case 'anger': this.sparks(x,y-22,34,color,137); bump(2.35);break
      case 'dash': this.sparks(e.from!.x,e.from!.y*iso-4,9,'#ff622a',64); break
    }
  }

  tick(dt: number) {
    this.sinceEnter+=dt
    this.trauma=Math.max(0,this.trauma-dt*13.8)
    this.wound=Math.max(0,this.wound-dt*1.95)
    this.screenLight=Math.max(0,this.screenLight-dt*.72)
    for (const [id,v] of this.blink) {
      if (v<=dt) this.blink.delete(id)
      else this.blink.set(id,v-dt)
    }
    for (const f of this.flashes) f.age += dt
    this.flashes=this.flashes.filter(f=>f.age<f.life)
    for (const p of this.dust) {
      p.age+=dt
      p.x+=dt*p.vx; p.y+=dt*p.vy
      const drag = Math.exp(-dt*2.7)
      p.vx*=drag; p.vy=p.vy*drag+p.gravity*dt
    }
    this.dust = this.dust.filter(p=>p.age<p.life)
    for (const m of this.marks) m.life-=dt
    this.marks = this.marks.filter(m=>m.life>0).slice(-32)
  }

  danger(g: Ctx, t: Threat, time: number) {
    const p = clamp(1-t.delay/t.total,0,1)
    const x = t.x, y = t.y*iso, r = t.radius||60
    const col = t.spell==='mend' ? '#95ff9c' : t.boss && t.tag!=='gold' ? palette[t.tag] : '#ff452b'
    const a = .5+.5*Math.sin(time*(11+p*12))
    g.save()
    if(t.boss || t.spell==='mend') {
      const i = t.tag==='ice'||t.tag==='water'?glyphs.ice:t.tag==='poison'?glyphs.briar:t.tag==='gold'?glyphs.dawn:glyphs.blood
      const w = r * 2.10
      effect(g,this.images,i,x,y,w,w*.88,.16+p*.33)
    }
    if(t.spell==='bolt' || t.spell==='charge' || t.spell==='mend') {
      const fx = t.from.x, fy = t.from.y*iso-22
      if (t.spell==='bolt' || t.spell==='mend') {
        const tx = lerp(fx,x,p), ty=lerp(fy,y-8,p)-Math.sin(p*Math.PI)*21
        glow(g,tx,ty,16,16,col,.98)
        line(g,tx,ty,lerp(fx,x,p-.079),lerp(fy,y-8,p-.079)-Math.sin((p-.079)*Math.PI)*21,col,2)
        star(g,tx,ty,3,'#fff9c9')
        if(t.spell==='mend') effect(g,this.images,glyphs.leaf,tx,ty,24,24,.87,p*tau)
      } else {
        g.globalAlpha = .3+p*.45
        line(g,fx,fy+21,x,y,col,1)
      }
    }
    g.globalAlpha = .055+.07*p+.08*p*a
    oval(g,x,y,r,iso*r,col)
    g.globalAlpha = .55+.42*p
    ring(g,x,y,r,r*iso,col,1)
    ring(g,x,y,r*p,iso*r*p,t.spell==='mend'?col:'#ff9b72',.85)
    if(t.need) {
      ring(g,x,y,r*.92,r*.92*iso,'#ffe7b1',1,-tau*.25,p*tau)
      for(let i=0;i<8;i++){
        const angle = i*tau/8+p
        diamond(g,x+Math.cos(angle)*r,y+Math.sin(angle)*r*iso,1,'#ffd998')
      }
    }
    g.restore()
  }

  floor(g: Ctx,game: Game,time: number) {
    for (const m of this.marks) {
      const rng=random(m.seed)
      g.globalAlpha=clamp(m.life*.35,0,.81)
      oval(g,m.x,m.y,m.radius,m.radius*.39,'#160d1ca6')
      g.fillStyle='#280f23af'
      for (let i=0;i<15;i++) g.fillRect(pixel(m.x+(rng()-.5)*m.radius*3),pixel(m.y+(rng()-.5)*m.radius*1.6),pixel(1+rng()*4),pixel(1+rng()*1.7))
      g.globalAlpha=1
    }
    for(const t of game.r.threats) this.danger(g,t,time)
    for (const f of this.flashes) {
      const p=f.age/f.life, a=1-p, x=f.x, y=f.y*iso
      if (f.kind==='spawn' || f.kind==='anger') {
        const color=palette[f.tag||'blood']
        glow(g,x,y,49,26,color,.45*a)
        ring(g,x,y,21+13*a,11+7*a,color+'aa',1)
        ring(g,x,y,14+9*a,7+5*a,color+'aa',1)
      } else if (f.kind==='bell'||f.kind==='level'||f.kind==='revive') {
        const r = easeOut(p)*(f.kind==='level'?84:308)
        g.globalAlpha=a
        const tint=palette[f.tag||'gold']
        const seal = seals[f.value??-1] ?? glyphs.dawn
        if(f.kind==='bell') effect(g,this.images,seal,x,y,125+60*p,116+60*p,.63*a)
        ring(g,x,y,r,r*iso,tint,2)
        ring(g,x,y,r*.93,r*.93*iso,'#ffd989',1)
        for(let i=0;i<24;i++) {
          const t = i*tau/24 + p*.36
          star(g,x+Math.cos(t)*r,y+Math.sin(t)*r*iso,i%3===0?3:1,'#ffed9d')
        }
        glow(g,x,y,154,79,tint,.58*a)
        g.globalAlpha=1
      } else if(f.kind==='dash' && f.from) {
        const ox=f.from.x,oy=f.from.y*iso
        g.save()
        g.globalAlpha=a
        g.globalCompositeOperation='lighter'
        for(let i=0;i<5;i++){
          const dy=(i-2)*3
          line(g,lerp(ox,x,p*.7),lerp(oy,y,p*.7)-10+dy,x,y-10+dy,i===2?'#ffbf6c':'#a12c15',i===2?2:1)
        }
        g.restore()
      }
    }
  }
  // Use the simulation clock so the transfer continues from the same
  // position if the player pauses, resizes or reloads after the killing blow.
  releaseVoice(g: Ctx, game: Game) {
    const { r, biome, boss, options } = game
    const t = boss?.dead??0
    if (!boss || t < .13 || t>1.56) return
    const h = r.player
    const color = palette[attackTag[biome]]
    const rise = clamp((t-.13)/.45,0,1)
    const cross = clamp((t-.62)/.54,0,1)
    const fade = clamp((t-1.16)/.4,0,1)
    const ground = h.y*iso
    const crest = options.reduced ? 48 : 67
    const up = options.reduced ? 0 : Math.sin(cross*Math.PI)*29
    const q = cross*cross*(3-2*cross)
    const x = lerp(boss.x,h.x,q)
    const y = lerp(boss.y*iso-22-crest*easeOut(rise),ground-26,q)-up
    const k = Math.sin(Math.PI*rise*.5) * (1-cross**4)
    g.save()
    if (k>.01) {
      const size = pixel(36*k)
      g.globalAlpha = Math.min(1,k*3)
      glow(g,x,y,53,55,color,.85)
      glow(g,x,y,29,24,'#ffe9a7',.56)
      for (let i=0;i<8;i++) {
        const angle=i*tau/8+(options.reduced?0:t*2)
        const radius=(i%2?34:24)*k
        star(g,x+Math.cos(angle)*radius,y+Math.sin(angle)*radius*.76,i%2?1:2,i%2?color:'#fff4cf')
      }
      if (size>0) g.drawImage(this.images['voice'+biome],pixel(x-size/2),pixel(y-size/2),size,size)
    }
    if (fade>0) {
      const r = 21+easeOut(fade)*(options.reduced?14:67)
      g.globalAlpha=1-fade
      glow(g,h.x,ground-20,48,72,color,.73)
      ring(g,h.x,ground,r,r*iso,color,1.8)
      ring(g,h.x,ground,r*.83,r*.83*iso,'#ffdea4',1)
      star(g,h.x,ground-26,9*(1-fade),'#fff4c2')
    }
    g.restore()
  }

  private bolt(g: Ctx, from: Point, x: number,y: number,a: number,seed: number) {
    const ox=from.x, oy=from.y*iso-18
    const rand=random(seed)
    let lastX=ox,lastY=oy
    const n=Math.max(4,pixel(Math.hypot(x-ox,y-oy)/11))
    g.save()
    g.globalCompositeOperation='lighter'
    for(let i=1;i<=n;i++) {
      const px=lerp(ox,x,i/n)+(i===n?0:(rand()-.5)*13)
      const py=lerp(oy,y,i/n)+(i===n?0:(rand()-.5)*18)
      g.globalAlpha=a*.47
      line(g,lastX,lastY,px,py,'#446fff',4)
      g.globalAlpha=a
      line(g,lastX,lastY,px,py,'#b3eaff',1.45)
      lastX=px; lastY=py
    }
    g.restore()
  }


  above(g: Ctx, game: Game) {
    for (const t of game.r.threats) {
      const p=clamp(1-t.delay/t.total,0,1)
      const x=t.x, y=t.y*iso
      if(t.spell==='meteor'||t.spell==='hail') {
        const falling=clamp((p-.64)/.36,0,1)
        if(falling===0) continue
        const rise=(game.options.reduced?48:155)*(1-falling**1.5)
        const isFire=t.spell==='meteor'
        const w=isFire?53:37
        effect(g,this.images,isFire?glyphs.meteor:glyphs.spear,x+(isFire?rise*.79+13:0),y-16-rise,w,w+14,Math.min(1,falling*3))
      } else if(t.spell==='tide'||t.spell==='roots') {
        const n=clamp((p-.49)*2,0,1)
        if (n>0) effect(g,this.images,t.spell==='tide'?glyphs.crest:glyphs.root,x,y-n*15,54,n*39+12,n*.72)
      } else if(t.spell==='summon'||t.spell==='nova'&&t.boss) {
        const w=30+p*32
        const i=t.spell==='summon'?glyphs.spirit:t.tag==='gold'?glyphs.bell:t.tag==='ice'?glyphs.spikes:glyphs.blades
        effect(g,this.images,i,x,y-54-p*32,w,w,Math.min(.88,p*3))
      }
    }
    for(const f of this.flashes) {
      const {x, kind} = f
      const y = f.y*iso
      const p = f.age/f.life, a = 1-p
      const col = palette[f.tag || 'gold']
      const z = f.boss ? 38 : 20
      if (kind==='voice'||kind==='thought'||kind==='checkpoint'){
        const cy=y-44-easeOut(p)*19
        glow(g,x,cy,34,32,col,a*.8)
        if(kind==='voice')effect(g,this.images,glyphs.spirit,x,cy,33,48,a*.87)
        else diamond(g,x,cy,pixel(5*a),col,'#fff2cd')
      } else if (kind==='toll'||kind==='cry') {
        const toll=kind==='toll'
        const r=toll?88*(1-easeOut(p)):69*easeOut(p)
        glow(g,x,y-19,64,69,col,a*.46)
        ring(g,x,y-4,r,r*iso,'#ff815e94',1.45)
        if(toll)effect(g,this.images,glyphs.blood,x,y,99,97,a*.74)
      } else if(kind==='dodge') {
        glow(g,x,y-14,38,28,col,.45*a)
        star(g,x+14,y-31-9*p,4*a,'#b3e8fa')
      } else if (kind==='vow') {
        effect(g,this.images,glyphs.dawn,x,y-7,112+68*p,108+28*p,a*.72)
        effect(g,this.images,glyphs.ray,x,y-46,67,81+22*p,a*.86)
      } else if (kind==='burst') {
        if (f.tag==='fire') {
          const r=easeOut(p)*153
          ring(g,x,y,r,r*iso,'#ff7b3288',1.5)
          effect(g,this.images,glyphs.blood,x,y,92+72*p,99+63*p,a*.86)
        }else if(f.tag==='gold') {
          const radius=55+easeOut(p)*126
          effect(g,this.images,glyphs.dawn,x,y,120+80*p,107+54*p,a*.92)
          ring(g,x,y,radius,radius*iso,'#ffb965',1.25)
          for(let i=0;i<8;i++){
            const angle=i*tau/8
            star(g,x+Math.cos(angle)*radius,y+Math.sin(angle)*radius*iso,a*4,'#ffe9a6')
          }
        }else effect(g,this.images,glyphs.root,x,y-15,44,55,a*.82)
      } else if (kind==='strike') {
        const ox=f.from!.x, oy=f.from!.y*iso
        const angle=Math.atan2(y-oy,x-ox)
        const size = f.heavy ? (f.long ? 142 : 112) : 69
        const dist = Math.hypot(y-oy,x-ox)
        const tx = ox + Math.cos(angle)*Math.max(3,Math.min(33,dist*.4))
        const ty = oy - 20 + Math.sin(angle)*Math.max(3,Math.min(24,dist*.36))
        const frame = Math.min(3,Math.floor(p*4+.55))
        const dir = (f.seed%2===0 ? -1 : 1)
        if(dist>63) {
          g.save()
          g.globalCompositeOperation='lighter'
          g.globalAlpha = a*.86
          line(g,ox,oy-19,x,y-z,col,f.heavy?3:1.55)
          line(g,ox,oy-19,x,y-z,'#fffada',.76)
          g.restore()
        }
        // The sword arc is a registered four-frame effect. The radiating
        // shrapnel continues along the direction of the blow after contact.
        effect(g,this.images,frame,tx,ty,size*.86,size,a*1.35,angle + dir*(p-.3)*.65,dir)
        glow(g,x,y-z,size*.69,size*.49,col,(f.heavy?.7:.37)*a)
        if(f.tag && bursts[f.tag] !== undefined) {
          effect(g,this.images,bursts[f.tag]!,x,y-z,52+p*53,51+p*58,a*.92,p*dir*.2)
        }
      } else if (kind==='hit'||kind==='crit'||kind==='parry'||kind==='hurt'||kind==='guard') {
        const strong = kind!=='hit' || f.heavy
        const size = strong ? 69 : 34
        const n = Math.min(3,Math.floor(p*4+.33))
        effect(g,this.images,n+4,x,y-z,size*(1+p*.55),size*(.6+p*.37),strong?a:a*.66,f.seed*3.89)
        if(kind==='parry' || kind==='guard') {
          glow(g,x,y-22,53,43,'#569dff',a*.8)
          effect(g,this.images,12,x,y-22,size*p+30,size*p+18,a*.68)
        }
      } else if (kind==='lightning') {
        this.bolt(g,f.from!,x,y-z,a,f.seed+Math.floor(p*4))
        effect(g,this.images,14,x,y-z,55*p+25,68*p+22,a*.73,p*.33)
        glow(g,x,y-z,56,35,'#5279ff',.63*a)
      } else if (kind==='attack'||kind==='burn') {
        const size=kind==='burn'?26:Math.min(116,(f.value||31)*1.12)
        const r = (f.value||24)*easeOut(p)
        if (f.spell!=='slash') {
          const impact=f.spell && impacts[f.spell]
          if(impact!==undefined) {
            const id = f.spell==='nova' && f.tag==='ice' ? glyphs.spikes : f.spell==='nova' && f.tag==='blood' ? glyphs.blades : impact
            const base = f.spell==='summon'?62:f.spell==='nova'?126:Math.min(88,size*1.1)
            const w = base*(.78+easeOut(p)*.65)
            effect(g,this.images,id,x,y-w*.29,w,w*(.77+p*.27),a*1.15)
          } else {
            const index = bursts[f.tag||'fire'] ?? 13
            effect(g,this.images,index,x,y-6,size*(.58+p),size*(.43+p*.67),a*.86)
          }
        } else effect(g,this.images,Math.min(3,Math.floor(p*4+.7)),x,y-15,54,51,a*.7,f.seed)
        glow(g,x,y-6,size,size*.44,col,.39*a)
        if(f.boss || f.spell==='smash') {
          g.globalAlpha = a
          ring(g,x,y,r,r*iso,col,2)
          g.globalAlpha=1
        }
      } else if(kind==='kill') {
        const rng=random(f.seed)
        const hero=game.r.player
        for(let i=0;i<(f.boss?14:4);i++){
          const px = clamp(p*1.35-rng()*.34,0,1)
          const b = px*px*px
          const amount = Math.sin(px*Math.PI)
          const sx = lerp(x,hero.x,b)+(rng()-.5)*53*amount
          const sy = lerp(y-5,hero.y*iso-17,b)-(16+rng()*28)*amount
          g.globalAlpha=Math.min(1,amount*2)
          const tint = i%2?'#ffcd72':'#ffb234'
          glow(g,sx,sy,7,7,tint,.28)
          diamond(g,sx,sy,i===0?2:1,tint,'#fff6b0')
        }
        g.globalAlpha=1
      } else if(kind==='anger'||kind==='level'||kind==='bell'||kind==='revive') {
        const c = kind==='anger'||kind==='bell'?col:'#ffb045'
        if(kind==='bell' && !f.heavy) {
          const n=motif[f.value??-1]??glyphs.bell
          const w=41+p*28
          effect(g,this.images,n,x,y-55-p*36,w,w,Math.min(.82,a*1.3))
        }
        glow(g,x,y-39,61,83,c,a*.42)
        const rad = 23 + p*35
        for (let i=0;i<9;i++) {
          const angle=i*tau/9+p
          const sx=x+rad*Math.cos(angle)
          const sy=y+rad*.52*Math.sin(angle)-p*(72+(i%3)*16)
          g.globalAlpha=a
          line(g,sx,sy,sx,sy+19*a,c,.8)
          star(g,sx,sy,2,'#ffdea2')
        }
        g.globalAlpha=1
      }
    }
    g.save()
    g.globalCompositeOperation='lighter'
    for(const p of this.dust) {
      const a = 1-p.age/p.life
      g.globalAlpha=clamp(a*1.7,0,1)
      if (a>.34) line(g,p.x,p.y,p.x-p.vx*p.length*a,p.y-p.vy*p.length*a,p.color,p.size)
      else {
        g.fillStyle=p.color
        g.fillRect(pixel(p.x),pixel(p.y),p.size,1)
      }
    }
    g.restore()
  }
}
