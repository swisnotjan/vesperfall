import { iso, roadBand, roadY, type GameMap } from '../core/map'
import { hash, random, type Point } from '../core/random'
import { glow, line, pixel, prop, surface, type Images } from './draw'

export type Prop = Point & { id: number; size: number; flip: boolean }
export type Bridge = { image: HTMLCanvasElement; x: number; y: number; props: Prop[] }
const trim = ['#a2917b','#8b9162','#73ada2','#bf7742','#b0d7e9','#d27354']
const palettes = [
  [0,1,2,7,0,13,3,15],
  [16,17,18,19,12,8,7,18],
  [20,21,22,23,21,13,7,1],
  [24,26,25,27,24,0,26,1],
  [28,29,1,28,3,29,13,28],
  [30,31,2,1,31,0,30,7],
]
const heights = [46,69,76,88,37,35,34,21,47,19,21,23,127,59,64,48,
  114,74,38,77,64,67,53,92,89,51,60,45,75,85,91,61,80,80,80,80,80,80,80,80,97,96,98,107]
const rails = [
  [32,34,33,38], [36,36,32,37], [37,32,33,37],
  [39,33,39,38], [35,35,37,32], [34,33,38,34],
]
const piers = [44,45,44,46,47,44]

/**
 * Cache a stepped isometric stone surface using the same profile the
 * actors collide with. Edges are discovered from missing neighbours, so a
 * bend in a causeway also turns its masonry, balustrades and buttresses.
 */
