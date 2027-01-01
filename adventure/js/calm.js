// NOBODY SHIVERS BY ACCIDENT. Some small habits of the first game shake the head five to nine times a second. In a picture that is renewed 30 times a second that is no movement any more, it only looks like trembling.
// Here the same habits are done at a pace one can follow: about twice a second. The game's own files stay as they are
import { FIDGETS as F } from '../../game/creatures/src/creatures/acts.js';
const slower = { shakeoff: 0.45, headshake: 0.5, sniff: 0.3, fluff: 0.4, creak: 0.15, jolt: 0.22, scratchhead: 0.6, scratch: 0.5, preen: 0.7, flutter: 0.45 };
for (const n in slower) if (F[n] && !F[n].calm) { const [sec, f] = F[n], k = slower[n]; F[n] = Object.assign([sec, (ch, q, w, t, s, m) => f(ch, q, w, t * k, s, m)], { calm: true }); }
