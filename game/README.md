# Where the Grove Ends: the browser game

A creature-collecting roguelike that runs in any browser. It is played at the address of this repository's GitHub Page, under `/game/`.

This folder stands on its own. Nothing in it is used by the widget in `../widget/`, and nothing here reads from there, so everything can be changed freely.

There is no build step: the browser runs these files as they are. To try a change, start any small web server in this folder (`python3 -m http.server`) and open its address. After a change that goes online, raise the number behind `?v=` in `index.html` and `VERSION` in `js/main.js`, so that browsers do not keep the old files.

## Files

| File | What is in it |
|---|---|
| `data/game-data.json` | Creatures, moves, charms, traits, realm rules, events, items, camp, prices and all numbers for difficulty (`balance`). The widget's `CODE.md` explains the fields |
| `js/rules/data.js` | Turns the data into `D`, `EL`, `KIND`, `MOVES`, `CHARMS`, `ITEMS`, `RULE` |
| `js/rules/battle.js` | Values, damage, one move (`strike`), the order of a round |
| `js/rules/realms.js` | Maps, foes, rewards, shop, experience, what a win brings |
| `js/rules/save.js` | The save: what is in it, how old ones are filled up, starters and the bench |
| `js/actions.js` | Everything that a tap can do |
| `js/screens/` | One function for each screen: `look.js` (colors and building blocks), `fight.js` (arena, fights, places with choices, paths), `map.js`, `team.js`, `camp.js`, `book.js` |
| `js/stage.js` | The living creatures: one 3D canvas that moves into the screen that needs it. `arena` for fights, `group` for creatures on a page, `play` for what happens in a fight |
| `js/places.js` | The 14 realms in 3D: colors, light and what stands around |
| `js/portal.js` | The portals: their swirling edge, and the small ones on the map. `stage.js` draws the large one around the 3D room |
| `js/show.js` | How a round plays out by itself: the rules leave notes of what happened (`report` in `battle.js`), and this plays them one after the other |
| `creatures/` | Shapes and movements of all creatures, see its README |
| `data/creature-texts.json` | The stories of the creatures |
| `js/draw.js` | Turns the tree of a screen into HTML. Any HTML element may stand in a tree too |
| `js/icons.js` | The icons that are used (Phosphor Icons, MIT License) |
| `js/save-code.js` | The save window, and the backup code, which is the same as in the widget |
| `js/main.js` | Start, choice of the screen, size, keys |
| `art/` | Its own copies of all pictures. Small creatures on tiles and maps are pictures, large ones are alive. Without WebGL all are pictures |

The files are plain scripts that share their names, in the order of `index.html`. Only `stage.js`, `places.js` and `creatures/` are modules. The rules know nothing about the screens.

## The page and its size

A page is about 342 points wide and as high as the window allows, at least 554. `size()` in `main.js` works out `W`, `H`, what the notch and home bar take (`ST`, `SB`), and `X`, the height beyond 554. Each screen shares `X` out with `plus(share)`.

## What the stage shows of a fight

`strike` in `js/rules/battle.js` writes each event into `moments`, and `main.js` hands them to `Stage.play` after the tap.

## Keys on a computer

`1` to `4`: moves or choices. `Enter` or `Space`: the main button. `Esc`: back.

## Saves

The save lies in the browser (`localStorage`, key `grove.save`). Settings, Save file: copy it as a code, save it as a file, or load one. Codes from the widget work here.
Creature, move, charm, event and camp names and keys stand in saves. Add new ones at the end, but do not rename or remove any without a step in `openSave` that takes care of old saves.
