import { asset } from '../assets'
import type { Lang } from '../verses'
import { clamp, hash, random, shuffled } from './random'
import type { Edition } from './script'

export type Tier = 0 | 1 | 2 | 3 | 4
export interface Item { id: number; tier: Tier; rank: number; mark?: number }
export type Kit = (Item | null)[]
export interface Legacy {
  ash: number
  upgrades: number[]
  opened: number
  killed: number
  words: number
  best: number
  wins: number
  catalogue: (Item | null)[]
  deaths: number
  topSpeed: number
  bestCycle: number
  hymn: number
  vows: number
  editions: (Edition | null)[]
}

export const newLegacy = (): Legacy => ({
  ash: 0, upgrades: [0, 0, 0, 0], opened: 0, killed: 0, words: 0,
  best: 0, wins: 0, catalogue: Array(16).fill(null), deaths: 0, topSpeed: 0, bestCycle: 0, hymn: -1, vows: 0,
  editions: Array(6).fill(null),
})
export const price = (rank: number) => [12, 28, 54, 95, 155][rank] ?? Infinity
export const itemSlot = (item: Item) => item.id >> 2
export const scrap = (item: Item | null) => item ? [1, 3, 5, 9, 15][item.tier] + item.rank : 0
export const power = (item: Item) => 1 + .26 * item.tier + .15 * item.rank
export const colors = ['#d6ccc0', '#86daa7', '#79c5ff', '#d2a0ff', '#ffbc5f']
export const tiers = {
  ru: ['Обычный', 'Необычный', 'Редкий', 'Эпический', 'Легендарный'],
  en: ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'],
}
const ringTiers = ['Обычное', 'Необычное', 'Редкое', 'Эпическое', 'Легендарное']
const relicTiers = ['Обычная', 'Необычная', 'Редкая', 'Эпическая', 'Легендарная']
export function rarity(item: Item, lang: Lang) {
  const slot = itemSlot(item)
  if (lang === 'ru' && slot === 2) return ringTiers[item.tier]
  if (lang === 'ru' && slot === 3) return relicTiers[item.tier]
  return tiers[lang][item.tier]
}
export const slots = {
  ru: ['Клинок', 'Доспех', 'Кольцо', 'Реликвия'],
  en: ['Blade', 'Armour', 'Ring', 'Relic'],
}
export const names = {
  ru: [
    'Сталь паломника', 'Клык метели', 'Язык горна', 'Игла грома',
    'Кольчуга дозора', 'Терновый панцирь', 'Багряная мантия', 'Крылья зари',
    'Капля крови', 'Сердце леса', 'Глаз бури', 'Перстень жнеца',
    'Медный голос', 'Звёздный кодекс', 'Пески забвения', 'Малое солнце',
  ],
  en: [
    "Pilgrim's Steel", 'Frostfang', 'Furnace Tongue', 'Storm Needle',
    'Watchmail', 'Briar Plate', 'Crimson Mantle', 'Wings of Dawn',
    'Blood Drop', 'Forest Heart', 'Eye of the Storm', "Reaper's Seal",
    'Bronze Voice', 'Star Codex', 'Sands of Oblivion', 'Little Sun',
  ],
}
export const voiceURL = (id: number) => asset('./ui/voice-' + id + '.png')
export const itemURL = (id: number) => asset('./ui/item-' + id + '.png')
export const amt = (item: Item) => Math.round(power(item) * [
  13, 9, 10, 8, 24, 5, 13, 14, 8, 3, 22, 32, 38, 6, 8, 9,
][item.id])

// Archive only the finest copy found. The archive has no equipment or
// salvage actions and persists independently from a journey's four slots.
export function remember(legacy: Legacy, it: Item) {
  const best = legacy.catalogue[it.id]
  if (!best || it.tier > best.tier || (it.tier === best.tier && it.rank > best.rank)) {
    legacy.catalogue[it.id] = { ...it }
  }
}

const engraving = [ [6,10], [3,5], [2,3], [4,6], [8,13], [2,3] ]
function amount(it:Item) {
  return it.mark===undefined || it.tier<3 ? 0 : engraving[it.mark]?.[it.tier-3] ?? 0
}
export function bonus(kit: Kit, mark: number) {
  let total=0
  for (const it of kit) if(it?.mark===mark) total+=amount(it)
  return total
}
export function inscription(it: Item, lang:Lang) {
  if(it.mark===undefined) return ''
  const value=amount(it)
  if(!value) return ''
  const suffix = lang==='ru'
    ? [' к здоровью','% к урону меча','% к шансу крита',' к барьеру','% к урону длинных слов',' здоровья при звоне']
    : [' health','% sword damage','% critical chance',' barrier','% long word damage',' health on chime']
  return '+' + value + suffix[it.mark]
}

