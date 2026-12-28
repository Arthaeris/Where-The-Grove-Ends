# Where the Grove Ends: guide to the data, the pictures and the code

This is the Widget Edition of Where the Grove Ends (called "Creature Battle" until December 2026): a creature-collecting roguelike as an iPhone Home Screen widget (Claude app, extra large size only, 342 x 554 points).

- **The code**, `widget-source.js`, is written to be read. `tools/build.mjs` makes `widget.js` from it (short names, no comments), which is what the Claude artifact "Where the Grove Ends Widget Edition" holds. Always change the source, never the built file.
- **This folder** belongs to the widget alone. Its address holds the names of the repository, the branch and the folder, so renaming one of them needs a new version of the widget.
- **The data and the pictures** are in this folder. The widget fetches them from `https://raw.githubusercontent.com/Arthaeris/Where-The-Grove-Ends/main/widget/`.

The widget fetches `game-data-2.json` when it is placed and then about twice a day, and keeps the last good copy. So a change in this file reaches the game with no new version of the widget. With no internet it plays on with its copy, but new pictures cannot load. (`game-data.json` is version 1, for widgets from before December 28, 2026. Do not change it.)

## Rules for changes

1. **Never rename, reorder or delete** a creature, an element, a move, a charm id, a twist, a trait, an event, an item or a camp id, and never change the order of `realms.*.maps`. Saves hold these names and numbers (a move is its element and its place in the list: `fire3`). New entries at the end are fine.
2. A new creature needs its pictures **before** its name goes into the data.
3. Keep `"version": 2`. The widget refuses any other number.
4. The file must stay valid JSON, without comments.
5. Data and save share 64 KB. The data takes about 31 KB of that, a long run up to 8 KB.
6. Icons are names from Phosphor Icons (`paw-print`, `fire`). Colors are `#RRGGBB`. Texts on tiles have room for about 22 letters.

## game-data-2.json

| Field | What it holds |
|---|---|
| `balance` | All numbers for difficulty and growth, see below |
| `elements` | Per element: `color`, `icon`, `strong` (elements that it beats), `brings` (its effect), `moves`: a list of `"Name:kind"`. The place in the list is the order in which a creature learns them. `none` holds the moves that all can get |
| `kinds` | What the kinds of moves do: `p` power, `h` chance to hit, `u` uses per fight, `text` (`{}` becomes the effect or the element), `first` strikes first, `times` hits [from, to], `st` chance of the effect, `up` and `down` raise own or lower foe values, `heal`, `guard`, `drain`, `recoil` (harm to oneself), `pierce`, `ill`, `low`, `cure`, `charge`, `tired`, `fixed` damage by level |
| `states` | The three effects burnt, numb, asleep |
| `families`, `whimletForms`, `learn` | Lines (`A > B > C`, `B \| C` for two forms), the forms of Whimlet by realm, and its own list of moves |
| `legends`, `legendTraits` | Creatures that count as legends, and the trait of each |
| `bosses` | Who waits at the end of a realm. Only elements in this list can be a realm |
| `traits` | Traits of wild elites: what they do for the foe, as boons (below) |
| `twists` | Rules of a realm: `e` boons for the player, `f` for the foes, `rooms` that come extra, `mist` hides the rooms |
| `charms` | Per id: `name`, `text` (each `{}` is a value of `e` in percent, times the level, in the order of `e`), `texts` instead if each level has its own words, `icon`, `rare` 0 to 2, `e` boons, `most` the highest level (else 3), `from` the first realm that has it, `more` a line for the charms page |
| `rarities` | Name, color, weight in rewards, `price` in realm 1 and `more` for each realm after it |
| `ui` | Fixed texts, colors and shapes of the screens. They are here only because the code has a limit of 64 KB |
| `items`, `seeds`, `camp`, `grove`, `events`, `rooms`, `realms` | Bag, raised values, upgrades between runs, rooms with choices (`pay` and `get`), colors and maps of the realms |
| `sheets`, `order` | Written by `tools/bake_dex.py`. `order` gives each creature its number in backup codes: **only add at the end** |

### Boons: what charms, traits and twists can do

`boon(creature, run, key)` adds up all sources, and `balance.caps` limits some. A new charm needs no code if it uses these keys (0.1 is 10%):

`hp def spd` values; `hit` damage, `hurt` damage taken; `crit` chance and `critx` strength of critical hits; `own` own element, `strong`, `weak` by the elements; `el_<element>` damage of one element; `burn numb sleep` chance after a hit; `ill` more against ill foes; `fuse` more each turn; `suck` heals by hits; `thorn` harms attackers; `first` goes first; `regen` health each turn; `kill` heals after a win; `low` more below half health; `full` more at full health; `open` first turn; `lone` alone in the team; `many` per member; `rich` per coins; `aim` chance to hit; `times` more hits; `safe` against effects; `slow` slows; `coins xp bench rest friend berry cheap luck dust` rewards; `pick` one more to choose; `wake` stands up again; `breath` more uses.

