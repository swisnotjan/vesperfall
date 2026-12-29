export type Lang = 'ru' | 'en'
export const cast = ['jan', 'ruta', 'saven'] as const
export const protagonist = (stage: number) => Math.floor(stage / 6)
export const heroArt = (stage: number) => './ui/' + cast[protagonist(stage)]
export const sceneArt = (stage: number) => './ui/' +
  (stage%3===2 ? 'plate-'+Math.floor(stage/3) : 'leaf-'+stage)+'.webp'

export const players = {
  ru: [
    { name:'Ян', role:'Палач', title:'Семь грошей', power:'Приговор', skill:'Точное слово бьёт на 30% сильнее, если у врага меньше половины здоровья.' },
    { name:'Рута', role:'Лодочница', title:'Ещё разок', power:'Подхват', skill:'Каждое второе точное слово подряд бьёт крюком дважды.' },
    { name:'Савен', role:'Певчий', title:'Нижний голос', power:'Двуголосие', skill:'Каждое третье точное слово подряд отзывается во всех врагах.' },
  ],
  en: [
    { name:'Jan', role:'Executioner', title:'Seven Pennies', power:'Sentence', skill:'Clean words hit 30% harder against enemies below half health.' },
    { name:'Ruta', role:'Ferrywoman', title:'One More Pull', power:'Heave', skill:'Every second clean word in a row lands a second hook strike.' },
    { name:'Saven', role:'Cantor', title:'The Lower Part', power:'Counterpoint', skill:'Every third clean word in a row echoes through every foe.' },
  ],
}

export const verses = {
  ru: [
    { name:'Аббатство Золы', bridge:'Меновой мост', title:'Аббат Вейр' },
    { name:'Свечной бор', bridge:'Дом резчика', title:'Князь корней' },
    { name:'Затонувший склеп', bridge:'Соляная пристань', title:'Левиафан' },
    { name:'Горн глубин', bridge:'Цепной пролёт', title:'Кузнец оков' },
    { name:'Храм инея', bridge:'Ледяная галерея', title:'Королева инея' },
    { name:'Собор Алой Луны', bridge:'Переход певчих', title:'Серафим Безмолвия' },
  ],
  en: [
    { name:'Ashfall Abbey', bridge:'The Toll Bridge', title:'Abbot Veir' },
    { name:'Wickwood', bridge:'The Cutter’s Hut', title:'The Root King' },
    { name:'The Drowned Crypt', bridge:'Salt Wharf', title:'Leviathan' },
    { name:'The Deep Forge', bridge:'The Chain Span', title:'The Chainsmith' },
    { name:'Shrine of Rime', bridge:'The Ice Gallery', title:'Queen of Rime' },
    { name:'Red Moon Cathedral', bridge:'The Choir Walk', title:'Seraph of Silence' },
  ],
}
export function locationName(lang:Lang, stage:number) {
  const ch=verses[lang][Math.floor(stage/3)]
  return [ch.name,ch.bridge,ch.title][stage%3]
}
