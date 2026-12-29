# Персонажи Vesperfall

[Все 25 персонажей](../art/actors/check/cast.png) · [На фоне шести локаций](../art/actors/check/in-world.png) · [Игровой атлас](../public/actors/actors.png) · [Манифест](../src/actors.ts)

Для игры создано 400 разных кадров. Героя отличают светлый закрытый шлем, стальной клинок и длинный алый плащ. Под каждый биом собраны три противника и босс. Враги различаются силуэтом, оружием, походкой и движением на замахе. Восемь кадров гибели каждого босса передают вес тела и показывают, как оседают крылья, рога, мантия или доспехи.

## Как читать атлас

Единственный игровой файл с персонажами — PNG размером 2048 × 3200 пикселей с общей палитрой из 256 цветов и прозрачностью. В нём 16 столбцов, 25 строк, размер ячейки 128 × 128. Отсчёт идёт с нуля по строкам слева направо. Точка привязки к полу находится в (64, 112) внутри каждой ячейки. Рост героя в стойке около 53 пикселей.

| Кадры | Содержимое |
| --- | --- |
| 0–31 | Герой со стороны лица. Четыре кадра стойки, четыре кадра падения, по восемь кадров бега, быстрого и тяжёлого удара |
| 32–247 | Шесть групп по 36 кадров. На каждого обычного врага идут четыре кадра движения и четыре кадра удара. У босса ещё четыре кадра особой атаки |
| 248–367 | Шесть групп по 20 кадров. У каждого обычного врага четыре кадра падения, у босса восемь |
| 368–399 | Герой со спины. Отдельная серия в том же порядке, что и кадры 0–31 |

Функция `actorFrame(id, pose, t, away)` из [манифеста](../src/actors.ts) возвращает индекс ячейки. Аргумент `t` задаёт долю действия от 0 до 1. Время и повторы задаёт игра. При попадании персонаж вздрагивает и возвращается в стойку. Для этой реакции `hit` используется первый кадр падения. У обычных врагов `heavy` совпадает с `attack`. У героя и боссов эти две атаки отличаются.

По умолчанию герой смотрит вниз вправо, при `away = true` он разворачивается вверх вправо. [Рендер](../src/view/draw.ts) отражает кадр по горизонтали при `face = -1`. Так у героя четыре направления, у противников два. Этот код выводит момент контакта с целью при тяжёлом ударе влево и вверх.

```ts
const cell = actorFrame('hero', 'heavy', 0.54, true)
frame(g, textures.actors, cell, x, y, -1)
```

## Рисунки и полные запросы

Оригинальные изображения созданы встроенным инструментом ImageGen. [Исходники](../art/actors/raw) включают две модели героя и 38 листов с последовательными позами. Каждому PNG соответствует одноимённый JSON с полным текстом запроса и ссылками на опорные изображения. Пути в поле `refs` заданы относительно [art/actors](../art/actors). Внешние наборы анимаций, скелеты и программная деформация персонажей не используются.

| Герой | Образец | Стойка и падение | Бег | Быстрый удар | Тяжёлый удар |
| --- | --- | --- | --- | --- | --- |
| [Лицом](../art/actors/check/hero.png) | [seed](../art/actors/raw/hero-seed.json) | [still](../art/actors/raw/hero-still.json) | [run](../art/actors/raw/hero-run.json) | [cut](../art/actors/raw/hero-cut.json) | [chop](../art/actors/raw/hero-chop.json) |
| [Спиной](../art/actors/check/hero-back.png) | [seed](../art/actors/raw/hero-back-seed.json) | [still](../art/actors/raw/hero-back-still.json) | [run](../art/actors/raw/hero-back-run.json) | [cut](../art/actors/raw/hero-back-cut.json) | [chop](../art/actors/raw/hero-back-chop.json) |

| Локация и состав | Противники | Босс |
| --- | --- | --- |
| Аббатство Золы | [skeleton, cultist, guard](../art/actors/check/mobs0.png) | [abbot](../art/actors/check/boss0.png) |
| Свечной бор | [wolf, wisp, thorn](../art/actors/check/mobs1.png) | [stag](../art/actors/check/boss1.png) |
| Затонувший склеп | [drowned, siren, crab](../art/actors/check/mobs2.png) | [leviathan](../art/actors/check/boss2.png) |
| Горн глубин | [imp, ember, brute](../art/actors/check/mobs3.png) | [smith](../art/actors/check/boss3.png) |
| Храм инея | [lynx, oracle, sentinel](../art/actors/check/mobs4.png) | [queen](../art/actors/check/boss4.png) |
| Собор Алой Луны | [hound, acolyte, knight](../art/actors/check/mobs5.png) | [seraph](../art/actors/check/boss5.png) |

