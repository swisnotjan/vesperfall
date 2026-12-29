export type Lang = 'ru' | 'en'

export type Chapter = {
  name: string
  title: string
  intro: string[]
  lines: string[]
  boss: string[]
  outro: string
}

// The main passages can be shuffled in groups of four lines. Keep each
// scene in order so that its details and pronouns have a clear reference.
const abbey: Record<Lang, Chapter> = {
  ru: {
    name: 'Аббатство Золы',
    title: 'Аббат Вейр',
    intro: [
      'мой меч помнит первый звон',
      'на рукояти шесть пустых зарубок',
      'я иду вернуть колоколам голоса',
    ],
    lines: [
      'в старые дни здесь будили солнце',
      'первым вставал звонарь с больной ногой',
      'опираясь на костыль он тянул верёвку',
      'и весь город разом открывал глаза',

      'там где был сад теперь растёт крапива',
      'на ветке яблони висит чужой ключ',
      'в золе видны следы птичьих лап',
      'воробьи ещё помнят дорогу к трапезной',

      'у ворот пахнет гарью и сырым железом',
      'мой плащ цепляется за гвоздь у подъёмного моста',
      'клочок алой ткани остаётся на ветру',
      'из бойницы за мной следит ворон',

      'ночью факелы загораются сами собой',
      'дым ползёт по полу против ветра',
      'в таком свете лица святых кажутся злыми',
      'у одного святого в руке мой меч',

      'по лестнице крадутся воины из кости',
      'в пустых глазницах тлеет красный уголь',
      'на каждом щите по медному солнцу',
      'мой клинок высекает искры из щитов',

      'за алтарём сохнет раскрытая летопись',
      'огонь слизнул половину букв со страниц',
      'там где было имя осталась дыра',
      'я обвожу уцелевшие строки пальцем',

      'люди в капюшонах сходятся у чаши',
      'один за другим они гасят свечи',
      'под чёрным сукном у каждого нож',
      'на лезвиях дрожат огни двора',

      'мать учила меня слушать бронзу',
      'она легко стучала ногтем по краю',
      'треснувший колокол всегда поёт на два голоса',
      'я узнаю этот звук даже во сне',

      'чёрные латники стерегут путь к башне',
      'их доспехи скрипят как старые ворота',
      'тяжёлый меч крошит камень у моих ног',
      'я вижу щель под самым шлемом',

      'своды над хорами обрушились в реку',
      'вместо крыши над нами россыпь звёзд',
      'сквозь щели в плитах пробилась трава',
      'под ногами хрустит витражное стекло',

      'в кельях до сих пор стоят кровати',
      'на спинках вырезаны имена послушников',
      'у окна я нахожу своё имя',
      'рядом кривая лодка под парусом',

      'верёвка звонаря свисает до земли',
      'грубая пенька знакомо колет руки',
      'наверху качается огромная чёрная чаша',
      'по стенам бежит тень без звука',
    ],
    boss: [
      'аббат вейр выходит из густого дыма',
      'его митра задевает каменный свод',
      'кадило на цепи описывает круг',
      'горячий ладан оседает на губах',
      'от каждого взмаха гнутся языки огня',
      'в золотых складках ризы шуршат кости',
      'в детстве вейр учил меня читать',
      'я узнаю его перстень с пчелой',
      'вместо креста на груди у него язык колокола',
      'бронза подаёт голос при каждом ударе',
    ],
    outro: 'Внизу, у реки, пекарь проснулся и затопил печь.',
  },
  en: {
    name: 'Ashfall Abbey',
    title: 'Abbot Veir',
    intro: [
      'my sword recalls the first bell',
      'six empty notches mark the hilt',
      'i have come to give the bells their voices back',
    ],
    lines: [
      'in the old days we woke the sun here',
      'the old bell ringer was always up first',
      'leaning on his crutch he pulled the rope',
      'and the whole town would open its eyes at once',

      'nettles grow where the garden stood',
      'a stranger left a key in the apple tree',
      'tiny bird tracks cross the ash',
      'sparrows still know the way to the dining hall',

      'the gate smells of smoke and damp iron',
      'my cloak snags on a nail at the drawbridge',
      'a scrap of scarlet flutters in the wind',
      'a raven watches me through an arrow slit',

      'at night the torches light themselves',
      'smoke creeps along the floor against the draft',
      'in this light the saints look cruel',
      'one of the saints holds my sword',

      'soldiers of bone creep down the stairs',
      'red coals smoulder in hollow eyes',
      'each shield bears a copper sun',
      'my blade strikes sparks from their shields',

      'behind the altar a book lies open to dry',
      'the fire licked half the letters away',
      'a hole gapes where a name once stood',
      'i trace the surviving lines with my finger',

      'hooded figures gather round the cup',
      'one by one they snuff the candles',
      'each hides a knife beneath the black cloth',
      'firelight trembles on the edges of their blades',

      'mother taught me to listen to bronze',
      'she would tap the rim with a fingernail',
      'a cracked bell always sings in two voices',
      'i would know that sound in my sleep',

      'knights in black hold the way to the tower',
      'their armour creaks like an old gate',
      'a heavy sword chips the stone at my feet',
      'i see a gap just below the helm',

      'the arches above the choir fell into the river',
      'a scatter of stars serves as our roof',
      'grass has found a way between the stones',
      'stained glass crunches under my boots',

      'the narrow beds still stand in the cells',
      'novices carved their names into the wood',
      'i find my own name by the window',
      'beside it a crooked boat under sail',

      'the bell rope hangs to the ground',
      'my hands remember the bite of rough hemp',
      'a great black cup sways overhead',
      'its shadow sweeps the walls in silence',
    ],
    boss: [
      'abbot veir steps out of the smoke',
      'his mitre scrapes the stone vault',
      'a censer swings wide on its chain',
      'hot incense settles on my lips',
      'each sweep bends the flames low',
      'bones rustle in folds of gold',
      'veir taught me to read as a boy',
      'i know the bee on his ring',
      'the abbot wears a bell clapper on his chest',
      'the bronze cries out at every blow',
    ],
    outro: 'Down by the river, the baker woke and lit his oven.',
  },
}

