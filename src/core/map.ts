import { clamp, hash, lerp, random, shuffled, xy, type Point } from './random'

export const BIOMES = ['abbey', 'wickwood', 'crypt', 'forge', 'rime', 'cathedral']
export const HALLS = ['cloister','cause','wharf','mill','observatory','organs']
export const BOSSES = ['abbot', 'stag', 'leviathan', 'smith', 'queen', 'seraph'] as const
export const OMENS = ['toll','hunger','storm','cinder','glass','hunt'] as const
export type Omen = typeof OMENS[number]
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
  threat: number
  variant: number
  alternate: boolean
  omen?: Omen
}

export const stretches=(biome:number,short=false)=>(short?2:4)+Math.floor(biome/2)
export function buildMap(seed: number, stage: number, cycle = 0, short=false): GameMap {
  const biome = Math.floor(stage / 3), room = stage % 3
  const key = hash(seed + stage * 5377 + cycle * 619)
  const roll = random(key)
  const nodes: RoadNode[] = []
  const packs: number[] = []
  const count = stretches(biome,short)
  const threat = Math.min(7, cycle)
  let dir = roll() > .5 ? 1 : -1
  let x = 0, y = 0
  if (room === 1) {
    for (let i = 0; i < count; i++) {
      const turn = (i === 1 || i === count - 2 || roll() < .4)
      nodes.push({ x, y, style: Math.floor(roll() * 3), width: 5 + Math.floor(roll() * 3) })
      packs.push(3 + Math.floor((biome + i + threat) * .48))
      if (turn) dir *= -1
      const length = (9 + Math.floor(roll() * 5)) * 32
      x += length
      y += dir * length * .5 / iso
    }
  } else {
    nodes.push({ x, y, style: 0, width: 10 })
    if (!room) {
      // The room always builds up to a dense last pack.
      for (let i = 0; i < count; i++) {
        packs.push(3 + Math.floor((biome + i + threat) * .48))
      }
    } else packs.push(1)
  }
  // A new campaign opens in the abbey, the survivor's first return in the
  // scriptorium. Other provinces alternate freely with each world seed.
  const alternate = room===0 && (stage===0 ? cycle%2===1 : hash(key ^ 0xbef6435d)%2===1)
  // Each higher cycle visits all six omens. Independent of encounter rolls,
  // the same deal lasts through the hall, crossing and guardian.
  const omen=cycle ? shuffled([...OMENS],random(hash(seed+cycle*7639)))[biome] : undefined
  return { seed: key, biome, room, nodes, packs, threat, alternate, omen,
    mirror: stage > 0 && roll() < .5, variant: Math.floor(roll() * 3) }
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
  const limit = hero ? 160 : 245
  x = clamp(x, -limit, limit)
  const angled = map.biome===1 || map.biome===5 && !map.alternate
  const dy = angled && !map.room ? -.19*x : 0
  const radius = (hero ? 63 : 85) * Math.sqrt(1 - (x / (limit + 24)) ** 2)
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
