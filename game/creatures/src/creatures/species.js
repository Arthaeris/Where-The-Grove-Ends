/* Project Wonder — creatures/species.js
   Every creature form, described as soft shapes (see sculpt.js), plus what it is: element, stage, what it
   evolves into, where it lives, when it is awake, how it moves. Sizes are in world units; the player is
   about 1.4 tall. Positions: +z is where the creature faces, y is up, the ground is at y = 0.
   Each line should change shape as it evolves, not just grow: a new body plan, a new silhouette, a new face.

   Lines (stage 1 → 2 → 3):
     nature   Mossling → Mossprig → Elderbloom      blob sprout → walking sprite → bear with a tree
     fire     Emberkit → Cindervix → Solaryx        fox kit → fox with a flame collar → sun fox with a halo
     water    Puddlepip → Brookfin → Tidecrest      axolotl → upright newt with a hood → sea-dragon
     earth    Pebbluff → Cragwool                   fluffy lamb → stone-armoured ram
     light    Glimmoth → Lunarwing                  fluffy moth → moth with crescent wings
     air      Whiffle → Galecrest                   cloud chick → swift with blade wings
     spark    Zibble → Boltwhip                     round gecko → bipedal runner with a whip tail
     frost    Flurribun → Rimehorn                  snow bunny → shaggy tusked giant
     dusk     Hoolet → Nightveil                    owlet → cloaked owl that glides
     crystal  Prismite → Geodome                    slug with a crystal → snail carrying a geode
     spore    Puffcap → Veilshroom                  mushroom kid → floating jelly-mushroom
     dream    Dozling → Reverine                    sleepy plush comet → cloud serpent
     echo     Squeakit → Resonyx                    fuzzy bat → bat with gramophone ears
   Critters (display only): Dotbug */
import { ell, cap, both } from './sculpt.js';

import { FORMS as FIRST } from './forms/first.js';
import { FORMS as NATURE } from './forms/nature.js';
import { FORMS as FIRE } from './forms/fire.js';
import { FORMS as WATER } from './forms/water.js';
import { FORMS as EARTH } from './forms/earth.js';
import { FORMS as AIR } from './forms/air.js';
import { FORMS as SPARK } from './forms/spark.js';
import { FORMS as FROST } from './forms/frost.js';
import { FORMS as LIGHT } from './forms/light.js';
import { FORMS as DUSK } from './forms/dusk.js';
import { FORMS as CRYSTAL } from './forms/crystal.js';
import { FORMS as SPORE } from './forms/spore.js';
import { FORMS as DREAM } from './forms/dream.js';
import { FORMS as ECHO } from './forms/echo.js';
import { FORMS as WONDER } from './forms/wonder.js';
import { eyes } from './parts.js';

export const FORMS = {
  // ---------------- critters ----------------
  dotbug: {
    element: 'critter', stage: 0, plan: 'bug', speed: 0.5, critter: true, habitat: ['grass', 'meadow', 'plot', 'forest'], awake: 'day',
    colors: { shell: '#e8484f', spots: '#2a2030', head: '#2a2030' },
    build: (C) => ({
      step: 0.01,
      bones: { body: { p: [0, 0.08, 0] }, head: { p: [0, 0.08, 0.1], parent: 'body' } },
      prims: [
        ell(C.shell, 0, 0.09, 0, 0.11, 0.08, 0.13, { b: 'body' }),
        cap(C.spots, [0, 0.17, 0.08], [0, 0.17, -0.13], 0.008, 0.008, { paint: 1, soft: 0.004 }),
        [[0.05, 0.04], [-0.05, 0.04], [0.06, -0.05], [-0.06, -0.05]].map(([x, z]) => ell(C.spots, x, 0.16, z, 0.03, 0.04, 0.03, { paint: 1, soft: 0.005 })),
        ell(C.head, 0, 0.08, 0.12, 0.06, 0.05, 0.05, { b: 'head', k: 0.02 }),
        both((s) => cap(C.head, [s * 0.02, 0.12, 0.14], [s * 0.05, 0.19, 0.18], 0.008, 0.006, { b: 'head', k: 0.008 })),
      ],
      decals: eyes('head', [0, 0.09, 0.12], 0.6, 0.1, 0.02, { c: '#ffffff', iris: '#231a2e' }),
    }),
  },
};

// the roster lives in forms/: the first lines in first.js, then one file for each element
Object.assign(FORMS, FIRST, NATURE, FIRE, WATER, EARTH, AIR, SPARK, FROST, LIGHT, DUSK, CRYSTAL, SPORE, DREAM, ECHO, WONDER);

export const FAMILIES = [
  ['mossling', 'mossprig', 'elderbloom'],
  ['emberkit', 'cindervix', 'solaryx'],
  ['puddlepip', 'brookfin', 'tidecrest'],
  ['pebbluff', 'cragwool'],
  ['glimmoth', 'lunarwing'],
  ['whiffle', 'galecrest'],
  ['zibble', 'boltwhip'],
  ['flurribun', 'rimehorn'],
  ['hoolet', 'nightveil'],
  ['prismite', 'geodome'],
  ['puffcap', 'veilshroom'],
  ['dozling', 'reverine'],
  ['squeakit', 'resonyx'],
];

// ----- motion -----
// st: { t, moving (0..1), phase, sleep (0..1), happy (0..1), lookYaw, lookPitch, blink (0..1), eyes } and more, see motion.js: how everybody moves (motion.js),
// what they act out (acts.js) and what is special about each one (style.js). Body plans: hop, quad, biped, waddle, slide, fly, float, serpent, bug.
// st.pose = { name: strength 0..1 }, st.pt = seconds since the pose began. Names (acts.js, ACTS):
// moods wait play snack sing yes no · battle wind lunge bite claw slam cast growl buff guard heal hit roll down
// scenes nod shake sit lie bow cheer laugh sad cry gasp look point sneak shiver dance angry love carry
export { animate } from './motion.js';
export { NAMES as STYLED } from './style.js';
// ease into one of them (null: back to ordinary)
export function pose(st, name, dt, rate = 7) {
  if (!st.pose) { if (!name) return; st.pose = {}; } if (st.posing !== name) { st.posing = name; st.pt = 0; } else st.pt += dt; let any = false; const k = 1 - Math.exp(-rate * dt);
  if (name && st.pose[name] === undefined) st.pose[name] = 0; for (const n in st.pose) { const v = st.pose[n] + ((n === name ? 1 : 0) - st.pose[n]) * k; if (n !== name && v < 0.01) delete st.pose[n]; else { st.pose[n] = v; any = true; } } if (!any) st.pose = null;
}
