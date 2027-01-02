# Where the Grove Ends: the adventure

A 3D adventure game for the phone (portrait, touch, iPhone 15 Pro in Safari first). Super Mario Galaxy meets Pokémon Mystery Dungeon: one **is** a creature, runs freely over small worlds with their own gravity, meets other creatures, fights them, befriends them, solves puzzles, and beats boss creatures that only join after several fights. Story: `../lab/WORLDS.md` (but there are NO golden threads holding the worlds: they float freely, like planets).

The bar is a polished Nintendo-like look and feel: soft light, rich ground, lots of small life, juicy feedback, clear big shapes. Original designs only. English texts, short and plain. No external assets, no network: everything is code. No build step: plain ES modules, `three` through the import map (`../game/creatures/lib/three.min.js`, r186).

## Who owns which files
| Files | Owner |
|---|---|
| `index.html`, `js/main.js`, `js/world/*`, `js/realms/*`, `js/being.js`, `js/player.js`, `js/camera.js`, `js/input.js`, `js/hud.js` | main |
| `js/battle/*`, `js/save.js`, `js/screens/*`, `css/battle.css`, `css/screens.css`, `test/battle*.html` | helper A (fights, team, camp, save) |
| `js/art/*`, `js/sound.js`, `test/art*.html` | helper B (plants, rocks, water, sky, particles, sound) |
Change only your own files. Never touch `../game`, `../lab`, `../widget`: import from them. Do not commit or push; main does that.

## Measures
A normal creature is about 1 unit long/high. The player runs 6 units a second. A tree is 3 to 5 units high. Worlds have a radius of 7 to 18 units. **Up is never fixed**: every thing stands at a point `p` with a normal `up` (THREE.Vector3). Never assume +y.

## The world object (made by main, handed to everyone)
```js
world = {
  scene, eye,              // THREE.Scene, THREE.PerspectiveCamera
  t,                       // seconds
  drop(p, up?) -> { p, up }// nearest ground point and its normal
  beings,                  // Being[] (js/being.js)
  addBeing(name, p, up, ahead, size) -> Promise<Being>, removeBeing(b),
  takeEye(fn), giveEye(),  // fn(dt, eye) moves the camera instead of the normal one; giveEye glides back
  fx,                      // js/art/fx.js
  sound,                   // js/sound.js
  shake(amount),           // 0 to 1
  hush(on),                // hides the normal HUD and stops the controls
}
```

## js/being.js
`new Being(name, size)`, `await b.load()`, `b.box` (THREE.Group, stands at the feet), `b.set(p, up, ahead)`, `b.act` (pose name: '', 'attack', 'cast', 'hit', 'sleep', ... see `game/creatures/src/creatures/species.js` `pose()` and `game/js/stage.js` for how they are used), `b.move` (0 to 1 walking), `b.shown` (0 to 1), `b.tick(dt)` (main calls it), `b.high` (its height in units), `b.offset` (THREE.Vector3 in its own frame: x right, y up, z ahead; for lunges and hops), `b.squash` (1 is normal).

## js/art (helper B)
- `flora.js`: `new Flora(scene)`; `add(kind, p, up, { turn, size, tint })` as often as wanted, then `finish()` builds instanced meshes; `update(t, feet)` (feet: Vector3 of the player: grass and flowers bend away from it); `dispose()`. `KINDS` lists all kinds with their radius (for collisions) and theme (day, night, snow, desert, water ...).
- `sky.js`: `new Sky(scene, theme)`; `update(t, eye, up)`; `blend(themeB, k)`. Themes: day, sunset, night, inside.
- `fx.js`: `new Fx(scene)`; `burst(kind, p, up, { color, n, size })` (dust, sparkle, leaf, ember, frost, star, heart, hit, splash, ...), `ring(p, up, { color, size })`, `beam(a, b, { color })`, `trail(object, { color })` -> stop(), `update(dt, eye)`.
- `water.js`: `new Water(scene, { p, up, radius, color, sphere? })`: round ponds, and shells of water around a small world; `update(t)`.
- `../sound.js`: `new Sound()`; `wake()` (first touch), `play(name, { rate, gain })`, `music(name)` (cross-fades), `mute(on)`.

## js/battle (helper A)
- `battle.js`: `fight(world, { save, foe, foeBeing, me, pals, boss, place }) -> Promise<{ end: 'won' | 'friend' | 'lost' | 'fled', ... }>`: the whole fight, in the world, where they met. No separate screen, no cut: the camera swings in.
- `../save.js`: `load()`, `store()`, the state below, `join(m)` (into the team, or to the camp if the team is full), `swap`, `heal`, `give`.
- `../screens/*`: team, camp, creature page, bag. `openScreen(name, ctx) -> Promise`.
```js
save = { v: 1, team: [m], camp: [m], dex: ['Mossling'], bag: { berry: 3, ... }, coins, boss: { umbrarch: { wins: 0 } }, realm: { hollow: { ... main's own ... } }, set: { sound: true, stick: 'left' } }
m = a creature as in ../game/js/rules (n, lv, xp, mv, hp, ...)
```
The rules (elements, moves, damage, levels, evolution) come from `../game/js/rules/*.js` and `../game/data/game-data.json`. Those are classic scripts that share globals; load them through script tags in this order before the modules: data, battle, realms, save (index.html does it).


