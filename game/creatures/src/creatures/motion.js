/* creatures/motion.js — HOW EVERYBODY MOVES.
   Every picture is put together in the same order:
     1. sense     how fast the creature really goes, turns, brakes, falls (from its place in the world: feet do not slide)
     2. ordinary  breathing, looking about, shifting its weight; walking, hopping, crawling, swimming, flying, each by its body
     3. fidgets   now and then something of its own: a scratch, a yawn, a stretch (style.js says who does what)
     4. acts      what it is told to do: st.pose (attack, growl, faint, nod, sit ...: acts.js)
     5. solve     all wishes are written on one sheet (ch), and the skeleton follows: trunk, legs that reach for the ground (also uneven ground), arms
     6. swing     whatever hangs follows on springs: tails, ears, capes, tentacles
   st: { t, moving, phase, sleep, happy, lookYaw, lookPitch, blink, eyes, pose, pt } as ever, and if one likes:
     st.v         speed in creature heights a second, for pictures that stand still     st.air   true while it is off the ground
     st.gaze      true: it looks where it wants to (otherwise lookYaw and lookPitch)      st.ground(x, z)  how high the ground is there, in its own space
     st.calm      true: no fidgets (scenes)                                              st.do    a fidget to do now, by name */
import * as THREE from '../../lib/three.min.js?v=0.186.0';
import { styleOf } from './style.js';
import { ACTS, FIDGETS } from './acts.js';
import { FIT } from './fit.js';
const { sin, cos, abs, min, max, PI, exp, sqrt, hypot, sign, floor, random } = Math, TAU = PI * 2, Vec = THREE.Vector3, Quat = THREE.Quaternion;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, frac = (x) => x - floor(x), damp = (r, dt) => 1 - exp(-r * dt);
const A = new Vec(), C = new Vec(), D = new Vec(), E = new Vec(), F = new Vec(), K = new Vec(), N = new Vec(), Q = new Quat(), Q1 = new Quat(), Q2 = new Quat(), Q3 = new Quat(), EU = new THREE.Euler(), MI = new THREE.Matrix4(), MD = new THREE.Matrix4();
// a soft wander between -1 and 1 that never repeats
const drift = (t, s) => sin(t + s) * 0.6 + sin(t * 0.61 + s * 2.3) * 0.4;

// ---------- WHO IS WHO: found out once for each creature
const SWING = { tail: [15, 0.3, 0.95], ear: [18, 0.26, 0.85], ant: [20, 0.16, 0.8], tuft: [19, 0.22, 0.5], cloth: [11, 0.4, 1.1], tent: [8.5, 0.42, 1.1], body: [13, 0.5, 0.35], fin: [14, 0.45, 0.5], trunk: [12, 0.35, 0.8], load: [17, 0.2, 0.16], wing: [20, 0.5, 0.5], hand: [18, 0.4, 0.4] };
const LOAD = /^(tree|shell|shrine|roof|cairn|gong|pipes|cap|husk|crown|hat|um|clav|drum|drums|bell|hold|lid|loom|gem|brolly|palm|ship|bud|censer|lyre|orbit|sailT)$/;
function setup(form, name, B, st, root) {
  const rig = root.userData.rig ?? { h: st.tall || 1, legs: [], feet: [], chains: [], arms: [], wings: [], box: [0, 1, -0.5, 0.5, 0.4] }, S = styleOf(name, form, rig), m = { rig, S, form, fit: FIT[name], h: rig.h, t: st.t, go: 0, run: 0, v: 0, vx: 0, vu: 0, w: 0, af: 0, ax: 0, ph: random(), fly: random() * TAU, seed: random() * 100, air: 0, look: [0, 0, 0], want: [0, 0], next: 0, idle: 0, rest: 2 + random() * 5, fid: null, breath: random() * TAU, old: new THREE.Matrix4(), has: false, side: 1 };
  // parents before children
  const list = [], walk = (b) => { list.push(b); for (const c of b.children) if (c.isBone) walk(c); }; walk(B.root); m.list = list; for (const b of list) { b.userData.wq = new Quat(); b.userData.wp = new Vec(); b.userData.ws = 1; b.userData.job = null; }
  m.legs = rig.legs.map((l) => { const b = B[l.n], k = B[l.n + '_k'], a = B[l.n + '_a'], up = new Vec(...l.knee).sub(new Vec(...l.hip)), lo = new Vec(...l.ank).sub(new Vec(...l.knee)), all = up.clone().add(lo), off = up.clone().addScaledVector(all, -up.dot(all) / all.lengthSq()), L = { ...l, b, k, a, up, lo, la: up.length(), lb: lo.length(), hipV: new Vec(...l.hip), ankV: new Vec(...l.ank), pole: off.length() > l.len * 0.07 ? off.normalize() : new Vec(0, 0, l.kind === 'B' ? -1 : (S.knee ?? 1)), want: new Vec(), off: new Vec(), pitch: 0, roll: 0, free: 0, lift: 0, h: 0, was: new Vec() }; b.userData.job = { leg: L }; k.userData.job = a.userData.job = 0; return L; });
  m.feet = rig.feet.map((f) => { const L = { ...f, b: B[f.n], restV: new Vec(...f.p), off: new Vec(), pitch: 0, free: 0 }; L.b.userData.job = { foot: L }; return L; });
  m.arms = rig.arms.map((a) => ({ ...a, b: B[a.n], k: B[a.n + '_k'], a: B[a.n + '_a'], down: a.tip[1] < a.from[1] - a.len * 0.25 })); m.wings = rig.wings.map((w) => ({ ...w, bones: w.parts.map((p) => B[p]), rest: Math.atan2(w.tip[1] - w.from[1], max(0.01, (w.tip[0] - w.from[0]) * w.side)) }));
  const swing = (b, tip, kind, soft, last) => { if (!b || b.userData.job) return; const g = SWING[kind], d = tip.clone(), len = d.length(); if (len < 0.004) return; const w = g[0] * (1.12 - soft * 0.3) / m.h ** 0.22; b.userData.job = { swing: { b, dir: d.divideScalar(len), len, k: w * w, c: 2 * g[1] * w, air: kind === 'wing' || kind === 'fin' || kind === 'load' ? 0.22 : 0.62, most: g[2] * (0.6 + soft * 0.7) * (S.loose ?? 1), x: new Vec(), v: new Vec(), on: false, last } }; };
  m.chains = rig.chains.map((c) => { const bones = c.parts.map((p) => B[p]); bones.forEach((b, i) => { const kid = bones[i + 1] ?? b.children.find((q) => q.isBone && !/^eye/.test(q.name)), tip = kid && kid.position.length() > c.len * 0.12 / c.parts.length ? kid.position.clone() : new Vec(...c.tip).sub(b.userData.at ?? new Vec()); swing(b, tip, c.kind, c.soft, !bones[i + 1]); }); return { ...c, bones }; });
  for (const w of m.wings) w.bones.slice(1).forEach((b, i) => { const kid = w.bones[i + 2]; swing(b, kid ? kid.position.clone() : new Vec(...w.tip).sub(b.userData.at), 'wing', 0.4); });
  for (const b of list) if (LOAD.test(b.name) && !b.userData.job) swing(b, new Vec(0, m.h * 0.3, 0), 'load', 0.2);
  // the chain of the tail, of the whole serpent, and so on
  const chain = (n) => { const l = []; let b = B[n]; while (b) { l.push(b); b = b.children.find((q) => q.isBone && q.name.replace(/[_\d]+$/, '') === n.replace(/[_\d]+$/, '')); } return l; };
  m.tails = ['tail', 'tailL', 'tailM', 'tailR', 'abd'].filter((n) => B[n]).map((n) => chain(n)); m.segs = ['seg1', 'h1'].filter((n) => B[n]).map((n) => { const l = []; let b = B[n]; while (b) { l.push(b); b = b.children.find((q) => q.isBone && /^(seg|h\d|fluke)/.test(q.name)); } return l; })[0] ?? [];
  m.tents = list.filter((b) => /^t\d$/.test(b.name)); m.neck = list.filter((b) => /^neck/.test(b.name)); m.ears = ['ear', 'leaf', 'ant', 'frill', 'gill'].flatMap((n) => [['L', -1], ['R', 1]].filter(([s]) => B[n + s]).map(([s, g]) => [B[n + s], g, n])); m.len = m.legs.length ? m.legs.reduce((a, l) => a + l.len, 0) / m.legs.length : 0;
  m.wide = rig.box?.[4] ?? 0.3 * m.h; m.ch = sheet(); m.B = B; m.air0 = form.plan === 'fly' || form.plan === 'float' || form.plan === 'serpent'; return m;
}
// the sheet on which all wishes are written. Lengths are in body heights, turns in radians
const sheet = () => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0, wide: 0, long: 0, cx: 0, cy: 0, cz: 0, hx: 0, hy: 0, hz: 0, headx: 0, heady: 0, headz: 0, push: 0, rise: 0, nx: 0, ny: 0, nz: 0, jaw: 0, lids: 0, ears: 0, earz: 0, earL: 0, earR: 0, tx: 0, ty: 0, tz: 0, wag: 0, curl: 0, crouch: 0, armx: 0, army: 0, armz: 0, elbow: 0, hand: 0, aL: null, aR: null, wingz: 0, wingy: 0, wingx: 0, flap: 0, beat: 0, fold: 0, puff: 0, glow: 0, wave: 0, spread: 0, legs: {}, loose: 0, big: 0, still: 0, settle: 0, tent: 0 });
const NUM = Object.entries(sheet()).filter((e) => typeof e[1] === 'number').map((e) => e[0]);
const wipe = (c) => { for (let i = 0; i < NUM.length; i++) c[NUM[i]] = 0; c.aL = c.aR = null; for (const k in c.legs) { const l = c.legs[k]; l.x = l.y = l.z = l.free = l.p = 0; } return c; };

