/** Foot-registered pixel art. The hero has independent front and rear cels. Mirror horizontally to turn west. */
export const ACTOR_URL = './actors/actors.png'
export const ACTOR_FRAME = 128
export const ACTOR_COLS = 16
export const ACTOR_FOOT = 112

export const BIOME_ACTORS = [
  ['skeleton', 'cultist', 'guard', 'abbot'],
  ['wolf', 'wisp', 'thorn', 'stag'],
  ['drowned', 'siren', 'crab', 'leviathan'],
  ['imp', 'ember', 'brute', 'smith'],
  ['lynx', 'oracle', 'sentinel', 'queen'],
  ['hound', 'acolyte', 'knight', 'seraph'],
] as const

export type ActorId = 'hero' | (typeof BIOME_ACTORS)[number][number]
export type ActorPose = 'idle' | 'run' | 'attack' | 'heavy' | 'hit' | 'death'
export type Actor = Record<ActorPose, number[]> & { height: number }
const heights = [
  [44, 46, 55, 88],
  [36, 34, 58, 88],
  [45, 50, 39, 81],
  [36, 37, 59, 87],
  [35, 51, 57, 91],
  [39, 49, 56, 88],
] as const

const frames = (first: number, count: number) => Array.from({ length: count }, (_, i) => first + i)

function buildManifest() {
  const actors = {} as Record<ActorId, Actor>
  actors.hero = {
    height: 53,
    idle: [0, 1, 2, 3, 2, 1],
    run: frames(8, 8),
    attack: frames(16, 8),
    heavy: frames(24, 8),
    hit: [4, 4, 0],
    death: [4, 5, 6, 7],
  }

  for (const [biome, ids] of BIOME_ACTORS.entries()) {
    for (const [slot, id] of ids.entries()) {
      // The first three strips in each region contain movement and attack cels.
      // The fourth strip belongs to a boss and includes four extra spell cels.
      const base = 32 + biome * 36 + slot * 8
      const boss = slot === 3
      const fall = 248 + biome * 20 + slot * 4
      const swings = frames(base + 4, 4)
      // The smith winds up a frame longer. Shift his recovery to the end so
      // the hammer hits the ground on the same beat as the other melee attacks.
      if (id === 'smith') swings.push(swings.shift()!)
      actors[id] = {
        height: heights[biome]![slot]!,
        idle: id === 'wisp' || id === 'ember' || id === 'seraph' ? frames(base, 4) : [base],
        run: frames(base, 4),
        attack: swings,
        heavy: boss ? frames(base + 8, 4) : swings,
        hit: [fall, fall, base],
        death: frames(fall, boss ? 8 : 4),
      }
    }
  }
  return actors
}

export const ACTORS = buildManifest()

/** Time is a normalized phase. The caller sets the speed and loop. */
export function actorFrame(id: ActorId, pose: ActorPose, t: number, away = false): number {
  const list = ACTORS[id][pose]
  const index = Math.floor(Math.max(0, Math.min(1, t || 0)) * list.length)
  const cell = list[Math.min(list.length - 1, index)]!
  // The final two rows repeat the hero's complete 32-cel layout from behind.
  return id === 'hero' && away ? cell + 368 : cell
}

/** Jan is on the original sheet. Ruta and Saven share a second atlas. */
export function heroFrame(who: number, pose: ActorPose, t: number, away = false) {
  if (!who) return actorFrame('hero', pose, t, away)
  return (who - 1) * 64 + (away ? 32 : 0) + actorFrame('hero', pose, t)
}