const wood: Record<Lang, Chapter> = {
  ru: {
    name: 'Свечной бор',
    title: 'Князь корней',
    intro: [
      'второй звон выводил людей из чащи',
      'в детстве я шёл за ним домой',
      'теперь он сам сбился с пути',
    ],
    lines: [
      'в бору темно уже в полдень',
      'сосны здесь растут в три обхвата',
      'высоко под кронами гуляет ветер',
      'внизу не дрогнет и травинка',

      'на развилке в землю вбит кол',
      'на нём висят десятки детских лент',
      'по узлу на каждого пропавшего ребёнка',
      'синяя лента ещё пахнет мылом',

      'бледные огни плывут между стволами',
      'издали их легко принять за окна',
      'так и пропал в лесу наш мельник',
      'его мешок с мукой нашли на ели',

      'здесь волки ходят след в след',
      'по снегу я бы насчитал всего одного',
      'за ближней сосной мелькает серая шерсть',
      'на меня глядят четыре пары глаз',

      'кто вырезал двери в корнях дуба',
      'на каждой двери кольцо из кости',
      'оттуда тянет дымом и печёной репой',
      'самая высокая дверь мне по колено',

      'через ручей перекинут ствол осины',
      'на дне под корнями мерцают монеты',
      'так лесу платили за верную дорогу',
      'у меня осталась лишь одна пуговица',

      'духи примеряют лица моих соседей',
      'знакомый голос зовёт меня за реку',
      'мёртвые всегда забывают моё прозвище',
      'я прохожу мимо и молчу',

      'зубья капкана давно заросли мхом',
      'рядом охотники сложили очаг из камней',
      'в холодной золе белеют рыбьи кости',
      'над углями всё ещё висит котелок',

      'земля выгибается под моими сапогами',
      'узловатые пальцы тянутся к лодыжкам',
      'из торфа лезут люди в бересте',
      'на месте лиц у них годовые кольца',

      'в дупле я нахожу пчелиный рой',
      'здесь у пчёл крылья цвета сумерек',
      'с них начинается каждая свеча в бору',
      'соты полны густого чёрного мёда',

      'память о тропе живёт в ногах',
      'вот камень с белой полосой посередине',
      'здесь я прятал нож от братьев',
      'рукоять успела врасти в дерево',

      'у края поляны лежит собачий ошейник',
      'на медной бляхе выбито имя дым',
      'из чащи доносится хриплый лай',
      'впервые за ночь я спешу на звук',
    ],
    boss: [
      'князь корней поднимает рогатую голову',
      'над лесом встаёт ещё один лес',
      'с ветвистых рогов свисают рваные сети',
      'в сетях трепещут заблудшие огни',
      'копыто бьёт и расходится земля',
      'по старым зарубкам на шкуре течёт смола',
      'под рёбрами князя бьётся медное сердце',
      'его удар я слышу сквозь корни',
      'волки прижимают морды к земле',
      'от каждого взмаха сыплется хвоя',
    ],
    outro: 'Из чащи вышли трое детей. За ними выбежал пёс.',
  },
  en: {
    name: 'Wickwood',
    title: 'The Root King',
    intro: [
      'the second bell led travellers out of the woods',
      'as a boy i followed it home',
      'now the bell itself has lost its way',
    ],
    lines: [
      'the woods are dark by noon',
      'three men could barely span these pines',
      'high in the crowns the wind runs free',
      'below not a blade of grass stirs',

      'a post stands at the fork in the trail',
      'dozens of little ribbons hang from it',
      'one knot for each missing child',
      'the blue ribbon still smells of soap',

      'pale lights drift between the trunks',
      'from a distance they look like lighted windows',
      'that was how we lost our miller',
      'they found his sack of flour up a fir tree',

      'each wolf steps in the tracks of the last',
      'even in snow i would count just one',
      'grey fur slips behind the nearest pine',
      'four pairs of eyes watch me',

      'who carved doors in the roots of this oak',
      'each door has a knocker of bone',
      'i smell wood smoke and roast turnips',
      'the tallest door barely reaches my knee',

      'a fallen aspen spans the stream',
      'coins glint among the roots below',
      'a small price for safe passage through the woods',
      'all i have left is a button',

      'spirits try on the faces of my neighbours',
      'a familiar voice calls me across the river',
      'the dead always forget my nickname',
      'i pass by without a word',

      'moss has covered the teeth of a trap',
      'someone built a stone hearth close by',
      'fish bones shine white in the cold ash',
      'a pot still hangs above the fire pit',

      'the earth buckles beneath my boots',
      'knotted fingers reach for my ankles',
      'men clad in birch bark climb out of the peat',
      'rings of age show where their faces should be',

      'a swarm of bees fills a hollow trunk',
      'the wings of these bees are the colour of dusk',
      'every candle in the wood begins here',
      'the combs are thick with black honey',

      'my feet still remember this trail',
      'here is the stone with the white stripe',
      'here i hid my knife from my brothers',
      'the tree has grown around the handle',

      'a dog collar lies by the clearing',
      'the brass tag bears the name smoke',
      'a hoarse bark comes from the thicket',
      'for once tonight i hurry towards a sound',
    ],
    boss: [
      'the root king lifts his antlered head',
      'a second forest rises above the first',
      'torn nets hang from his antlers',
      'lost lights flutter in the mesh',
      'one hoof strikes and the earth splits open',
      'sap runs from old cuts in his hide',
      'a copper heart beats beneath his ribs',
      'i hear its pulse through the roots',
      'the wolves press their muzzles to the ground',
      'each swing of my blade brings down pine needles',
    ],
    outro: 'Three children emerged from the trees. A dog came bounding after them.',
  },
}

