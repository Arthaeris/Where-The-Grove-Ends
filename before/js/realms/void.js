// THE VOID: where the Anti-Grove holds nothing, it takes from whoever brings something. Off the way and outside the free lands everyone in the team loses health,
// the one who is out in the world most of all. The farther out, the faster. It never ends a journey: whoever is worn out makes room for the next, and in the end one wakes up in the Long Valley.
// In a fight it goes on as something of its own, beside burning and the like (battle.js: o.void)
import { V, clamp, step } from '../world/field.js';
const { max, min, ceil, random, exp } = Math, A = V(), EDGE = 2.5, SLOW = 1.5, MORE = 0.05, BENCH = 0.4; // share of the health per second in percent, how much more with every metre, and how much of it those feel who are not out
export function theVoid(w, save, game, H, { out, state, maxHp }) {
  const me = { k: 0, deep: 0 }, owed = new Map(); let show = 0, puff = 0, beat = 0, warned = null, ending = false;
  // how far out one is, 0 where it is safe
  me.on = () => out(w.m.p) > EDGE; me.rate = d => (d > EDGE ? (SLOW + MORE * (d - EDGE)) / 100 : 0);
  me.clear = () => { me.k = me.deep = 0; owed.clear(); H.empty(0); };
  me.update = dt => {
    const quiet = w.busy || w.inFight || w.flying || w.held || game.stepping || ending || !w.live; if (quiet) { if (w.inFight || game.stepping) H.empty(0); return; }
    const d = out(w.m.p), on = d > EDGE, was = me.deep; me.deep = d; me.k += ((on ? clamp(0.4 + d / 80, 0, 1) : 0) - me.k) * (1 - exp(-dt * 2.4)); H.empty(me.k < 0.01 ? 0 : me.k);
    if (!on) { if (was > EDGE) { let up = false; for (const m of save.team) if (!(m.hp > 0)) { m.hp = ceil(maxHp(m) * 0.1); up = true; } warned = null; owed.clear(); game.well(); game.store(); if (up) H.say('On firm ground everyone gets up again.'); } return; }
    if (!state.void) { state.void = true; game.store(); H.card('The Void', 'It eats away at your team. The farther out, the faster.'); w.sound?.play('roar', { rate: 0.5, gain: 0.35 }); }
    const share = me.rate(d) * dt; save.team.forEach((m, i) => { if (!(m.hp > 0)) return; const o = (owed.get(m) ?? 0) + maxHp(m) * share * (i ? BENCH : 1), n = Math.floor(o); owed.set(m, o - n); if (n) m.hp = max(0, m.hp - n); });
    if ((show -= dt) < 0) { show = 0.3; game.well(); } const lead = save.team[0], left = lead.hp / maxHp(lead);
    // what it looks like: something dark lifts off the body and drifts away
    if ((puff -= dt) < 0) { puff = 0.16 - 0.08 * me.k; A.copy(w.m.feet()).addScaledVector(w.m.up, 0.1 + random() * (w.me.high ?? 1)); A.x += (random() - 0.5) * 0.9; A.z += (random() - 0.5) * 0.9; w.fx.burst?.('sparkle', A, w.m.up, { n: 1, color: random() < 0.6 ? '#7b48ff' : '#2a1260', size: 1.5 }); }
    if ((beat -= dt) < 0) { beat = left < 0.3 ? 0.9 : 2.2; w.sound?.play('tap', { rate: 0.42, gain: 0.3 + 0.3 * step(0.6, 0.1, left) }); }
    if (left > 0 && left < 0.3 && warned !== lead) { warned = lead; H.say(`${lead.n} cannot take much more of this.`); }
    if (!(lead.hp > 0)) { const next = save.team.find(m => m.hp > 0); if (next) { if (game.swapTo(next, true)) H.say(`${lead.n} is worn out. ${next.n} goes on.`); } else { ending = true; me.clear(); game.home('The Void took all your strength. By the warm spring it came back.').finally(() => { ending = false; }); } }
  };
  return me;
}
