// THE EYE FOR TALKS AND SCENES. Both give back a function that ends the shot. If there is no good place for the eye, it stays where it is
import * as THREE from 'three';
import { V, clamp } from './world/field.js';
import { view } from './view.js';
const rad = Math.PI / 180, soft = k => k * k * (3 - 2 * k), M = new THREE.Matrix4(), a = V(), b = V();
// how far one can go from p along dir before rock, a trunk or a bush is in the way
function room(w, p, dir, most, low = 0.5) { let far = w.field.clear(p, dir, most, 0.35); for (const o of w.solids) { if (o.off || !o.p || (o.high ?? 0) < low) continue; a.copy(o.p).sub(p); const s = clamp(a.dot(dir), 0, most); if (s < 0.5) continue; b.copy(p).addScaledVector(dir, s).sub(o.p); const h = b.dot(o.up); b.addScaledVector(o.up, -h); if (h < o.high + 0.35 && b.length() < (o.r ?? 0.4) + (o.high < 1.5 ? 0.55 : 0.4)) far = Math.min(far, s - 0.4); } return far; }
// leads the eye from where it is to pos and look, softly, and then lets it breathe
function lead(w, pos, look, up, fov, sec, drift) {
  const e0 = w.eye.position.clone(), q0 = w.eye.quaternion.clone(), f0 = w.eye.fov, q1 = new THREE.Quaternion(), p = V(), side = V().crossVectors(V().copy(look).sub(pos), up).normalize(); let t = 0, k = 0;
  w.takeEye((dt, e) => { t += dt; k = Math.min(1, t / sec); const s = soft(k); drift ? drift(p.copy(pos), t) : p.copy(pos).addScaledVector(side, Math.sin(t * 0.35) * 0.07); q1.setFromRotationMatrix(M.lookAt(p, look, up)); e.position.lerpVectors(e0, p, s); e.quaternion.slerpQuaternions(q0, q1, s); e.fov = f0 + (fov - f0) * s; e.up.copy(up); e.updateProjectionMatrix(); });
}
// two who talk: from the side, a little behind the one who listens. The one who speaks stands on the right, both a little to the left, as the answers come in at the right. Black edges are no matter here (world.js, draw)
export function between(w, q) {
  const up = w.m.up.clone(), A = w.me.box.position.clone(), B = q.b.box.position.clone(), d = B.clone().sub(A); d.addScaledVector(up, -d.dot(up)); const gap = d.length(); if (gap < 0.05) return () => {}; d.divideScalar(gap); let len = gap; { // who stands too close, or is very big, takes a step back
    const want = Math.max(gap, 0.7 * (w.me.wide + q.b.wide) + 0.45); if (want > gap + 0.05) { const g = w.drop(B.clone().addScaledVector(d, -want).addScaledVector(up, 0.5)); if (g.n.dot(up) > 0.75 && w.solids.every(o => o.off || !o.p || o.p.distanceTo(g.p) > (o.r ?? 0.4) + 0.4)) { A.copy(g.p); len = want; } } }
  const s = V().crossVectors(d, up), from = w.m.p.clone(), high = Math.max(w.me.high, q.b.high), mid = A.clone().lerp(B, 0.5).addScaledVector(up, high * 0.5), fov = 34, tan = Math.tan(fov / 2 * rad), wide = view.w / view.h;
  // face each other
  let t = 0; const turn = w.thing({ update(o, dt) { t += dt; if (len > gap) { const g = w.drop(from.clone().lerp(A, soft(Math.min(1, t / 0.6)))); w.m.p.copy(g.p).addScaledVector(g.n, w.m.r); } w.m.ahead.lerp(d, 1 - Math.exp(-dt * 8)).addScaledVector(w.m.up, -w.m.ahead.dot(w.m.up)).normalize(); if (t > 1.2) w.drops(o); } });
  let best = null; const eyes = [[A, w.me.high], [B, q.b.high]].map(([c, h]) => V().copy(c).addScaledVector(up, Math.min(1, h * 0.6)));
  // first a place from where nothing hides the two; if there is none, bushes may stand in between (they thin out before the eye)
  for (const low of [0.5, 1.5]) { if (best && best.l > best.need * 0.7) break; best = null; for (const side of [1, -1]) for (const back of [0.2, 0.5, 0.8, 1.1, -0.15, -0.5]) for (const lift of [0.16, 0.34, 0.6]) { const need = Math.max(2.9, high * 1.75 / (2 * tan), ((len * Math.cos(back) + (w.me.wide + q.b.wide) * 0.9) / 2 + 0.3) / (tan * wide * 0.8)), o = V().addScaledVector(s, side * Math.cos(back)).addScaledVector(d, -Math.sin(back)).addScaledVector(up, lift).normalize(), end = V().copy(mid).addScaledVector(o, need), free = Math.min(need, ...eyes.map(c => { const to = V().copy(end).sub(c), l = to.length(); return room(w, c, to.divideScalar(l), l, low) / l * need; })), v = free / need * 3 + (side > 0 ? 0.35 : 0) - Math.abs(back - 0.2) * 0.35 - lift * 0.4; if (!best || v > best.v) best = { v, o, l: free, need }; } }
  best.l = Math.max(best.l, Math.min(best.need, 1.9));
  const pos = mid.clone().addScaledVector(best.o, best.l), right = V().crossVectors(V().copy(best.o).negate(), up).normalize(), look = mid.clone().addScaledVector(up, high * 0.08).addScaledVector(right, best.l * tan * wide * 0.34), undo = w.clearing(mid, up, 2.2 + high * 0.5); w.focus = mid; lead(w, pos, look, up, fov, 0.9);
  return () => { w.focus = null; undo?.(); w.drops(turn); w.giveEye(); };
}
// someone great: from low behind the small one, looking up. The eye creeps nearer
export function below(w, x) {
  const up = w.m.up.clone(), A = w.me.box.position.clone(), B = x.b.box.position.clone(), d = B.clone().sub(A); d.addScaledVector(up, -d.dot(up)); const gap = d.length(); if (gap < 0.05) return () => {}; d.divideScalar(gap); const s = V().crossVectors(d, up), h = w.me.high, k = Math.max(0.9, h ** 0.8), from = A.clone().addScaledVector(up, h * 0.8); let best = null;
  for (const side of [1.15, -1.15, 1.9, -1.9]) { const o = V().addScaledVector(d, -2.7 * k).addScaledVector(s, side * k).addScaledVector(up, 0.15 * k), l = o.length(); o.divideScalar(l); const free = room(w, from, o, l); if (!best || free / l > best.v + 0.05) best = { v: free / l, o, l: Math.min(l, free) }; } if (best.v < 0.5) return () => {};
  const pos = from.clone().addScaledVector(best.o, best.l), look = A.clone().lerp(B, 0.72).addScaledVector(up, Math.max(h * 0.6, x.b.high * 0.42)), undo = w.clearing(A.clone().lerp(B, 0.5), up, 3 + gap * 0.5); w.focus = B; lead(w, pos, look, up, 47, 1.2, (p, t) => p.addScaledVector(d, Math.min(0.9, t * 0.07) * k)); return () => { w.focus = null; undo?.(); w.giveEye(); };
}

// alone, with the eyes closed: from the front, near, a little from below
export function alone(w) {
  const up = w.m.up.clone(), A = w.me.box.position.clone(), h = w.me.high, from = A.clone().addScaledVector(up, h * 0.62), s = V().crossVectors(w.m.ahead, up).normalize(); let best = null;
  for (const a of [0.35, -0.35, 0.8, -0.8, 1.4, -1.4, 2.2]) { const o = w.m.ahead.clone().applyAxisAngle(up, a).addScaledVector(up, 0.12).normalize(), need = 2.4 + h * 1.5, free = room(w, from, o, need, 0.8); if (!best || free / need > best.v + 0.08) best = { v: free / need, o, l: Math.min(need, free) }; } void s;
  const pos = from.clone().addScaledVector(best.o, Math.max(1.6, best.l)), undo = w.clearing(A, up, 2.5); w.focus = A; lead(w, pos, from.clone().addScaledVector(up, -h * 0.12), up, 40, 1.1, (p, t) => p.addScaledVector(best.o, -Math.min(0.5, t * 0.05) * h)); return () => { w.focus = null; undo?.(); w.giveEye(); };
}
