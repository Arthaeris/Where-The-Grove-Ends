# The creatures

All shapes, bones, faces and movements of the creatures, as code. Copied from the repository Project-Wonder (version 0.30.0, commit 23d95d5) on 28 December 2026. Changed here since: tails and wings keep their place in the swing when the pace changes (`animate` in `species.js`). That repository does not depend on this copy, and this game does not depend on it.

There are no model files: each creature is described as soft shapes (`src/creatures/forms/`, one file per element), and the browser sculpts it in a moment, in the background.

| File | What it does |
|---|---|
| `src/creatures/species.js` | `FORMS`: every creature with its element, stage, size and colors. `pose`: blends from one act to the next |
| `src/creatures/rig.js` | adds joints by itself when a creature is built: knees, ankles, elbows, chest and hips, bending wings, tails, ears and capes |
| `src/creatures/motion.js` | `animate`: feels how fast the body really moves and steps to that, so feet do not slide. Gaits, legs that reach for uneven ground (`st.ground`), breathing, looking about (`st.gaze`), springs for all that hangs |
| `src/creatures/acts.js` | attacks, spells, growls, falls, acts for battles and scenes (`ACTS`), small habits (`FIDGETS`) |
| `src/creatures/style.js` | one line for each of the 176: which attack, spell, growl, fall and habits are its own, and how it moves |
| `src/creatures/fit.js` | measured: how high each one lies, sits and sleeps |
| `src/creatures/forms/` | The creatures themselves |
| `src/creatures/sculpt.js`, `parts.js`, `pieces.js` | How shapes become one smooth body, the eyes and faces, and the material (fur, scales, stone, stars, glow) |
| `src/creatures/kit.js`, `sculpt-worker.js` | `requestKit(name)` sculpts in the background, `makeCreature(name, colors, kit)` gives one to place in a scene. `colors` makes variants |
| `src/engine/` | Lighter versions for small creatures on the screen, small helpers |
| `lib/` | three.js (MIT License) |
| `preview/studio.html` | A photo studio: `?n=emberkit,solaryx&v=0.55,2.6` shows creatures from several sides |

The names are those of the game in small letters. Their stories are in `../data/creature-texts.json`.
