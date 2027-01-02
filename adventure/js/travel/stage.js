// A WORLD SEEN FROM AFAR, the real one: the grove, the hollow world (outside or inside), the ribbon, the ring, or the Anti-Grove from above.
// Meanwhile the one who travels waits where it stands, and everything is put back in the end.
//   const S = far(w, game, layer, { night, from })   await S.show('grove', { shift })   S.pins([{ at, el, out }])   S.face(spot)   S.stop()
import * as THREE from 'three';
import { V, clamp, step, mix } from '../world/field.js';
import { HOME } from '../realms/grove.js';
import * as RIBBON from '../realms/ribbon.js';
import * as RING from '../realms/ring.js';
import * as ANTI from '../realms/anti.js';
import { view, spot } from '../view.js';
import { LOOK } from '../world/picture.js';
import { hereIn } from './places.js';
const { sin, cos, exp, atan2, asin, abs, max, min } = Math, Y = V(0, 1, 0), A = V(), B = V(), C = V(), D = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
const BALL = { // centre, distance, lens, how it is turned at first, where the light stands
  grove: { c: HOME.clone().add(V(0, 12, 0)), d: 198, f: 40, yaw: 0.3, pitch: 0.42, r: 58, ball: HOME }, hollow: { c: V(0, 0, 0), d: 166, f: 42, yaw: 0.5, pitch: 0.42, r: 60, ball: V(0, 0, 0) }, inside: { c: V(0, 0, 0), d: -3, f: 88, yaw: 0.3, pitch: -0.45, r: 9, inner: true },
  ribbon: { c: RIBBON.AT, d: 205, f: 46, yaw: -0.58, pitch: 0.5, r: 48 }, ring: { c: RING.AT, d: 206, f: 50, yaw: -0.62, pitch: 0.55, r: 96 },
};
export function far(w, game, layer, { night = false, from = false, onTurn } = {}) {
  const m = w.m, e = w.eye, home = hereIn(), keep = { p: m.p.clone(), up: m.up.clone(), n: m.normal.clone(), a: m.ahead.clone(), v: m.v.clone(), g: m.ground }, realmOf = { anti: game.anti, ribbon: game.rib, ring: game.ring, valley: game.val }, was = { stop: game.ring.stop, far: e.far }, me = { home, you: keep.p };
  let in_ = home, key = '', side = 1, T = null, yaw = 0, pitch = 0, toYaw = 0, toPitch = 0, spin = 0, shift = 0, toShift = 0, pins = [], hold = null, gone = false, blend = from ? 0 : 1; const eye0 = e.position.clone(), q0 = e.quaternion.clone(), f0 = e.fov, cur = { p: V(), l: V(), f: 50 }, to = { p: V(), l: V(), f: 50 }; let fresh = true, turn = 0;
  const veil = document.createElement('i'); veil.className = 'tv-veil'; layer.prepend(veil);
  const box = document.createElement('div'); box.className = 'tv-pins'; veil.after(box);
  // from one realm into another, unseen. The grove and the hollow world are always there
  const into = k => { if (in_ === k) return; const big = x => realmOf[x]; big(in_)?.leave(); in_ = k; if (k === 'valley') game.val.enter(); else big(k)?.enter(); w.blended = -1; };
  const dir = (y, p, o) => o.set(sin(y) * cos(p), sin(p), cos(y) * cos(p));
  // where the light comes from, and who is near enough to be seen: both go by where the one who travels stands
  const stand = () => { if (T) { dir(yaw, pitch, D); if (T.inner) { m.p.copy(T.c).addScaledVector(D, -T.r); m.up.copy(D).negate(); } else { m.up.copy(D).multiplyScalar(0.75).addScaledVector(Y, 0.6).normalize(); m.p.copy(T.c).addScaledVector(D, T.r); if (key === 'ring' || key === 'ribbon') { m.up.copy(Y); m.p.copy(T.c).addScaledVector(Y, T.r); } } } else { m.up.set(0, side, 0); m.p.set(0, side * 34, 0).add(ANTI.AT); } m.normal.copy(m.up); m.ahead.set(m.up.y, m.up.z, m.up.x).addScaledVector(m.up, -(m.up.x * m.up.y + m.up.y * m.up.z + m.up.z * m.up.x)).normalize(); m.v.set(0, 0, 0); m.ground = true; w.trail.length = 0; };
  const look = (dt, E) => {
    if (gone) return; w.skyUp = T ? Y : V(0, side, 0); shift += (toShift - shift) * (1 - exp(-dt * 5)); if (fresh) shift = toShift;
    if (T) { // one turns it with a finger, and it runs on a little
      if (!hold && abs(spin) > 0.01) { toYaw += spin * dt; spin *= exp(-dt * 3.2); } const k = 1 - exp(-dt * (hold ? 22 : 5)); yaw += (toYaw - yaw) * k; pitch += (toPitch - pitch) * k; dir(yaw, pitch, D); const wide = max(1, 2.05 / (view.w / view.h)), d = T.inner ? T.d : T.d * wide; E.up.copy(Y); cur.p.copy(T.c).addScaledVector(D, d); cur.l.copy(T.c); if (T.inner) cur.l.addScaledVector(D, -17); cur.f = T.f; C.crossVectors(B.copy(cur.l).sub(cur.p).normalize(), Y).normalize().multiplyScalar(-shift * abs(d) * Math.tan(T.f * Math.PI / 360) * 2 * view.w / view.h); cur.p.add(C); cur.l.add(C);
    } else { const k = fresh ? 1 : 1 - exp(-dt * 4.2); cur.p.lerp(to.p, k); cur.l.lerp(to.l, k); cur.f += (to.f - cur.f) * k; E.up.set(0, side, 0); }
    fresh = false; E.position.copy(cur.p); E.lookAt(cur.l); E.fov = cur.f; if (blend < 1) { blend = min(1, blend + dt / 1.15); const k = step(0, 1, blend); Q.copy(E.quaternion); E.position.lerpVectors(eye0, cur.p, k); E.quaternion.slerpQuaternions(q0, Q, step(0, 0.75, blend)); E.fov = mix(f0, cur.f, k); }
    E.far = 1100; E.updateProjectionMatrix(); E.updateMatrixWorld(); w.focus = T ? T.inner ? T.c : m.p : cur.l; w.scene.fog.near = T ? T.inner ? 60 : 260 : 420; w.scene.fog.far = T ? T.inner ? 260 : 900 : 1000; stand(); place(E);
  };
  const late = () => { LOOK.tint.set('#ffffff'); if (T?.inner) w.inside = 1; if (night && T && !T.inner) { if (w.sky.a !== 'night' || w.sky.k) w.sky.set('night'); w.scene.fog.color.set('#2a2f78'); } };
  const place = E => { const u = view.h / 393; for (const q of pins) { B.copy(q.at); A.copy(B).project(E); const x = (A.x + 1) / 2 * view.w, y = (1 - A.y) / 2 * view.h; let on = A.z < 1 && x > 8 && x < view.w * (me.edge?.() ?? 1) - 8 && y > 44 * u && y < view.h - 6 && blend > 0.7; if (on && T?.ball) { C.copy(B).sub(T.ball).normalize(); on = C.dot(D.copy(E.position).sub(B).normalize()) > -0.02; } if (q.on !== on) { q.on = on; q.el.classList.toggle('away', !on); q.el.tabIndex = on ? 0 : -1; } q.x = x; q.y = y; q.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } names(u); me.moved?.(); };
  // no name leaves the picture, and none lies over another: it moves aside, or changes to the other side of its dot. Where there is no room at all, only the dot stays. What is picked comes first, then the places, then You
  const names = u => {
    const full = [], right = view.w * (me.edge?.() ?? 1) - 6, first = q => (q.el.classList.contains('on') ? 0 : q.el.classList.contains('me') ? 2 : 1); if (!layer.classList.contains('deep')) for (const o of layer.querySelectorAll(':scope > .tv-home, :scope > .tv-seg')) if (!o.hidden) full.push([o.offsetLeft, o.offsetTop, o.offsetLeft + o.offsetWidth, o.offsetTop + o.offsetHeight]);
    for (const q of pins.filter(p => p.on).sort((a, b) => first(a) - first(b))) {
      const s = q.el.lastElementChild, own = q.el.classList.contains('me') || q.el.classList.contains('over'), key = first(q) + ' ' + view.w; if (q.key !== key || !q.w) { q.key = key; q.w = s.offsetWidth; q.h = s.offsetHeight; }
      const l = min(max(q.x - q.w / 2, 6), right - q.w); let ok = null; for (const up of [q.up ?? own, !(q.up ?? own)]) { const t = up ? q.y - 10 * u - q.h : q.y + 12 * u, r = [l, t, l + q.w, t + q.h]; if (t < 50 * u || r[3] > view.h - 4 || full.some(f => r[0] < f[2] + 4 && r[2] > f[0] - 4 && r[1] < f[3] && r[3] > f[1])) continue; ok = r; q.up = up; break; }
      q.el.classList.toggle('mute', !ok); if (ok) { full.push(ok); q.el.classList.toggle('up', q.up); s.style.transform = `translateX(${(l - q.x).toFixed(1)}px)`; }
    } };
  const pause = s => new Promise(r => setTimeout(r, s * 1000));
  // what one looks at. o.side: of the Anti-Grove, o.hole: close to that hole, o.low: from lower down, o.shift: how far aside, as a part of the picture
  me.show = async (k, o = {}) => {
    const my = ++turn, realm = k === 'inside' ? 'hollow' : k, cut = k !== key || (k === 'anti' && (o.side ?? 1) !== side), still = from && blend === 0 && realm === home && !key; if (cut && !still && key) { veil.classList.add('on'); me.pins([]); await pause(0.2); if (gone || my !== turn) return false; } else if (cut && !still) { veil.classList.add('on'); await pause(0.05); if (gone || my !== turn) return false; }
    if (!key) { w.held = true; w.flying = true; w.afar = home; game.ring.stop = true; } if (cut) { into(realm === 'grove' || realm === 'hollow' ? (realm === home ? home : realm) : realm); key = k; side = o.side ?? 1; T = BALL[k] ?? null; fresh = true; if (!still) blend = 1; if (T) { const mine = still && T.ball ? A.copy(keep.p).sub(T.ball).normalize() : null; yaw = toYaw = mine ? atan2(mine.x, mine.z) : T.yaw; pitch = toPitch = mine ? clamp(asin(mine.y), -1.1, 1.1) : T.pitch; } w.sky.first = true; if (k === 'inside') w.inside = 1; else if (T) w.inside = 0; }
    toShift = o.shift ?? 0; if (!T) { const s = side, h = ANTI.HOLES[o.hole]; if (h) { const wide = 104 * toShift * s; to.l.set(h.x - wide, 0, h.z); to.p.set(h.x - wide, s * 92, h.z + 52); to.f = 50; } else if (o.low) { to.l.set(8, 0, -72); to.p.set(8, s * 150, 178); to.f = 44; } else { const x = 8 - s * (4 + 240 * toShift); to.l.set(x, 0, -72); to.p.set(x, s * 232, 46); to.f = 50; } const wide = max(1, 2.05 / (view.w / view.h)); to.p.sub(to.l).multiplyScalar(wide).add(to.l); to.p.add(ANTI.AT); to.l.add(ANTI.AT); }
    w.takeEye(look); w.lastly = late; if (cut && !still) { await pause(0.16); if (gone || my !== turn) return false; veil.classList.remove('on'); } return true;
  };
  me.pins = l => { pins = l; box.replaceChildren(...l.map(q => { q.el.classList.add('tv-pin', 'away'); return q.el; })); };
  // turns the world until this spot is in front
  me.face = p => { if (!T) return; A.copy(p).sub(T.ball ?? T.c).normalize(); if (T.inner) A.negate(); else if (!T.ball) return; let y = atan2(A.x, A.z); y = toYaw + atan2(sin(y - toYaw), cos(y - toYaw)); toYaw = y; toPitch = clamp(asin(A.y) * 0.8 + (T.inner ? 0 : 0.12), -1.15, 1.15); spin = 0; };
  Object.defineProperties(me, { key: { get: () => key }, side: { get: () => side }, ball: { get: () => !!T } });
  const down = x => { if (!T || hold || x.target.closest('button')) return; const [a, b] = spot(x); hold = { id: x.pointerId, a, b, at: x.timeStamp }; spin = 0; }, move = x => { if (!hold || x.pointerId !== hold.id) return; const [a, b] = spot(x), dx = a - hold.a, dy = b - hold.b, dt = max(0.006, (x.timeStamp - hold.at) / 1000), k = 2.6 / view.h * (T.inner ? -0.5 : 1); hold.a = a; hold.b = b; hold.at = x.timeStamp; toYaw -= dx * k; toPitch = clamp(toPitch + dy * k, -1.25, 1.25); spin = mix(spin, clamp(-dx * k / dt, -4, 4), 0.4); onTurn?.(); }, up = x => { if (x.pointerId === hold?.id) hold = null; };
  layer.addEventListener('pointerdown', down); layer.addEventListener('pointermove', move); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) layer.addEventListener(n, up);
  me.stop = (glide = false) => {
    if (gone) return; gone = true; layer.remove(); if (!key) return; w.lastly = null; w.skyUp = null; w.focus = null; if (night && (home === 'ribbon' || home === 'ring') && in_ === home) into('grove'); into(home); const back = glide && home === in_ && (key === home || key === 'inside');
    m.p.copy(keep.p); m.up.copy(keep.up); m.normal.copy(keep.n); m.ahead.copy(keep.a); m.v.set(0, 0, 0); m.ground = keep.g; w.held = false; w.flying = false; w.afar = null; w.meSet = false; game.ring.stop = was.stop; e.far = was.far; const [n, f] = { anti: [90, 330], ribbon: [46, 210], ring: [46, 200] }[home] ?? [34, 150]; w.scene.fog.near = n; w.scene.fog.far = f; w.blended = -1; w.inside = home === 'hollow' && keep.p.length() < 20.2 ? 1 : 0; w.sky.first = true; w.nearAt = null; w.giveEye(); if (!back) w.glide = null; w.cam.fresh = true;
  };
  return me;
}