export function animate(form, B, st, name) {
  const root = B.root.parent?.parent; const m = st.m ?? (st.m = setup(form, name ?? form.id, B, st, B.root)), { S, rig, legs, feet } = m, ch = wipe(m.ch), plan = form.plan, h = m.h, t = st.t; let dt = t - m.t; m.t = t; if (!(dt > 0) || dt > 0.25) dt = dt > 0.25 ? 0.05 : 0.0001; const sl = max(st.sleep || 0, st.pose?.sleep || 0), hp = min(1.2, st.happy || 0);
  // ---------- 1. SENSE
  let vf = 0, vs = 0, vu = 0, yaw = 0; if (root) { root.updateWorldMatrix(true, false); const W = root.matrixWorld, e = W.elements, k = hypot(e[8], e[9], e[10]) || 1; if (m.has) { const o = m.old.elements, dx = e[12] - o[12], dy = e[13] - o[13], dz = e[14] - o[14], far = hypot(dx, dy, dz) / k; if (far < 0.9 * h + 14 * dt * h && k > 1e-3) { vs = (dx * e[0] + dy * e[1] + dz * e[2]) / (hypot(e[0], e[1], e[2]) * k * dt); vu = (dx * e[4] + dy * e[5] + dz * e[6]) / (hypot(e[4], e[5], e[6]) * k * dt); vf = (dx * e[8] + dy * e[9] + dz * e[10]) / (k * k * dt); const ok = hypot(o[8], o[9], o[10]) || 1; yaw = Math.atan2((o[8] * e[0] + o[9] * e[1] + o[10] * e[2]) / hypot(e[0], e[1], e[2]) / ok, (o[8] * e[8] + o[9] * e[9] + o[10] * e[10]) / k / ok) * -1 / dt; if (dt > 0.0002) MD.copy(W).invert().multiply(m.old); else MD.identity(); m.jump = false; } else { m.jump = true; MD.identity(); } } else { m.jump = true; MD.identity(); } m.old.copy(W); m.has = true; }
  if (dt < 0.0002) { vf = m.v; vs = m.vx; yaw = m.w; vu = m.vu; }
  if (st.v !== undefined && st.v !== null) { vf = st.v * h; vs = st.vs ? st.vs * h : 0; } else if (st.moving > 0.02 && hypot(vf, vs) < 0.05) vf = st.moving * 2.4 * h ** 0.75;
  yaw = clamp(yaw, -9, 9); { const a0 = m.v; m.v += (vf - m.v) * damp(16, dt); m.vx += (vs - m.vx) * damp(16, dt); m.vu += (vu - m.vu) * damp(14, dt); m.w += (yaw - m.w) * damp(9, dt); const acc = dt > 0.0002 ? clamp((m.v - a0) / dt / h, -14, 14) : 0; m.af += (acc - m.af) * damp(8, dt); }
  const v = hypot(m.v, m.vx), up_ = (st.air ?? (abs(m.vu) > 1.4 * h + v * 0.9)) ? 1 : 0; m.air += (up_ - m.air) * damp(up_ ? 22 : 16, dt); const slow = 0.1 * h; const going = v > slow && !(st.pose && (st.pose.down > 0.3 || st.pose.hit > 0.5)); m.go += ((going ? 1 : 0) - m.go) * damp(going ? 14 : 9, dt); const go = m.go * (1 - sl), air = m.air; m.idle = going || st.pose || sl > 0.3 || air > 0.2 ? 0 : m.idle + dt;
  // ---------- 2. ORDINARY
  // breath: the chest widens and the shoulders rise. Quick for small ones, after a run quicker still
  m.tired = clamp((m.tired ?? 0) + dt * (go * clamp(v / (4 * h)) * 0.25 - 0.12)); const br = (sl > 0.5 ? 1.25 : 2.1 * (S.tempo ?? 1) / h ** 0.28) * (1 + m.tired * 1.1); m.breath += dt * br; const inn = sin(m.breath), deep = (S.breath ?? 1) * (1 + sl * 1.1 + m.tired * 0.9) * (1 - go * 0.5); ch.puff += inn * 0.022 * deep; ch.y += inn * 0.004 * deep; ch.cx -= inn * 0.018 * deep; ch.headx += inn * 0.02 * deep; ch.ears += 0.04 * inn;
  const live = (1 - sl) * (1 - go) * (1 - air), T = t * (S.tempo ?? 1) / h ** 0.2;
  // the weight goes from one side to the other; the feet stay where they are
  if (!m.air0) { const w = drift(T * 0.55, m.seed) * live * (S.sway ?? 1); ch.x += w * 0.03; ch.rz -= w * 0.035; ch.hz += w * 0.05; ch.cz -= w * 0.03; ch.z += drift(T * 0.37, m.seed + 5) * 0.014 * live; }
  gazeAt(m, st, ch, dt, T, go, sl, hp);
  const G = GAIT[plan] ?? GAIT.hop; m.legf = 0; G(m, ch, dt, { go, v, t, T, sl, hp, live, air, B, st, form });
  if (air > 0.01 && !m.air0) { // off the ground: legs reach up while it rises, and forward when it comes down
    const up = clamp(m.vu / (3.4 * h), -1, 1), a = air * (1 - sl); ch.rx -= up * 0.16 * a; ch.cx -= 0.1 * a * up; ch.hx += 0.14 * a * up; ch.ears += 0.7 * up * a; ch.tx -= up * 0.35 * a; ch.armz += (0.5 + 0.5 * max(0, -up)) * a; ch.elbow += 0.3 * a; ch.headx -= 0.12 * up * a; ch.wingz += (0.35 + 0.45 * sin(t * 22)) * a;
    for (const l of legs) { const g = leg(ch, l.n), f = l.kind === 'F' ? 1 : l.kind === 'B' ? -1 : l.side * 0.6; g.free = max(g.free, a); g.y += (0.3 + 0.16 * up) * a; g.z += (f * (up > 0 ? 0.3 * up : 0.18 * -up) + (up < 0 ? 0.12 : -0.05)) * a; g.p += (0.5 * up + 0.1) * a; }
    for (const f of feet) { const g = leg(ch, f.n); g.free = max(g.free, a); g.y -= 0.02 * a; g.z -= 0.03 * up * a; g.p += 0.6 * up * a; } }
  // braking, starting, turning
  { const a = m.af, tw = m.w; if (!m.air0) { ch.rx += clamp(a * 0.011, -0.14, 0.12); ch.z += clamp(-a * 0.003, -0.03, 0.03); } ch.rz += clamp(-tw * v / h * 0.012 * (m.air0 ? 2.4 : 1), -0.42, 0.42); ch.heady += clamp(tw * 0.075, -0.4, 0.4); ch.cy += clamp(tw * 0.035, -0.2, 0.2); ch.hy -= clamp(tw * 0.03, -0.16, 0.16); ch.ty -= clamp(tw * 0.06, -0.4, 0.4); }
  // joy (st.happy), as it was: a bounce, a wagging tail
  if (hp > 0.02 && !st.pose) { const j = abs(sin(t * 8)); if (!m.air0) { ch.y += j * 0.05 * hp; if (legs.length) for (const l of legs) { const g = leg(ch, l.n); g.free = max(g.free, j * hp * 0.7); g.y += j * 0.12 * hp; } } ch.wag += 0.35 * hp; ch.headz += sin(t * 7) * 0.1 * hp; ch.armz += (0.5 + sin(t * 12) * 0.35) * hp; ch.wingz += max(0, sin(t * 18)) * 0.6 * hp; }
  if (sl > 0.001) asleep(m, ch, sl);
  // ---------- 3. FIDGETS
  if (st.do) { m.fid = { n: st.do, t: 0, side: random() < 0.5 ? -1 : 1 }; st.do = null; }
  if (!m.fid && m.idle > m.rest && !st.calm && sl < 0.05 && hp < 0.1) { const l = S.idle, n = l[floor(random() * l.length)]; m.rest = m.idle + 2.6 + random() * 5.5 * (S.lazy ?? 1); if (FIDGETS[n] && !(n === m.lastFid && l.length > 1)) { m.fid = { n, t: 0, side: random() < 0.5 ? -1 : 1 }; m.lastFid = n; } } if (m.idle === 0) m.rest = 1.4 + random() * 4;
  if (m.fid) { const f = m.fid, [sec, fn] = FIDGETS[f.n], q = (f.t += dt * (S.tempo ?? 1) / h ** 0.16) / sec; f.k = (f.k ?? 1) + ((going || st.pose || air > 0.3 ? 0 : 1) - (f.k ?? 1)) * damp(12, dt); if (q >= 1 || f.k < 0.03) { m.fid = null; m.rest = m.idle + 2.2 + random() * 5 * (S.lazy ?? 1); } else fn(ch, q, ss(0, 0.14, q) * ss(1, 0.86, q) * f.k, f.t, f.side, m); }
  // ---------- 4. ACTS
  if (st.pose) for (const n in st.pose) { const k = st.pose[n], f = ACTS[n], T2 = (m.clock ??= {}); T2[n] = n === st.posing ? st.pt : (T2[n] ?? 9) + dt; if (f && k > 0.002) f(ch, k, T2[n], m, st); } if (!st.pose?.down) m.fell = 0;
  // sitting, lying, sleeping, fallen: exactly on the ground, whatever shape it has (measured once for everybody: fit.js)
  if (m.fit && (st.pose || sl > 0)) { const P = st.pose ?? NONE, f = m.fit; ch.y += (P.down ?? 0) * f[0] * ss(0.35, 0.8, m.clock?.down ?? 9) + (P.lie ?? 0) * f[1] + (P.sit ?? 0) * f[2] + sl * f[3]; }
  // ---------- 5. SOLVE
  solve(m, B, st, ch, dt, { t, T, go, sl, hp, form });
  // ---------- 6. SWING, together with the legs in one walk through the skeleton
  hang(m, st, ch, dt, sl);
  for (const e of st.eyes) e.scale.y = max(0.08, (e.userData.restScale ?? 1) * (1 - st.blink) * (1 - sl * 0.92) * (hp > 0.5 ? 0.55 : 1) * (1 - clamp(ch.lids) * 0.9)); if (sl > 0.02) for (const e of st.eyes) e.rotation.z -= Math.sign(e.userData.at?.x || e.position.x) * 0.34 * sl; st.lids = clamp(ch.lids);
}
export const leg = (ch, n) => ch.legs[n] ?? (ch.legs[n] = { x: 0, y: 0, z: 0, p: 0, free: 0 });

