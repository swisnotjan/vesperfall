import { asset } from '../assets'
import { cast, sceneArt } from '../verses'
import { ACTOR_COLS, ACTOR_FRAME, ACTOR_FOOT, ACTOR_URL } from '../actors'
import { BIOMES, BOSSES, HALLS } from '../core/map'
import type { Element } from '../core/game'
import { clamp } from '../core/random'

export type Ctx = CanvasRenderingContext2D
export const tau = 2 * Math.PI
export const pixel = Math.round
export function surface(w: number, h: number, opaque = false) {
  const c = document.createElement('canvas')
  c.width = Math.ceil(w)
  c.height = Math.ceil(h)
  const g = c.getContext('2d', {alpha: !opaque})!
  g.imageSmoothingEnabled = false
  return g
}
export type Images = Record<string, HTMLImageElement | HTMLCanvasElement>

export async function loadImages() {
  const assets: Record<string, string> = { actors: ACTOR_URL, cast:'./actors/cast.png' }
  for (let i=0;i<BOSSES.length;i++) {
    assets['voice'+i] = './ui/voice-'+i+'.png'
    for(let k=3*i;k<3*i+3;k++)assets['plate'+k]=sceneArt(k)
  }
  cast.forEach((hero,i)=>assets['portrait'+i]='./ui/'+hero+'.webp')
  for (const id of [...BIOMES,...BOSSES,...HALLS,'chasms','tiles']) assets[id] = './world/' + id + '.webp'
  for (const id of ['props','shrines','bridgekit','fx','evocations','scatter','inlays']) assets[id] = './world/' + id + '.png'
  const images: Images = {}
  await Promise.all(Object.entries(assets).map(async ([id, url]) => {
    const img = new Image()
    img.src = asset(url)
    await img.decode()
    images[id] = img
  }))
  for(const name of ['actors','cast']){
    const src=images[name]
    const mask=surface(src.width,src.height)
    mask.drawImage(src,0,0)
    mask.globalCompositeOperation='source-in'
    mask.fillStyle='#fff6db'
    mask.fillRect(0,0,src.width,src.height)
    images[name+'Mask']=mask.canvas
  }
  return images
}

export const palette: Record<Element, string> = {
  steel:'#ff9c54', gold:'#ffbd57', fire:'#fd511c', ice:'#5de0ff', storm:'#819aff',
  blood:'#ff3046', poison:'#69ffa1', water:'#23bdfb',
}

const lights = new Map<string, HTMLCanvasElement>()
function bloom(color: string) {
  if (lights.has(color)) return lights.get(color)!
  const g = surface(160,160)
  const grad = g.createRadialGradient(80,80,0,80,80,80)
  grad.addColorStop(0, color)
  grad.addColorStop(.15,color+'bc')
  grad.addColorStop(.36,color+'65')
  grad.addColorStop(.65,color+'20')
  grad.addColorStop(1,color+'00')
  g.fillStyle = grad
  g.fillRect(0,0,160,160)
  lights.set(color,g.canvas)
  return g.canvas
}
export function glow(g: Ctx, x: number, y: number, rx: number, ry: number, color: string, a: number, blend: GlobalCompositeOperation = 'lighter') {
  if (a <= .005 || rx <= 0 || ry <= 0) return
  const last = g.globalAlpha
  const mode = g.globalCompositeOperation
  g.globalCompositeOperation = blend
  g.globalAlpha = last * Math.min(a,1)
  g.drawImage(bloom(color),pixel(x-rx),pixel(y-ry),Math.ceil(rx*2),Math.ceil(ry*2))
  g.globalAlpha = last
  g.globalCompositeOperation = mode
}

export function line(g: Ctx, x: number,y: number,x2: number,y2: number, color: string, width = 1) {
  g.strokeStyle = color
  g.lineWidth = width
  g.beginPath()
  g.moveTo(pixel(x)+.5,pixel(y)+.5)
  g.lineTo(pixel(x2)+.5,pixel(y2)+.5)
  g.stroke()
}
export function ring(g: Ctx, x: number, y: number, rx: number, ry: number, color: string, width = 1, start = 0, length = tau) {
  if (rx < 0 || ry < 0) return
  g.strokeStyle = color
  g.lineWidth = width
  g.beginPath()
  g.ellipse(pixel(x)+.5,pixel(y)+.5,rx,ry,0,start,start+length)
  g.stroke()
}

export function oval(g: Ctx, x: number, y: number, rx: number, ry: number, color: string) {
  g.fillStyle = color
  g.beginPath()
  g.ellipse(pixel(x),pixel(y),rx,ry,0,0,tau)
  g.fill()
}

export function frame(g: Ctx, atlas: CanvasImageSource, n: number, x: number, y: number, face: number, scale = 1, reflect = false) {
  g.save()
  g.translate(pixel(x),pixel(y))
  g.scale(face * scale, reflect ? -.43 * scale : scale)
  g.drawImage(atlas, n % ACTOR_COLS * ACTOR_FRAME, Math.floor(n / ACTOR_COLS) * ACTOR_FRAME,
    ACTOR_FRAME, ACTOR_FRAME, -ACTOR_FRAME / 2, -ACTOR_FOOT, ACTOR_FRAME, ACTOR_FRAME)
  g.restore()
}

export function effect(g: Ctx, images: Images, id: number, x: number, y: number, w: number, h: number, a: number, angle = 0, flip = 1) {
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha *= clamp(a,0,1)
  g.translate(pixel(x),pixel(y))
  g.rotate(angle)
  g.scale(1,flip)
  g.drawImage(id >= 16 ? images.evocations : images.fx, id%4*128, (id%16>>2)*128, 128,128, -pixel(w/2),-pixel(h/2),pixel(w),pixel(h))
  g.restore()
}

export function prop(g: Ctx, images: Images, id: number, x: number,y: number, size: number, flip = false) {
  g.save()
  g.translate(pixel(x), pixel(y))
  if (flip) g.scale(-1,1)
  g.drawImage(id >= 32 ? images.bridgekit : id >= 16 ? images.shrines : images.props, id%4*128, (id%16>>2)*128,128,128,-pixel(size/2),-pixel(size),pixel(size),pixel(size))
  g.restore()
}

export function star(g: Ctx, x: number, y: number, size: number, color: string) {
  const r = pixel(size)
  x = pixel(x); y = pixel(y)
  g.fillStyle = color
  g.fillRect(x - r,y,r*2+1,1)
  g.fillRect(x,y-r,1,2*r+1)
  if (r >= 3) g.fillRect(x-1,y-1,3,3)
}
export function diamond(g: Ctx, x: number, y: number, size: number, color: string, core?: string) {
  x = pixel(x); y = pixel(y)
  g.fillStyle = color
  for (let i=-size; i<=size; i++) {
    const w = size - Math.abs(i)
    g.fillRect(x-w,y+i,2*w+1,1)
  }
  if (core && size > 1) diamond(g,x,y,size-1,core)
}
