// THE VOID: where the Anti-Grove holds nothing, it takes from whoever brings something. Off the way and outside the free lands everyone in the team loses health,
// the one who is out in the world most of all. The farther out, the faster. It never ends a journey: whoever is worn out makes room for the next, and in the end one wakes up in the Long Valley.
// In a fight it goes on as something of its own, beside burning and the like (battle.js: o.void)
import * as THREE from 'three';
import { V, clamp, step } from '../world/field.js';
import { WHAT } from '../powers.js';
const { max, min, ceil, random, exp } = Math, A = V(), EDGE = 2.5, SLOW = 1.5, MORE = 0.05, BENCH = 0.4; // share of the health per second in percent, how much more with every metre, and how much of it those feel who are not out
export function theVoid(w, save, game, H, { out, state, maxHp }) {
  const me = { k: 0, deep: 0 }, owed = new Map(); let show = 0, puff = 0, beat = 0, warned = null, ending = false;
  // A FRIEND OF LIGHT in front keeps the Void away: for twenty seconds, or until a seed of light fills it up again. On firm ground it comes back by itself. Anybody else gets a few seconds out of a seed
  const LONG = 20; me.light = 1; let shown = 0, said = false, loan = 0; const bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 22), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec3 n, v, q; void main() { q = position; vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; v = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 n, v, q; uniform float k, t; void main() { float f = 1.0 - abs(dot(normalize(n), normalize(v))); float s = 0.5 + 0.5 * sin(q.y * 7.0 + t * 2.0 + sin(q.x * 5.0 + t)); gl_FragColor = vec4(vec3(1.0, 0.82, 0.42) * (pow(f, 2.6) * 1.1 + 0.05 + 0.07 * s * f) * k, 1.0); }' })); bubble.visible = false; bubble.renderOrder = 4; w.scene.add(bubble); me.bubble = bubble;
  const bright = () => { const m = save.team[0]; return m?.hp > 0 && game.element(m) === 'light'; }; me.refill = () => { if (bright()) me.light = 1; else loan = 5; }; const shine = (on, dt) => { shown += ((on ? 1 : 0) - shown) * (1 - exp(-dt * 6)); bubble.visible = shown > 0.02; const u = bubble.material.uniforms; u.t.value = w.t; const left = bright() ? me.light : loan / 5; u.k.value = shown * (left < 0.25 ? 0.6 + 0.4 * Math.sin(w.t * 14) : 1); bubble.position.copy(w.m.p); bubble.scale.setScalar((0.9 + 0.6 * (w.me.high ?? 1)) * (0.75 + 0.25 * shown) * (0.72 + 0.28 * left)); };
  // how far out one is, 0 where it is safe
  me.on = () => out(w.m.p) > EDGE; me.rate = d => (d > EDGE ? (SLOW + MORE * (d - EDGE)) / 100 : 0);
  me.clear = () => { me.k = me.deep = 0; bubble.visible = false; shown = 0; me.light = 1; H.clock?.(0); owed.clear(); H.empty(0); };
  me.update = dt => {
    const quiet = w.busy || w.inFight || w.flying || w.held || game.stepping || ending || !w.live; if (quiet) { if (w.inFight || game.stepping) H.empty(0); if (!w.flying) bubble.visible = false; return; }
    const d = out(w.m.p), away = d > EDGE, lit = away && (bright() ? me.light > 0 : loan > 0), on = away && !lit, was = me.deep; me.deep = on ? d : 0; loan = max(0, loan - dt); if (!away) me.light = min(1, me.light + dt / 2.5); else if (bright()) { const l0 = me.light; me.light = max(0, me.light - dt / LONG); if (l0 > 0.25 && me.light <= 0.25) H.say('The light is fading. Find a seed of light, or go back.'); if (l0 > 0 && !me.light) w.sound?.play('miss'); if (!save.powers?.light) { (save.powers ??= {}).light = 1; game.store(); H.card(WHAT.light[1], WHAT.light[2]); } } const c = lit ? (bright() ? me.light : loan / 5) : 0; if (c || said) H.clock?.(c, c ? 'Light' : ''); said = !!c; shine(lit, dt); me.k += ((on ? clamp(0.4 + d / 80, 0, 1) : 0) - me.k) * (1 - exp(-dt * 2.4)); H.empty(me.k < 0.01 ? 0 : me.k);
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
