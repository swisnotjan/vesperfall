import type { Lang } from './verses'

// Read at rest in the chronicle. Each recovered voice restores one letter.
// The words on these pages are deliberately outside the typing stream.
export const letters: Record<Lang, string[][]> = {
  ru: [
    [
      'Сынок, сегодня аббат принёс мне твой первый колокольчик. Помнишь, ты сделал его из глины и повесил себе на шею вместо креста?',
      'Вейр все эти годы держал его у кровати. По утрам ты приходил будить аббата на службу. А когда ушёл в солдаты, он взялся за верёвочку сам.',
      'Я спросила, как он слышит звон. Внутри ведь пусто. Он сказал, что каждый раз слышит твои шаги по лестнице.',
    ],
    [
      'Наш Дым опять явился с синей ленточкой в зубах. Принёс и сел перед дверью. Пришлось надеть сапоги.',
      'У ручья сидели трое ребятишек. Младший держал Дыма за хвост и сквозь сон крутил шерсть на палец. Ты в детстве точно так же крутил мой передник.',
      'Вплету медную нить в ошейник. Если однажды огни уведут и пса, я хочу хоть издалека его услышать.',
    ],
    [
      'Перевозчик принёс на переплавку целый мешок серебра. Долго перебирал монеты, выбирал одну. Маленькую, с дырочкой у края.',
      'Оказалось, в детстве он носил её на шнурке. Сестра отдала ему эту монету, когда он в последний раз вёз её через реку.',
      'Я дала ему самому бросить серебро в тигель. Теперь всякий раз, когда звонят по умершим, он снимает шапку и говорит ей доброе утро.',
    ],
    [
      'Ученик обжёг щёку. Я обмотала его голову мокрым полотенцем и велела лежать тихо. А он всё норовил встать и добраться до молотка.',
      'Хотел успеть дать имя новому колоколу. Ты к тому времени уже третью ночь спал у печи, положив голову на дрова.',
      'Всё решил ветер. Распахнул ставни, раскачал язык. Вы оба сели и в один голос крикнули «Гром!»',
    ],
    [
      'В горах меня позвали ко двору. Невеста хотела, чтобы в день свадьбы колокол было слышно с другого берега озера.',
      'Мы с ней вышли в лодке на середину. Король на пристани бил ложкой по краю формы, а она всё махала ему белым платком. Слышно. Ещё слышно.',
      'Когда мы вернулись, я узнала, что с той стороны озера доносится даже шёпот. Она просто любила смотреть, как он машет в ответ.',
    ],
    [
      'Сегодня я нашла в соборе спящего ангела. Крылья свесились с чаши, волосы прилипли к мокрым щекам. У ворот уже собиралась очередь.',
      'Я села на ступеньку. Кто пришёл с горем, тому пришлось рассказывать его мне. Под вечер ноги затекли так, что домой меня вели под руки.',
      'Если я опять забуду твоё имя, спой мне конец нашей песенки. А если усну на середине, посиди немного рядом.',
    ],
  ],
  en: [
    [
      'My son, the abbot brought me your first little bell today. Remember how you shaped it out of clay and wore it round your neck in place of a cross?',
      'Veir kept it by his bed all those years. You used to come and wake him for morning prayers. When you went off to war he took to pulling the string himself.',
      'I asked what he could possibly hear. The bell is hollow. He said he could hear your feet on the stairs every time.',
    ],
    [
      'Smoke came home with a blue ribbon between his teeth again. He laid it down and sat by the door. I had to put my boots on.',
      'Three little ones by the brook. The youngest had hold of his tail and was winding the fur round a finger in his sleep. You did the same with the hem of my apron.',
      'I shall weave a copper thread into his collar. If the lights ever lead the dog astray too, I want to hear him coming from a long way off.',
    ],
    [
      'The ferryman brought a whole sack of silver for the melting pot. He spent a long time looking for one little coin with a hole near the edge.',
      'He used to wear it on a string as a boy. His sister paid him with that coin the last time he took her across the river.',
      'I let him drop the silver into the crucible himself. Now whenever the bell tolls for the dead, he takes off his cap and wishes her a good morning.',
    ],
    [
      'My apprentice burnt his cheek. I wrapped a damp towel round his head and told him to lie still. He kept trying to get up and reach for the hammer.',
      'He wanted to be the one to name the new bell. By then you had spent three nights by the furnace with your head on the woodpile.',
      'The wind settled it. A gust flung the shutters open and set the clapper swinging. You both sat up and shouted “Thunder!” in the same breath.',
    ],
    [
      'They sent for me at the mountain court. The bride wanted the wedding bell to carry all the way across the lake.',
      'We rowed out to the middle. On the pier the king struck the rim of the mould with a spoon. She kept waving her white handkerchief. Yes, I hear you. I can still hear you.',
      'When we got back I found that even a whisper carried across that water. She just loved to see him wave back.',
    ],
    [
      'Today I found an angel asleep in the cathedral. His wings hung over the stone basin and his hair clung to his wet cheeks. A queue was already forming at the gates.',
      'I sat on the step. Whoever came with a sorrow had to tell it to me. By evening my legs were so stiff it took two men to walk me home.',
      'If I forget your name again, sing me the end of our little song. And if I fall asleep halfway through, sit with me a while.',
    ],
  ],
}