// Descriptions and simulation share the same integer values.
export function describe(item: Item, lang: Lang): string {
  const n = amt(item)
  return (lang === 'ru' ? [
    '+' + n + '% к урону меча',
    '+' + n + '% к урону. Слова замедляют врагов',
    '+' + n + '% к урону. Слова поджигают цель',
    '+' + n + '% к урону. Слова бьют цепной молнией',
    '+' + n + ' к запасу здоровья',
    '−' + n + '% урона. Возвращает половину удара',
    '+' + n + '% к урону и лечение за убийства',
    '+' + n + ' к здоровью. Барьер при входе',
    '+' + n + '% к шансу критического удара',
    '+' + n + ' здоровья за каждые 3 точных слова',
    '+' + n + '% к урону быстрых слов',
    '+' + n + '% к урону по раненым врагам',
    '+' + n + '% к урону звона. Он срабатывает на слово раньше',
    '+' + n + ' урона от последней буквы слова',
    'Враги атакуют на ' + n + '% медленнее',
    '+' + n + ' здоровья при звоне. Воскрешает один раз за главу',
  ] : [
    '+' + n + '% sword damage',
    '+' + n + '% damage. Words chill enemies',
    '+' + n + '% damage. Words ignite the target',
    '+' + n + '% damage. Words arc between foes',
    '+' + n + ' maximum health',
    '−' + n + '% damage taken. Returns half of each hit',
    '+' + n + '% damage and life on kill',
    '+' + n + ' health. Start with a barrier',
    '+' + n + '% critical chance',
    '+' + n + ' health every 3 perfect words',
    '+' + n + '% fast word damage',
    '+' + n + '% damage to injured foes',
    '+' + n + '% bell damage. Ring one word sooner',
    '+' + n + ' damage on the final letter',
    'Enemies attack ' + n + '% slower',
    '+' + n + ' health on bell. Revive once per chapter',
  ])[item.id]
}

export function boost(kit: Kit, id: number) {
  const it = kit[id >> 2]
  return it?.id === id ? amt(it) : 0
}

export function attributes(kit: Kit, level: number, legacy: Legacy) {
  const [heart, blade, echo, luck] = legacy.upgrades
  const get = (i: number) => boost(kit, i)
  return {
    health: 100 + 5 * (level - 1) + heart * 8 + get(4) + get(7) + bonus(kit,0),
    attack: 1 + .056 * (level - 1) + blade * .04 + (amt(kit[0]!) + get(6) + bonus(kit,1)) / 100,
    shield: 18 + echo * 4 + get(7) + bonus(kit,3),
    crit: .065 + (get(8) + bonus(kit,2)) / 100 + luck * .018,
    armour: get(5) / 100,
    bell: get(12) ? 4 : 5,
    time: 1 - get(14) / 100,
    ward: echo,
  }
}

export function starter(biome: number, seed: number): Kit {
  const kit: Kit = [{ id: 0, tier: 0, rank: 0 }, null, null, null]
  if (biome > 0) {
    const rand = random(seed)
    for (let i = 0; i <= Math.min(3, biome); i++) {
      kit[i] = { id: (i * 4) + Math.floor(rand() * 4), tier: Math.min(3, Math.ceil(biome * .5)) as Tier, rank: Math.max(0, biome - 1) }
    }
  }
  return kit
}

export function rewards(seed: number, stage: number, kit: Kit, precision: number, cycle: number, fortune: number) {
  const roll = random(hash(seed + stage * 10003 + 4269 + cycle))
  const biome = Math.floor(stage / 3)
  const boss = stage % 3 === 2
  const pool = shuffled([0, 1, 2, 3], roll)
  const empty = pool.find(s => !kit[s])
  if (empty !== undefined) pool.unshift(...pool.splice(pool.indexOf(empty), 1))
  if (stage === 0 && !cycle) pool.splice(1, pool.length - 1, 0)
  return pool.slice(0, 2).map((slot, index) => {
    const candidates = [0, 1, 2, 3].map(i => slot * 4 + i).filter(id => id !== kit[slot]?.id)
    const id = candidates[Math.floor(roll() * candidates.length)]
    const score = roll() + (boss ? .16 : 0) + biome * .036 + (precision >= .96 ? .055 : 0) + Math.min(.09, cycle * .02) + fortune * .012
    const t = score >= 1.08 ? 4 : score >= .91 ? 3 : score >= .58 ? 2 : score >= .23 ? 1 : 0
    const tier = clamp(Math.max(t, !index && boss ? 2 : 0), 0, 4) as Tier
    const it: Item = { id, tier, rank: biome + (boss ? 1 : 0) }
    if(tier>=3) it.mark=hash(seed+stage*1641+id+cycle*17)%engraving.length
    return it
  })
}