const crypt: Record<Lang, Chapter> = {
  ru: {
    name: 'Затонувший склеп',
    title: 'Левиафан',
    intro: [
      'третий колокол провожал умерших за реку',
      'однажды ночью река сама пришла за ними',
      'с тех пор мёртвые бродят по отмели',
    ],
    lines: [
      'с каждым шагом вода всё выше',
      'вот уже край плаща тянет назад',
      'за пазуху забирается сырой холод',
      'в тёмной воде не видно ступеней',

      'у причала привязана лодка без дна',
      'перевозчик сидит на куче мокрых вёсел',
      'в руке у него горсть серебра',
      'за обратный путь здесь платят втрое',

      'мимо плывут венки из белых лилий',
      'к стеблям привязаны свитки с именами',
      'раньше их читали вслух с моста',
      'теперь вода сама смывает чернила',

      'мокрые ладони хлопают по плитам',
      'утопцы вылезают на каменный берег',
      'изо рта у них льётся ил',
      'за поясом у каждого связка ключей',

      'до моря далеко но вода солёная',
      'в нишах вместо святых теперь угри',
      'красные крабы шуршат в пустых шлемах',
      'одна клешня легко срезает медную пряжку',

      'за решёткой мерцает странная звезда',
      'я узнаю фонарь старого ныряльщика',
      'в детстве он учил меня плавать',
      'сначала мы просто лежали на воде',

      'сирены поют на трёх языках',
      'на первом мне сулят целое королевство',
      'на втором просят подать руку',
      'от третьего кровь стынет в жилах',

      'в глубине склепа стоит накрытый стол',
      'на хлебном блюде растёт морская губка',
      'из кувшина свисает длинная зелёная прядь',
      'стулья медленно всплывают под самый свод',

      'на стенах тянется ряд белых меток',
      'каждая черта отмечает весенний разлив',
      'самая нижняя едва достаёт до щиколотки',
      'самую верхнюю я не достану мечом',

      'плывущий факел указывает мне путь',
      'под водой горит ещё один огонь',
      'там внизу тоже идёт человек',
      'он поднимает руку раньше меня',

      'здесь покоится старый капитан парома',
      'его могила смотрит прямо на восток',
      'на камне выбита одна короткая просьба',
      'положите меня лицом к родному берегу',

      'течение меняется без всякого ветра',
      'тяжёлые цепи отрываются от дна',
      'огромное белое брюхо взрезает воду',
      'вся река на миг замирает',
    ],
    boss: [
      'левиафан встаёт из чёрной воды',
      'на спине у него целое кладбище',
      'мраморные плиты торчат среди плавников',
      'прямо в жабрах застрял наш колокол',
      'чудовище дышит и гудят подземные своды',
      'на меня накатывает стена солёной воды',
      'хвост разбивает причал в щепки',
      'я вижу шрам от старого гарпуна',
      'меч скользит по чешуе до самого шрама',
      'из пасти рвутся тысячи чужих голосов',
    ],
    outro: 'Впервые за долгие годы перевозчик вернулся один.',
  },
  en: {
    name: 'The Drowned Crypt',
    title: 'Leviathan',
    intro: [
      'the third bell saw the dead across the river',
      'one night the river came to fetch them',
      'ever since the dead have walked the shallows',
    ],
    lines: [
      'the water rises with every step',
      'the hem of my cloak drags me back',
      'a damp chill creeps under my shirt',
      'the steps vanish in the murk',

      'a boat with no bottom is tied to the pier',
      'the ferryman sits on a pile of wet oars',
      'he holds a fistful of silver',
      'the return trip costs three times as much',

      'wreaths of white lilies drift past',
      'scrolls of names are tied to the stems',
      'we used to read them aloud from the bridge',
      'now the water washes the ink away',

      'wet palms slap against the stone',
      'the drowned crawl onto the bank',
      'silt pours from their mouths',
      'keys jangle at every waist',

      'so far inland the water tastes of salt',
      'eels have taken the place of saints',
      'red crabs rustle in empty helmets',
      'one claw snips clean through a brass buckle',

      'a strange star glimmers behind the bars',
      'i know the lantern of the old diver',
      'he taught me to swim as a boy',
      'at first we just lay back on the water',

      'the sirens sing in three tongues',
      'in the first they promise me a kingdom',
      'in the second they ask for my hand',
      'the third turns my blood to ice',

      'deep in the crypt a table is set',
      'a sea sponge grows on the bread plate',
      'a long green lock spills from the pitcher',
      'chairs rise slowly towards the vaulted ceiling',

      'a row of white marks runs along the walls',
      'each line records a spring flood',
      'the lowest barely comes to my ankle',
      'even my sword cannot reach the highest',

      'a floating torch shows me the way',
      'another fire burns under the water',
      'a man walks down there too',
      'he raises his hand before i do',

      'here lies the old ferry captain',
      'his grave faces due east',
      'a single wish is cut into the stone',
      'lay me facing the shore of my birth',

      'the current turns without a breath of wind',
      'heavy chains lift off the riverbed',
      'a vast white belly breaks the surface',
      'for a moment the whole river stands still',
    ],
    boss: [
      'leviathan rises from the black water',
      'a whole graveyard rides on its back',
      'marble slabs jut up between the fins',
      'our bell is caught in its gills',
      'the vaults groan with every breath',
      'a wall of salt water breaks over me',
      'its tail smashes the pier to splinters',
      'i see the scar of an old harpoon',
      'my sword skates over scales to the scar',
      'a thousand voices burst from its jaws',
    ],
    outro: 'For the first time in years, the ferryman came back alone.',
  },
}