// ---------- LOOKING ABOUT: the eyes rest on something, then the head goes over quickly to something else, and the ears a little earlier
function gazeAt(m, st, ch, dt, T, go, sl, hp) {
  const S = m.S; if (st.gaze) { m.next -= dt * (S.tempo ?? 1); if (m.next <= 0) { const wide = go > 0.4 ? 0.3 : 1; m.want = [(random() * 2 - 1) * 0.75 * wide * (S.curious ?? 1), (random() * 0.5 - 0.22) * wide]; if (random() < 0.3) m.want = [0, 0]; m.tilt = random() < 0.35 ? (random() * 2 - 1) * 0.28 * (S.curious ?? 1) : 0; m.next = (0.9 + random() * 3.2) * (S.lazy ?? 1); m.prick = 1; } } else { m.want = [st.lookYaw || 0, 0]; m.tilt = 0; }
  if (st.gaze && st.lookYaw) m.want = [st.lookYaw, 0]; m.prick = (m.prick ?? 0) * exp(-dt * 3); const r = damp(st.gaze ? 9 / m.h ** 0.4 : 30, dt), q = m.look; q[0] += (m.want[0] - q[0]) * r; q[1] += (m.want[1] - q[1]) * r; q[2] += ((m.tilt ?? 0) - q[2]) * r * 0.6; const k = 1 - sl;
  ch.heady += q[0] * 0.72 * k; ch.ny += q[0] * 0.3 * k; ch.cy += q[0] * 0.14 * k; ch.headx += (q[1] + (st.lookPitch || 0)) * k; ch.headz += (q[2] + drift(T * 0.8, m.seed + 9) * 0.03) * k; ch.ears -= m.prick * 0.3 * k;
  // an ear flicks by itself
  m.flick = (m.flick ?? 2) - dt; if (m.flick < 0) { m.flick = 1.2 + random() * 5; m.flickT = 0; m.flickS = random() < 0.5; } if (m.flickT !== undefined) { m.flickT += dt; const f = m.flickT < 0.4 ? sin(m.flickT * 42) * exp(-m.flickT * 7) * 0.55 * (S.flick ?? 1) : 0; if (m.flickS) ch.earL += f; else ch.earR += f; }
}

