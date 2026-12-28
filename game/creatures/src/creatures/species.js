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
import { TAU } from '../engine/util.js';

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

// ----- motion: one animator for all forms, by body plan, plus per-part touches -----
// st: { t, moving (0..1), phase, sleep (0..1), happy (0..1), lookYaw, lookPitch, blink (0..1), eyes }
// Body plans: hop, quad, biped, waddle, slide, fly (flap 'y' for moths, 'z' for birds and bats), float, serpent, bug.
const SIDES = [['L', -1], ['R', 1]];
const MIDLEGS = [['legML', -1], ['legMR', 1], ['leg2L', -1], ['leg2R', 1], ['leg3L', 1], ['leg3R', -1]];
// what a creature acts out on top of its ordinary motion. st.pose = { name: strength 0..1 }, st.pt = seconds since the pose began.
// moods (befriend.js): wait · play · snack · sing, and yes / no when you got it right or wrong;
// battle (battle.js): wind (gathering itself) · lunge · hit · roll · down · cast
// ease into one of them (null: back to ordinary)
export function pose(st, name, dt, rate = 7) {
  if (!st.pose) { if (!name) return; st.pose = {}; } if (st.posing !== name) { st.posing = name; st.pt = 0; } else st.pt += dt; let any = false; const k = 1 - Math.exp(-rate * dt);
  if (name && st.pose[name] === undefined) st.pose[name] = 0; for (const n in st.pose) { const v = st.pose[n] + ((n === name ? 1 : 0) - st.pose[n]) * k; if (n !== name && v < 0.01) delete st.pose[n]; else { st.pose[n] = v; any = true; } } if (!any) st.pose = null;
}
const EASY = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
function act(form, B, st) {
  const P = st.pose, t = st.t, b = B.body, H = B.head, h = st.tall || 1, air = form.plan === 'fly' || form.plan === 'float' || form.plan === 'serpent'; let lids = 0;
  const front = (r) => { for (const n of ['legFL', 'legFR', 'armL', 'armR']) if (B[n]) B[n].rotation.x += r; }, back = (r) => { for (const n of ['legBL', 'legBR']) if (B[n]) B[n].rotation.x += r; };
  const ears = (r) => { for (const [s, g] of SIDES) for (const n of ['ear', 'leaf', 'ant']) if (B[n + s]) { B[n + s].rotation.x -= r; B[n + s].rotation.z += g * r * 0.35; } }, head = (x, y = 0, z = 0) => { if (H) { H.rotation.x += x; H.rotation.y += y; H.rotation.z += z; } else { b.rotation.x += x * 0.5; b.rotation.y += y * 0.5; b.rotation.z += z * 0.6; } };
  const tail = (x, y = 0) => { for (const n of ['tail', 'tailM']) if (B[n]) { B[n].rotation.x += x; B[n].rotation.y += y; } };
  let k;
  if ((k = P.wait)) {   // pressed low, leaning away, trembling; half a step forward, half a step back, and a look over the shoulder
    const c = t * 0.9 % 4, step = c < 1 ? Math.sin(c * Math.PI) : 0, away = c > 2 && c < 3.2 ? Math.sin((c - 2) / 1.2 * Math.PI) : 0;
    b.position.y -= (air ? 0.12 : 0.05) * h * k; b.scale.y *= 1 - 0.13 * k; b.scale.x *= 1 + 0.05 * k; b.position.z += (step * 0.16 - 0.1) * h * k; b.position.x += Math.sin(t * 38) * 0.007 * h * k; b.rotation.x -= 0.1 * k; front(-0.22 * k); back(0.12 * k); if (B.legFL) B.legFL.rotation.x -= step * 0.7 * k; ears(1.0 * k); tail(0.5 * k); head(0.2 * k, away * 0.95 * k);
  }
  if ((k = P.play)) {   // the bow: front down, back end up and wagging; then a jump for joy
    const c = t * 0.62 % 2, j = c > 1.45 ? Math.sin((c - 1.45) / 0.55 * Math.PI) : 0, w = (1 - j) * k, wag = Math.sin(t * 15);
    b.rotation.x += 0.46 * w; b.position.y += (j * 0.42 - 0.02 * w) * h * k; b.rotation.y += (wag * 0.13 * w) + j * 0.5 * k * Math.sin(Math.floor(t * 0.31) * 9 + 1); front(-1.15 * w + j * 0.7 * k); back(-0.3 * w - j * 0.7 * k); head(-0.42 * w, wag * 0.06 * k, wag * 0.09 * k); ears(-0.35 * k); tail(-0.55 * k, wag * 0.6 * k); if (air) b.rotation.z += Math.sin(t * 5) * 0.4 * k;
    for (const [s, g] of SIDES) if (B['arm' + s]) B['arm' + s].rotation.z += g * (0.5 + 0.3 * Math.sin(t * 12)) * k;
  }
  if ((k = P.snack)) {  // stretching forward and sniffing; then sitting up and looking somewhere else, very innocent
    const c = t * 0.5 % 2, s = c < 1.3 ? EASY(Math.min(c * 5, (1.3 - c) * 5)) : 0, up = 1 - s, sn = Math.sin(t * 17) * s;
    b.position.z += 0.2 * s * h * k; b.rotation.x += (0.15 * s - 0.05 * up) * k; b.scale.z *= 1 + 0.06 * s * k; head((0.38 * s + sn * 0.09 - 0.22 * up) * k, (up * 0.6 + s * Math.sin(t * 2.6) * 0.28) * k, up * 0.16 * k); ears(-0.3 * s * k); tail(-0.2 * k, Math.sin(t * 7) * 0.25 * k); back(0.18 * s * k);
    if (up > 0.5) b.scale.multiplyScalar(1 + Math.max(0, Math.sin(t * 20)) * 0.02 * k);   // the stomach
  }
  if ((k = P.sing)) {   // swaying, the head sinks and jerks up again, eyes nearly shut
    const c = t * 0.42 % 1, nod = c < 0.8 ? c / 0.8 : 1 - (c - 0.8) / 0.2, sw = Math.sin(t * 1.5);
    b.rotation.z += sw * 0.2 * k; b.position.x += sw * 0.08 * h * k; b.scale.y *= 1 - 0.05 * k; b.rotation.x += 0.04 * k; head(nod * 0.62 * k, 0, sw * 0.16 * k); ears(0.35 * nod * k); tail(0.35 * k); lids = Math.max(lids, k * (0.45 + nod * 0.55));
  }
  if ((k = P.yes)) { const j = Math.abs(Math.sin(st.pt * 6.2)); b.position.y += j * 0.4 * h * k; b.rotation.y += EASY(st.pt / 0.75) * TAU * k; b.scale.y *= 1 + (j - 0.4) * 0.14 * k; front(-0.7 * j * k); back(0.7 * j * k); ears(-0.4 * k); }
  if ((k = P.no)) { b.position.z -= 0.14 * h * k; b.rotation.x -= 0.07 * k; head(0.06 * k, Math.sin(st.pt * 13) * 0.5 * k * EASY(1.5 - st.pt), 0.3 * k * EASY(st.pt - 0.9)); ears(0.6 * k); }
  // battle
  if ((k = P.wind)) { b.position.z -= 0.24 * h * k; b.position.y -= (air ? 0 : 0.05 * h) * k; b.scale.y *= 1 - 0.16 * k; b.scale.z *= 1 - 0.06 * k; b.rotation.x -= 0.16 * k; b.position.x += Math.sin(t * 46) * 0.012 * h * k; front(-0.35 * k); ears(0.8 * k); head(0.2 * k); }
  if ((k = P.lunge)) { b.position.z += 0.3 * h * k; b.position.y += 0.1 * h * k; b.rotation.x += 0.24 * k; b.scale.z *= 1 + 0.2 * k; b.scale.y *= 1 - 0.08 * k; front(-1.1 * k); back(0.9 * k); ears(0.7 * k); head(-0.2 * k); }
  if ((k = P.hit)) { b.position.z -= 0.24 * h * k; b.rotation.x -= 0.34 * k; b.rotation.z += 0.2 * k * (Math.floor(t * 3) % 2 ? 1 : -1); b.scale.y *= 1 - 0.14 * k; b.scale.x *= 1 + 0.1 * k; head(-0.4 * k); lids = Math.max(lids, k); }
  if ((k = P.roll)) { const a = EASY(st.pt / 0.34); b.position.y += Math.sin(a * Math.PI) * 0.36 * h * k; b.rotation.z += a * TAU * (st.side || 1) * k; b.scale.multiplyScalar(1 - 0.12 * Math.sin(a * Math.PI) * k); }
  if ((k = P.cast)) { b.position.y += (0.14 + Math.sin(t * 24) * 0.012) * h * k; b.rotation.x -= 0.26 * k; front(-0.9 * k); head(-0.32 * k); ears(-0.4 * k); b.scale.multiplyScalar(1 + 0.07 * k); }
  if ((k = P.down)) { b.rotation.z += 1.28 * k; b.position.y -= (air ? 0.55 * (b.userData.rest.y || 0) : 0.04 * h) * k; b.position.x += 0.12 * h * k; head(0.3 * k); ears(0.5 * k); tail(0.4 * k); lids = Math.max(lids, k); }
  st.lids = lids;
}
export function animate(form, B, st) {
  const t = st.t, mv = st.moving, ph = st.phase, sl = st.sleep, hp = st.happy;
  // where the tail and the wings are in their swing. Each goes on from where it was, so that a change of mood or pace changes only the speed
  // (Project Wonder has t * speed here: then every change makes them race, the more the longer the creature lives)
  const gone = Math.min(0.1, Math.max(0, t - (st.seen ?? t))); st.seen = t; st.wag = (st.wag ?? t * 2.2) + gone * (2.2 + hp * 3.6) * (1 - sl * 0.5); st.beat = (st.beat ?? 0) + gone * ((form.flap === 'z' ? (form.glide ? 7 : 13) : sl > 0.5 ? 1 : 9) + mv * 3);
  const body = B.body;
  for (const b of Object.values(B)) { b.rotation.set(0, 0, 0); b.scale.setScalar(1); b.position.copy(b.userData.rest); }
  const breathe = Math.sin(t * (sl > 0.5 ? 1.4 : 2.4)) * (0.012 + sl * 0.01);
  body.scale.set(1 + breathe, 1 - breathe, 1 + breathe);
  const plan = form.plan;
  if (plan === 'hop') {
    const hop = Math.abs(Math.sin(ph)) * mv;
    body.position.y += hop * 0.16 + hp * Math.abs(Math.sin(t * 9)) * 0.08;
    const squash = (1 - Math.abs(Math.sin(ph))) * mv * 0.08;
    body.scale.y *= 1 - squash; body.scale.x *= 1 + squash * 0.6; body.scale.z *= 1 + squash * 0.6;
    for (const [s, sg] of SIDES) {
      if (B['arm' + s]) B['arm' + s].rotation.z = sg * (0.2 + Math.sin(ph * 2) * 0.35 * mv + hp * Math.sin(t * 12) * 0.5);
      if (B['foot' + s]) B['foot' + s].rotation.x = Math.sin(ph * 2 + (sg > 0 ? 0 : Math.PI)) * 0.3 * mv;
    }
  } else if (plan === 'quad') {
    const sw = 0.55 * mv;
    for (const [n, k] of MIDLEGS) if (B[n]) B[n].rotation.x = k * Math.sin(ph) * sw;   // six and eight legs
    if (B.legFL) { B.legFL.rotation.x = Math.sin(ph) * sw; B.legBR.rotation.x = Math.sin(ph) * sw; B.legFR.rotation.x = -Math.sin(ph) * sw; B.legBL.rotation.x = -Math.sin(ph) * sw; }
    body.position.y += Math.abs(Math.cos(ph)) * 0.03 * mv * (form.stage > 1 ? 1.6 : 1) + hp * Math.abs(Math.sin(t * 8)) * 0.05;
    body.rotation.x = Math.sin(ph * 2) * 0.03 * mv;
  } else if (plan === 'biped') {
    const sw = 0.6 * mv;
    for (const [s, sg] of SIDES) {
      const k = Math.sin(ph + (sg > 0 ? 0 : Math.PI));
      if (B['leg' + s]) B['leg' + s].rotation.x = k * sw;
      if (B['arm' + s]) { B['arm' + s].rotation.x = -k * sw * 0.8; B['arm' + s].rotation.z = sg * (0.1 + hp * (0.6 + Math.sin(t * 12) * 0.4)); }
    }
    body.position.y += Math.abs(Math.cos(ph)) * 0.04 * mv + hp * Math.abs(Math.sin(t * 8)) * 0.06;
    body.rotation.z = Math.sin(ph) * 0.04 * mv;
    body.rotation.x = 0.12 * mv * (form.speed > 3 ? 1.5 : 0.5);
  } else if (plan === 'waddle') {
    body.rotation.z = Math.sin(ph) * 0.12 * mv + hp * Math.sin(t * 10) * 0.08;
    body.position.y += Math.abs(Math.sin(ph)) * 0.03 * mv;
    for (const [s, sg] of SIDES) {
      if (B['finF' + s]) B['finF' + s].rotation.z = sg * (Math.sin(ph + (sg > 0 ? 0 : Math.PI)) * 0.4 * mv + Math.sin(t * 2) * 0.08 + hp * Math.sin(t * 14) * 0.4);
      if (B['finB' + s]) B['finB' + s].rotation.y = sg * Math.sin(ph) * 0.3 * mv;
    }
  } else if (plan === 'slide') {
    // a slug's crawl: the body stretches and gathers
    const k = Math.sin(ph) * 0.07 * mv;
    body.scale.z *= 1 + k; body.scale.y *= 1 - k * 0.6;
    body.position.y += hp * Math.abs(Math.sin(t * 7)) * 0.03;
    if (B.tail) B.tail.rotation.y = Math.sin(ph * 0.5 + t) * 0.1;
  } else if (plan === 'fly') {
    body.position.y += Math.sin(t * 2) * 0.08 * (1 - sl) - sl * (body.userData.rest.y - 0.3 - (form.flap === 'z' ? 0.1 : 0));
    if (form.flap === 'z') {
      // birds and bats: wings beat up and down; gliders hold them out between beats
      const beat = Math.sin(st.beat);
      const glide = form.glide ? Math.max(0, Math.sin(t * 0.9)) * (1 - mv * 0.6) : 0;
      let f = beat * (0.55 - glide * 0.45) + 0.1;
      f = f * (1 - sl) - sl * 1.1;
      for (const [s, sg] of SIDES) {
        if (B['wing' + s]) { B['wing' + s].rotation.z = -sg * f; B['wing' + s].rotation.y = sg * sl * 0.5; }
        if (B['wing' + s + '2']) B['wing' + s + '2'].rotation.z = -sg * (Math.sin(st.beat - 0.6) * 0.3 * (1 - glide) * (1 - sl) - sl * 0.6);
      }
      body.rotation.x = 0.2 * mv;
    } else {
      const flap = sl > 0.5 ? 0.1 : 0.45 + mv * 0.25;
      const f = Math.sin(st.beat) * flap + (sl > 0.5 ? 0.9 : 0.2);
      if (B.wingL) { B.wingL.rotation.y = f; B.wingR.rotation.y = -f; }
      if (B.wingL2) { B.wingL2.rotation.y = f * 0.8; B.wingR2.rotation.y = -f * 0.8; }
      if (B.streamL) { B.streamL.rotation.x = Math.sin(t * 3) * 0.2; B.streamR.rotation.x = Math.sin(t * 3 + 1) * 0.2; }
      body.rotation.x = 0.15 * mv;
    }
  } else if (plan === 'float' || plan === 'serpent') {
    // drifting just above the ground; settles down to sleep
    const hov = form.hover || 0.2;
    body.position.y += Math.sin(t * 1.6) * 0.05 * (1 - sl) - sl * hov * 0.85 + hp * Math.abs(Math.sin(t * 6)) * 0.06;
    body.rotation.x = 0.1 * mv;
    body.rotation.z = Math.sin(t * 0.9) * 0.04;
    if (B.bell) { const p = Math.sin(t * 2.2) * 0.05 * (1 - sl * 0.5); B.bell.scale.set(1 + p, 1 - p, 1 + p); }
    for (let i = 0; i < 8; i++) { const tb = B['t' + i]; if (!tb) break; tb.rotation.x = Math.sin(t * 1.8 + i * 1.1) * 0.22 + mv * 0.35; tb.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.15; }
    for (const [s, sg] of SIDES) if (B['wing' + s]) B['wing' + s].rotation.y = sg * (Math.sin(t * 1.4) * 0.05 + mv * 0.25 + hp * 0.3);
    if (plan === 'serpent') {
      const amp = 0.18 + mv * 0.12;
      for (let i = 1; i < 8; i++) { const sb = B['seg' + i]; if (!sb) break; sb.rotation.y = Math.sin(t * 1.8 - i * 0.9) * amp; sb.rotation.x = Math.sin(t * 1.3 - i * 0.8) * 0.08; }
      body.rotation.y = Math.sin(t * 1.8 + 0.9) * amp * 0.5;
    }
  } else if (plan === 'bug') {
    body.rotation.y = Math.sin(ph * 4) * 0.12 * mv;
    body.position.y += Math.abs(Math.sin(ph * 6)) * 0.008 * mv;
  }
  // head: looks at things, nods off when sleepy
  if (B.head) {
    B.head.rotation.y = st.lookYaw * (B.neck ? 0.5 : 1);
    B.head.rotation.x = st.lookPitch + sl * 0.35;
    B.head.rotation.z = Math.sin(t * 0.9) * 0.04 + hp * Math.sin(t * 7) * 0.12;
  }
  if (B.neck) { B.neck.rotation.y = st.lookYaw * 0.5; B.neck.rotation.x = sl * 0.4; }
  if (!B.head) body.rotation.y += st.lookYaw * 0.5;
  if (plan !== 'fly' && plan !== 'float' && plan !== 'serpent' && sl > 0) { body.position.y -= sl * 0.04; body.scale.y *= 1 - sl * 0.06; }
  // ears twitch, wings flutter, frills sway, antennae bounce, eye stalks wander
  for (const [s, sg] of SIDES) {
    const ear = B['ear' + s];
    if (ear) { const tw = Math.max(0, Math.sin(t * 1.7 + sg * 2) - 0.92) * 6; ear.rotation.z = sg * (-tw * 0.3 + sl * 0.3); ear.rotation.x = -mv * 0.15; }
    if (B['leaf' + s]) B['leaf' + s].rotation.z = sg * (Math.sin(t * 1.5 + sg) * 0.15 - sl * 0.6);
    if (B['frill' + s]) B['frill' + s].rotation.z = sg * (Math.sin(t * 2.4 + sg) * 0.1 + hp * 0.25);
    if (plan !== 'fly' && plan !== 'float' && plan !== 'serpent' && B['wing' + s]) B['wing' + s].rotation.z = -sg * (Math.max(0, Math.sin(t * 16)) * (hp * 0.9 + mv * 0.4) - sl * 0.1);
    if (B['ant' + s]) { B['ant' + s].rotation.z = sg * Math.sin(t * 5 + sg) * 0.12 + Math.sin(ph * 2) * 0.15 * mv; B['ant' + s].rotation.x = Math.sin(t * 3.3 + sg) * 0.1 - hp * 0.3; }
    if (B['stalk' + s]) { B['stalk' + s].rotation.x = Math.sin(t * 1.1 + sg) * 0.15 + sl * 0.7; B['stalk' + s].rotation.z = sg * Math.sin(t * 0.7 + sg * 2) * 0.15; }
  }
  const wag = Math.sin(st.wag) * (0.22 + hp * 0.16) * (1 - sl * 0.8);
  if (B.tail) { B.tail.rotation.y = wag * (plan === 'slide' ? 0.3 : 1); B.tail.rotation.x = -mv * 0.15 + sl * 0.3; }
  if (B.tail2) B.tail2.rotation.y = wag * 0.6;
  if (B.tail3) B.tail3.rotation.y = wag * 0.5;
  for (const n of ['L', 'M', 'R']) if (B['tail' + n]) { B['tail' + n].rotation.y = Math.sin(t * 2.4 + n.charCodeAt(0)) * 0.18; B['tail' + n].rotation.x = Math.sin(t * 1.7 + n.charCodeAt(0)) * 0.06; }
  for (const n of ['flame', 'flameL', 'flameM', 'flameR', 'collar']) {
    const f = B[n]; if (!f) continue;
    const k = 1 + Math.sin(t * 13 + n.length) * 0.08 + Math.sin(t * 7.3 + n.length * 2) * 0.06;
    f.scale.set(k * (1 - sl * 0.3), (2 - k) * (1 - sl * 0.4) + hp * 0.25, k * (1 - sl * 0.3));
    if (n !== 'collar') f.rotation.z = Math.sin(t * 5 + n.length) * 0.08;
  }
  if (B.halo) { const k = 1 + Math.sin(t * 2) * 0.03 + hp * 0.08; B.halo.scale.set(k, k, 1); B.halo.rotation.z = Math.sin(t * 0.5) * 0.15; }
  if (B.tuft) B.tuft.rotation.z = Math.sin(t * 2.2) * 0.12;
  if (B.gem) B.gem.rotation.z = Math.sin(t * 0.8) * 0.04;
  if (B.bubble) { const k = 0.5 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.4)); B.bubble.scale.setScalar(k * (1 - hp)); }
  if (B.sprout) B.sprout.rotation.z = Math.sin(t * 1.3) * 0.08;
  if (B.crown) B.crown.rotation.z = Math.sin(t * 1.3) * 0.06;
  if (B.tree) { B.tree.rotation.z = Math.sin(t * 0.8) * 0.03; B.tree.rotation.x = Math.sin(t * 0.6) * 0.02; }
  // parts that move by themselves: mo is one move or a list of [axis 'x'|'y'|'z' (turn) or 'px'|'py'|'pz' (shift) or 's' (swell) or 'spin', size, speed, phase, extra when moving]
  for (const n in B) {
    const mo = B[n].userData.mo; if (!mo) continue;
    for (const [ax, amp, sp = 1.5, ph0 = 0, ex = 0] of (Array.isArray(mo[0]) ? mo : [mo])) {
      const v = Math.sin(t * sp + ph0) * amp * (1 - sl * 0.6) + ex * mv;
      if (ax === 'spin') B[n].rotation.z += t * amp; else if (ax === 'spinY') B[n].rotation.y += t * amp; else if (ax === 's') B[n].scale.addScalar(v); else if (ax[0] === 'p') B[n].position[ax[1]] += v; else B[n].rotation[ax] += v;
    }
  }
  if (st.pose) act(form, B, st); else st.lids = 0;
  // eyes: blink, and close when asleep or beaming
  for (const e of st.eyes) e.scale.y = Math.max(0.08, (e.userData.restScale ?? 1) * (1 - st.blink) * (1 - sl * 0.92) * (hp > 0.5 ? 0.55 : 1) * (1 - (st.lids || 0) * 0.75));
}