## The grove (starter island), since 29 December
- `js/realms/grove.js`: the shape (radius 19), ways, roots, tunnel, islands. `js/realms/grove-play.js`: plants, three dew bells, guard, chests, talkers, wild creatures, the blossom at the end.
- Levels are built one after the other. The hollow world comes next.
- The screen is always wide (`js/view.js`). Held upright, the whole stage is turned by a quarter. Sizes and finger places come from `view`, `spot(e)` and `box(el)`, never from window. Overlays go into `stage()`, safe areas are `--sat --sar --sab --sal`.
- Eye (`js/camera.js`): never moves by itself while one stands still. Zoom 4.5 to 26, saved in `save.set.zoom`. Plants in the way fade as a whole (`flora.js`, `aGone`).
- Speech (`js/hud.js`): the Talk button goes on (`H.next`). `say` is for short notes that go away by themselves.
- No followers. `game.swapTo()` puts the next in the team (or the one tapped) in the leader's place at once; bodies wait in `bench`. In a fight a swap takes the turn, one item each turn is free.
- Paving is painted only on ground one walks on (`home.paint`): never on roots, bows, roofs or islands. Plants do not react to feet.
- Jumps: every number is in `js/feel.js`. `?jumps` is the test with eight feels. Chosen: `spring` (first jump 2.3 high, second up to 5.2 in all). Single ledges above 2 need the second jump.
- Sizes are real: one unit in the model is one unit in the world (Whimlet 1.0, Umbrarch 4.75). `being.girth` is the room a body takes, `Mover.fits()` keeps tall ones out of low places, the eye goes further back.
- Memory: an iPhone closes the page when it takes too much. Sounds are worked out in few workshops (`noises`), five tunes at most, creatures only for the land one is in, large pictures are let go in the background. `grove-life` in the storage knows where one was and whether there was a goodbye.
- The realm type with moons is called "Moons": any number, several per element.

## The interface: light on air (chosen 2026-12-29)
White on the picture, no boxes; soft shades at the edges keep it readable. `js/hud.js`, `css/main.css`, `css/battle.css`.
- Exploring: life is a ring around the portrait, the level stands below. Tap a small ring to swap. Hums, zoom and sound fade out while one runs (`H.still`). The backpack opens the pages.
- Talks: `game.chat(q, { say, ask: [[question, lines]], bye })`. The picture narrows (`H.film('talk')`), the eye moves beside the two (`js/film.js`, `between`), one chooses what to ask. While answers stand there, a tap elsewhere does nothing.
- Scenes: `H.film('scene', onSkip)`, `below()` looks up at someone great. Holding a finger anywhere for 0.75 s skips.
- Fights: life, level and element on both sides; up to four moves in one row, each in a ring that empties with its uses, and 12/20 beside it.
- The black edges are not fully solid (`#05070cfc`): under a solid layer the browser stops drawing the picture, and a strip was missing while they slid away.
- Still in the old look: the pages (team, camp, bag, creature).

## The Long Valley and the Heartstep
- **The valley** is where everybody lives who is not in the team. A warm river runs from a spring, with a land for each of the 13 elements on its banks. No houses: nests, burrows, clouds, and simply the grass.
- **It grows.** It starts with the meadow and the blossoms. The first friend of a new element brings its land. All 13 lands together hold 200 friends and more; each has its own place, and only the 12 nearest have a body at any time (memory of the phone). Nobody stands inside somebody else: who has no room this time comes first at the next visit. The two newest friends wait at the spring.
- **The spring** heals the team and refills all moves. **The bell** opens the list of all friends. **Monsoad** keeps the spring, so that somebody is there from the first evening on.
- **The Heartstep** leads there: close your eyes, feel where your friends are, and be there. It is there as soon as one has a friend; the fire in the grove ("Rest") teaches it earlier. The heart button at the top of the bag (all three pages) does it; it is not on the game screen, so that nobody leaves by accident. It works from any firm ground, and leads back to the very spot one left. Not in a fight, not in the air.
- After a lost fight one wakes up by the spring; the heart then leads to the start of the grove.
- Files: `js/realms/valley.js` (shape), `js/realms/valley-play.js` (what lives there), `game.heartstep / rest / bathe` in `js/main.js`. Saved in `save.realm.valley`: `known, seen, lands, back`.