How the numbers are used: `own`, `strong` and `critx` multiply the bonus that is there without them (1.2, 1.5 and 1.5). `aim` is added to the accuracy of the move. `thorn` and the `recoil` of a move are shares of the attacker's own health. `first`: 1 goes before all but moves that strike first, 2 before all. The numbers on screen are the real ones: `balance.caps` only stops chances at 100%. Seeds give twice as much every 5 realms (`seedPlus`). What an event costs in health is paid after a new level.

### balance

| Field | Meaning |
|---|---|
| `teamSize`, `startLevel`, `evolveAt` | Team, level of a starter without bond, levels of evolution |
| `learnAt` | Level at which move 0, 1, 2 ... of the element's list is learned |
| `strong`, `weak`, `ownElement`, `critChance`, `stage` | Factors on damage; `stage` is what one step of attack, defence or speed changes |
| `foeHealth`, `foeHit` | [a, b]: in realm n foes have `1 + a (n - 1) + b (n - 1)^2` times the health or damage |
| `early` | Factor that softens the first realms |
| `endless` | After the final realm foes grow by this factor for each realm |
| `packs`, `packXp` | From which realm elites, and wild ones, come with more foes, and the chance per realm; XP for each of those |
| `difficulty` | Easy, Normal, Hard |
| `bondSteps`, `legendWins` | Bond for one more start level; wins until a legend can start |
| `benchXp`, `faintXp`, `catchUp` | XP of those who did not fight, who fell, and the most a creature far behind gets |
| `rematches`, `rematchXp` | Rematches per room and their XP |
| `finalRealm`, `finalDust` | Realm of The Crown, and the dust for it |

With the simple computer player of `tools/sim.mjs` a first run ends on average in realm 8 (Easy), 6 (Normal) or 3.5 (Hard). People do much better.

### Recipes

- **New creature line:** pictures (4 sets of cutouts), then `"Newkit > Newbeast"` in `families.<element>`, then `python3 tools/bake_dex.py`. An element has room for 15 creatures.
- **New charm:** one line in `charms`. **New event:** one line in `events`. **New twist or trait:** one line each.
- **Easier or harder:** `difficulty[].factor` by 0.05 at a time, or `foeHealth` and `foeHit`.
- **A new move:** `"Name:kind"` at the end of the element's list.

## Backup codes

Menu, Settings, "Backup code" shows all that lasts between runs (`backupCode` in the code). The player keeps a screenshot. To give a lost save back:

1. Run `python3 tools/backup.py "ABCD EFGH ..."`. It checks the code, mends one misread character and prints the save. It reads versions 1 to 3.
2. Compare the save with the words under the code on the screenshot.
3. In `widget-source.js` set `RESTORE = { id: "<any new text>", save: <the printed save> }`, build, and update the widget. `load` puts it in place of the save there, once for each `id`.

If you change what a code holds, raise its version number in both places and keep the old ways of reading. This also holds for a new camp upgrade: all levels are in the code, in the order of `camp`.

## Pictures

`<name>` is the creature's name, `<element>` the element, both in small letters.

| Path | Size | Used for |
|---|---|---|
| `cutouts/<name>.png` | 330 x 330 | Foe, map card, trading card, creature book. Looks left |
| `cutouts-right/<name>.png` | 330 x 330 | The player's creature in the arena outside of fights. Looks right |
| `cutouts-back/<name>.png` | 396 x 396 | The player's creature in fights, seen from behind at an angle, looking to the right (view 9 of 16, counted from 0, of the turning pictures) |
| `cutouts-small/<name>.png` | 162 x 162 | Player and creatures on the map, team tiles, evolution line |
| `maps/<element>-<0 to 8>.jpg` | 1116 x 1074 | Whole map background with the stands and paths drawn in |
| `scenes/camp.jpg`, `camp-top.jpg` | 1116 x 1662, 966 x 678 | The menu: the camp in the woods, and its upper part for the settings. Made by `tools/menu-art` |
| `scenes/stage-<element>.jpg` | 1116 x 1662 | Behind the page of the starter. Made by `tools/menu-art` |
| `scenes/arena-<element>.jpg`, `card-`, `wood-` | | Arena, picture on the card, table behind a screen |
| `dex/<element>.jpg` | 978 x 285 per row | All creatures of an element in one picture, for the creature book. Made by `tools/bake_dex.py` |
| `props/<kind>.png` | 330 x 330 | Things in rooms: `chest shop grove event elite legend gift camp` |

`creatures/`, `thumbs/`, `creatures.json`, `maps/<element>-battle.jpg` and `maps/<element>-paper.jpg` are not used by the widget.

**Maps:** a map has 5 x 4 cells. `realms.<element>.maps[i]` says which cells have a room in `maps/<element>-<i>.jpg`:
`a` is the top left, `e` the top right, `t` the bottom right. Maps 0 to 2 have 10 rooms (realm 1), 3 to 5 have 11 (realm 2), 6 to 8 have 12 (from realm 3).
If you redraw a map with other rooms, change its string too. At most 8 pictures may be on one screen (a limit of widgets). So the map shows pictures in 5 open rooms at most, creatures first. Others get a plain sign.