const forge: Record<Lang, Chapter> = {
  ru: {
    name: 'Горн глубин',
    title: 'Кузнец оков',
    intro: [
      'четвёртый голос звал на помощь',
      'мой дом стоял у самой кузни',
      'здесь мать отливала колокола для всего края',
    ],
    lines: [
      'к горну ведут узкие железные мостки',
      'под ними течёт огненная река',
      'она несёт с собой целые глыбы',
      'от жара звенят заклёпки на моих латах',

      'на двери след от раскалённой подковы',
      'на этом косяке отмечали мой рост',
      'верхняя зарубка теперь на уровне плеча',
      'помню как вставал на цыпочки',

      'на полке в ряд стоят глиняные формы',
      'в самой маленькой отливали бубенцы',
      'один такой носил на шее наш козёл',
      'его было слышно за милю',

      'черти катают угли по желобам',
      'самый рыжий орудует длинной кочергой',
      'у самого мелкого обгорел хвост',
      'завидев меня они бросают работу',

      'медь привозили с дальних островов',
      'олово спускали на санях с горы',
      'мать взвешивала слитки на больших весах',
      'мне доверяли снимать с них гири',

      'возле стены стоят остывшие мехи',
      'кожу на них латали много раз',
      'внутри ворочается и сопит огненная тварь',
      'из дыры высовывается зубастая пасть',

      'старая печь сожрала городские ворота',
      'их железо пошло на цепи',
      'на каждом звене стоит знакомое клеймо',
      'так метил работу первый ученик матери',

      'жаркое марево скрадывает край помоста',
      'капля пота стекает по переносице',
      'сквозь щель в забрале залетает искра',
      'давно я не скучал по дождю',

      'в кузне колокола рождались без имён',
      'имя давал тот кто первым услышит звон',
      'я однажды просидел у печи всю ночь',
      'к утру у нас родился гром',

      'у стены просыпается глиняный великан',
      'по швам на его теле сочится огонь',
      'вместо кистей у него две наковальни',
      'одной он сплющил бочку как орех',

      'в детстве я боялся звона набата',
      'братья хватали вёдра и бежали к колодцу',
      'соседи передавали воду из рук в руки',
      'к утру весь двор пах мокрой сажей',

      'по всей кузне тянется одна цепь',
      'она уходит в горло самой большой печи',
      'каждое звено тяжелее взрослого быка',
      'по цепи идёт мелкая дрожь',
    ],
    boss: [
      'кузнец оков вынимает молот из огня',
      'я узнаю ученика по обожжённой щеке',
      'за его спиной в цепях висит гром',
      'первый удар молота гнёт перила',
      'второй подбрасывает меня высоко в воздух',
      'от жара белеют края моего клинка',
      'два горна пылают в его глазах',
      'мы бьём в такт как учила нас мать',
      'на толстом звене проступает трещина',
      'сквозь гул печи пробивается набат',
    ],
    outro: 'Ударил Гром. По всей улице застучали вёдра.',
  },
  en: {
    name: 'The Deep Forge',
    title: 'The Chainsmith',
    intro: [
      'the fourth voice called for help',
      'our house stood beside the forge',
      'here my mother cast bells for the whole valley',
    ],
    lines: [
      'a narrow iron walkway leads to the hearth',
      'a river of fire flows beneath it',
      'whole boulders ride the current',
      'the rivets in my armour sing with heat',

      'a horseshoe burnt its mark into the door',
      'my height is marked on this frame',
      'the last notch is level with my shoulder',
      'i remember stretching up on tiptoe',

      'clay moulds stand in a row on the shelf',
      'the smallest made bells for sleighs',
      'our goat wore one around his neck',
      'you could hear him a mile away',

      'imps roll hot coals down the chutes',
      'the reddest one wields a long poker',
      'the smallest has singed his tail',
      'they drop their tools when they see me',

      'copper came by boat from distant islands',
      'tin came down the mountain by sled',
      'mother weighed the ingots on a great brass scale',
      'i was trusted to lift off the weights',

      'the bellows lie cold by the wall',
      'the leather has been patched many times',
      'a fire beast snorts and stirs inside',
      'a mouth full of teeth pokes through a hole',

      'the old furnace ate the city gates',
      'their iron went into the chains',
      'each link bears a mark i know',
      'the first apprentice here signed his work that way',

      'heat hides the edge of the platform',
      'a bead of sweat runs down my nose',
      'a spark flies through my visor',
      'it has been years since i missed the rain',

      'bells were born without names in this forge',
      'the first to hear a bell could name it',
      'once i sat by the furnace all night',
      'by dawn we had a bell called thunder',

      'a giant of clay wakes by the wall',
      'fire seeps through the seams of its body',
      'it has two anvils for hands',
      'one cracks a barrel like a nut',

      'as a child i feared the fire bell',
      'my brothers grabbed buckets and ran to the well',
      'neighbours passed water from hand to hand',
      'by dawn the yard reeked of wet soot',

      'a single chain runs through the forge',
      'it leads into the throat of the largest furnace',
      'each link outweighs a bull',
      'a faint tremor runs along the chain',
    ],
    boss: [
      'the chainsmith draws his hammer from the fire',
      'i know the apprentice by his burnt cheek',
      'behind him thunder hangs in chains',
      'the first hammer blow bends the railing',
      'the second throws me high into the air',
      'the edges of my blade glow white',
      'a furnace blazes in each eye',
      'we strike in time as mother taught us',
      'a crack runs through the heavy link',
      'the fire bell sounds above the roar',
    ],
    outro: 'Thunder rang out. Buckets clattered all down the street.',
  },
}

