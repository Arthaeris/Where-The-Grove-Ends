// THE VALLEY, SEEN FROM AFAR: the real one, not a picture. The eye stands off the near bank: the spring is at the left, and the river runs to the right.
//   all: the whole island, each land with a line to its label.  near(z): along the river, everybody on their own land.  land(i): right in front of one land
import { V, clamp } from '../world/field.js';
import { VAL, V_, bed, high, placeOf } from '../realms/valley.js';
import { view, spot } from '../view.js';
const { tan, max, min, exp, abs, PI } = Math, NS = 'http://www.w3.org/2000/svg';
export function valleyMap(w, val, layer, o) {
  const end = val.peek(), cur = { p: V(), l: V(), f: 46 }, to = { p: V(), l: V(), f: 46 }, A = V(), n = () => V_.lands.length, mid = i => { const q = placeOf(i), z = (q.z0 + q.z1) / 2, x = bed(z) + q.side * 8.6; return { x, z, y: high(x, z), side: q.side }; };
  const svg = document.createElementNS(NS, 'svg'), lines = [], labels = V_.lands.map((e, i) => { const l = o.label(e, i); layer.append(l); const k = document.createElementNS(NS, 'path'); svg.append(k); lines.push(k); return l; }); svg.setAttribute('class', 'v-lines'); layer.prepend(svg);
  let mode = '', z = 14, land = 0, settled = false, fresh = true, run = 0, tags = new Map(); const M = {}, low = 8, far = () => max(low, V_.len - 9);
  const set = (a, b, f) => { to.p.set(...a).add(VAL); to.l.set(...b).add(VAL); to.f = f; if (fresh) { cur.p.copy(to.p); cur.l.copy(to.l); cur.f = f; fresh = false; } };
  const aim = () => {
    if (mode === 'all') { const c = (V_.len - 9) / 2, half = (V_.len + 15) / 2, s = max(0.5, half * 1.24 / (77.7 * tan(23 * PI / 180) * max(1.2, view.w / view.h))); set([-66 * s, 38 * s, c], [0, -3, c], 46); }
    else if (mode === 'near') set([-37, 23, z + 5], [0, -5.5, z], 42);
    else if (mode === 'land') { const m = mid(land); set([m.x - m.side * 12.5, m.y + 9.5, m.z - 4], [m.x + m.side * 0.6, m.y - 0.2, m.z], 46); val.focus = V(m.x, m.y, m.z).add(VAL); }
  };
  const go = m => { mode = m; layer.dataset.mode = m; settled = false; aim(); if (m !== 'land') { val.focus = null; for (const t of tags.values()) t.remove(); tags.clear(); } o.moved?.(M); };
  M.all = () => go('all'); M.near = q => { z = clamp(q ?? z, low, far()); go('near'); }; M.land = i => { land = i; z = clamp(mid(i).z, low, far()); go('land'); };
  Object.defineProperties(M, { mode: { get: () => mode }, i: { get: () => land }, z: { get: () => z } }); M.zOf = i => mid(i).z; M.sees = i => mode === 'all' || mode === 'land' ? mode === 'all' || i === land : abs(mid(i).z - z) < 20 * max(0.8, view.w / view.h / 2.17);
  // a finger moves one along the river
  let hold = null; const down = e => { if (mode !== 'near') return; hold = { x: spot(e)[0], z, far: 0 }; run = 0; }, move = e => { if (!hold) return; const x = spot(e)[0], d = (hold.x - x) * 62 / view.w; hold.far = max(hold.far, abs(x - hold.x)); const was = z; z = clamp(hold.z + d, low, far()); run = z - was; aim(); if (hold.far > 6) o.moved?.(M); }, up = () => { if (hold && hold.far > 8) M.slid = performance.now(); hold = null; };
  layer.addEventListener('pointerdown', down); layer.addEventListener('pointermove', move); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) layer.addEventListener(k, up); layer.addEventListener('wheel', e => { if (mode === 'near') { z = clamp(z + (e.deltaX + e.deltaY) * 0.03, low, far()); aim(); o.moved?.(M); } }, { passive: true });
  const put = (l, x, y) => { l.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; };
  const seen = (e, x, y, q) => { A.set(x, y, q).add(VAL).project(e); return { x: (A.x + 1) / 2 * view.w, y: (1 - A.y) / 2 * view.h, ok: A.z < 1 }; };
  const place = e => {
    const u = view.h / 393, edge = o.edge();
    if (mode === 'all') for (const side of [1, -1]) {
      const l = []; for (let i = 0; i < n(); i++) { const m = mid(i); if (m.side === side) l.push({ i, ...seen(e, m.x, m.y + 0.5, m.z) }); } l.sort((a, b) => a.x - b.x); const a0 = edge.l + 48 * u, a1 = view.w - edge.r - 48 * u, gap = min(118 * u, l.length > 1 ? (a1 - a0) / (l.length - 1) : 0); l.forEach((q, k) => { q.t = max(q.x, a0 + k * gap, k ? l[k - 1].t + gap : 0); }); for (let k = l.length - 1; k >= 0; k--) l[k].t = min(l[k].t, a1 - (l.length - 1 - k) * gap);
      for (const q of l) { const y = side > 0 ? edge.t + 62 * u : view.h - edge.b - 4 * u; put(labels[q.i], q.t, y); lines[q.i].setAttribute('d', `M${q.t.toFixed(1)} ${(side > 0 ? y + 3 : y - 62 * u).toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`); }
    } else if (mode === 'near') for (let i = 0; i < n(); i++) { const m = mid(i), q = seen(e, m.x, m.y + 0.4, m.z), l = labels[i], on = q.ok && q.x > edge.l - 20 && q.x < view.w - edge.r + 20; l.style.visibility = on ? '' : 'hidden'; if (on) put(l, q.x, max(q.y, edge.t + 70 * u)); }
    else { const used = []; for (const [m, T] of [...val.friends()].sort((a, b) => a[1].b.box.position.distanceToSquared(e.position) - b[1].b.box.position.distanceToSquared(e.position))) { const b = T.b; if (!b.c || !o.lives(m, land)) continue; let t = tags.get(m); if (!t) { tags.set(m, t = o.tag(m)); layer.append(t); } const d = b.box.position; A.copy(d); A.y += b.high * 1.02 + 0.15; A.project(e); const x = (A.x + 1) / 2 * view.w, y = (1 - A.y) / 2 * view.h, on = A.z < 1 && x > edge.l + 20 && x < view.w - edge.r - 20 && y > edge.t + 16 && y < view.h - edge.b - 60 * u && used.every(q => abs(q[0] - x) > 112 * u || abs(q[1] - y) > 24 * u); t.style.visibility = on ? '' : 'hidden'; if (on) { used.push([x, y]); put(t, x, y); } } }
    if (mode === 'land') for (const [m, t] of tags) if (!val.friends().has(m)) { t.remove(); tags.delete(m); }
    if (mode !== 'near') for (const l of labels) l.style.visibility = '';
  };
  w.takeEye((dt, e) => { if (!hold && abs(run) > 0.01 && mode === 'near') { z = clamp(z + run, low, far()); run *= exp(-dt * 5); aim(); o.moved?.(M); } const k = 1 - exp(-dt * (mode === 'near' && hold ? 18 : 4.2)); cur.p.lerp(to.p, k); cur.l.lerp(to.l, k); cur.f += (to.f - cur.f) * k; w.focus = cur.l; e.up.set(0, 1, 0); e.fov = cur.f; e.position.copy(cur.p); e.lookAt(cur.l); e.updateProjectionMatrix(); e.updateMatrixWorld(); settled = cur.p.distanceTo(to.p) < 6; layer.classList.toggle('calm', settled); place(e); });
  M.stop = () => { end(); w.focus = null; w.giveEye(); w.glide = null; layer.remove(); }; return M;
}