// ---------- LEGS IN TIME. u: leg lengths a second. Slow: one leg after the other. Quicker: crosswise. Fast: a gallop with a bending back
const OFF = { walk: { BL: 0, FL: 0.25, BR: 0.5, FR: 0.75, ML: 0.62, MR: 0.12, '2L': 0.42, '2R': 0.92, '3L': 0.2, '3R': 0.7 }, trot: { BL: 0, FR: 0.02, BR: 0.5, FL: 0.52, ML: 0.5, MR: 0, '2L': 0.5, '2R': 0, '3L': 0, '3R': 0.5 }, amble: { BL: 0, FL: 0.14, BR: 0.5, FR: 0.64, ML: 0.57, MR: 0.07, '2L': 0.55, '2R': 0.05, '3L': 0.1, '3R': 0.6 }, gallop: { BL: 0, BR: 0.1, FL: 0.46, FR: 0.56, ML: 0.3, MR: 0.4, '2L': 0.2, '2R': 0.3, '3L': 0.6, '3R': 0.7 }, bound: { BL: 0, BR: 0.03, FL: 0.47, FR: 0.52, ML: 0.3, MR: 0.3, '2L': 0.2, '2R': 0.2, '3L': 0.6, '3R': 0.6 }, tripod: { FL: 0, MR: 0.03, BL: 0.06, FR: 0.5, ML: 0.53, BR: 0.56, '2L': 0.55, '2R': 0.05, '3L': 0.02, '3R': 0.52 }, two: { L: 0, R: 0.5 }, skip: { L: 0, R: 0.34 } };
const near = (a, b) => { const d = b - a; return d - Math.round(d); };
function step(m, ch, dt, x, G1) {
  const { S, legs } = m, l = m.len, u = x.v / max(0.05, l), heavy = S.heavy ?? 1, f = min(S.fmax ?? 4.6, 1.42 * (u / 3.3) ** 0.6 * (S.freq ?? 1) / heavy ** 0.35 * (x.v > 1e-3 ? 1 : 0)) || 0, duty = clamp((S.duty ?? 0.68) - 0.021 * u, 0.3, 0.75); m.ph = frac(m.ph + f * dt); m.f = f; m.duty = duty;
  const quick = (S.quick ?? 1), G = G1(u / quick); m.offs ??= {}; const go = x.go;
  for (const L of legs) {
    const key = L.kind === 'T' ? (L.side < 0 ? 'L' : 'R') : L.kind + (L.side < 0 ? 'L' : 'R'), k2 = key.length === 2 && /\d/.test(key) ? key : key, o = G[k2] ?? (L.side < 0 ? 0 : 0.5); m.offs[key] ??= o; m.offs[key] += near(m.offs[key], o) * damp(4, dt);
    const p = frac(m.ph + m.offs[key]), wx = m.vx + m.w * L.foot[2], wz = m.v - m.w * L.foot[0], g = leg(ch, L.n), T = f > 0.05 ? min(1.5 * L.len, hypot(wx, wz) * duty / f) : 0, a = hypot(wx, wz) || 1, dx = wx / a * T, dz = wz / a * T; let s, y = 0, pitch = 0;
    if (p < duty) { s = 0.5 - p / duty; const e = p / duty; pitch = -0.22 * ss(0.16, 0, e) + 0.55 * ss(0.68, 1, e); L.lift = 0; }
    else { const q = (p - duty) / (1 - duty), e = q * q * (3 - 2 * q); s = -0.5 + e; const hi = (S.lift ?? 1) * (0.17 + min(0.24, u * 0.016)); y = hi * sin(PI * q ** 0.85); pitch = mix(1.0, -0.3, ss(0, 0.85, q)) * (1 - ss(0.86, 1, q) * 0.3) * min(1, 0.5 + u * 0.05); L.lift = sin(PI * q); }
    g.x += dx * s * go / L.len; g.z += dz * s * go / L.len + (S.ahead ?? 0) * go; g.y += y * go; g.p += pitch * go * (S.roll ?? 1);
  }
  return u;
}
const GAIT = {
  quad(m, ch, dt, x) {
    const { S } = m, many = m.legs.length > 4, first = OFF[S.gait ?? 'walk'], u = step(m, ch, dt, x, (u) => (many ? (S.gait ? first : OFF.tripod) : u > 10.5 ? OFF[S.fast ?? 'gallop'] : u > 5.2 ? OFF[S.mid ?? 'trot'] : first)), go = x.go, w = m.ph * TAU, gal = many ? 0 : ss(8.5, 12, u / (S.quick ?? 1)) * (S.fast === 'trot' ? 0 : 1) * go, tr = ss(3.6, 6.5, u) * (1 - gal) * go, wk = (1 - ss(3.6, 6.5, u)) * go, l = m.len / m.h, b = S.bounce ?? 1, sway = S.sway ?? 1, z = m.legs.length ? 1 : 0;
    // walking: shoulders and hips take turns to sink, the head nods along
    ch.y += -cos(w * 2 + 0.6) * 0.035 * l * wk * z; ch.hz += sin(w + 1.2) * 0.09 * wk * sway; ch.cz -= sin(w - 0.4) * 0.07 * wk * sway; ch.hy += cos(w + 0.6) * 0.085 * wk * sway; ch.cy -= cos(w - 0.9) * 0.07 * wk * sway; ch.nx += sin(w * 2 - 0.6) * 0.055 * wk; ch.headx -= sin(w * 2 - 0.9) * 0.05 * wk; ch.x += sin(w + 0.4) * 0.022 * wk * sway;
    // trotting: up and down twice a round
    ch.y += (abs(sin(w - PI * m.duty)) - 0.45) * 0.2 * l * b * tr; ch.rx += cos(w * 2) * 0.022 * tr; ch.hz += sin(w) * 0.06 * tr * sway; ch.cz += sin(w + 0.5) * 0.045 * tr * sway; ch.hy += cos(w) * 0.05 * tr; ch.cy -= cos(w) * 0.05 * tr; ch.s += (abs(sin(w - PI * m.duty)) - 0.5) * 0.05 * b * tr; ch.headx -= sin(w * 2 - 0.5) * 0.045 * tr;
    // galloping: the back rounds when the legs come together and stretches when they reach out
    if (gal > 0.001) { const g = sin(w - 1.0), c = cos(w - 1.0); ch.y += (max(0, sin(w - 2.1)) * 0.42 - 0.12) * l * b * gal; ch.rx += c * 0.13 * gal * b; ch.cx += (0.17 * g - 0.04) * gal * b; ch.hx -= (0.24 * g - 0.03) * gal * b; ch.long += -g * 0.05 * gal; ch.nx -= (c * 0.13 + 0.17 * g) * gal * 0.6; ch.headx -= (c * 0.09) * gal; ch.ears += (0.45 + 0.2 * c) * gal; ch.tx += (-0.35 + c * 0.22) * gal; }
    ch.crouch += (0.05 * wk + 0.08 * tr + 0.13 * gal) + 0.025 * (1 - go); ch.nx += (ss(5, 14, u) * 0.16) * go * (S.stretch ?? 1); ch.headx -= ss(5, 14, u) * 0.1 * go; ch.ears += 0.2 * ss(4, 12, u) * go; ch.tx -= 0.18 * go; ch.wag += 0.05 * go;
  },
  biped(m, ch, dt, x) {
    const { S } = m, u = step(m, ch, dt, x, () => OFF[S.gait ?? 'two'] ?? OFF.two), go = x.go, w = m.ph * TAU, run = ss(4.5, 9, u) * go, wk = go - run, l = m.len / m.h, b = S.bounce ?? 1, sw = S.sway ?? 1, dino = S.dino ? 1 : 0;
    ch.y += -cos(w * 2 - 0.5) * 0.05 * l * wk * b + (abs(sin(w - PI * m.duty)) - 0.4) * 0.26 * l * b * run; ch.s += (abs(sin(w - PI * m.duty)) - 0.5) * 0.045 * b * run; ch.x += -sin(w - 0.5) * 0.03 * sw * go; ch.rz += sin(w - 0.4) * 0.045 * sw * go; ch.ry += cos(w - 0.2) * 0.13 * go * (1 - dino * 0.4); ch.cy -= cos(w - 0.4) * 0.24 * go * (1 - dino * 0.5); ch.cz -= sin(w - 0.4) * 0.07 * sw * go; ch.heady += cos(w - 0.4) * 0.1 * go; ch.headz -= sin(w - 0.6) * 0.03 * go;
    ch.rx += (0.05 * wk + (dino ? 0.1 : 0.17) * run) * (S.stretch ?? 1); ch.cx += 0.06 * run; ch.headx -= 0.09 * go + 0.1 * run; ch.crouch += 0.035 + 0.05 * wk + 0.12 * run; ch.tx -= 0.15 * run;
    if (S.bird) { const p = frac(m.ph * 2), th = p < 0.35 ? p / 0.35 : 1 - (p - 0.35) / 0.65; ch.push += (th - 0.5) * 0.09 * wk; ch.nx += (th - 0.5) * 0.2 * wk; ch.headx -= (th - 0.5) * 0.2 * wk; }
    const sw2 = (0.55 * wk + 0.95 * run) * (S.arms ?? 1) * (dino ? 0.25 : 1); arm(ch, -1).x += cos(w) * sw2; arm(ch, 1).x -= cos(w) * sw2; ch.elbow += 0.18 * wk + 0.95 * run * (dino ? 0.2 : 1); arm(ch, -1).e += 0.25 * cos(w) * go; arm(ch, 1).e -= 0.25 * cos(w) * go; ch.armz += 0.06 * go + 0.12 * run; ch.ears += 0.25 * run;
    ch.armx += drift(x.T * 0.7, m.seed) * 0.06 * x.live; ch.armz += (0.03 + inhale(m) * 0.025) * x.live; ch.elbow += 0.1 * x.live;
  },
  // round ones that hop: crouch, off, a bow through the air, and down again with a wobble
  hop(m, ch, dt, x) {
    const { S, h } = m, go = x.go, b = S.bounce ?? 1, long = (S.leap ?? 0.85) * h, f = clamp(x.v / long, 1.15, S.fmax ?? 3.3) * (x.v > 1e-3 ? 1 : 0), gr = S.ground ?? 0.36; m.ph = frac(m.ph + f * dt * (go > 0.02 ? 1 : 0)); const p = m.ph, q = clamp((p - gr) / (1 - gr)), fl = p > gr ? 1 : 0, high = (0.13 + min(0.13, x.v / h * 0.035)) * b * (2.1 / max(1.4, f)), e = p / gr;
    if (fl) { ch.y += 4 * q * (1 - q) * high * (0.42 + 0.58 * ss(0.6, 2.4, x.v / h)) * go; ch.s += (0.13 * ss(0.3, 0, q) + 0.07 * ss(0.75, 1, q) - 0.02) * b * go; ch.rx += (mix(-0.2, 0.2, q)) * (S.pitch ?? 1) * go; ch.cx += mix(-0.12, 0.12, q) * go; ch.armz += sin(q * PI) * 0.9 * go; ch.ears += mix(0.55, -0.5, q) * go; ch.tx += mix(0.35, -0.5, q) * go; ch.wingz += sin(q * PI) * 0.7 * go; }
    else { const sq = sin(PI * e ** 0.7); ch.s -= 0.17 * sq * b * go; ch.crouch += 0.0; ch.y -= 0.035 * sq * go; ch.rx += (0.1 * sq - 0.05) * (S.pitch ?? 1) * go; ch.cx += 0.12 * sq * go; ch.headx += (0.13 * sq) * go; ch.armz += (0.35 * (1 - e)) * go; ch.armx -= 0.3 * sq * go; ch.ears -= 0.25 * sq * go; }
    ch.rz += sin((floor(m.hops ?? 0) + p) * PI) * 0.035 * go * (S.sway ?? 1); m.hops = (m.hops ?? 0) + f * dt;
    for (const L of m.feet) { const g = leg(ch, L.n); if (fl) { g.free = max(g.free, go); g.z += (q < 0.45 ? mix(-0.05, -0.09, q / 0.45) : mix(-0.09, 0.07, (q - 0.45) / 0.55)) * go; g.p += mix(1.1, -0.45, ss(0.1, 0.9, q)) * go; g.y -= 0.02 * go; } else { g.z += mix(0.07, -0.05, e) * go; g.p += ss(0.7, 1, e) * 0.5 * go; } }
    ch.armz += (0.05 + inhale(m) * 0.05) * x.live; ch.armx += drift(x.T * 0.8, m.seed + 3) * 0.12 * x.live; ch.s += inhale(m) * 0.012 * x.live;
  },
  // on flippers and bellies: push, slide, push
  waddle(m, ch, dt, x) {
    if (m.legs.length) return GAIT.biped(m, ch, dt, x); const { S, h } = m, go = x.go, f = clamp(x.v / (0.75 * h), 0.8, 2.6) * (x.v > 1e-3 ? 1 : 0); m.ph = frac(m.ph + f * dt); const w = m.ph * TAU, pu = max(0, sin(w)), gl = S.galumph ?? 0.6;
    ch.y += pu * 0.07 * gl * go; ch.rx += -sin(w + 0.5) * 0.12 * gl * go; ch.cx += -sin(w + 0.9) * 0.2 * go * gl; ch.hx += sin(w - 0.4) * 0.16 * go * gl; ch.rz += sin(w * 0.5) * 0.1 * (1 - gl * 0.6) * go; ch.long += sin(w - 0.7) * 0.05 * go; ch.headx += sin(w + 0.4) * 0.14 * go * gl; ch.tx += sin(w - 1.4) * 0.3 * go; ch.ty += sin(w * 0.5) * 0.2 * go;
    for (const [s, g] of SIDES) for (const [n, d] of [['finF', 0], ['finB', PI]]) { const b = x.B[n + s]; if (!b) continue; const o = gl > 0.5 ? 0 : g > 0 ? PI : 0, z = sin(w + d + o); x.B[n + s].userData.add = [0.3 * cos(w + d + o) * go, g * (0.55 * z) * go, g * (-(0.2 + 0.4 * max(0, cos(w + d + o))) * go + (drift(x.T * 1.1, m.seed + g) * 0.12 + inhale(m) * 0.05) * x.live)]; }
    ch.tx += drift(x.T * 0.9, m.seed) * 0.12 * x.live; ch.ty += drift(x.T * 1.2, m.seed + 2) * 0.25 * x.live;
  },
  // a snail: waves run through the foot, the head goes ahead and the house follows
  slide(m, ch, dt, x) {
    const { h } = m, go = x.go, f = clamp(x.v / (0.5 * h), 0.5, 2.4) * (x.v > 1e-3 ? 1 : 0); m.ph = frac(m.ph + f * dt); const w = m.ph * TAU; ch.long += sin(w) * 0.075 * go; ch.s -= sin(w) * 0.03 * go; ch.z += sin(w - 0.8) * 0.02 * go; ch.push += (sin(w + 0.7) * 0.06 + 0.03) * go; ch.cx += sin(w + 0.6) * 0.07 * go; ch.hx += sin(w - 1) * 0.06 * go; ch.headx -= sin(w + 0.9) * 0.09 * go; ch.y += max(0, sin(w - 0.4)) * 0.012 * go; ch.rz += sin(w * 0.5) * 0.03 * go; ch.wave += go; ch.ty += sin(w * 0.5) * 0.22 * go + drift(x.T * 0.8, m.seed) * 0.12 * x.live; ch.push += drift(x.T * 0.5, m.seed + 4) * 0.025 * x.live; ch.headz += drift(x.T * 0.6, m.seed) * 0.05 * x.live;
  },
  bug(m, ch, dt, x) { m.ph = frac(m.ph + dt * 5 * x.go); const w = m.ph * TAU; ch.ry += sin(w) * 0.09 * x.go; ch.rz += sin(w) * 0.06 * x.go; ch.y += abs(sin(w)) * 0.02 * x.go; },
  // hanging in the air. Up is work, down comes by itself: the body heaves against the wings
  fly(m, ch, dt, x) {
    const { S, h } = m, sl = x.sl, birds = x.form.flap === 'z', go = x.go, fast = clamp(x.v / (3 * h)), gl = x.form.glide ? ss(0.1, 0.8, sin(x.t * 0.8 + m.seed) + fast * 0.35) * (1 - clamp(max(0, m.af) * 0.25)) * (S.glide ?? 1) : 0, rate = (S.wing ?? (birds ? 9 / h ** 0.35 : 8.5 / h ** 0.3)) * (1 + 0.35 * go + 0.25 * clamp(m.af * 0.2)) * (sl > 0.5 ? 0.12 : 1);
    m.gl = (m.gl ?? 0) + (gl - (m.gl ?? 0)) * damp(4, dt); m.fly += dt * rate * (1 - m.gl * 0.55); const w = m.fly, beat = sin(w + 0.35 * sin(w)), pw = (1 - m.gl * 0.9) * (1 - sl); ch.beat = w; ch.flap = pw; ch.y += (-cos(w) * 0.045 * pw + drift(x.t * 0.9, m.seed) * 0.05 * (1 - sl)) * (S.bob ?? 1); ch.rx += (0.08 + 0.26 * fast) * go * (S.stretch ?? 1) - clamp(m.af * 0.03, -0.3, 0.2) * -1 + cos(w) * 0.03 * pw; ch.cx += -cos(w - 0.4) * 0.05 * pw; ch.headx -= (0.06 + 0.2 * fast) * go + cos(w) * 0.03 * pw; ch.x += drift(x.t * 0.6, m.seed + 3) * 0.05 * (1 - sl) * (1 - go); ch.rz += drift(x.t * 0.6, m.seed + 3.4) * 0.06 * (1 - sl); ch.tx += 0.1 * fast + cos(w - 1) * 0.1 * pw; void beat;
    if (m.legs.length) for (const L of m.legs) { const g = leg(ch, L.n), f = L.kind === 'F' ? 1 : -1; g.free = 1; const run = S.run ? 1 : 0, a = m.ph * TAU + (L.kind === 'F' ? 0 : PI) + (L.side > 0 ? 0.4 : 0); m.ph = frac(m.ph + dt * 0.25 * (0.6 + go * 1.6)); g.y += 0.16 + 0.12 * fast + run * 0.12 * max(0, sin(a)); g.z += f * (0.05 + 0.2 * fast * run * cos(a)) - 0.22 * fast * (1 - run) + sin(x.t * 1.7 + L.side + f) * 0.04; g.p += 0.35 + 0.3 * fast; }
  },
  // drifting: like something in water. It leans into the way and swings back when it stops
  float(m, ch, dt, x) {
    const { S, h } = m, sl = x.sl, go = x.go, fast = clamp(x.v / (2.6 * h)), T = x.T; ch.y += (sin(T * 1.5 + m.seed) * 0.045 + sin(T * 0.83 + m.seed) * 0.018) * (1 - sl) * (S.bob ?? 1); ch.x += drift(T * 0.55, m.seed + 2) * 0.045 * (1 - sl) * (1 - go) * (S.bob ?? 1); ch.rz += drift(T * 0.55, m.seed + 2.6) * -0.07 * (1 - sl) * (S.bob ?? 1); ch.rx += (0.06 + 0.2 * fast) * go * (S.stretch ?? 1) + clamp(m.af * 0.035, -0.25, 0.3); ch.headx -= (0.05 + 0.14 * fast) * go; ch.cx += sin(T * 1.5 + m.seed - 0.8) * 0.035 * (1 - sl); ch.hx -= sin(T * 1.5 + m.seed - 1.6) * 0.05 * (1 - sl); ch.s += sin(T * 1.5 + m.seed + 0.6) * 0.012; ch.armz += (0.1 + sin(T * 1.5 + m.seed - 1.2) * 0.1) * (1 - sl); ch.armx += (drift(T * 0.9, m.seed) * 0.12 + 0.35 * fast) * (1 - sl); ch.elbow += 0.15; ch.wave += 1; ch.wingz += (sin(T * 1.5 + m.seed - 0.9) * 0.1 + fast * 0.1) * (1 - sl); ch.tent += fast;
  },
  serpent(m, ch, dt, x) { GAIT.float(m, ch, dt, x); },
};
const SIDES = [['L', -1], ['R', 1]], inhale = (m) => sin(m.breath);
export const arm = (ch, s) => { const k = s < 0 ? 'aL' : 'aR'; return ch[k] ?? (ch[k] = { x: 0, y: 0, z: 0, e: 0, h: 0 }); };
// lies down on its belly, the head on the ground, the tail around it
function asleep(m, ch, k) {
  const { S } = m, l = m.len / m.h; ch.lids = max(ch.lids, k); if (m.legs.length) { const two = m.form.plan === 'biped' || m.form.plan === 'waddle'; if (two) { ch.settle += k * 0.62; ch.crouch += 0.3 * k; ch.rx += 0.06 * k; ch.cx += 0.2 * k; ch.nx += 0.2 * k; ch.headx += 0.32 * k; ch.headz += 0.12 * k; ch.armz -= 0.02 * k; ch.armx -= 0.25 * k; ch.elbow += 0.5 * k; for (const L of m.legs) { const g = leg(ch, L.n); g.z += 0.42 * k; g.x += L.side * 0.12 * k; } } else { ch.settle += 0.97 * k; const own = m.neck.length ? 0 : 1, hb = m.B?.head?.userData.at; ch.nx += (own ? 0.1 : 0.5) * k; ch.headx += 0.16 * k; ch.heady += 0.12 * k; ch.headz += 0.3 * k; ch.cx += 0.1 * k; if (own && hb) { ch.rise -= clamp((hb.y - (m.rig.box?.[0] ?? 0)) / m.h * 0.42, 0.04, 0.17) * k; ch.push += 0.07 * k; } ch.hx -= 0.05 * k; for (const L of m.legs) { const g = leg(ch, L.n); g.z += (L.kind === 'F' ? 0.62 : 0.42) * k; g.x += L.side * (L.kind === 'F' ? 0.06 : 0.2) * k; } } }
  else if (!m.air0) { ch.s -= 0.13 * k; ch.wide += 0.05 * k; ch.headx += 0.3 * k; ch.cx += 0.12 * k; ch.headz += 0.12 * k; ch.rz += 0.04 * k; } else { ch.headx += 0.34 * k; ch.cx += 0.1 * k; ch.rz += 0.05 * k; }
  ch.ears += 0.45 * k; ch.tx += 0.12 * k; ch.ty += 0.55 * k; ch.curl += 0.35 * k; ch.fold += k; void S; void l;
}

