# Creature Battle: guide to the data, the pictures and the code

Creature Battle is a creature-collecting roguelike as an iPhone Home Screen widget (Claude app, extra large size only, 342 x 554 points).
It has two parts:

- **The code**, `widget.js`, is in the Claude artifact "Creature Battle". It holds rules and screens, and starts with its own short guide.
- **The data and the pictures** are in this folder. The widget fetches them from
  `https://raw.githubusercontent.com/Arthaeris/Widget-Assets/main/creature-battle/`.

The widget fetches `game-data.json` when it is placed and then about twice a day, and keeps the last good copy. So a change in this file
reaches the game with no new version of the widget. With no internet it plays on with its copy, but new pictures cannot load.

## Rules for changes

1. **Never rename or delete** a creature, an element, a charm id or a camp id, and never change the order of `moves` or `realms.*.maps`.
   Saves hold these names and numbers. New entries are fine.
2. A new creature needs its three pictures **before** its name goes into the data.
3. Keep `"version": 1`. The widget refuses any other number. Raise it only together with a new widget that knows the new shape.
4. `game-data.json` must stay valid JSON, without comments. If it is broken, the widget keeps its old copy, but a newly placed widget cannot start.
5. Data and save share 64 KB. The data takes about 14 KB of that, a long run about 4 KB.
6. Icons are names from Phosphor Icons (`paw-print`, `fire`). Colors are `#RRGGBB`.

## game-data.json

| Field | What it holds |
|---|---|
| `balance` | All numbers for difficulty and growth, see below |
| `elements` | Per element: `color`, `icon`, `strong` (elements that it beats), `moves` (3 names: plain, heavy, with an effect), `brings` (the effect: `burnt`, `numb`, `asleep` or empty). `none` is only for the move Bump |
| `states` | The three effects: `icon`, and `does`, the word on a move ("45% burns") |
| `families` | Per element a list of lines. `A > B > C` is an evolution, `B \| C` are two forms, one of which comes by chance |
| `whimletForms` | Whimlet evolves by the realm in which it reaches the level: realm element -> form |
| `startMoves` | Starters whose 4 moves differ from the rule (own plain, own effect, own heavy, Bump) |
| `legends` | Creatures that count as legends. They do not evolve |
| `bosses` | Who waits at the end of a realm. Without a legend it is the greatest of its kind. **Only elements in this list can be a realm** |
| `realms` | Per element the colors of the screen (`woodTop`, `woodBottom`, `ink` for text on wood, `edge` for borders, `cloud`, `cloudMark`) and `maps`, see Pictures |
| `charms` | Per id: `name`, `text`, `icon`. What a charm **does** is in the code: search for `has(r, "id")` |
| `charmUses` | The three groups on the charms page, with the ids in order. Each charm must be in one group |
| `seeds` | Rewards that raise a value for this run: `stat` (`hp`, `atk`, `def`) and `plus` |
| `camp` | Upgrades between runs: `most` (highest level), `price` (dust for level 1, twice that for level 2, and so on). What they do is in the code: search for `up.id` |
| `events` | The three event rooms, in the order that the code knows (action `deal`, function `eventOff`) |
| `rooms` | Name and icon of the kinds of rooms |
| `order` | Written by `tools/bake_dex.py`: the number of each creature in backup codes. **Only add at the end**, or old codes give wrong creatures |
| `sheets` | Written by `tools/bake_dex.py`: which creature is in which cell of `dex/<element>.jpg` (3 columns, row by row) |

### balance

| Field | Meaning |
|---|---|
| `teamSize`, `startLevel` | Most creatures in a team; level of a starter without bond |
| `evolveAt` | Levels of the first and the second evolution |
| `moveKinds` | Plain, heavy, with effect: `power`, `hit` (chance), `uses` per fight |
| `bumpPower` | Power of Bump |
| `strong`, `weak`, `ownElement` | Factors on damage |
| `effectChance`, `critChance` | Chances from 0 to 1 |
| `roomHeal` | Share of health that comes back when the player enters a new room |
| `foeGrowth`, `foeGrowthCurve` | Foes in realm n are `1 + foeGrowth * (n - 1) ^ foeGrowthCurve` times as tough |
| `difficulty` | Easy, Normal, Hard: `factor` on the toughness of foes. It counts twice (damage dealt and taken), so small steps matter |
| `bondSteps` | Bond points at which a starter begins one level higher |
| `bodySize` | Base for the values of a creature by its stage. Each creature differs by up to 18% from it, fixed by its name |

The base values in the creature book are `bodySize` with that difference, before level and luck.
With a simple computer player, a first run with no upgrades ends on average in realm 4.3 (Easy), 3.0 (Normal) or 2.2 (Hard).

### Recipes

- **New creature line:** put the pictures in place (4 sets of cutouts), then add `"Newkit > Newbeast"` to `families.<element>`, and run
  `python3 tools/bake_dex.py` for the creature book. Without that the book shows a paw in its place. An element has room for 15 creatures.
- **Easier or harder:** change `difficulty[].factor` by 0.05 at a time, or `foeGrowth` for the later realms.
- **New charm:** add it to `charms` and to one group in `charmUses`, and its effect to the code with `has(r, "id")`.
- **New realm element:** needs entries in `elements`, `families`, `realms`, `bosses` and `whimletForms`, and all its pictures.