## The code, from top to bottom

| Part | What it does |
|---|---|
| DATA | `use(data)` builds `D` (all data), `EL` (elements), `KIND` (name -> element, stage, next forms, first form), `MOVES` |
| RULES | `boon`, `stats`, `effect`, `damage` (average, also on the tiles), `pickMove` (foes), `strike` (one move with luck) |
| ROUNDS | `round` puts the turns of a round into the queue `r.q` in their order, `step` does the next one, `fallen` and `lead` handle knock-outs. While `waits(r)` is true the screen shows one step and Next |
| REALMS | `r.paths` to choose from, `newRealm`, `doors` (rooms in reach), rivals and The Crown (`milestone`) |
| PROGRESS | `won`, `gainXp`, evolution, `newOffer`, `newShop`, `give`, `befriendOdds` |
| THE SAVE | `FRESH`, `openSave` (fills gaps, drops unknown names), `backupCode`, `RESTORE`, `act` (wraps each action: open, change, store) |
| LOOK | Helpers: `t` text (shrinks, is never cut), `pic`, `icon`, `box`, `bar`, `tap` (a control), `idle` (no control), `page` |
| SCREENS | One function for each: `battlePage`, `placePage` (offer, shop, grove, event, rematch, win, end the run early, settings), `pathPage`, `mapPage`, `fullPage`, `teamPage`, `cardPage`, `movesPage`, `charmsPage`, `homePage` (the camp), `heroPage` (your starter), `starterPage` (Change), `kitPage` (Moveset), `campPage`, `overPage`, `backupPage`, `bookPage`, `kinPage`, `entryPage` |
| `widget` | `load` (fetch data), `render` (pick the page), `actions` (one per kind of tap) |

### The save

`v` 2, `dex` found creatures, `bond` by first form, `beat` wins over legends, `up` camp, `dust`, `top` deepest realm, `best` deepest legend, `runs`, `won` crowns, `hard`, `lead` starter, `kit` start moves that the player chose, by creature, `pals` who starts on the bench, by slot (null: empty), `slot` the bench slot that is chosen for (only used if it knows more than 4 at its first level; not in backup codes), `view` `at` `see` `pg` menu page, `run`.

`run`: `realm el twist lay` (map), `rooms`, `pos`, `screen`, `from` (where Back leads), `look` (chosen member), `slot` (chosen move), `team`, `guest`, `bag`, `coins`, `charms`, `offer` and `of` (what can be chosen and why), `then` (screen after it), `learn`, `log`, `q i j pop` (the round), `turn`, `calm`, `rests rolls free` (prices), `paths`, `wins cleared dust friends found top` (summary).

A creature: `n` name, `lv`, `xp`, `v` its luck, `b` raised [hp, atk, def], `hp`, `mv` moves, `u` their uses, `st` effect and `t` its turns, `g` steps of values in this fight, `kn` moves that it was taught; foes also `x` health factor, `tw` twist, `tr` trait. A room: `c` cell, `k` kind, `d` done, `s` seen, `m` its foe, `q` more foes, `n` rematches, `shop`, `e` event.

## Build and test

The build gives names 1 or 2 letters, and layout props (`background`, `padding` ...) 1 capital letter: the functions that draw (`VStack` ...) translate them back. A prop that the code itself reads (`c.action`) keeps its name.
The base values on the starter's page: a full bar is the highest of all creatures, the line on it their average (`NORM`), both times the upgrade. `baseNow` adds the upgrades (Vigor, Might, Grit, Stride). In `stats` they raise health, defence and speed; Might raises all hits instead.

```
npm install -g typescript
node tools/build.mjs widget-source.js widget.js    # must stay below 65,536 bytes
node tools/sim.mjs 100                             # a computer player: how far do runs get?
node tools/monkey.mjs 120                          # random taps for 120 s, checks each screen
```

Things that are easy to break:

- **Taps.** iOS opens the Claude app on a tap beside a control. So everything that is no control is an `idle()` button, and the rows fill the screen without gaps or overlaps.
- **Old saves.** A run can be from an older version. A new field of `run` needs a default in `openSave`.
- **Two copies of the save.** `ctx.state.save` is the real one, `storage` has a copy. If a new version resets the state, `load` brings the save back.
- **`ctx.state.data` is shared.** Never change it in the rules. Copy a list before it goes into a creature.
- **Pictures behind a whole page** (`camp`, `stage`) need a `tone`: iOS judges the contrast of texts against `containerBackground`, not against the picture, and recolors texts that do not stand out.
- **KO on a move** stands there only if it is certain. `KO?` needs luck.
- **Limits:** `widget.js` 64 KB, state 64 KB, 8 pictures and 400 nodes per screen (the charms page is the fullest), no animation or timer between taps.
- **Sizes:** the three smaller sizes only show a card that points to the big one (`note`).