// ---------- 5. FROM THE SHEET TO THE BONES
function solve(m, B, st, ch, dt, x) {
  const { S, h, rig, form } = m, { t, T, sl } = x, body = B.body, plan = form.plan;
  for (const b of m.list) { b.rotation.set(0, 0, 0); b.scale.setScalar(1); b.position.copy(b.userData.rest); }
  const rest = body.userData.rest, l = m.len, low = ch.settle * max(0, min(rest.y, (m.rig.box?.[0] ?? 0)) - 0.02 * h); let down = 0;
  // in the air: how deep it comes down when it sleeps or has fainted
  if (m.air0) { const floor_ = (rig.box?.[0] ?? 0); down = (sl * (1 - (ch.landed ?? 0))) * max(0, floor_ - 0.03 * h) * (m.segs.length || m.tents.length ? 0.55 : 0.9); }
  body.position.x += ch.x * h; body.position.y += ch.y * h - ch.crouch * l - low - down + ch.big * 0; body.position.z += ch.z * h; body.rotation.set(ch.rx, ch.ry, ch.rz);
  const s = 1 + ch.s, w = (1 + ch.wide + ch.puff * 0.35) / sqrt(max(0.3, s)); body.scale.set(w * (1 + ch.big), s * (1 + ch.big), w * (1 + ch.long) * (1 + ch.big));
  if (body.userData.mo) ambient(body, t, sl, x.go); const chest = B.chest, rump = B.rump; if (chest) { chest.rotation.set(ch.cx, ch.cy, ch.cz); chest.scale.set(1 + ch.puff, 1 + ch.puff * 0.5, 1 + ch.puff * 0.8); } else { body.rotation.x += ch.cx * 0.4; body.rotation.y += ch.cy * 0.5; } if (rump) rump.rotation.set(ch.hx, ch.hy, ch.hz);
  // when the squashed body is lower than its feet want: the middle of the squash is the ground, not the navel
  if (!m.air0 && !m.legs.length) body.position.y += rest.y * (s - 1);
  const nk = m.neck, n = nk.length || 1; nk.forEach((b, i) => { b.rotation.set(ch.nx / n, ch.ny / n, ch.nz / n); }); const H = B.head;
  // the head keeps itself level: it takes back part of what the body does
  const lev = (S.level ?? 0.6) * (1 - (ch.loose ?? 0)), bx = ch.rx + ch.cx + ch.nx * 0.5, bz = ch.rz + ch.cz + ch.nz;
  if (H) { H.rotation.set(ch.headx + ch.nx * (nk.length ? 0 : 0.7) - bx * lev, ch.heady + (nk.length ? 0 : ch.ny * 0.5) - (ch.ry + ch.cy) * lev * 0.6, ch.headz - bz * lev); H.position.z += ch.push * h; H.position.y += ch.rise * h; if (ch.puff) { const k = 1 / (1 + ch.puff * 0.5); if (H.parent === chest) H.scale.setScalar(k); } } else { const top = chest ?? body; top.rotation.x += ch.headx * 0.5 - bx * lev * 0.3; top.rotation.y += ch.heady * 0.5; top.rotation.z += ch.headz * 0.6; if (chest) { chest.position.z += ch.push * h * 0.6; chest.position.y += ch.rise * h * 0.5; } }
  if (B.jaw && !/^jaw[LR]/.test(B.jaw.name)) B.jaw.rotation.x += ch.jaw * (S.jaw ?? 0.6); for (const [q, g] of SIDES) if (B['jaw' + q]) B['jaw' + q].rotation.y += g * ch.jaw * 0.5;
  // arms: x forward and back (minus: forward), z away from the body, e the elbow
  for (const a of m.arms) {
    const o = (a.side < 0 ? ch.aL : ch.aR) ?? NONE, g = a.side, ax = ch.armx + o.x, az = ch.armz + o.z, ay = ch.army + o.y, el = ch.elbow + o.e, hd = ch.hand + o.h; const second = /\d[LR]$/.test(a.n) && a.n !== 'arm0L' && a.n !== 'arm0R'; const lag = second ? 0.75 : 1;
    if (form.plan === 'quad' || a.b.parent?.name === 'head' || a.joints < 2) { a.b.rotation.set(ax * 0.7 * lag, g * ay * 0.6, g * az * 0.8 * lag); if (a.joints < 2) continue; } else a.b.rotation.set(ax * lag, -g * ay, g * az * lag);
    if (a.k) { if (a.down) { a.k.rotation.x -= el; a.a.rotation.x -= el * 0.25 + hd; } else { a.k.rotation.y -= g * el * 0.8; a.k.rotation.x -= el * 0.25; a.a.rotation.y -= g * (el * 0.2 + hd); } }
  }
  if (B.armL2 && !m.arms.some((a) => a.n === 'armL')) for (const [q, g] of SIDES) { const o = (g < 0 ? ch.aL : ch.aR) ?? NONE, b = B['arm' + q]; if (b) { b.rotation.set(ch.armx + o.x, -g * (ch.army + o.y), g * (ch.armz + o.z)); B['arm' + q + '2'].rotation.x -= ch.elbow + o.e; } }
  // many arms, and claws on a long stalk: the same signs, each pair a little later than the one before
  for (const e of (m.more ??= m.list.filter((b) => /^(a\d[LR]?|claw[LR])$/.test(b.name) && !m.arms.some((a) => a.b === b)).map((b) => { const q = +(b.name.match(/\d/)?.[0] ?? 0); return { b, g: (b.userData.at?.x ?? 0) < 0 ? -1 : 1, q, k: b.name[0] === 'c' ? 0.75 : 0.85 }; }))) { const o = (e.g < 0 ? ch.aL : ch.aR) ?? NONE, late = 1 - (e.q % 3) * 0.16, f = e.k * late; e.b.rotation.x += (ch.armx + o.x - (ch.elbow + o.e) * 0.25) * f + drift(T * 1.1, m.seed + e.q * 1.9 + e.g) * 0.09 * (1 - sl); e.b.rotation.y -= e.g * (ch.army + o.y) * f; e.b.rotation.z += e.g * (ch.armz + o.z + ch.wingz * 0.25) * f; }
  // wings
  const air = m.air0, beat = ch.beat, moth = plan === 'fly' && form.flap !== 'z';
  for (const W of m.wings) {
    const g = W.side, second = /^wing[LR]2/.test(W.n), under = W.bones[0].parent === W.bones[0].parent && second && W.bones[0].parent.name.startsWith('wing'), pw = ch.flap;
    if (plan === 'fly') {
      const lag = second ? (under ? 0.75 : 0.35) : 0, am = (S.beat ?? 1) * (under ? 0.42 : 1), f = sin(beat - lag + 0.3 * sin(beat - lag));
      if (moth) { const r = f * 0.46 * am * pw + 0.06 + ch.wingz * 0.5 + ch.fold * 0.75; W.bones[0].rotation.set(cos(beat - lag) * 0.12 * pw + ch.wingx, -g * r, g * sin(beat - lag) * 0.09 * pw); W.bones.slice(1).forEach((b, i) => { b.rotation.y = -g * sin(beat - lag - 0.6 - i * 0.5) * 0.3 * pw; }); }
      else { const r = f * 0.72 * am * pw - clamp(W.rest - (under ? 0 : 0.25), 0, 1.2) * (under ? 1.05 : 0.8) * (second && !under ? 0.4 : 1) * (0.35 + 0.65 * (pw + (m.gl ?? 0) * 0.9)) + (under ? 0 : 0.07 + 0.14 * (m.gl ?? 0)) + ch.wingz * (under ? 0.5 : 1) - ch.fold * (under ? 0.7 : 1.0); W.bones[0].rotation.set((cos(beat - lag) * 0.2 * pw + ch.wingx) * (under ? 0.4 : 1), -g * (cos(beat - lag) * 0.16 * pw + ch.wingy + ch.fold * 0.45), g * r); W.bones.slice(1).forEach((b, i) => { b.rotation.z = g * (sin(beat - lag - 0.7 - i * 0.55) * 0.3 * pw + ch.wingz * 0.2 - ch.fold * 0.35); }); }
    } else if (air) { W.bones[0].rotation.set(ch.wingx, -g * (ch.wingy + 0.05 * sin(T * 1.4)), g * (ch.wingz * (S.fan ?? 1) - ch.fold * 0.4 + sin(T * 1.7 + m.seed) * (S.row ?? 0) * (1 + 0.5 * x.go) * (1 - sl))); W.bones.slice(1).forEach((b, i) => { b.rotation.z = g * (sin(T * 1.7 + m.seed - 0.9 - i * 0.6) * (S.row ?? 0) * 0.9 * (1 - sl) + ch.wingz * 0.35 * (S.fan ?? 1) + sin(T * 1.5 + m.seed - 1.4 - i * 0.6) * 0.09); }); }
    else { W.bones[0].rotation.set(ch.wingx, -g * ch.wingy, g * (ch.wingz + max(0, inhale(m)) * 0.02)); W.bones.slice(1).forEach((b) => { b.rotation.z = g * ch.wingz * 0.35; }); }
  }
  if (plan === 'float' || plan === 'fly' || plan === 'serpent') for (const [q, g] of SIDES) for (const n2 of ['finF', 'fin', 'fin2', 'foot', 'feet', 'handq']) { const b = B[n2 === 'fin2' ? 'fin' + q + '2' : n2 + q]; if (b && !m.feet.some((f) => f.b === b)) { const p = T * (1.9 + 1.4 * x.go) + m.seed - (n2 === 'fin2' ? 0.9 : 0); b.rotation.x += cos(p) * 0.14 * (1 - sl); b.rotation.z += g * (sin(p) * 0.26 * (1 - sl) + ch.wingz * 0.8 + ch.armz * 0.3); b.rotation.y -= g * (0.12 * x.go + ch.wingy); } }
  // veils, gates and other wings that are none
  for (const n2 of ['veil', 'flut', 'w', 'v', 'gate', 'sail']) for (const [q, g] of SIDES) { const b = B[n2 + q]; if (!b) continue; const k = n2 === 'v' ? 0.7 : 1, z = ch.wingz * 0.5 - ch.fold * 0.25; b.rotation.z += g * z * k; b.rotation.y -= g * ((S.row ?? 0) * sin(T * 1.8 + m.seed - (n2 === 'v' ? 0.7 : 0)) * (1 - sl) + ch.wingz * 0.35 + ch.wingy * 0.5) * k; }
  // ears and all their kin: x back, z to the side
  for (const [b, g, n2] of m.ears) { const one = g < 0 ? ch.earL : ch.earR; b.rotation.x -= (ch.ears * (n2 === 'ant' ? 0.7 : 0.85) + one * 0.5); b.rotation.z -= g * (ch.ears * 0.22 + ch.earz * -1 + one * 0.6 + (n2 === 'leaf' || n2 === 'frill' || n2 === 'gill' ? drift(T * 1.4, m.seed + g) * 0.1 : drift(T * 0.9, m.seed + g * 2) * 0.045) * (1 - sl)); if (n2 === 'ant') { b.rotation.x += drift(T * 2.1, m.seed + g * 3) * 0.16; b.rotation.y += drift(T * 1.7, m.seed + g * 5) * 0.14; } }
  for (const [q, g] of SIDES) { const b = B['stalk' + q]; if (b) { b.rotation.x += drift(T * 0.9, m.seed + g * 3) * 0.16 + sl * 0.7 + ch.ears * 0.5; b.rotation.z += g * drift(T * 0.7, m.seed + g * 7) * 0.16; b.scale.y *= 1 - ch.fold * 0.35 * (sl > 0.1 ? 1 : 1); } }
  // tails: a wave that runs to the tip. S.tail: how it carries itself
  const tw = S.wag ?? 1, amp = (0.1 + 0.05 * tw) * (1 - sl * 0.85) * (1 - ch.still) + ch.wag; m.wag = (m.wag ?? m.seed) + dt * (1.7 * tw / h ** 0.2 + ch.wag * 22 + x.go * 1.5);
  m.tails.forEach((l2, j) => { const N2 = l2.length, o = j * 1.7; l2.forEach((b, i) => { const q = (i + 1) / N2; b.rotation.y += (sin(m.wag - i * 0.75 + o) * amp * (0.6 + q * 0.7) + ch.ty * (0.7 + 0.6 * q)) * (N2 > 3 ? 0.75 : 1); b.rotation.x += (ch.tx * (1.1 - q * 0.5) - ch.curl * 0.35 + drift(T * 0.6, m.seed + o) * 0.05 * (1 - sl)) * (N2 > 3 ? 0.7 : 1); b.rotation.z += ch.tz / N2 + ch.curl * 0.1; }); });
  // long bodies: the wave runs from head to end. Whales beat up and down, snakes from side to side
  if (m.segs.length) { const up = S.whale ? 1 : 0, sp = 1.5 + 2.2 * x.go * (S.quick ?? 1), a = (S.swim ?? 0.17) * (1 + 0.5 * x.go) * (1 - sl * 0.7); m.sw = (m.sw ?? m.seed) + dt * sp; m.segs.forEach((b, i) => { const q = sin(m.sw - i * (S.lag ?? 0.85)) * a, r = sin(m.sw * 0.7 - i * 0.7) * a * 0.42; b.rotation.y += up ? r * 0.4 : q - ch.ry * 0.12 + clamp(-m.w * 0.05, -0.3, 0.3); b.rotation.x += (up ? q : r) + (ch.hx * 0.4 + ch.curl * 0.35 + ch.tx * 0.3) * (S.coil ?? 1); b.rotation.z += ch.tz * 0.2; }); if (up) body.rotation.x += sin(m.sw + 0.9) * a * 0.3; else { body.rotation.y += sin(m.sw + 0.9) * a * 0.5; nk.forEach((b, i) => { b.rotation.y -= sin(m.sw + 1.6 + i * 0.7) * a * 0.4; }); } if (H && !up) H.rotation.y -= sin(m.sw + 0.9) * a * 0.3; }
  if (B.bell) { const w2 = T * 2.0 * (1 + x.go * 0.5) + m.seed, p = sin(w2 + 0.5 * sin(w2)) * 0.06 * (1 - sl * 0.6) + ch.s * 0.5; B.bell.scale.set(1 + p, 1 - p, 1 + p); body.position.y -= p * 0.4 * h * 0.5; } m.tents.forEach((b, i) => { b.rotation.x += sin(T * 1.6 - i * 1.1) * 0.17 + ch.tent * 0.45 + ch.armx * 0.3; b.rotation.z += sin(T * 1.2 + i * 2) * 0.13 + (i % 2 ? 1 : -1) * ch.armz * 0.3; });
  // small lives of their own
  for (const n2 of ['flame', 'flameL', 'flameM', 'flameR', 'collar']) { const f = B[n2]; if (!f) continue; const k = 1 + sin(t * 13 + n2.length) * 0.08 + sin(t * 7.3 + n2.length * 2) * 0.06, big = 1 + ch.glow * 0.45 + ch.s * 0.8; f.scale.set(k * (1 - sl * 0.3) * big, ((2 - k) * (1 - sl * 0.4) + x.hp * 0.25) * big, k * (1 - sl * 0.3) * big); if (n2 !== 'collar') { f.rotation.z += sin(t * 5 + n2.length) * 0.09; f.rotation.x -= clamp(m.v / h * 0.07, -0.2, 0.5); } }
  if (B.halo) { const k = 1 + sin(t * 2) * 0.03 + x.hp * 0.08 + ch.glow * 0.18; B.halo.scale.set(k, k, 1); B.halo.rotation.z += sin(t * 0.5) * 0.15 + ch.glow * 0.8; } if (B.gem) B.gem.rotation.z += sin(t * 0.8) * 0.04; if (B.bubble) B.bubble.scale.setScalar((0.5 + 0.7 * (0.5 + 0.5 * sin(t * 1.4))) * (1 - min(1, x.hp))); if (B.tree) B.tree.rotation.z += sin(t * 0.8) * 0.02;
  for (const b of m.list) { if (b.userData.mo && b !== body) ambient(b, t, sl, x.go * 0.5 + ch.glow * 0.3); const a = b.userData.add; if (a) { b.rotation.x += a[0]; b.rotation.y += a[1]; b.rotation.z += a[2]; b.userData.add = null; } }
  for (const L of m.legs) { const g = ch.legs[L.n]; L.off.set(g ? g.x : 0, g ? g.y : 0, g ? g.z : 0).multiplyScalar(L.len); L.pitch = g ? g.p : 0; L.free = g ? clamp(g.free) : 0; } for (const L of m.feet) { const g = ch.legs[L.n]; L.off.set(g ? g.x : 0, g ? g.y : 0, g ? g.z : 0).multiplyScalar(h); L.pitch = g ? g.p : 0; L.free = g ? clamp(g.free) : 0; }
  if (st.ground && (m.legs.length || m.feet.length)) { const l2 = m.legs.length ? m.legs : m.feet; m.look2 = ((m.look2 ?? 0) + 1) % l2.length; const one = l2[m.look2], P = one.foot ?? one.p, q = clamp(st.ground(P[0] + one.off.x, P[2] + one.off.z), -0.3 * h, 0.3 * h); one.goal = Number.isFinite(q) ? q : 0; let least = 0, f = 0, bk = 0; for (const L of l2) { L.h = (L.h ?? 0) + ((L.goal ?? 0) - (L.h ?? 0)) * damp(14, dt); least = min(least, L.h); if (L.kind === 'F') f += L.h / 2; if (L.kind === 'B') bk += L.h / 2; } body.position.y += least * 0.75 + max(0, (f + bk) / 2 - least) * 0.2; if (rig.legs.length > 3) body.rotation.x -= clamp((f - bk) / max(0.1, abs(rig.legs[0].hip[2] - rig.legs[2].hip[2])), -0.3, 0.3) * 0.7; }
}
const NONE = { x: 0, y: 0, z: 0, e: 0, h: 0 };
// parts that move by themselves (mo in the forms)
function ambient(b, t, sl, mv) { const mo = b.userData.mo; for (const [ax, amp, sp = 1.5, ph0 = 0, ex = 0] of (Array.isArray(mo[0]) ? mo : [mo])) { const v = sin(t * sp + ph0) * amp * (1 - sl * 0.6) + ex * mv; if (ax === 'spin') b.rotation.z += t * amp; else if (ax === 'spinY') b.rotation.y += t * amp; else if (ax === 's') b.scale.addScalar(v); else if (ax[0] === 'p') b.position[ax[1]] += v; else b.rotation[ax] += v; } }

