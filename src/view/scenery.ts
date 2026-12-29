import { BIOMES, BOSSES, HALLS, mapX, mapY, type GameMap } from '../core/map'
import { clamp, random } from '../core/random'
import { buildBridge, type Bridge, type Prop } from './bridge'
import { effect, glow, line, oval, pixel, prop, ring, star, surface, tau, type Ctx, type Images } from './draw'

type Lamp = [number, number, number, string?]
// Pixel anchors in the authored 768 × 432 chamber plates.
const flames: Lamp[][] = [
  [[54,209,22],[709,34,21],[255,108,7],[428,78,6],[672,82,8],[533,44,59,'#1348df']],
  [[221,100,10],[252,112,7],[548,60,8],[696,98,8],[682,311,7],[741,345,9],[66,196,26,'#16b995']],
  [[327,45,19,'#148bff'],[737,94,21,'#16caff'],[642,106,7],[676,80,5],[168,126,22,'#17b4dd']],
  [[144,112,64],[239,63,8],[486,86,8],[697,308,41],[62,171,8],[532,83,33,'#f8450e']],
  [[486,71,6],[614,48,7],[706,74,6],[681,109,6],[656,160,6],[532,117,33,'#5581ff']],
  [[145,80,54,'#fc2540'],[302,70,7],[420,18,8],[586,136,9],[728,196,7],[108,148,8],[680,348,7]],
  [[35,134,42],[566,72,8],[622,92,7],[721,232,32],[650,300,28]],
  [[128,68,29,'#efab36'],[206,110,7],[331,103,7],[435,104,7],[662,126,7],[696,85,23,'#29bb81']],
  [[52,204,14,'#05f0ed'],[590,310,13,'#0eb6be'],[196,96,11,'#2fb4ed'],[638,48,33,'#20cef3']],
  [[181,132,34],[306,53,14],[708,182,17],[694,296,16],[47,213,14]],
  [[88,42,10,'#67acfa'],[572,110,11,'#57b5fc'],[696,288,14,'#4381eb'],[78,286,14,'#4381eb']],
  [[181,103,17,'#973f32'],[344,30,7],[398,42,8],[577,108,22,'#af4b38'],[384,16,68,'#ed182c']],
]
const lanterns: Lamp[][] = [
  [[151,115,38],[76,150,9],[275,90,8],[507,76,8],[729,150,8],[68,296,7],[691,64,61,'#4655ff']],
  [[118,111,12],[266,58,8],[401,55,8],[583,118,7],[603,110,8],[701,125,7],[660,246,8],[57,310,9]],
  [[131,42,12],[44,131,18,'#0fe9f8'],[671,319,19,'#00cbff'],[404,64,38,'#0ac3ea']],
  [[322,55,23],[385,42,19],[551,48,21,'#ff4407'],[696,157,31,'#ff4707'],[131,209,22,'#ff4312'],[657,360,16,'#ea3201']],
  [[98,160,8],[238,111,8],[423,76,8],[661,77,8],[756,91,9],[680,295,8],[89,297,9],[171,344,9],[599,345,9]],
  [[160,83,60,'#f71346'],[301,109,7],[366,99,7],[471,99,7],[728,159,9],[124,334,9],[622,343,7]],
]
const furnishings: number[][][] = [
  [[11,168,287,28],[11,598,170,26],[7,581,158,20],[9,535,325,20]],
  [[8,187,172,46],[18,572,263,31],[17,598,139,52],[9,137,281,24]],
  [[7,304,139,17],[22,615,184,39],[10,161,256,33],[20,496,321,42]],
  [[27,162,200,40],[26,588,173,47],[27,536,316,37],[9,256,288,26]],
  [[28,148,274,49],[28,630,229,40],[29,373,123,50],[28,224,324,35]],
  [[31,659,255,52],[7,560,170,20],[31,172,209,43],[11,246,307,28]],
]
const accents: number[][][] = [
  [[0,154,239,49],[7,583,161,20],[9,278,145,24],[10,551,289,23],[11,235,271,21],[15,502,334,47]],
  [[17,111,225,65],[18,548,139,27],[18,172,267,20],[7,463,121,18],[9,473,301,25]],
  [[21,153,216,57],[23,566,156,63],[10,232,264,31],[20,541,290,45],[7,321,124,17]],
  [[25,110,201,57],[26,586,165,43],[27,551,306,39],[0,206,277,45],[9,350,105,22]],
  [[28,148,259,56],[29,556,157,63],[28,631,232,44],[28,474,319,41],[9,264,152,22]],
  [[31,179,174,66],[30,546,173,64],[11,239,287,26],[31,600,286,63],[7,459,122,20]],
]
const wispColors = ['#687bfd','#49d19c','#3699b8','#d05a32','#889bff','#bb385b']
const candleHeights: Record<number, number> = { 0:.83, 7:.69, 13:.41, 16:.36, 18:.73, 19:.36, 21:.81, 24:.41, 25:.65, 26:.76, 29:.59, 31:.78, 40:.43 }
const torchColors: Record<number, string> = { 13:'#247ffd', 18:'#20f3c9',21:'#258dff',29:'#559afa',31:'#ff4722' }
export class Scenery {
  bridge?: Bridge
  lights: Lamp[] = []
  props: Prop[] = []
  roomKey = ''
  extended?: HTMLCanvasElement
  constructor(public images: Images) {}
  reset(map: GameMap) {
    this.props = []
    this.lights = []
    this.bridge = undefined
    this.extended = undefined
    const rng = random(map.seed + 1998)
    if (map.room === 1) {
      this.bridge = buildBridge(map, this.images)
      this.props = this.bridge.props
      this.roomKey = ''
    } else {
      this.roomKey = (map.room === 2 ? BOSSES : map.alternate ? HALLS : BIOMES)[map.biome]
      const mx = (x: number) => (x - mapX) * (map.mirror ? -1 : 1)
      this.lights = (map.alternate ? lanterns[map.biome] : flames[map.biome+(map.room===2?6:0)]).map(([x,y,d,c]) => [mx(x),y-mapY,d,c])
      if (map.room === 0) {
        for (const [id,x,y,size] of (map.alternate?furnishings:accents)[map.biome]) {
          if (rng() < .41 && size < 40) continue
          this.props.push({id,x:mx(x)+pixel((rng()-.5)*17),y:y-mapY+pixel((rng()-.5)*8),size,flip:rng()<.5})
        }
      }
    }
  }
  floor(g: Ctx, map: GameMap, x: number, y: number, w: number, h: number, t: number) {
    if (this.bridge) {
      const b = this.bridge
      const tile = 480
      const zoom = Math.max(940,w*1.35,h*1.42)
      const max = map.nodes[map.nodes.length-1].x
      const u = clamp(.035+.92*x/max,0,1)
      g.drawImage(this.images.chasms,map.biome%3*tile,Math.floor(map.biome/3)*tile,tile,tile,
        pixel(x-w/2-(zoom-w)*u),pixel(y-zoom/2+Math.sin(y*.002)*73),zoom,zoom)
      g.fillStyle = '#0a0a1c55'
      g.fillRect(x-w,y-h,w*2,h*2)
      g.drawImage(b.image,b.x,b.y)
    } else {
      g.save()
      if (map.mirror) g.scale(-1,1)
      if (h>432) {
        const tile=480, zoom=Math.max(h+250,800)
        g.drawImage(this.images.chasms,map.biome%3*tile,Math.floor(map.biome/3)*tile,tile,tile,
          pixel(-zoom*.5),pixel(-zoom*.5),zoom,zoom)
        g.fillStyle='#0809166e'
        g.fillRect(-zoom/2,-zoom/2,zoom,zoom)
        if (!this.extended) {
          const room=surface(768,432)
          room.drawImage(this.images[this.roomKey],0,0)
          room.globalCompositeOperation='destination-in'
          const fade=room.createLinearGradient(0,0,0,432)
          for(const [dy,c] of [[0,0],[22,.24],[63,.95],[87,1],[336,1],[369,.85],[410,.19],[432,0]]) {
            fade.addColorStop(dy/432,'rgba(0,0,0,'+c+')')
          }
          room.fillStyle=fade
          room.fillRect(0,0,768,432)
          this.extended=room.canvas
        }
        g.drawImage(this.extended,-mapX,-mapY)
      } else g.drawImage(this.images[this.roomKey],-mapX,-mapY)
      g.restore()
    }
    const tone = map.biome===4 ? '#08082348' : map.biome===0 ? '#09041a22' : '#10091f18'
    g.fillStyle = tone
    g.fillRect(x-w,y-h,w*2,h*2)
    for (const [lx,ly,size,color] of this.lights) {
      const d = t*6 + lx*.11 + ly*2
      const v = .85 + Math.sin(d)*.11 + Math.sin(2.87*d)*.038
      const light = color || '#ff580c'
      const radius = 30 + size*2.35
      glow(g,lx,ly+size*.22,radius,radius*.92,light,v*.49)
      glow(g,lx,ly,radius*.44,radius*.47,color||'#ff9945',v*.34)
      if (!color && size>12) {
        effect(g,this.images,8+Math.floor(t*8+size)%4,lx,ly,size*1.55,size*1.62,.8)
        this.cinders(g,lx,ly,size,t)
      } else if (size<=12 && !color) {
        glow(g,lx,ly,12,16,'#ffb74c',v*.47)
      }
    }
    // A soft drifting veil in the distance. The follow layer remains sharp.
    for (let i=0;i<5;i++) {
      const px = x + w*(Math.sin(t*.14+i*2.1)*.52)
      const py = y + h*(Math.cos(i*8.6+t*.21)*.49)
      glow(g,px,py,155+i*13,28+i*7,wispColors[map.biome],.055)
    }
    if (!map.biome && !map.room) {
      const sign = map.mirror ? -1 : 1
      glow(g,sign*86,-63,143,89,'#304ba3',.095)
      glow(g,sign*-16,65,148,72,'#934bba',.06)
    }
  }

