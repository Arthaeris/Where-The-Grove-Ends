# The lab

Ten small levels to walk through, to try out how one could travel through a realm. They are drafts and not part of the game: nothing here touches the save.

Open `lab/` on the GitHub Page, or one level with `?w=`: `tree giant flip tiles planet rings drift tide team doors`.

| File | What it does |
|---|---|
| `js/core.js` | The engine. A level is a net of paths in space. One walks along them with the stick, whatever way they lead: up a trunk, over an edge, upside down |
| `js/levels-a.js`, `js/levels-b.js` | The levels: their places, the ways between them, what stands around, what moves, and the camera |
| `js/giant-path.js` | The path over the giant, measured once on its skin |
| `js/kit.js`, `js/picture.js` | Shapes and picture, made from `../game/js/places.js` and `stage.js` |
| `js/main.js` | The page: stick, buttons, and `?film=1` for pictures and clips |

The creatures come from `../game/creatures/`, the edge of the portals from `../game/js/portal.js`.

## The five worlds (`js/levels-c.js`, `js/worlds.js`)
Built from the notes on the first ten: `hollow`, `ribbon`, `cube`, `small`, `moons`. They share see-through portals that work at any angle and size, fire bowls that open a lock, and old stones that wake for two elements. What a stone opens is never needed to finish a world. The first ten alone are kept in the branch `archive/ten-ways`.

## The torn worlds (`js/weave.js`, `js/levels-d.js`, [`WORLDS.md`](WORLDS.md))
Fifteen shapes that follow one set of rules and one story. `WORLDS.md` has the story, the rules and the roster.