const shrine: Record<Lang, Chapter> = {
  ru: {
    name: 'Храм инея',
    title: 'Королева инея',
    intro: [
      'пятый колокол открывал дорогу весне',
      'теперь на перевале вечная зима',
      'я иду по крышам занесённых домов',
    ],
    lines: [
      'здесь от дыхания слипаются ресницы',
      'на усах у меня хрустит лёд',
      'я прячу лицо в складках плаща',
      'сукно всё ещё пахнет кузней',

      'к храму ведёт белая лестница',
      'каждую ступень высекли из цельной глыбы',
      'в глубине застыли крошечные пузырьки',
      'по ним дети учились считать',

      'за мной по пятам идут рыси',
      'снег глушит шаги мягких лап',
      'чёрные кисточки мелькают над сугробом',
      'одна из кошек уже обошла меня',

      'в горах весну встречали на рассвете',
      'на снег выносили скамьи и столы',
      'на столах дымились горы горячих лепёшек',
      'первую всегда отдавали самому старому гостю',

      'в чаще звенят стеклянные ветви',
      'это сад покойного короля гор',
      'каждое дерево он выдул сам',
      'на яблонях зреют прозрачные плоды',

      'у ледяной купели сидит слепой пророк',
      'он ищет будущее в горсти снега',
      'на моей ладони тает чёрная снежинка',
      'пророк поспешно прячет руки в рукава',

      'под плитами храма видно дно озера',
      'в глубине замерла стая серебряных рыб',
      'у самой поверхности застыла королевская ладья',
      'белые паруса до сих пор полны ветра',

      'на перилах висит свадебный венок',
      'вплетённые в него розы давно стали льдом',
      'две сороки делят одну бусину',
      'она блестит как капля летнего дождя',

      'мать ходила сюда за чистой водой',
      'в ней она остужала горячие клещи',
      'говорила что так железо живёт дольше',
      'я нёс по кувшину на каждом плече',

      'страж у дверей медленно поворачивает голову',
      'с его плеча сползает пласт снега',
      'под шлемом сквозит голубой лёд',
      'на копье сидит живая синица',

      'по залу скользит зелёное сияние',
      'ночное небо здесь совсем близко',
      'над куполом догорает хвост кометы',
      'снег на миг становится зелёным',

      'под престолом пробивается тонкий ручей',
      'по шершавой корке бежит струйка воды',
      'вот где пряталась весна все эти годы',
      'я слышу как подо мной трещит лёд',
    ],
    boss: [
      'королева инея спускается по ступеням',
      'шлейф её платья заметает следы',
      'в волосах у неё осколки зеркал',
      'в каждом отражении она всё ещё невеста',
      'она бережёт корабль подо льдом',
      'на носу ладьи стоит молодой король',
      'вьюга кружит нас в свадебном танце',
      'ледяные иглы прошивают мой плащ',
      'пятый колокол дрожит под сводом храма',
      'по щеке королевы бежит капля воды',
    ],
    outro: 'Лёд тронулся. Белый парус скрылся за поворотом.',
  },
  en: {
    name: 'Shrine of Rime',
    title: 'Queen of Rime',
    intro: [
      'the fifth bell opened the way for spring',
      'now winter holds the mountain pass',
      'i walk across the roofs of buried houses',
    ],
    lines: [
      'my breath freezes my lashes together',
      'ice crackles in my beard',
      'i bury my face in my cloak',
      'the wool still smells of the forge',

      'white stairs lead to the shrine',
      'each step was cut from a single block',
      'tiny bubbles hang deep inside the ice',
      'children learned to count them here',

      'lynxes follow close behind me',
      'snow muffles the tread of soft paws',
      'black ear tufts flick above a snowdrift',
      'one cat has already circled ahead',

      'in the mountains we welcomed spring at dawn',
      'we carried benches and tables out into the snow',
      'heaps of hot flatbread steamed on the tables',
      'the first piece always went to the oldest guest',

      'branches of glass chime in the grove',
      'this garden belonged to the late mountain king',
      'he blew each tree from molten glass',
      'clear fruit ripens on the apple trees',

      'a blind prophet sits by the frozen font',
      'he reads the future in a handful of snow',
      'a black snowflake melts in my palm',
      'the prophet slips his hands into his sleeves',

      'i see the lake bed through the temple floor',
      'a shoal of silver fish hangs in the deep',
      'the royal barge lies just below the surface',
      'its white sails are still full of wind',

      'a bridal wreath hangs from the rail',
      'the roses woven through it have turned to ice',
      'two magpies squabble over a bead',
      'it shines like a drop of summer rain',

      'mother came here for pure water',
      'she used it to cool her tongs',
      'she said it made the iron last longer',
      'i carried a jug on each shoulder',

      'the guard at the door slowly turns his head',
      'a slab of snow slips off his shoulder',
      'blue ice gleams beneath the helm',
      'a robin rests on his spear',

      'green light glides across the hall',
      'the night sky feels close enough to touch',
      'a comet fades above the dome',
      'for an instant the snow turns green',

      'a thin stream wells up beneath the throne',
      'water trickles over the crust of snow',
      'so this is where spring hid all those years',
      'i hear the ice crack under me',
    ],
    boss: [
      'the queen of rime descends the stairs',
      'her train sweeps away her footprints',
      'shards of mirror glitter in her hair',
      'in every shard she is still a bride',
      'she guards the ship beneath the ice',
      'the young king stands at the bow',
      'a blizzard spins us in a wedding dance',
      'needles of ice pierce my cloak',
      'the fifth bell trembles beneath the dome',
      'a single drop runs down her cheek',
    ],
    outro: 'The ice broke up. A white sail vanished round the bend.',
  },
}

