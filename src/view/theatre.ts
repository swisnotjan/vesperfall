import type { Game } from '../core/game'
import type { GameMap } from '../core/map'
import { clamp } from '../core/random'
import { locationName, players, protagonist } from '../verses'
import { diamond, glow, line, pixel, ring, star, surface, tau, type Ctx, type Images } from './draw'

const ink='#090812'
const copper='#c78447'
const folio=['#ffc16b','#7ee1ce','#deb2f9']
const number=['I','II','III']
const stops=[
  [[.36,.205,.28],[.86,.2,.39]],
  [[.8,.29,.88],[.67,.43,.48]],
  [[.17,.236,1],[.609,.225,.33],[.69,.55,.44]],
  [[.322,.38,.72],[.96,.386,.77]],
  [[.04,.22,.93],[.41,.664,.66]],
  [[.882,.345,.95],[.518,.369,.66]],
  [[.806,.136,.91],[.24,.68,.67]],
  [[.355,.377,.57]],
  [[.477,.229,.64],[.842,.299,1],[.846,.577,.45]],
  [[.094,.25,.68],[.846,.24,.75]],
  [[.79,.18,1],[.43,.67,.67]],
  [[.47,.34,.2],[.86,.236,.28]],
  [[.498,.30,.71],[.689,.54,.51],[.027,.192,.86]],
  [[.77,.56,.27],[.092,.153,.28]],
  [[.51,.542,.64],[.067,.109,.46]],
  [[.978,.22,.91],[.766,.142,.54]],
  [[.885,.24,.86],[.621,.079,.54]],
  [[.283,.127,.93],[.44,.45,.65],[.178,.4,.55],[.76,.262,.67]],
]
function ramp(x:number){
  const n=clamp(x,0,1)
  return n*n*(3-2*n)
}

function write(g:Ctx,copy:string,x:number,y:number,px:number,limit:number,color:string) {
  g.textAlign='center'
  g.textBaseline='middle'
  g.font=px+'px Pixellari, monospace'
  const span=g.measureText(copy).width
  if(span>limit)g.font=Math.floor(px*limit/span)+'px Pixellari, monospace'
  g.fillStyle='#07050a'
  g.fillText(copy,pixel(x)+1,pixel(y)+2)
  g.fillStyle=color
  g.fillText(copy,pixel(x),pixel(y))
}
// Centre a sentence as a block. Balance the line lengths and keep short
// prepositions with the following word. The same layout lasts many frames.
const layouts=new Map<string,string[]>()
function wrap(g:Ctx,text:string,px:number,limit:number) {
  const key=px+'|'+limit+'|'+text
  const cached=layouts.get(key)
  if(cached)return cached
  g.font=px+'px Pixellari, monospace'
  const words=text.split(' '), n=words.length
  const cost=Array<number>(n+1).fill(Infinity)
  const cut=Array<number>(n)
  cost[n]=0
  for(let i=n-1;i>=0;i--){
    let copy=''
    for(let j=i;j<n;j++){
      copy+=(copy?' ':'')+words[j]
      const width=g.measureText(copy).width
      if(width>limit && j>i)break
      const weak=j+1<n && /^(?:—|а|и|в|у|к|с|о|из|на|под|за|по|не|a|an|in|of|the|to|my)$/i.test(words[j])
      const score=cost[j+1]+1+(1-width/limit)**2+(weak?.1:0)
      if(score<cost[i]){cost[i]=score;cut[i]=j+1}
    }
  }
  const lines:string[]=[]
  for(let i=0;i<n;i=cut[i])lines.push(words.slice(i,cut[i]).join(' '))
  if(layouts.size>=128)layouts.clear()
  layouts.set(key,lines)
  return lines
}

function ornament(g:Ctx,x:number,y:number,r:number,light:string,t:number) {
  if(r<6)return
  for(const s of [-1,1]) {
    const end=pixel(x+s*r)
    line(g,x+5*s,y,end,y,'#90613f')
    for(let i=0;i<3;i++)diamond(g,end-s*(7*i),y,2-i,'#e09951')
    star(g,end-s*6,y,2,light)
    const glint=r*(t*1.14%1)
    if(glint>5)glow(g,x+s*glint,y,12,4,light,.41)
  }
  diamond(g,x,y,4,copper,ink)
  diamond(g,x,y,1,light)
}