## Screen edges and sizes
- From the home screen an iPhone may count the page 59 px too short and draw nothing beyond that. `js/view.js` makes the page as tall as the glass (`:root.home`, `--page`) and measures the difference (`--gap`). No button and no text may lie inside `--gap`. Nothing important under the blur of the status bar either.
- Big creatures are smaller in the world (`tame()` in `js/being.js`): nothing changes up to 1.2, Umbrarch stands 1.9 instead of 4.75. The switch "Real size" is in the bag, under Settings (`save.set.real`). Bosses keep their real size (`giant`).
- Shaders: never `atan(0, 0)`, never the root of something below 0. An iPhone turns the result black, the test browser does not show it.
- Water: `world.water({ ..., level: true, bend })` lies level and ends where the ground comes out of it. The ground must hold it: `POOLS` in `hollow.js` (a bowl with a beach) and in `grove.js` (a rim).

## The pages: light on air
- `js/screens/screens.js` and `css/screens.css`. White on the darkened world, no boxes. All sizes in `--u` (one part in 393 of the height). Behind the pages lies a small blurred photo of the world (`game.photo()`), and the world rests (`world.still`). Only the valley is live.
- **Top bar**: the way to the valley or one step back, Team, Valley, Bag, Book, settings, out.
- **Team**: the leader stands large, with the uses left of its moves. "Feed" and "Wake" are only there when they are of use.
- **Valley** (`js/screens/map.js`): the real one, seen from afar with `val.peek()`. The whole island with a line to each land, then along the river with a finger, then one land with everybody's name.
- **Bag**: what is picked stands large. What somebody holds is there too, with a small picture of who has it.
- **Book**: 176 in a fixed order (`order.js`). A ring for each element, a tap on it shows only that element. In colour: a friend, now or once. Pale: met in a fight. A shadow: not met yet. `save.first` keeps where one met first. The small pictures come from `img/creatures.webp`, taken with the portraits of the game itself.
- **One kind / one creature**: number, base values (or its own values) as rings against the best there is, and in how many of 100 creatures its best value is better.

## The start: one flight, and the opening film (chosen 2026-12-30)
- `js/start/start.js`: a still night picture with a ring (`img/start-*.webp`, taken by `orbit()` at t = 0, so that it melts into the live planet), dawn, title, menu, journeys, settings, and `down()`, the flight to the spot where one stopped. Everything lies on the real world; there is no cut. Black edges only while flying and in the film (`H.film('fly')`).
- `js/start/opening.js`: the film, 73 seconds, moved by one clock. Bars of 10/3 s; every cut falls on a bar of `opening` in `js/art/tunes.js`. The clock follows the music; if the music is not worked out yet, it joins in where the film is. Lines are in `LINES`, and each speaks of what is seen at that moment.
- `js/start/whole.js`: the old world of fourteen lands that tears. `js/start/strange.js`: the three pieces that grow into a cube, a ring, a ribbon.
- The story must fit Mossling's first words: the player slept through it, nobody knows who did it. No golden threads in the film.
- Three journeys: `grove.adventure` (the old save) is number 1, `.2` and `.3` follow; `grove-slot` says which one is on. Another journey loads the page again.
- `?film=1` is still the test mode without the start screen. To see one moment of the film in a test, set `theFilm.t`.

## How creatures move (since 2026-12-30)
Shared code in `game/creatures/src/creatures`: rig, motion, acts, style, fit (see the README there). In a scene, on a Being: `play(act, sec)` (yes no nod shake sit lie bow cheer laugh sad cry gasp look point sneak shiver dance angry love carry sleep growl buff guard heal ...), `do(habit)` for one of its small habits, `watch` = a point to look at, `look` = a turn of the head, `sleep` = 1 or 0 (`undefined`: somebody else decides). Without `watch` and `look` it looks about by itself. Moving `box` is enough to make it walk, run or gallop; `flies` says that it is off the ground, `soles` lets each foot find uneven ground. Blows land 0.22 s after `lunge` or `claw` begins, `bite` after 0.33 s. Far away (`far`) the springs rest.
`world.lastly` is what a scene does at the end of a frame. (It was called `late` until it clashed with the jump button.)

## Speed, and no black boxes (since 2026-12-30)
A pixel without a value (0/0, `pow` of something below zero) is black, and the glow spreads it into a black box. `picture.js` tests for such pixels by their bits (`whole`) and fills them from their neighbours. In shaders still write `pow(max(x, 0.0), y)`, and never `normalize` what may be zero.
`World.warm` draws everything once behind the loading screen, so that a phone does not stop to prepare shapes and shaders in play. New effects for fights: add them to `PIECES`, then `samples()` prepares them too. What belongs to a far place gets `userData.later`.
Creatures out of sight work out their pose every fourth picture, those far away every second (`world.update`, `Being.idle`). The ground is cut into pieces, and only plants whose shadow may be seen go into the shadow picture (`mesh.near` in flora.js). `pace` lowers the resolution only while that really makes it faster.