## Backup codes

Menu, Settings, "Backup code" shows all that lasts between runs as up to 165 letters and digits (`backupCode` in the code). The player keeps a screenshot.
To give a lost save back:

1. Read the code from the screenshot and run `python3 tools/backup.py "ABCD EFGH ..."`. It checks the code, mends one misread character and prints the save.
2. Compare the save with the words under the code on the screenshot (creatures, dust, runs).
3. In `widget.js` set `RESTORE = { id: "<any new text>", save: <the printed save> }` and update the widget. `load` puts it in place of the save there, once for each `id`.

If you change what a code holds, raise its version number in both places and keep the old way of reading. Never change the order of `camp` or `order`.

## Pictures

`<name>` is the creature's name, `<element>` the element, both in small letters.

| Path | Size | Used for |
|---|---|---|
| `cutouts/<name>.png` | 330 x 330 | Foe, map card, trading card, creature book. Looks left |
| `cutouts-right/<name>.png` | 330 x 330 | The player's creature in the arena outside of fights. Looks right |
| `cutouts-back/<name>.png` | 396 x 396 | The player's creature in fights, seen from behind at an angle, looking to the right (view 9 of 16, counted from 0, of the turning pictures) |
| `cutouts-small/<name>.png` | 162 x 162 | Player and creatures on the map, team tiles, evolution line |
| `maps/<element>-<0 to 8>.jpg` | 1116 x 1074 | Whole map background with the stands and paths drawn in |
| `scenes/arena-<element>.jpg`, `card-`, `wood-` | | Arena, picture on the card, table behind a screen |
| `dex/<element>.jpg` | 978 x 285 per row | All creatures of an element in one picture, for the creature book. Made by `tools/bake_dex.py` |
| `props/<kind>.png` | 330 x 330 | Things in rooms: `chest shop grove event elite legend gift camp` |

`creatures/`, `thumbs/`, `creatures.json`, `maps/<element>-battle.jpg` and `maps/<element>-paper.jpg` are not used by the widget.

**Maps:** a map has 5 x 4 cells. `realms.<element>.maps[i]` says which cells have a room in `maps/<element>-<i>.jpg`:
`a` is the top left, `e` the top right, `t` the bottom right. Maps 0 to 2 have 10 rooms (realm 1), 3 to 5 have 11 (realm 2), 6 to 8 have 12 (from realm 3).
If you redraw a map with other rooms, change its string too. At most 8 pictures may be on one screen (a limit of widgets). So the map shows pictures in 5 open rooms at most, creatures first. Others get a plain sign.

## The code, from top to bottom

Spaces are left out of `widget.js` to stay under 64 KB. Any code formatter puts them back. Names and comments are complete.

| Part | What it does |
|---|---|
| Comment at the top | How it works, the save with its short keys, names, the tap rule |
| DATA | `use(data)` builds `D` (all data), `EL` (elements), `ELS`, `KIND` (name -> element, stage, next forms), `BASES` (first forms) |
| RULES | `stats`, `moveOf`, `effect`, `tough`, `damage` (average, also shown on the tiles), `bestMove`, `strike` (one hit with luck) |
| THE MAP | `newRealm` picks element and map, puts the legend farthest away; `doors` are the rooms in reach |
| PROGRESS | `turn` (one turn of a fight), `won`, `grow` (levels, evolution), `offerFor` (rewards), `befriendOdds` |
| THE SAVE | `FRESH`, `openSave` (fills gaps, drops unknown names), `backupCode`, `RESTORE`, `act` (wraps each action: open, change, store) |
| LOOK | Small helpers: `t` text, `fit` text that may shrink, `pic`, `icon`, `box`, `bar`, `tap` (a control), `idle` (no control), `page` |
| SCREENS | `battlePage`, `placePage` (menu, rewards, shop, grove, event, end), `mapPage`, `teamPage`, `cardPage`, `charmsPage`, `campPage`, `fullPage` (full team: who makes room?) |
| THE CREATURE BOOK | `bookPage` (elements), `kinPage` (creatures of one), `entryPage` (base values, evolution, start with it) |
| `widget` | `load` (fetch data), `render` (pick the page), `actions` (one per kind of tap) |

Things that are easy to break:

- **Taps.** iOS opens the Claude app on a tap beside a control. So everything that is no control is an `idle()` button that does nothing, and
  the rows fill the screen without gaps or overlaps.
- **Two copies of the save.** `ctx.state.save` is the real one, `storage` has a copy. If a new version resets the state, `load` brings the save back.
- **`ctx.state.data` is shared.** Never change it in the rules. Copy a list before it goes into a creature (see `fullSet`).
- **Health bars show true values.** No steps, no rounding.
- **Starters** are exactly the names in the save's `dex`, in the form that was found. Bond counts for the whole line, by its first form.
- **Limits:** `widget.js` 64 KB, state 64 KB, 8 pictures per screen, no animation or timer between taps.
- **Sizes:** iOS always offers all widget sizes. The three smaller ones only show a card that points to the big one (`note`).
