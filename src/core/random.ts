export interface Point { x: number; y: number }

export const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x))
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const xy = (x = 0, y = 0): Point => ({ x, y })
export const pos = ({ x, y }: Point): Point => ({ x, y })

// Coordinate hashes keep the same marks on each stone across visits.
export function hash(n: number) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
  return (n ^ (n >>> 16)) >>> 0
}

export function random(seed: number) {
  return () => hash(seed += 0x9e3779b9) / 4294967296
}