## Hums, the great hollow world, and an eye for odd angles (since 2026-12-30)
- **Hums** are what one collects: small curled shells, each with a piece of the song that the world sang before it tore. A row of them sings a melody (`SONG` in `things.js`). `Hums`, `humShape()`; the drawing in `hud.js` follows the same curve. In the save they are still called `coins`.
- **The hollow world** is 5 % larger (`R, IN, MID, BIG` in `hollow.js`; everything else lies at angles and grows with it). `hollow-grand.js`: `halo` (a broken ring, each lantern wakes a third of its signs), `gate` (stones around the holes; they sink during a fight), `horns` (inside, towards the sun), `reveal` (the first sight, once, `save.realm.hollow.grand`). After a change of the shape take `img/start-hollow.webp` and `ball-hollow.webp` anew: the still picture melts into the live planet.
- **The eye in a fight** (`Camera` in `battle/stage.js`): a shot is described with `cam.make({ who, turn, high, fov, region, base, solo, others })`. Before it begins, `seek()` tries sides, heights, lenses and what is up in the picture, and takes the one from where everybody can be seen, from the side, with nothing in between. If rock lies on the way, it cuts instead of flying. Whoever is alone in the picture has the own feet down.
- **Where a fight stands** (`findPlace`): firm ground for both. If an edge lies between them, both go to the side where one of them stands already, and run round the edge. One goes on from there afterwards. Solids with `yields: true` step aside in fights.

## Firm ground (since 2026-12-30, evening)
- `far()` of a body may be rough far away from it, but must stay well above the size of any creature until the highest top is passed. It was too small once, seven metres up, and one stood on the air there.
- `PADS` in `hollow.js` level the ground under whatever stands somewhere for good. A new chest, lantern or puzzle gets a pad (or `world.settle(p, r)`, which looks for the best place near by). `world.gap(p, up, r)` measures how badly something would stand; plants with a foot are left out where they would hang over an edge.
- **The ball**: `RUNS` is a shallow run in the ground from its nest to the hole and on to its bowl. Nothing big grows there, the stones of the gate sink before the ball, and the bowl lies in a hollow of its own (`pit`). It takes about 14 seconds.

## The Anti-Grove (since 2026-12-30). `sketch/` is the first draft of it, separate from the game
The overworld for all further progress: an endless flat plane with two sides, and holes that one walks through like on the hollow planet (`js/realms/anti.js` the shape and the ground, `js/realms/anti-play.js` what happens there).
- **How one gets there.** Dark bands hold the sun inside the hollow world (`hold`). Once Umbrarch has joined and one is inside, it lets go (`untie`), and a rift opens near its seat. The blossom at the first hole leads up again.
- **Two sides, one way on both.** On the light side darkness has leaked out of the holes and drawn the way. On the dark side nothing can be seen, until realms are free. One may walk anywhere on both sides.
- **A freed realm** pushes the darkness back through its hole and grows into the land it stands for, on both sides (`LAND`: blocks, pink waves, dunes in rings, snow, reef, storm). Light runs along the way on the dark side. The void fills up with colourful lands.
- **Guardians** (`HOLES`), every one a legend since 2026-12-31: the ribbon (Annuroboros) and the ring (Calderagon) are worlds of their own. The snow (Boreowl 26, dark side), the reef (Abyssaline 29), the storm (Galvanaga 32, dark side) and, at the very end of the way, the cube (Ancestree 37, dark side) are still fought next to their holes and stay there. Old saves are moved once (`st.v2`, `st.v3`).
- **The gradient** (`wildAt`): every hole has a `base` level (9 to 25). Between two holes it goes evenly along the way, and rises 0.25 a metre away from it, for ever. On the dark side times 1.5. It depends on the place alone and never changes. A guardian is about base + 3 in the light, base x 1.5 in the dark.
- **Safe ground** is what changes: the way (always, also where it is still dark) and the free lands. A land starts at 24 m (`FIRST`) and grows 14 m (`GROWS`) with every realm freed after it, on the dark side 0.7 of that (`DARK`). The order is that of `st.free`. So the first land reaches the farthest and meets creatures as strong as those right by the last realms. A land never covers what a closed realm holds (`owner`).
- **The Void** (`js/realms/void.js`): everywhere else the leader loses 1.5 % of its health a second and 0.05 more a metre, the others 0.4 of it. Worn out: the next one steps in. All worn out: one wakes in the Long Valley. The heart works out there, but leads back only to the nearest safe ground. In a fight (`o.void`) it takes 1/16 after each round, beside any other status, and nobody recovers after the fight.
- **Who roams** (`danger`): on safe ground nobody runs at one, however strong. In the Void they get bolder and see farther with every metre (`keen`).
- The idea behind it: the Anti-Grove is endless matter with nothing in it. The Grove is the small rest that holds the roots of everything.
- **From above**: the zoom button, once more after the farthest step.
- Plants of the void repeat in a tile around the player (`wide`), those of the lands are made when the realm is freed (`colour`). The way is kept in a picture of one metre per dot (`survey`).
- A hole with `realm: true` has no guardian next to it but a blossom that leads up into the realm. Freed up there, it grows down here as soon as one is back.
- Still open: the realms behind the other holes, and the secrets far from the way.

