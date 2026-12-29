import { asset } from '../assets'
import type { Lang } from '../verses'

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
  hymn: number
  vows: number
  // First clear and deepest paragraph read in each of the eighteen scenes.
  folio: number[]
  bounty: number[]
  cleared: number
  losses: number[]
  vowsWon: boolean[]
}

export const newLegacy = (): Legacy => ({
  ash: 0, upgrades: [0, 0, 0, 0], opened: 0, killed: 0, words: 0,
  best: 0, wins: 0, catalogue: Array(16).fill(null), deaths: 0, topSpeed: 0, hymn: -1, vows: 0,
  folio: Array(18).fill(0), bounty: Array(18).fill(0), cleared: 0,
  losses: Array(18).fill(0), vowsWon: Array(6).fill(false),
})
export const price = (rank: number) => [14, 26, 43, 62, 86][rank] ?? Infinity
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
  13, 9, 10, 8, 24, 5, 10, 14, 7, 1, 20, 24, 30, 5, 6, 2,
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
    ? [' к здоровью','% к урону оружия','% к заряду крита',' к барьеру','% к урону длинных слов',' здоровья при звоне']
    : [' health','% weapon damage','% crit charge',' barrier','% long word damage',' health on chime']
  return '+' + value + suffix[it.mark]
}

// Descriptions and simulation share the same integer values.
export function describe(item: Item, lang: Lang): string {
  const n = amt(item)
  return (lang === 'ru' ? [
    '+' + n + '% к урону оружия',
    '+' + n + '% к урону. Слова замедляют врагов',
    '+' + n + '% к урону. Слова поджигают цель',
    '+' + n + '% к урону. Слова бьют цепной молнией',
    '+' + n + ' к запасу здоровья',
    '−' + n + '% урона. Возвращает половину удара',
    '+' + n + '% к урону. +1 здоровья за 3 убийства',
    '+' + n + ' к здоровью. Барьер при входе',
    '+' + n + '% к заряду критического удара',
    '+' + n + ' здоровья за каждые 3 точных слова',
    '+' + n + '% к урону быстрых слов',
    '+' + n + '% к урону по раненым врагам',
    '+' + n + '% к урону звона. Он срабатывает на слово раньше',
    '+' + n + ' урона от последней буквы слова',
    'Враги атакуют на ' + n + '% медленнее',
    '+' + n + ' здоровья при звоне. Воскрешает один раз за главу',
  ] : [
    '+' + n + '% weapon damage',
    '+' + n + '% damage. Words chill enemies',
    '+' + n + '% damage. Words ignite the target',
    '+' + n + '% damage. Words arc between foes',
    '+' + n + ' maximum health',
    '−' + n + '% damage taken. Returns half of each hit',
    '+' + n + '% damage. Heal 1 per 3 kills',
    '+' + n + ' health. Start with a barrier',
    '+' + n + '% crit charge',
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
  const [heart, blade, echo, spark] = legacy.upgrades
  const get = (i: number) => boost(kit, i)
  return {
    health: 100 + 3 * (level - 1) + heart * 22 + get(4) + get(7) + bonus(kit,0),
    attack: (1 + .038 * (level - 1) + (amt(kit[0]!) + get(6) + bonus(kit,1)) / 100) * (1 + blade * .16),
    shield: 16 + echo * 6 + bonus(kit,3),
    crit: .065 + (get(8) + bonus(kit,2)) / 100 + spark * .055,
    armour: get(5) / 100,
    bell: get(12) ? 4 : 5,
    time: 1 - get(14) / 100,
    ward: echo, recovery: heart,
  }
}

// Weapons, treasure and engravings have fixed places in the story.
export function starter(biome: number): Kit {
  const ids=[
    [0], [1,4,8], [2,5,8,12], [2,6,9,12], [3,5,9,13], [3,6,11,14],
  ][biome]
  return [0,1,2,3].map(i=>ids[i]===undefined ? null :
    {id:ids[i],tier:Math.min(3,Math.floor((biome+1)/2)) as Tier,rank:Math.max(0,biome-1)})
}

const treasure: Record<number, [number,number,Tier]> = {
  0:[4,1,1], 2:[8,12,2], 3:[6,0,2], 5:[9,14,2],
  6:[2,5,2], 8:[11,13,3], 9:[7,3,3], 11:[10,15,3],
  12:[1,6,3], 14:[12,8,4], 15:[3,5,4],
}
export function rewards(stage:number): Item[] {
  const [left,right,tier]=treasure[stage]
  const rank=Math.floor(stage/3)+(stage%3===2?1:0)
  return [left,right].map((id,i)=>({
    id, tier, rank, ...(tier>=3 ? {mark:(stage+i*3)%engraving.length}:{}),
  }))
}
export function forgeCost(upgrades:number[]) {
  return upgrades.reduce((sum,n)=>sum+Array.from({length:n},(_,i)=>price(i)).reduce((a,b)=>a+b,0),0)
}