// ---------- 6. ONE WALK THROUGH THE SKELETON, from the root to the tips
function hang(m, st, ch, dt, sl) {
  const n = max(1, min(4, Math.ceil(dt / 0.018))), hd = dt / n, lite = st.lite;
  for (const b of m.list) {
    const u = b.userData, p = b.parent?.isBone ? b.parent.userData : null, job = u.job; if (p) { u.ws = p.ws * (p.sy ?? 1); u.wp.copy(b.position).multiplyScalar(1).multiply(A.set(p.sx ?? 1, p.sy ?? 1, p.sz ?? 1)).applyQuaternion(p.wq).add(p.wp); } else { u.wp.copy(b.position); u.wq.identity(); } u.sx = b.scale.x * (p?.sx ?? 1); u.sy = b.scale.y * (p?.sy ?? 1); u.sz = b.scale.z * (p?.sz ?? 1);
    if (job?.leg) reach(m, job.leg, p, u); else if (job?.foot) { const L = job.foot, f = L.free; if (f < 0.999) { // a foot stays on the ground while the body moves above it
        A.copy(L.restV).add(L.off); A.y = max(A.y, L.restV.y) + (L.h ?? 0); C.copy(A).sub(p.wp); Q.copy(p.wq).invert(); C.applyQuaternion(Q); C.set(C.x / p.sx, C.y / p.sy, C.z / p.sz); D.copy(b.position).add(E.copy(L.off).multiplyScalar(f)); F.copy(C).sub(D); const far = F.length(), most = m.h * 0.13; if (far > most) F.multiplyScalar(most / far); b.position.copy(D).addScaledVector(F, 1 - f); Q1.setFromAxisAngle(E.set(1, 0, 0), L.pitch); Q2.copy(Q).multiply(Q1); b.quaternion.identity().multiply(Q1).slerp(Q2, 1 - f); b.scale.set(1 / p.sx, 1 / p.sy, 1 / p.sz); } else { b.position.add(L.off); b.rotation.x = L.pitch; } }
    if (p) u.wq.copy(p.wq).multiply(b.quaternion); else u.wq.copy(b.quaternion);
    if (job?.swing && !lite && p) { const s = job.swing, len = s.len * u.sy; C.copy(s.dir).applyQuaternion(u.wq); A.copy(C).multiplyScalar(len).add(u.wp); if (!s.on || m.jump || dt > 0.2) { s.on = true; s.x.copy(A); s.v.set(0, 0, 0); } else { D.copy(s.x).applyMatrix4(MD).sub(s.x); const q = D.length(), most = len * 0.8; if (q > most) D.multiplyScalar(most / q); s.x.addScaledVector(D, s.air); }
      for (let i = 0; i < n; i++) { E.copy(A).sub(s.x).multiplyScalar(s.k).addScaledVector(s.v, -s.c); s.v.addScaledVector(E, hd); s.x.addScaledVector(s.v, hd); }
      const low = Math.min(0.02 * m.h, s.floor ??= (u.at.y + s.dir.y * s.len)); let lies = 0; if (s.x.y < low) { lies = Math.min(1, (low - s.x.y) / len); s.x.y = low; if (s.v.y < 0) s.v.y *= -0.15; s.v.x *= 0.9; s.v.z *= 0.9; }   // nothing hangs through the floor
      F.copy(s.x).sub(u.wp); const r = F.length(); if (r > 1e-5) { F.divideScalar(r); const co = clamp(C.dot(F), -1, 1), an = Math.acos(co), most = s.most * (1 + sl * 0.2) + lies * 1.4; if (an > most) { N.crossVectors(C, F); if (N.lengthSq() > 1e-10) { F.copy(C).applyAxisAngle(N.normalize(), most); } else F.copy(C); s.v.multiplyScalar(0.9); } s.x.copy(F).multiplyScalar(len).add(u.wp); Q.setFromUnitVectors(C, F); u.wq.premultiply(Q); b.quaternion.copy(Q1.copy(p.wq).invert()).multiply(u.wq); } }
  }
}
// hip, knee and ankle so that the foot is where it should be
function reach(m, L, p, u) {
  Q.copy(p.wq).invert(); const hip = u.wp, f = L.free;
  // where the ankle should be: on the ground (in the creature's own space), or along with the body
  A.copy(L.ankV).add(L.off); A.y += L.h; const foot = max(0.02 * L.len, L.toe * 0.8), back = max(0.01, -L.heel * 0.8); if (L.pitch > 0) { A.y += sin(L.pitch) * foot * 0.8; A.z += (1 - cos(L.pitch)) * foot * 0.6; } else A.y += sin(-L.pitch) * back; if (f < 1) A.y = max(A.y, L.ankV.y * 0.5 + L.h);
  C.copy(A).sub(hip).applyQuaternion(Q); if (f > 0) { D.copy(L.ankV).sub(L.hipV).add(L.off); C.lerp(D, f); }
  const la = L.la * u.ws, lb = L.lb * u.ws; let d = C.length(); const most = (la + lb) * 0.9985, least = abs(la - lb) + (la + lb) * 0.12; if (d > most) { C.multiplyScalar(most / d); d = most; } else if (d < least) { C.multiplyScalar(least / max(1e-5, d)); d = least; }
  D.copy(C).divideScalar(d); E.copy(L.pole).addScaledVector(D, -L.pole.dot(D)); if (E.lengthSq() < 1e-6) E.set(0, 0, 1); E.normalize(); const a = clamp((la * la + d * d - lb * lb) / (2 * d), -la, la), hgt = sqrt(max(0, la * la - a * a)); K.copy(D).multiplyScalar(a).addScaledVector(E, hgt);
  Q1.setFromUnitVectors(F.copy(L.up).normalize(), N.copy(K).normalize()); L.b.quaternion.copy(Q1); F.copy(L.lo).normalize(); N.copy(C).sub(K).normalize(); Q2.setFromUnitVectors(F, N); L.k.quaternion.copy(Q1).invert().multiply(Q2);
  // the foot lies on the ground, whatever the leg does
  Q3.setFromAxisAngle(E.set(1, 0, 0), L.pitch); Q1.copy(Q).multiply(Q3); if (f > 0) Q1.slerp(Q3, f); L.a.quaternion.copy(Q2).invert().multiply(Q1); if (m.S.hang) { L.a.quaternion.slerp(Q.identity(), m.S.hang); }
}
