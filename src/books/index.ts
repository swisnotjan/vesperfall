import { jan } from './jan'
import { ruta } from './ruta'
import { saven } from './saven'
import { protagonist, type Lang } from '../verses'

export const stories = [jan,ruta,saven]
export const manuscript = (lang:Lang, stage:number) => stories[protagonist(stage)][lang][stage%6]

// Continues only if a guardian still stands at the threshold of the coda.
// A complete cry is always kept on screen, even during the killing stroke.
export const refrains = {
  ru: [
    ['!Куда ты спрятал грош, Вейр?', '!Говори! Где её голос?', '~Медь, возьми. Камень, отдай.',
      '!Руки на стол!', '!Я тебе верил, отец!', '!Пусти! Пусти, кому говорю!',
      '~За упокой. За упокой.', '!Зови свою братию!', '!Да гаси же, полыхнёт!'],
    ['!Дай мне расслышать!', '!Прочь от двери!', '~Я тебя прощаю, сынок?',
      '!Фонарь поближе!', '!Отгони его! Гони!', '!Мам, ещё разок.',
      '~Я тебя прощаю, сынок?', '!Не тряси мне руку!', '!Ещё малость. Вот тут.'],
    ['!Греби, Рута, греби!', '!Лука, погоди!', '~Ещё разок, красавицы, взяли!',
      '!Ну, последний разок!', '!Жилка моя, не порвись!', '!Господи, хоть бы зацепить!',
      '!Руку! Дай руку!', '!Сама, милый. Я сама.', '~Ещё разок, красавицы, взяли!'],
    ['~Взяли!', '~Ещё разок, красавицы, взяли!', '!Дыши, Гус, дыши!',
      '!Тимка, отвернись!', '!Вот так. Хорошо. Ещё!', '~Ещё разок, красавицы, взяли!',
      '!Разом! Ну!', '!Тяни, старая! Тяни!', '!А ты чего встал? Греби!'],
    ['!Ваше величество, прошу!', '!Ниже. Ещё на полтона.', '~Все на том берегу?',
      '!Попробую. Дайте мне час!', '!Велите снять с него железо!', '!Я сам, сударыня.',
      '~Медь, возьми. Камень, отдай.', '!Поторопитесь. К вечеру шуга пойдёт.', '!Давайте же грош!'],
    ['!Тише, я не слышу сына!', '~Все на том берегу?', '!С начала! Ещё раз!',
      '!Певчие, опустите книги!', '!Сядьте. Сядьте же!', '!Ещё раз, государыня!',
      '!Отпустите канат!', '!Молчи, Савен. Молчи.', '~Все на том берегу?'],
  ],
  en: [
    ['!Where is the penny, Veir?', '!Tell me! Where is her voice?', '~Copper, take. Stone, give back.',
      '!Hands on the table!', '!I trusted you, Father!', '!Let go! I said let go!',
      '~Rest her soul. Rest her soul.', '!Call your brothers!', '!Stamp it out! It’ll catch!'],
    ['!Let me hear her!', '!Clear the door!', '~I forgive you, son?',
      '!Bring the lantern closer!', '!Drive it off! Go on!', '!Once more, Mother.',
      '~I forgive you, son?', '!Mind my hand!', '!A little more. Just there.'],
    ['!Swim, Ruta, swim!', '!Wait for me, Luka!', '~One more pull, my beauties, heave!',
      '!Just this once!', '!Hold fast, my heart!', '!God, let the hook catch!',
      '!Your hand! Give me your hand!', '!I’ve got you, love.', '~One more pull, my beauties, heave!'],
    ['~Heave!', '~One more pull, my beauties, heave!', '!Breathe, Gus, breathe!',
      '!Look away, Tim!', '!That’s it. Good. Again!', '~One more pull, my beauties, heave!',
      '!All together now!', '!Pull, old girl! Pull!', '!What are you waiting for? Row!'],
    ['!Your Majesty, I beg you!', '!Lower. Down a semitone.', '~Is everyone across?',
      '!I can try. Give me an hour!', '!Have his irons struck off!', '!I’ll do it myself, ma’am.',
      '~Copper, take. Stone, give back.', '!Hurry. The ice will run by dusk.', '!Give me the penny!'],
    ['!Hush! Let me hear my son!', '~Is everyone across?', '!From the top! Again!',
      '!Choir, put down your books!', '!Sit down. Please sit down!', '!Once more, Your Majesty!',
      '!Let go of the rope!', '!Hold your tongue, Saven. Hush.', '~Is everyone across?'],
  ],
}