  cinders(g: Ctx, x: number,y: number,r: number,t: number) {
    g.save()
    g.globalCompositeOperation = 'lighter'
    for (let j=0; j<12;j++) {
      const p = ((t*(.9+.3*Math.sin(j)) + j*.192 + Math.abs(x)*.031)%1)
      const xx = x+Math.sin(j*544+p*3)*(r*.25+8*p)+p*11
      const yy = y-2*r*p
      g.globalAlpha = (1-p)*.88
      g.fillStyle = j%3===0 ? '#ff8723' : '#f5520c'
      g.fillRect(pixel(xx),pixel(yy),1,j%2+1)
    }
    g.restore()
  }

  prop(g: Ctx,p: Prop, t: number, fade: boolean) {
    const {id,x,y,size,flip} = p
    g.save()
    const height = candleHeights[id]
    const lit = torchColors[id] || '#ff601c'
    if (height) {
      const power = .93 + .07*Math.sin(t*7+x)
      glow(g,x,y,size*2.1,size*1.03,lit,power*.46)
      glow(g,x,y,size*1.2,size*.54,lit,power*.21)
    }
    if (fade) g.globalAlpha = .32
    if (id<32||id>=40) oval(g,x,y-size*.04,size*.33,size*.086,'#07061170')
    prop(g,this.images,id,x,y,size,flip)
    if(id===37 || id===38 || id===39) {
      const col = id===37?'#2a72ff':'#fa5d1b'
      for(const side of [-1,1]) {
        const xx=x+side*size*.327
        const yy=y-size*(id===39?.36:.62) + side*size*.114*(flip?1:-1)
        glow(g,xx,yy,37,31,col,.45+.09*Math.sin(t*5+x))
        glow(g,xx,y-size*.16,61,27,col,.25)
        if(id===38)this.cinders(g,xx,yy,12,t)
      }
    }
    if (height) {
      const py = y-size*height
      glow(g,x,py,size*1.2,size,lit,.38+.065*Math.sin(t*8+x))
      if (id===0) {
        effect(g,this.images,8+Math.floor(t*9)%4,x,py,size*.64,size*.64,.91)
        this.cinders(g,x,py,size*.63,t)
      }
    }
    g.restore()
  }
}