const cathedral: Record<Lang, Chapter> = {
  ru: {
    name: 'Собор Алой Луны',
    title: 'Серафим Безмолвия',
    intro: [
      'шестой колокол звонил перед сном',
      'под него мать пела мне колыбельную',
      'последнюю строчку я забыл много лет назад',
    ],
    lines: [
      'над городом висит алая луна',
      'в её свете все плащи одного цвета',
      'даже уличные лужи кажутся ранами',
      'на шпиле собора сидит одинокая сова',

      'у ворот лежит пёс на цепи',
      'голова у него с пивную бочку',
      'он лениво открывает третий глаз',
      'на миг я вижу себя в его зрачке',

      'по обе стороны тянутся ряды скамей',
      'на каждой спинке висит дорожный плащ',
      'под каждой скамьёй стоит пара сапог',
      'похоже все ушли отсюда босиком',

      'пять зарубок на мече светятся в темноте',
      'первая отзывается на крик петуха',
      'в третьей я слышу плеск весла',
      'а четвёртая греет мне ладонь',

      'монахи несут по кругу пустую раку',
      'у каждого на шее связка перьев',
      'один за другим они кланяются луне',
      'белые перья метут красный мрамор',

      'в этом соборе я видел ангела',
      'он сидел на краю каменной чаши',
      'люди шептали ему на ухо о своих бедах',
      'одним крылом он укрывал просителей от дождя',

      'с годами очередь дошла до городских ворот',
      'дети плакали и вдовы просили хлеба',
      'каждый вечер звучали новые имена погибших',
      'ангел не спал ни одной ночи',

      'потом луна налилась алым светом',
      'ангел закрыл ладонями оба уха',
      'в тот вечер замолкли все шесть колоколов',
      'наутро мать забыла моё имя',

      'багровый рыцарь спускает с плеча секиру',
      'его забрало скреплено золотой нитью',
      'горящие перья вьются вокруг топора',
      'сталь поёт при встрече со сталью',

      'под алтарём я нахожу последнюю страницу',
      'по краю идёт знакомый мелкий почерк',
      'мать писала эти строки левой рукой',
      'правую она обожгла у горна',

      'вот он наш маленький вечерний колокол',
      'на боку виден отпечаток детской ладони',
      'я оставил его в ещё сырой глине',
      'мать тогда так и не исправила форму',

      'сверху медленно падает белое перо',
      'на камне оно оставляет глубокую борозду',
      'одно крыло заслоняет половину неба',
      'я крепче сжимаю рукоять меча',
    ],
    boss: [
      'падший серафим расправляет шесть крыльев',
      'собор наполняется шорохом тысяч молитв',
      'ангел всё ещё закрывает уши руками',
      'над его головой горит сломанный венец',
      'перья режут камень словно мокрую глину',
      'пять голосов сливаются в один',
      'мой клинок звенит у самого сердца',
      'сквозь грохот я различаю тихий напев',
      'ангел медленно опускает одну ладонь',
      'и я вспоминаю конец колыбельной',
    ],
    outro: 'На шестом ударе я допел за мать. «Спи, я постою у двери».',
  },
  en: {
    name: 'Red Moon Cathedral',
    title: 'Seraph of Silence',
    intro: [
      'the sixth bell rang at bedtime',
      'mother sang a lullaby to its tune',
      'i forgot the last line years ago',
    ],
    lines: [
      'a red moon hangs above the city',
      'in its light all cloaks look alike',
      'even the puddles look like open wounds',
      'a lone owl sits on the cathedral spire',

      'a chained hound lies by the gate',
      'its head is the size of an ale barrel',
      'it lazily opens a third eye',
      'for an instant i see myself in its pupil',

      'rows of pews stretch away on either side',
      'a travelling cloak hangs over every back',
      'a pair of boots sits under every bench',
      'it seems they all left barefoot',

      'five notches on my sword glow in the dark',
      'the first answers the crow of a rooster',
      'in the third i hear the splash of an oar',
      'and the fourth warms my palm',

      'monks carry an empty casket in a circle',
      'each wears a collar of feathers',
      'one by one they bow to the moon',
      'white feathers sweep the red marble',

      'i once saw an angel in this cathedral',
      'he sat on the rim of a stone basin',
      'people whispered their sorrows in his ear',
      'one wing sheltered them from the rain',

      'in time the line reached the city gates',
      'children wept and widows begged for bread',
      'each evening brought new names of the dead',
      'the angel never slept a single night',

      'then the moon turned scarlet',
      'the angel pressed both hands to his ears',
      'that evening all six bells fell silent',
      'by morning my mother had forgotten my name',

      'a crimson knight lifts an axe from his shoulder',
      'gold thread holds his visor shut',
      'burning feathers swirl around the axe',
      'steel sings as it meets steel',

      'i find the last page beneath the altar',
      'i know the tiny script along the edge',
      'mother wrote these lines with her left hand',
      'she had burnt her right hand at the forge',

      'here is our little evening bell',
      'a small handprint marks its side',
      'i left it in the wet clay',
      'mother never did mend the mould',

      'a white feather drifts down from above',
      'it carves a deep furrow in the stone',
      'one wing blots out half the sky',
      'i tighten my grip on the hilt',
    ],
    boss: [
      'the fallen seraph spreads six wings',
      'a thousand prayers rustle through the cathedral',
      'the angel still covers his ears',
      'a broken crown burns above his head',
      'feathers slice through stone like wet clay',
      'five voices rise together as one',
      'my blade rings against my heart',
      'through the thunder i hear a quiet tune',
      'the angel slowly lowers one hand',
      'and i remember the end of the lullaby',
    ],
    outro: 'On the sixth stroke I finished her song. “Sleep. I’ll watch the door.”',
  },
}

const book = [abbey, wood, crypt, forge, shrine, cathedral]

export const verses: Record<Lang, Chapter[]> = {
  ru: book.map(chapter => chapter.ru),
  en: book.map(chapter => chapter.en),
}
