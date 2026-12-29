import { clamp, hash, lerp, xy, type Point } from './random'

export const BIOMES = ['abbey', 'wickwood', 'crypt', 'forge', 'rime', 'cathedral']
export const HALLS = ['cloister','cause','wharf','mill','observatory','organs']
export const BOSSES = ['abbot', 'stag', 'leviathan', 'smith', 'queen', 'seraph'] as const
export const MOBS = [
  ['skeleton', 'cultist', 'guard'],
  ['wolf', 'wisp', 'thorn'],
  ['drowned', 'siren', 'crab'],
  ['imp', 'ember', 'brute'],
  ['lynx', 'oracle', 'sentinel'],
  ['hound', 'acolyte', 'knight'],
] as const
export type Monster = typeof MOBS[number][number] | typeof BOSSES[number]
export const iso = .56
export const mapX = 384, mapY = 228

export type RoadNode = Point & { width: number; style: number }
export interface GameMap {
  seed: number
  biome: number
  room: number
  mirror: boolean
  nodes: RoadNode[]
  packs: number[]
  variant: number
  alternate: boolean
}

// Distances in half-tiles. Sign is the direction of the climb. Each
// landing is paired with one paragraph. Nothing is re-rolled on a retry.
const roads = [
  [-11, 10, 11],
  [10, -11, 9, -12],
  [-10, -12, 12, 11],
  [12, -9, -11, 10],
  [10, -11, 10, -10, -12],
  [-12, 10, 12, -11, 10],
]
const formations = [
  [[3,3,4,4], [3,4,4,5]],
  [[3,4,4,5,5], [4,5,5,5,6]],
  [[4,4,5,5,6], [4,5,6,6,7]],
  [[4,5,5,6,6], [5,6,6,7,7]],
  [[4,5,5,6,6,7], [5,6,6,7,7,8]],
  [[5,5,6,6,7,8], [6,6,7,7,8,9]],
]
export function buildMap(stage: number): GameMap {
  const biome=Math.floor(stage/3), room=stage%3
  const nodes: RoadNode[] = []
  const packs=room===2 ? [1] : [...formations[biome][room]]
  let x=0,y=0
  if(room===1){
    for(let i=0;i<packs.length;i++){
      const leg=roads[biome][i]??0
      nodes.push({x,y,style:(biome+i*2)%3,width:[7,6,5,6][(i+biome)%4]})
      x+=Math.abs(leg)*32
      y+=leg*16/iso
    }
  }else nodes.push({x,y,style:0,width:10})
  return {seed:hash(713+stage*601),biome,room,nodes,packs,
    alternate:room===0 && [2,4].includes(biome),
    mirror:[3,8,11,15].includes(stage),variant:[0,1,1,0,2,0][biome]}
}

// Each span follows an axis of the isometric grid. The same height profile
// drives stone placement, movement and the follow camera.
export function spanAt(nodes: RoadNode[], x: number) {
  let index = 0
  while (index < nodes.length - 2 && x > nodes[index + 1].x) index++
  return index
}

export function roadY(nodes: RoadNode[], x: number) {
  if (nodes.length <= 1) return 0
  const i = spanAt(nodes, x)
  const a = nodes[i], b = nodes[i + 1]
  return lerp(a.y, b.y, (x - a.x) / (b.x - a.x))
}

export function roadBand(nodes: RoadNode[], x: number) {
  const centre = roadY(nodes,x) * iso
  const i = spanAt(nodes,x)
  const half = Math.min(nodes[i].width, nodes[i+1].width) * 16
  let top = centre - half
  let bottom = centre + half
  // Project a square bastion at each junction. The bank is the exterior of
  // the union, with a pair of genuine 2:1 slopes and no sawtooth diagonals.
  for (const n of nodes) {
    const radius = 144 + n.style*16 - Math.abs(x-n.x)*.5
    if (radius < 0) continue
    top = Math.min(top, n.y*iso - radius)
    bottom = Math.max(bottom, n.y*iso + radius)
  }
  return {top,bottom}
}

export function constrain(map: GameMap, p: Point, hero = false) {
  if (map.room === 1) {
    p.x = clamp(p.x, -110, map.nodes[map.nodes.length - 1].x + 112)
    const band = roadBand(map.nodes, p.x)
    const pad = hero ? 38 : 29
    p.y = clamp(p.y, (band.top+pad)/iso, (band.bottom-pad)/iso)
    return p
  }
  let x = map.mirror ? -p.x : p.x
  const limit = hero ? (map.room===2?211:160) : 245
  x = clamp(x, -limit, limit)
  const angled = map.biome===1 || map.biome===5 && !map.alternate
  const dy = angled && !map.room ? -.19*x : 0
  const radius = (hero ? (map.room===2?82:63) : 85) * Math.sqrt(1 - (x / (limit + 24)) ** 2)
  p.y = clamp(p.y, (dy - radius) / iso, (dy + radius) / iso)
  p.x = map.mirror ? -x : x
  return p
}

export function entrance(map: GameMap) {
  return map.room === 1 ? xy(-74, roadY(map.nodes, -74)) : map.room === 2 ? xy(-95, 32) : xy(-4, 2)
}


// Separate the *projected* silhouettes at spawn. The golden-angle search
// consumes no encounter RNG and stays on the same road as the chosen node.
export function spawnPoint(map: GameMap, wanted: Point, hero: Point, crowd: (Point & { role: number; health: number })[], serial: number) {
  const phase = hash(map.seed + serial * 4623) * Math.PI / 2147483648
  const road = map.room === 1
  const ready = crowd.filter(e => e.health > 0)
  const spacing = (p: Point, q: Point) => Math.hypot(p.x - q.x, (p.y - q.y) * iso * 1.14)
  let best = constrain(map, xy(wanted.x, wanted.y))
  let record = -Infinity
  for (let i=0; i<72; i++) {
    const t = phase + i * 2.39996323
    const radius = Math.sqrt(i) * 21
    const p = i ? constrain(map, xy(wanted.x + Math.cos(t) * radius, wanted.y + Math.sin(t) * radius / iso)) : best
    // Keep silhouettes near the centre of a bridge span, clear of the parapet.
    if (road && i) constrain(map, p, true)
    let quality = spacing(p,hero) / (road ? 84 : 89)
    for (const other of ready) quality = Math.min(quality, spacing(p,other) / (other.role === 3 ? 83 : 57))
    if (quality >= 1) return p
    if (quality > record) { best = p; record = quality }
  }
  return best
}