export function weather(g: Ctx, map: GameMap, time: number, w: number,h: number, cx: number,cy: number, reduce: boolean) {
  const {biome}=map
  const sheltered=biome===0 && (map.alternate||map.room===2)
  const count = (reduce ? 20 : sheltered ? 80 : [178,93,92,178,162,100][biome]) * Math.min(1.3, w / 660)
  const t = reduce ? time*.25 : time
  const modulo = (a: number,n: number)=>((a%n)+n)%n
  g.save()
  for (let i=0;i<count;i++) {
    const d = 1 + .6*Math.sin(i*9.234)
    const phase = i*47.345+t
    let x = i*173.62 - cx * (.44+d*.29)
    let y = i*i*7.7 - cy * d*.35
    if (biome===0 && !sheltered) {
      x = modulo(x-t*56*d,w+13)-5
      y = modulo(y+t*251*d,h+16)-7
      g.globalAlpha = .1*d + .03
      line(g,x,y,x-1.6*d,y+7*d,'#a4bcff',.7)
      if (i%9===1 && y>h*.29 && y<h*.73) {
        const p = modulo(t*3+i*.3,1)
        ring(g,x,Math.floor(y/49)*49,6*p,3*p,'#bfd9ff',.65)
      }
    } else if (biome===4 || biome===5) {
      x = modulo(x+17*t*d+Math.cos(phase)*11,w+14)-7
      y = modulo(y+19*t*d+Math.cos(phase*1.13)*6,h+12)-6
      g.globalAlpha = d*.38
      g.fillStyle = biome===4?'#dceaff':'#f32b48'
      g.fillRect(pixel(x),pixel(y),pixel(d+Math.abs(Math.cos(phase))),pixel(d+.26))
    } else {
      x = modulo(x+10*t*d+Math.cos(phase*1.8)*7,w)
      y = modulo(y-(biome===3?39:8)*t*d+Math.sin(phase*1.2)*8,h)
      const b = .45+.39*Math.sin(phase*3)
      const col = sheltered ? '#fbb169' : biome===1 ? (i%2?'#b8e566':'#4fffee') : biome===3?'#ff6021':'#4fd4df'
      g.globalAlpha = b
      g.fillStyle = col
      g.fillRect(pixel(x),pixel(y),1,biome===3?pixel(d+1):pixel(d+.3))
      if (i%3===0 && b>.38) glow(g,x,y,6,6,col,.37)
      if (i%17===2 && b>.77) star(g,x,y,1,col)
    }
  }
  g.restore()
}