// A pair of stepped iron shutters. Their edges share the same profile when
// fully closed, even on portrait windows and during a resize.
function shutters(g:Ctx,src:HTMLCanvasElement,p:number,tint:string) {
  const {width:w,height:h}=g.canvas
  const gap=pixel((1-ramp(p))*(w/2+h*.21+19))
  g.drawImage(src,0,0,w,h)
  g.fillStyle='rgba(8,5,14,'+(.76*p)+')'
  g.fillRect(0,0,w,h)
  for(const s of [-1,1]) {
    for(let y=0;y<h;y+=2) {
      const d=Math.abs(y-h/2)
      const cut=Math.floor(.33*d)+Math.max(0,14-Math.abs(48-d))*.72
      const x=pixel(w/2+s*(gap-cut))
      const outside=s===1?w:0
      if(s===1?x>w:x<0)continue
      g.fillStyle=ink
      g.fillRect(x,y,outside-x,2)
      g.fillStyle='#3f2630'
      g.fillRect(x+s*4,y,s*2,2)
      g.fillStyle=copper
      g.fillRect(x,y,s,2)
      if(y%14===0){
        glow(g,x,y,6,12,tint,.58)
        diamond(g,x,y,1,tint)
      }
    }
  }
}

function motes(g:Ctx,t:number,snow:boolean,tint:string,amount:number) {
  const {width:w,height:h}=g.canvas
  const opacity=g.globalAlpha
  for(let i=0;i<amount;i++){
    const cycle=t*(snow?.058:.071)*(.7+(i*31%97)/120)
    const turn=(i*.24804+cycle)%1
    const y=h*(snow?turn:1-turn)
    const x=(25+i*93.34+10*Math.sin(5.2*turn+i*2.7)+w)%w
    const f=Math.sin(i*3+t*2.44)*.37+.62
    g.globalAlpha=opacity*f*Math.sin(turn*Math.PI)
    if(i%5===0)glow(g,x,y,5,5,tint,.69)
    if(i%13===0 && f>.92)star(g,x,y,1,tint)
    else {
      g.fillStyle=tint
      g.fillRect(pixel(x),pixel(y),i%7===0?2:1,1)
    }
  }
  g.globalAlpha=opacity
}