export function buildBridge(map: GameMap, images: Images): Bridge {
  const { nodes, biome, seed } = map
  const last = nodes[nodes.length - 1]
  const x0 = -672, x1 = last.x + 672
  const baseline = (x: number) => roadY(nodes,x) * iso
  const levels = nodes.map(n => n.y * iso).concat(baseline(x0),baseline(x1))
  const y0 = Math.floor(Math.min(...levels)) - 300
  const y1 = Math.ceil(Math.max(...levels)) + 480
  const g = surface(x1-x0,y1-y0)
  g.translate(-x0,-y0)
  const props: Prop[] = []
  const rng = random(hash(seed))
  const steps: {x:number;y:number;i:number;j:number;k:number}[] = []
  const grid = new Set<number>()
  const key = (i: number, j: number) => (i+512)*2048 + j
  const textureX = (biome%3)*192, textureY = Math.floor(biome/3)*192
  for (let x = x0; x < x1; x+=16) {
    const { top,bottom } = roadBand(nodes,x)
    for (let j = Math.ceil((top-2)/8); j <= Math.floor((bottom+2)/8); j++) {
      if ((j+x/16)%2) continue
      const y = j*8
      const i = x/16
      const k = key(i,j)
      steps.push({x,y,i,j,k})
      grid.add(k)
    }
  }

  steps.sort((a,b) => a.y - b.y)
  const paintBlock = (x: number,y: number,side: number,depth: number, k: number) => {
    g.save()
    g.translate(x,y)
    g.transform(side,-.5,0,1,0,0)
    const underside = (local: number) => {
      const px=x+side*local
      const d = Math.abs(px - Math.round(px/160)*160)
      const u = Math.min(1,(80-d)/68)
      return 30 + Math.round(59*(1-Math.sqrt(1-u*u)))
    }
    const num = Math.ceil(Math.max(underside(0),underside(16))/depth)
    g.beginPath()
    g.moveTo(0,0); g.lineTo(16.5,0)
    for (let i=16;i>=0;i-=2) g.lineTo(i,underside(i))
    g.closePath()
    g.clip()
    for (let n=0;n<num;n++) {
      const t = hash(seed + n + k*3) % 36
      g.drawImage(images.tiles,textureX+t%6*32,textureY+Math.floor(t/6)*32,32,32,0,n*depth,16.3,depth+.2)
    }
    const shade = g.createLinearGradient(0,0,0,depth*num)
    shade.addColorStop(0, side > 0 ? '#09051a33' : '#04051465')
    shade.addColorStop(.35,side > 0 ? '#05051a88' : '#040418b0')
    shade.addColorStop(1,'#060413fd')
    g.fillStyle = shade
    g.fillRect(0,0,16.2,depth*num)
    for(let i=0;i<16;i+=2){
      const h=underside(i)
      g.fillStyle='#030313b0'
      g.fillRect(i,h-4,2,6)
      g.fillStyle=trim[biome]+'46'
      g.fillRect(i,h-6,2,2)
    }
    g.fillStyle = '#171122'
    g.fillRect(0,0,16,3)
    g.fillStyle = '#040312'
    g.fillRect(0,9,16,2)
    g.fillStyle = trim[biome]+'46'
    g.fillRect(0,7,16,1)
    g.fillStyle = trim[biome]
    g.globalAlpha = .46
    g.fillRect(0,1,16,1)
    g.restore()
  }

  // Tall masonry piers dissolve into the fog below the arcade.
  for(let x=-480;x<last.x+510;x+=160){
    const y=roadBand(nodes,x).bottom
    const id=piers[biome]
    const pier=surface(112,288)
    for(let i=2;i>=0;i--)prop(pier,images,id,56,113+i*86,108)
    pier.globalCompositeOperation='source-atop'
    const fade=pier.createLinearGradient(0,0,0,220)
    fade.addColorStop(0,'#08061472')
    fade.addColorStop(.4,'#080817c5')
    fade.addColorStop(1,'#090819fc')
    pier.fillStyle=fade
    pier.fillRect(0,0,112,288)
    pier.globalCompositeOperation='destination-in'
    const mist=pier.createLinearGradient(0,0,0,275)
    mist.addColorStop(0,'#000')
    mist.addColorStop(.3,'#000')
    mist.addColorStop(.8,'#0003')
    mist.addColorStop(1,'#0000')
    pier.fillStyle=mist
    pier.fillRect(0,0,112,288)
    g.drawImage(pier.canvas,x-56,y-7)
  }
  for (const {x,y,i,j,k} of steps) {
    for(const side of [-1,1]) {
      if(grid.has(key(i+side,j+1)))continue
      paintBlock(x,y+8,side,i%6===0?12:10,k)
    }
  }

  for (const {x,y,i,j,k} of steps) {
    let t = hash(k ^ seed)%36
    // Use the weathered slabs sparingly. Keep the four corners of the red
    // border out of the random stone field away from a junction.
    if (biome===5 && (t===0||t===5||t===30||t===35)) t=14
    if (biome===0 && (t===3||t===6||t===13||t===22||t===29)) t=20
    g.save()
    g.translate(x,y-8)
    g.transform(.5,.25,-.5,.25,0,0)
    g.drawImage(images.tiles,textureX+t%6*32,textureY+Math.floor(t/6)*32,32,32,-1,-1,34,34)
    if (rng()<.28) {
      g.fillStyle = '#07091623'
      g.fillRect(0,0,32,32)
    }
    const band = roadBand(nodes,x)
    if(Math.min(y-band.top,band.bottom-y)<21) {
      g.fillStyle = '#0a0a2355'
      g.fillRect(0,0,32,32)
    }
    g.restore()
    for (const side of [-1,1]) for(const dir of [-1,1]) {
      if (grid.has(key(i+side,j+dir))) continue
      line(g,x,y+dir*8,x+side*16,y,'#100d17',3)
      line(g,x,y+dir*7-1,x+side*16,y-1,trim[biome]+'af')
      if (dir===-1) {
        line(g,x,y-10,x+side*16,y-2,'#141025',4)
        line(g,x,y-12,x+side*16,y-4,trim[biome]+'78')
      }
    }
  }
  // Lay narrow twin bands of inlaid metal over the geometric street. They
  // follow the slope of each span and stop before its central mosaic.
  const wear = random(seed ^ 0x04c531ab)
  for(let j=1;j<nodes.length;j++) {
    const start=nodes[j-1],dest=nodes[j]
    const slope=(dest.y-start.y)*iso/(dest.x-start.x)
    const inset=46
    for(const dir of [-1,1]) {
      for(let x=start.x+64;x<dest.x-64;x+=8) {
        const y=baseline(x)+dir*inset
        line(g,x,y,x+8,y+slope*8,'#08061480',3)
        if(wear()>.12) line(g,x,y,x+8,y+slope*8,trim[biome]+'87')
        if(x%48===0) {
          line(g,x-2,y+2,x+2,y-2,trim[biome]+'a8')
          line(g,x-2,y-2,x+2,y+2,trim[biome]+'a8')
        }
      }
    }
  }
  for(const [i,n] of nodes.entries()) {
    if (i!==0 && i!==nodes.length-1 && n.style===0) continue
    const width=i===0||i===nodes.length-1 ? 161 : 109
    const h=pixel(width*iso)
    g.save()
    g.globalAlpha=biome===4?.54:.64
    g.drawImage(images.inlays,biome%3*192,Math.floor(biome/3)*192,192,192,
      pixel(n.x-width/2),pixel(n.y*iso-h/2),width,h)
    g.restore()
  }
  // Small non-blocking debris follows each environment's materials.
  const pieces = [[0,1,2,2,3,9],[4,4,5,5,6,7],[1,8,8,9,10],[1,1,2,11,11],[2,8,12,12,13,13],[1,3,9,14,14,15]][biome]
  for(let x=-480;x<last.x+480;x+=23+pixel(wear()*48)){
    const band=roadBand(nodes,x)
    const side=wear()<.54?-1:1
    const y=side===1?band.bottom-20-wear()*33:band.top+18+wear()*37
    const id=pieces[Math.floor(wear()*pieces.length)]
    const size=pixel(22+wear()*37)
    g.save()
    g.translate(x,pixel(y))
    g.scale(wear()>.5?1:-1,.86)
    g.globalAlpha=.51+wear()*.32
    g.drawImage(images.scatter,id%4*128,Math.floor(id/4)*128,128,128,-pixel(size/2),-pixel(size/2),size,size)
    g.restore()
  }
  // Pair architectural runs with at least one light per junction. Corner
  // ornaments are placed only on exposed, non-walkable stone.
  for (const side of [-1,1]) {
    const bank = palettes[biome]
    const railing = rails[biome]
    const rim = (x:number) => side<0?roadBand(nodes,x).top:roadBand(nodes,x).bottom
    let previous=-1,previousRail=-1
    for (let x = -480; x<last.x+500; x += 80) {
      const y = rim(x)
      const right = rim(x+40)-y
      const straight = Math.abs(right + rim(x-40)-y) < 3
      if (straight && rng()<(side<0?.58:.34)) {
        const choices=railing.filter(id=>id!==previousRail)
        const id=choices[pixel(rng()*(choices.length-1))]
        const size=86
        const base=y+16+side*4
        props.push({id,x,y:base,size,flip:right>0})
        previousRail=id
      } else {
        const options=bank.filter(id=>id!==previous)
        let id = options[Math.floor(rng()*options.length)]
        if (side===1 && rng()<.58) id = [7,10,9,11][Math.floor(rng()*4)]
        else if (side===-1 && rng()<.31) id = [40,41,42,40,43,42][biome]
        previous=id
        const size = pixel(heights[id] * (.88 + rng()*.27) * (side===1 ? .79 : 1))
        props.push({id,x,y:y-side*7+6,size,flip:rng()<.5})
        if (id!==7 && rng()<.52) {
          props.push({id: rng()<.44?9:7,x:x+19,y:rim(x+19)-side*11+4,size:pixel(11+rng()*12),flip:false})
        }
      }
    }
  }
  for(const node of nodes) {
    const x=node.x+16
    const y=roadBand(nodes,x).top+19
    const id=[0,19,21,24,29,31][biome]
    const j=props.findIndex(p=>Math.abs(p.x-x)<39&&Math.abs(p.y-y)<44)
    if(j>=0)props.splice(j,1)
    props.push({id,x,y,size:heights[id],flip:false})
    glow(g,x,y,130,86,biome===4||biome===2?'#1968ac':'#ee4928',.24)
    if(node.style!==0){
      const offset=node.style===1?-73:73
      const ox=node.x+offset
      props.push({id:[5,9,10,27,9,11][biome],x:ox,y:baseline(ox)+37,size:24,flip:false})
    }
  }
  return { image:g.canvas,x:x0,y:y0,props }
}