| Локация | Движение | Атака | Падение | Босс в бою | Гибель босса |
| --- | --- | --- | --- | --- | --- |
| [Аббатство Золы](../art/actors/check/fall0.png) | [run](../art/actors/raw/mobs0-run.json) | [cut](../art/actors/raw/mobs0-cut.json) | [fall](../art/actors/raw/mobs0-fall.json) | [boss](../art/actors/raw/boss0.json) | [boss-fall](../art/actors/raw/boss0-fall.json) |
| [Свечной бор](../art/actors/check/fall1.png) | [run](../art/actors/raw/mobs1-run.json) | [cut](../art/actors/raw/mobs1-cut.json) | [fall](../art/actors/raw/mobs1-fall.json) | [boss](../art/actors/raw/boss1.json) | [boss-fall](../art/actors/raw/boss1-fall.json) |
| [Затонувший склеп](../art/actors/check/fall2.png) | [run](../art/actors/raw/mobs2-run.json) | [cut](../art/actors/raw/mobs2-cut.json) | [fall](../art/actors/raw/mobs2-fall.json) | [boss](../art/actors/raw/boss2.json) | [boss-fall](../art/actors/raw/boss2-fall.json) |
| [Горн глубин](../art/actors/check/fall3.png) | [run](../art/actors/raw/mobs3-run.json) | [cut](../art/actors/raw/mobs3-cut.json) | [fall](../art/actors/raw/mobs3-fall.json) | [boss](../art/actors/raw/boss3.json) | [boss-fall](../art/actors/raw/boss3-fall.json) |
| [Храм инея](../art/actors/check/fall4.png) | [run](../art/actors/raw/mobs4-run.json) | [cut](../art/actors/raw/mobs4-cut.json) | [fall](../art/actors/raw/mobs4-fall.json) | [boss](../art/actors/raw/boss4.json) | [boss-fall](../art/actors/raw/boss4-fall.json) |
| [Собор Алой Луны](../art/actors/check/fall5.png) | [run](../art/actors/raw/mobs5-run.json) | [cut](../art/actors/raw/mobs5-cut.json) | [fall](../art/actors/raw/mobs5-fall.json) | [boss](../art/actors/raw/boss5.json) | [boss-fall](../art/actors/raw/boss5-fall.json) |

## Сборка и проверка

[Разбор листов](../scripts/actor-source.mjs) выделяет связанные области прозрачных PNG и подбирает соседние фрагменты оружия и одежды. У каждой серии есть общий масштаб, у каждого рисунка есть [вручную заданная опорная точка](../scripts/actor-registration.mjs). Это позволяет сохранять рост героя, когда он поднимает меч или опускается на колено. [Упаковка](../scripts/actor-pack.mjs) добавляет тёмный контур, сохраняет прозрачность и проверяет, что кадры помещаются в ячейки. [Шаблоны для образцов](../scripts/actor-seed.mjs) использовались на этапе создания героя.

Для запуска готовой игры ничего пересобирать не нужно. Если изменились исходные листы или привязки, запустите обе команды из корня проекта с установленными зависимостями.

```sh
node scripts/actor-pack.mjs
node --import tsx scripts/actor-verify.mjs
```

[Проверка](../scripts/actor-verify.mjs) сопоставляет персонажей с картой биомов и проверяет уникальность, доступность через манифест, размер и прозрачные поля всех 400 кадров. Она также проверяет наличие исходных PNG, запросов и ссылок из них. Для проверки отрисовки нужны установленные через Playwright браузеры Chromium и Firefox.

```sh
node --import tsx scripts/actor-verify.mjs --browser
```

В каждом браузере тест загружает игровые изображения и дважды выводит каждый кадр через функцию `frame` из игры. Для прямого и зеркального положения попиксельно сверяется альфа-канал. Chromium также сохраняет [сравнение персонажей на шести фонах](../art/actors/check/in-world.png). Это тестовая выкладка для проверки масштаба и контраста.