export class Theatre {
  active=false
  elapsed=0
  duration=0
  private book=false
  private still?:Ctx
  private reveal=0
  private readonly reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
  onChange?:(active:boolean)=>void
  constructor(private images:Images){}
  skip(){
    if(!this.active)return
    this.active=false
    this.still=undefined
    this.onChange?.(false)
  }
  enter(g:Ctx,game:Game,prior?:GameMap) {
    this.skip()
    this.reveal=0
    if(!prior || game.options.reduced || this.reduce.matches || game.r.phase!=='ready')return
    const last=3*prior.biome+prior.room
    if(last===game.r.stage)return
    this.still=surface(g.canvas.width,g.canvas.height,true)
    this.still.drawImage(g.canvas,0,0)
    this.active=true
    this.elapsed=0
    this.book=protagonist(last)!==game.hero
    this.duration=this.book?3.24:game.chamber===2?2.36:2.08
    this.onChange?.(true)
  }
  draw(g:Ctx,game:Game,dt:number,t:number) {
    const reduced=game.options.reduced || this.reduce.matches
    if(game.plate){
      this.reveal=game.coda || reduced || game.r.phase!=='clear'?1:ramp((game.r.clearTime-.32)/.64)
      if(this.reveal)this.plate(g,game,reduced?0:t)
      return
    }
    if(game.coda){
      const onLastPage=game.r.text.scene===game.book.pages-1 && game.r.text.trial===undefined
      // Endings are earned twice. The guardian has to fall, and the player
      // has to reach the final paragraph before the illustration is shown.
      const age=game.boss?.dead??2
      if(onLastPage){
        this.reveal=reduced ? 1 : Math.min(1,this.reveal+dt*ramp((age-.38)*2)*1.3)
      }
      if(this.reveal<1 && age>1.18)this.echo(g,game,reduced?0:t,ramp((age-1.18)/.77))
      if(this.reveal>0)this.plate(g,game,reduced?0:t)
      return
    }
    if(!this.active || !this.still)return
    this.elapsed+=dt
    if(reduced||this.elapsed>=this.duration||game.r.phase!=='ready'){this.skip();return}
    const {width:w,height:h}=g.canvas
    const tint=folio[game.hero]
    const age=this.elapsed
    const left=this.duration-age
    const a=ramp((age-.19)/.29)*ramp((left-.17)/.32)
    g.save()
    if(age<.4)shutters(g,this.still.canvas,age/.40,tint)
    const shade=clamp((age-.24)/.16,0,1)*ramp(left/.65)
    g.fillStyle=ink
    g.globalAlpha=shade*(this.book?.94:.84)
    g.fillRect(0,0,w,h)
    if(a>0){
      const vertical=h>w
      const cx=pixel(w*(this.book&&!vertical?.68:.5))
      const cy=pixel(h*(this.book&&vertical?.69:.493))
      const breadth=w*(this.book&&!vertical?.54:.86)
      const lang=game.options.lang
      const role=players[lang][game.hero]
      const title=this.book?role.title:locationName(lang,game.r.stage)
      const heading=this.book?(lang==='ru'?'Книга ':'Book ')+number[game.hero]+'   ·   '+role.name:
        role.name+'   ·   '+role.title
      if(this.book) {
        const portrait=this.images['portrait'+game.hero]
        const ph=pixel(vertical?Math.min(h*.68,w*1.82):h*1.34)
        const pw=pixel(ph/2)
        const x=pixel(w*(vertical?.5:.248)-pw/2)
        const y=pixel(-ph*.073)
        g.globalAlpha=a
        g.drawImage(portrait,x,y,pw,ph)
        const edge=g.createLinearGradient(x,0,x+pw,0)
        edge.addColorStop(0,ink)
        edge.addColorStop(.21,ink+'00')
        edge.addColorStop(.73,ink+'00')
        edge.addColorStop(1,ink)
        g.fillStyle=edge
        g.fillRect(x,y,pw,ph)
        const hem=g.createLinearGradient(0,0,0,y+ph)
        hem.addColorStop(0,ink+'b9')
        hem.addColorStop(.13,ink+'00')
        hem.addColorStop(.56,ink+'00')
        hem.addColorStop(1,ink)
        g.fillStyle=hem
        g.fillRect(x,y,pw,ph)
      }
      g.globalAlpha=a
      glow(g,cx,cy,192,103,game.hero===1?'#168797':game.hero===2?'#81418c':'#853213',.41)
      motes(g,t,false,tint,72)
      const size=Math.min(32,pixel(Math.min(w/14,h/11)))
      const lift=pixel(9*(1-a))
      ornament(g,cx,cy+size*1.19,Math.min(86,breadth*.36)*ramp((age-.24)/.59),tint,age)
      write(g,heading,cx,cy-size*1.04-lift,Math.max(13,pixel(size*.47)),breadth,tint)
      write(g,title,cx,cy+size*.19+lift,size,breadth,'#ffecbf')
    }
    g.restore()
  }