## The Endless Ribbon (since 2026-12-31), the second realm
A real Moebius ribbon that one walks on: one side, one edge. `js/realms/ribbon.js` the shape and the ground, `ribbon-grand.js` the harp, the edge, the silence and the films, `ribbon-play.js` what happens there. About 11,800 square metres, the hollow world has 6,700.
- **Places** are given as `[t, u]`: t goes 0 to 4 (spring, summer, autumn, winter), u is metres from the middle. t and t + 2 lie back to back, with u turned round. `place`, `whereIs` and `wayAt` do the rest. Three holes lead through to the other face.
- **The story** (the owner's, 2026-12-31): Annuroboros holds the ribbon in place, with its own tail in its mouth, so that one season always follows the other, just as Umbrarch hid the sun and its people. Over time the void crept into it and drank the colours. Only spring is left, and the tail slips.
- **Annuroboros' great body** (`ribbon-serpent.js`): one closed line, five turns and a half round the ribbon, plaited like the creature. Its head is cut out of the creature's own sculpture and hangs above the old stage. Grey where a season is lost, with veins of the void. `slip` moves the tail, `veins` is how strong the void is, `run` a golden light along it.
- **Four puzzles, in the order of the year** (`ORDER`, `st.voices`), for any team. Each brings back the next season, on the ribbon and on Annuroboros (`season`, and `drain` on the creature itself, a quarter of the ring and a bough of the crown for each): spring, nine stones (what blooms on the other face wants to be golden on this one). Summer, the round of four bells. Autumn, the note that runs over the edge and through a hole. Winter, the light of the summer side that comes up through the hole: four crystals hand it on, and the bud wants it in the order of the year. That one closes the ring.
- **Annuroboros** 13, 15, 17, 19: once after every puzzle, joins after the fourth fight. It sheds its skin, and the skin takes root and holds the ribbon from then on. Then `done`, and the ribbon grows in the Anti-Grove, a nature land in bands of four seasons.
- Lyrasol is the singer on the stage, only to talk to. Until the afternoon of 2026-12-31 it was the guardian here: old saves are moved once (`st.v2`), puzzles and fights already done count for the first ones.
- **For those who look**: five chests (hill, high ledge, maze, peak, the heart in the middle), the old stone for echo and dusk that wakes the way to the heart, hums along the whole edge (once round is twice round), the two blossoms across the middle.
- **Creatures** 11 to 15, a little more with every season.
- **The arrow** (`towards`) knows both ways: along the ribbon, or over the edge.
- What stands right behind the ground on the other face is not drawn (`hid`).

## Growing up (since 2026-12-31). `js/evolve.js`
- Every evolution has its own level, chosen by the owner on the page "Grove Ends evolutions". It happens at a level-up after a fight, one form at a time. The roguelike keeps its two levels (9 and 13).
- Day (6 to 20) and night go by the clock of the phone, as the adventure has no time of day yet. Whimlet needs a free land of the Anti-Grove (`LAND[].el`: nature, echo, earth, frost, water, spark so far). Withorn needs the Void.
- Stand-ins (`STANDIN`) until there are items, trust and being let down: Magmaram 24, Monsoad 22, Garnetail and Sapphirrel 25, Sunspine and Eclipsine 24. Queensomnia (20) should also know a certain move, which one is open. Withorn got the level of its sibling, 33.
- Wild ones in the Anti-Grove have the form that fits their level (`asOld`). Guardians are exceptions: the dark made them grow too early. Whoever has already evolved stays so.

## The Rolling Ring (since 2026-12-31), the third realm
A ring of ash and stone that turns itself inside out, over and over, like a ring of smoke. `js/realms/ring.js` the shape and the turn, `ring-grand.js` ground, lava, the giant, the vents and the films, `ring-play.js` what happens there. About 19,700 square metres.
- **The ground really moves.** Every slice across the ring turns as one stiff piece around the middle of the tube. `carry` (for places and directions) and `ROLL` (in the shaders) are the same sum. The body asks `turn` at every step, so feet, eye and creatures need nothing special. What stands (stones, chests, blossoms) keeps its first position and is put anew each moment (`carryAll`), what lives is moved a little further (`along`). It stands still while somebody talks, flies or fights. The turn is kept in the life of the save.
- **Places** are `[t, u]`: t goes 0 to 3 round the ring (three zones), u is metres around the tube. Both turn along with the ground. The way winds once around the tube on its way round.
- **The story**: when the world came undone every fire went out but one. Calderagon carries it on its back and rolls the ring around it, so that the wind keeps it alive. The void breathes cold on it, so it burns hotter and scorches what it wanted to keep warm. Three vents let the heat out. Every time the fire burns lower, and does not go out.
- **The vents**, in any order, for any team: an ember that lives only while the fire in the middle can see it; an island in a lake of fire, on rafts that drift round it both ways; a bridge that breathes. After each the zone cools (`release`): black ground turns green (three kinds of `rollFlora`: always, burnt, fresh), lakes of fire become warm springs, the ring rolls slower.
- **Calderagon** 20, 22, 24: after each vent, joins after the third fight. The giant in the middle is made of its heat. At the end only a small flame is left, and it burns by itself.
- **For those who look**: five chests, one of them rises in the crater once the old stone has met earth and water, hums once around the tube, two blossoms right through the middle.
- **Creatures** 16 to 19. Fire does no harm: it throws one back to where one stood last.

## Speech and what a win brings
- **What somebody says stands until one taps**, in scenes and in fights alike: boss lines, a boss leaving or joining, a new form, a new move, a loss. The first tap finishes the line, the next one goes on. Only the blow-by-blow of a round goes on by itself. Title cards have no tap, they stay longer the more they say.
- **After a win the whole team stands side by side at the bottom**: picture, level, bar, and what was won in green. What was there before is white. A full bar flashes, the level goes up, and the rest runs into the next level. The first tap finishes the counting, the second goes on. What was found stands above it. New forms and new moves come after that.

## The grove, built anew (since 2026-12-31)
- **Either one can walk on it, or it is a cliff.** `js/world/terrace.js`: `Terrace.land` (a flat top with an outline), `ramp` (level up to the edge, then even), `cut` (a bowl), `afloat`. Walls draw back below their edge (`UNDER`), so nobody ever stands on one. `js/world/skin.js` puts the hanging grass and the rock face along every outline, `js/world/meadow.js` is the paint.
- **Heights**: one step is 1.5 (`ONE`, a small jump), two steps 3 (the great jump), four steps nobody can jump. Gaps between hops 1 to 2.6 m. Nothing in between, so that it is always clear.
- **Nearly made it** (`player.js`, `wall`, `hop`, `hupped`): whoever touches a wall with the feet less than 0.7 below a flat top is pulled up. Lower than that is a clear no. It works in every world.
- **Places** are `[metres from the tree, degrees around it]`. One region, one landmark: the pond with its fall (and what is behind it), the blossoms, the giant's stairs, the old stones, the hollow hill, the edge.
- `grove-plants.js`: every tree is placed by hand (`SET`); a warning tells when one stands on a way. `grove-falls.js`: the brook. `kinds-grove.js`: rounder, softer plants. `springcap` in `things.js`.
- `test/grove.html` shows the shape without the game: `see([m, deg], [m, deg], height, height)`. After a change of the shape take `img/start-grove.webp` and `ball-grove.webp` anew.
- Old saves: `save.realm.grove.map = 2`; whoever stood in the old grove begins at the tree. Bells, chests and hums keep their names.

## The other worlds, built anew (since 2026-12-31, evening)
The old ones are kept in the branch `special/old-worlds`. All follow the rules of the grove: heights in steps of `ONE` (1.5 m), cliffs that lean over a little, ramps of 27 degrees at most, flat tops, no slopes in between, the way always free of cliffs and holes.
- **The tools.** `js/world/terrace.js`: `Terrace(R, sign)` for balls (sign -1 = inside a hollow one), `Steps(to)` for everything that can be told in metres along and across (ribbon, ring, valley, plain). `land, ramp, bank` (a wall along a line), `height, far`. `js/world/skin.js`: the skin of the cliffs, with `tone` (snow, dry, dusk) and `extra` attributes. `js/world/meadow.js`: the painted ground. `js/realms/greens.js`: plants set by hand, flowers and grass that find their own place.
- **The hollow world**: R 23. Outside: the blossom steps with the golden tiles, the lake with its islet, the snowy peak, the wood, the red mesas. Inside: the crystal terrace, the seat, the land of dusk round the rift. Places are `[latitude, longitude]`. Preview: `test/hollow.html`.
- **The Endless Ribbon**: `[t, metres to the side]`, terraces at the end of `ribbon.js`' chart (`T`). The way goes round every hole (`ROUND`). The maze is made of banks, 2.6 m high: nobody gets over them. A spring mushroom (`CAPS`) beside each high place. Plants stand in groups on alternating sides (`ribbon-plants.js`).
- **Annuroboros never lets go of its tail.** The great one: lips and throat are measured on the moving head in every frame and the last 17 metres of the body bend to them (`bite` in `ribbon-serpent.js`). The small one: the end of the ring hangs on the head (`js/tailhold.js`).
- **The Rolling Ring**: terraces `T` are told as [metres along, metres round the tube] and lie still; the turn comes afterwards (`ROLL`), for the skin too. Lava runs in the cracks of the cliffs. The great square is a stage with two ramps, the crater a wall one can run round on. Each tree is there twice, charred and new (`ring-plants.js`).
- **The Long Valley**: the river between two walks, every land a terrace of its own (`terraces` in `valley.js`) with a ramp that opens towards the spring. Heights are told above the falling ground (`rise`). `middle(i)` is the heart of a land. Two lands pass into each other over some metres, in tongues and patches (`blend`, `share`, `soil`; `seam` in `meadow.js`), and a few plants stray across.
- **The Anti-Grove**: `anti-cliffs.js`. Groups of steps, towers and stepping stones round the holes and beside the ways, on both sides (`cliffs.day`, `cliffs.dark`). Pale as paper or black as ink, until the land that grows over them gives them their colours (`relight`, attribute `live`). Only the side the eye is on is drawn. `highAt`, `rimAt` for whatever stands there.
- **Old saves**: `save.realm.<name>.map = 2`. Whoever stood somewhere in an old world begins where one lands there (`main.js`).

## The light

Chosen on 1 January 2027 from eleven: "Coloured lines". The colours of a clear day (deep blue sky, a strong sun that stands where one sees it, real dark corners, shadows of drifting clouds, blue haze far away), and around every thing and creature a fine line in a deeper tone of its own colour. Sky and clouds have no line. It lives in `js/world/light.js`: realms and stories set their light as before, and for the moment of drawing it is turned into this one. Realms with a sky of their own (the fire land, the Anti-Grove, the night inside a planet) keep most of it.

How the game looked before, and the ten other lights and five cameras to try out (`?look=1` to `10`, `?cam=1` to `5`), are in the branch `special/old-light`.

## Fast travel: the map
Chosen from four that could be tried out (the other three are in `archive/adventure-41`). The page "Map" in the bag: the Anti-Grove from above with the realms in their places, home at the side. A realm, the grove or the valley opens its list of places, and "Go" jumps there by Heartstep. Only places one has been to are on it. `js/travel/`: `places.js` (where), `pages.js` (the page), `stage.js` (the world seen from afar, and the names of the places), `go.js` (the jump).
Names of places never leave the picture and never lie on each other: they move aside or to the other side of their dot, and where there is no room only the dot stays.

## Nothing is cut off
The narrowest picture that counts is 695 x 393: an iPhone 15 Pro held upright in Safari, with its bars. Every page, sheet, talk and fight has to fit there, with the longest names there are, and also at 553 x 375 (a small phone).
- The black edges of a talk or a scene always stay slim. Speech has two rows at most, the rest comes with the next tap (`H.talk`, in `hud.js`, cuts after a sentence, a comma or a word). So texts can be as long as they need to be.
- **What matters always stands between the black edges.** While they are in, `world.draw` fits the whole picture of the eye into the free part between them. A new scene needs nothing for that: it only has to look straight at who or what it is about. No text lies over the picture, except names of places and answers (at the right, the pair in a talk stands left of them).
- The goal moves aside for the team and the hums, or goes one row down.
- Lists that go on fade out at the bottom.
- In very narrow pictures (`@container game`) the pages lose their little drawings, and moves and winners stand in two rows.

## Speed: tried and taken back (2027-01-01)
v42 and v43 drew only what is seen, kept the shadows of the land for two pictures, took noise from tables, painted the sky at half size, had two paints for plants and thinner in-between pictures. The simulation said 9 to 21% less work. They are in `archive/adventure-40`, with the speed test (`/speed/`, `/before/`).
On a real iPhone 15 Pro, v43 against v41: 14.8 ms instead of 11.1 per picture, slower in all seven places. While running, 30% of the pictures came late instead of 7%, with new stops of about a second. v42 had been 10% faster in a simpler test, without running. So v41 is back as v44.
- Simulated timings say nothing about the phone. A saving counts only when the phone confirms it, one at a time.
- The costs of single steps could not be measured: the phone changes its own speed while it runs (leaving something out often seemed to cost more). A next test has to switch back and forth without a pause, and also compare a version with itself.
- v41 also stops for 1.3 to 2.5 s the very first time one enters the ribbon, the ring or the valley, and only then.

## One world, three journeys
The start menu: Continue (or New Game, where nobody has played yet), Load Game with three places, Settings. Whatever one chooses starts at once; the page never loads again.
- The grove and the hollow world are built first, as if nothing had happened yet (`play.populate` with an empty save). `take(n, anew)` in `main.js` then lets a journey move in: the save is filled in place (the same objects, so that everybody may hold on to `save.realm.x`), and `w.resume` / `w.groveResume` put what one has done in its place: bells, chests, lanterns, puzzles, hums. **Whatever new thing in these two lands remembers something has to be put in its place there too.** The far realms and the valley are made in `take`, and may read their save while they are built.
- Nothing is written before a journey has really begun (`Save.waiting`). Whoever starts over and closes the page during the opening film still has the old journey.
- How one likes to play (loudness, hands, sizes) belongs to the phone (`grove-set`), not to a journey.
- Each land notes its own hums. Until v46 those of the grove were noted in the hollow world, and came back with every start.

## As an app, and without internet
Anyone can put the game on the home screen (iPhone: Share, Add to Home Screen; Android: Install, also in the settings). Icon: `img/icon/`, a portrait of the real grove from the game.
- `/sw.js` keeps all files of the adventure on the phone (5 MB) and serves only this page. It lies at the top because the creatures and their worker live in `game/creatures`. The letters from Google are kept too.
- **Before every push: `node adventure/offline.mjs`.** It writes the list of files with their fingerprints into `sw.js`. Without it nobody who has played before gets the new version. `--check` tells whether the list is right.
- An update loads only the changed files, in the background. The old version stays whole until the new one is complete; a file that does not fit its fingerprint is never kept. The start menu then shows "New version", the settings too. It also comes by itself with the next start, once all windows of the game were closed.
- An app on the iPhone has a storage of its own: a journey from Safari comes along with its save code ("Bring a save along", in the start menu while there is no journey).

## After a change: look for missing names (since 2027-01-02)
In v47 a small function (`upAgain`) was lost in `main.js`, and every fight ended in a standstill until v49. Since then `meetUp` gives the controls back in a `finally`, whatever goes wrong. Before every push: eslint with only `no-undef` over `adventure/js`, and one real fight that is won and one that is lost, followed by a look at `world.busy` (0) and `world.inFight` (false).

## v50: the big worlds (2027-01-02)
Asked for by the owner: worlds so large that the double jump alone does not get one everywhere, puzzles that take thought, friends of many elements that matter, quests to come back for, and creatures with homes of their own. The version before lies in `special/before-the-big-worlds` and `archive/adventure-46`.
- **Size.** Every world grew by about 1.6 (grove 38, hollow 38, ribbon 449 long, ring 62 with a tube of 17.5). Walls that close a way are 9 m or higher, gaps 13 m or wider: two jumps reach 6.3 m up and 9 m far. Gliding belongs to friends of air (`w.canGlide`).
- **Powers (`powers.js`).** One for each element. A sign lies in the ground, a button names the friend who can do it, a tap and it steps to the front. Meshes that do not sit at their own place must be moved there (`vine`), or they do not turn along on the ring.
- **When which element is needed.** Grove: nature, water. Hollow world: earth, fire, crystal, dusk, then light. Anti-Grove: light. Ribbon: spore, echo, air, frost. Ring: spark, dream. After that the seals of the Anti-Grove ask for two or three at once (`anti-secrets.js: SEALS`). Someone of the element always lives nearby, before it is needed for the story.
- **Quests (`quests.js`).** 36 verses, 5 to 8 in each world. None is needed for the story; many need a friend from a later world. Page: Quests.
- **Routes (`routes.js`).** Every part of a world has a name and its own creatures; weight 1 is rare. In the Void only light, dusk, crystal and some nature; a freed land brings its own.
- **Anti-Grove.** A friend of light in front keeps the Void away for 20 seconds (`void.js`). Seeds of light fill it up. Lamps and the seed make firm ground that stays.
- **Long Valley.** Fungastropod's shop and Crabernacle's song (`screens/shop.js`). The song gives the valley's tune one more voice at 100, 250, 500, 1,000 and 2,000 hums (`art/tunes.js: song`).
- **Confidence (`confidence.js`).** `m.cs` in itself, `m.co` in others, 0 to 100, five petals each. Sunspine needs four petals in others, Eclipsine at most one, both from level 18. Magmaram, Monsoad, Garnetail and Sapphirrel grow with things from the shop (`save.js: GEMS`).
- **Ring.** Its ground is built at turn 0; whatever stands there has to be a thing or a solid whose `p` and `up` are the same vectors as the ones it is drawn with.
- **Travel.** Never `field.drop` from far above the hollow world: it may run to the other pole. `field.below` with a direction.
- **Cost, measured here:** drawing is about the same as in v49, the ribbon a quarter more; loading takes about a third longer, memory is about 40 % higher.
- **Open:** two against two, wishes, snow, reef, storm and cube as worlds of their own.