  // A powerful build can bring down the guardian a page early. The
  // bell takes the stage, returning only words already typed by the player.
  private echo(g:Ctx,game:Game,t:number,alpha:number) {
    const {width:w,height:h}=g.canvas
    const {r,book}=game
    const p=r.text
    const prior=p.line?book.source[p.scene][p.line-1]:book.source[p.scene-1]?.at(-1)
    const last=p.trial===undefined?prior?.copy:undefined
    const cx=w/2,cy=pixel(h*.385)
    const size=pixel(clamp(h*.22,48,107))
    const tint=['#ffaf45','#bada69','#76eee4','#ff7438','#89caff','#fc665a'][game.biome]
    const beat=t?Math.exp(-9*Math.max(0,r.stats.time-r.lastKey)):0
    g.save()
    g.globalAlpha=alpha*.86
    g.fillStyle=ink
    g.fillRect(0,0,w,h)
    if(t)motes(g,t,false,tint,75)
    glow(g,cx,cy,177,177,tint,.24+beat*.18)
    const radius=pixel(size*.67)
    g.globalAlpha=alpha*.65
    ring(g,cx,cy,radius,radius,'#865839')
    if(beat>.02){
      g.globalAlpha=alpha*beat*.61
      const wave=radius+(1-beat)*.24*radius
      ring(g,cx,cy,wave,wave,tint)
    }
    g.globalAlpha=alpha
    for(let i=0;i<24;i++) {
      const a=i/24*tau+t*.151
      const x=cx+Math.cos(a)*radius,y=cy+Math.sin(a)*radius
      if(i%6===0)diamond(g,x,y,3,tint,ink)
      else if(i%3===0)star(g,x,y,2,tint)
      else diamond(g,x,y,1,copper)
    }
    g.drawImage(this.images['voice'+game.biome],pixel(cx-size/2),pixel(cy-size/2),size,size)
    if(last){
      const px=w>500?18:15
      const lines=wrap(g,last,px,w*.84)
      const top=Math.max(cy+radius+20,pixel(h*.644-(lines.length-1)*px*.57))
      for(const [j,l] of lines.entries())write(g,l,cx,top+j*px*1.17,px,w*.87,'#e1ccac')
    }
    g.restore()
  }

  private plate(g:Ctx,game:Game,t:number) {
    const {width:w,height:h}=g.canvas
    const i=game.r.stage
    const panel=this.images['plate'+i]
    // Preserve both sides of the painting. Wide monitors get narrow matte
    // borders. Tall screens leave the bottom half free for the typescript.
    const dw=pixel(Math.min(w*1.025,h*1.98))
    const dh=pixel(dw*9/16)
    const x=pixel((w-dw)/2),y=pixel((h-dh)*.43)
    const opacity=ramp(this.reveal)
    g.save()
    g.globalAlpha=opacity
    g.fillStyle=ink
    g.fillRect(0,0,w,h)
    g.drawImage(panel,x,y,dw,dh)
    const snow=[0,5,7,11,12,13,14].includes(i)
    if(t) {
      for(const [u,v,a] of stops[i]){
        const amplitude=(.16+.04*Math.sin(t*5+u)+.036*Math.sin(t*11+v))*a
        glow(g,x+u*dw,y+v*dh,dw*.103,dw*.094,'#ff8023',amplitude)
      }
      motes(g,t,snow,snow?'#c5e7ff':'#ffb65e',snow?68:40)
    }
    if(y>0) {
      for(const edge of [y,y+dh]){
        line(g,x,edge,x+dw,edge,'#ad784d6f')
        ornament(g,w/2,edge,Math.min(69,w*.14),folio[game.hero],t*.22)
      }
    }
    if(game.r.phase==='clear') {
      const dark=ramp((game.r.clearTime-(game.coda?0:.61))*3)
      g.globalAlpha=opacity*dark
      const shade=g.createLinearGradient(0,h*.46,0,h*.86)
      shade.addColorStop(0,ink+'00')
      shade.addColorStop(.8,ink+'e3')
      shade.addColorStop(1,ink)
      g.fillStyle=shade
      g.fillRect(0,pixel(h*.46),w,h)
      const text=game.book.line(game.r.text).copy
      const px=w>500?21:17
      const lines=wrap(g,text,px,w*.84)
      const top=pixel(h*.754-(lines.length-1)*px*.59)
      for(const [j,l] of lines.entries())write(g,l,w/2,top+j*px*1.19,px,w*.87,'#fff0c8')
      ornament(g,w/2,top-px*1.14,44*dark,folio[game.hero],t*.32)
    }
    g.restore()
  }
}
