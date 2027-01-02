// WHAT GROWS ON THE RIBBON. Trees stand in small groups on alternating sides of the way, so that one always walks towards something and past something. Each season has its own
import { V } from '../world/field.js';
import { KINDS } from '../art/flora.js';
import { KU, LONG, MAZE, POND, S, T, metres, metresBack, place, wayAt, wayFar, wide } from './ribbon.js';
import { Greens } from './greens.js';
const { abs, min, max, PI, floor, sin } = Math;
const LAND = [
  { great: ['petal', 'petal', 'puff'], slim: 'drop', low: ['tuffet', 'pebble', 'tuffet', 'fern'], small: ['tulip', 'daisy', 'bell', 'starflower'], grass: 'grass' },
  { great: ['puff', 'puff', 'petal'], slim: 'drop', low: ['tuffet', 'pebble', 'log', 'tuffet'], small: ['poppy', 'daisy', 'starflower', 'poppy'], grass: 'grass' },
  { great: ['fallpuff', 'goldpuff', 'fallpuff'], slim: 'falldrop', low: ['falltuft', 'pebble', 'stump', 'falltuft'], small: ['shroom', 'fern', 'shroom'], grass: null },
  { great: ['snowpuff', 'snowdrop', 'snowpuff'], slim: 'snowdrop', low: ['snowtuft', 'snowstone', 'snowtuft', 'icespike'], small: ['drift'], grass: null },
];
export function sow(w, F, floras, keep, rnd) {
  const g = new Greens(w, F, keep, { seed: 23, flora: floras[0], plant(k, p, up, o = {}) { const i = floor(metresBack(at_.m)) % 4, r = (KINDS[k].radius ?? 0) * (o.size ?? 1); floras[i].add(k, p, up, o); if (r > 0) w.solid({ p: p.clone(), up: up.clone(), r, high: (KINDS[k].top ?? KINDS[k].high ?? 2) * (o.size ?? 1), top: KINDS[k].stand ?? KINDS[k].high < 2.2 }); } }), at_ = { m: 0 };
  const spot = (m, u) => { const t = metresBack(m), h = T.height(m, u * KU, 0), q = place(t, u, h + 0.9), b = F.below(q.p, q.up, 3); return b && { p: b.p, up: q.up, n: F.normal(b.p), m, u, t }; }, inMaze = m => { let d = m - MAZE.m; d -= 2 * LONG * Math.round(d / (2 * LONG)); return abs(d) < MAZE.long + 1; }, wet = p => p.distanceTo(place(S.pond[0], S.pond[1], POND.high).p) < POND.r + 0.7;
  const fits = (d, r) => d && d.n.dot(d.up) > 0.94 && !wet(d.p) && abs(d.u) < wide(d.t * PI) - 1.7 && keep.every(q => q.p.distanceTo(d.p) > q.r + r) && g.feet.every(q => q.p.distanceTo(d.p) > (q.r + r) * 1.1 + 0.4) && wayFar(d.m, d.u, d.t) > r + 0.9;
  const stand = (k, m, u, size, v) => { const d = spot(m, u), r = max(0.35, (KINDS[k].radius ?? 0) * size); if (!fits(d, r)) return false; at_.m = m; g.feet.push({ p: d.p.clone(), r }); g.put(k, d, { size, v, turn: rnd() * 6.283 }); return true; };
  // groups: every nine metres one, on the other side than the last
  let side = 1; for (const round_ of [0, 1]) for (let m = 4 + round_ * 3; m < 2 * LONG - 3; m += 8 + rnd() * 4) { if (inMaze(m)) continue; const t = metresBack(m), L = LAND[floor(t) % 4], e = wide(t * PI) - 2.1, c = wayAt(t); side = -side; let u = c + side * (3.2 + rnd() * 3.4); if (abs(u) > e) { u = c - side * (3.2 + rnd() * 3.4); if (abs(u) > e) u = min(e, max(-e, u)); } const slim = rnd() < 0.3, k = slim ? L.slim : L.great[floor(rnd() * 3)]; if (!stand(k, m, u, 1.15 + rnd() * 0.4, floor(rnd() * 3))) { stand(L.low[floor(rnd() * 4)], m, u, 1.1, 0); continue; }
    if (rnd() < 0.7) stand(slim ? L.slim : L.great[floor(rnd() * 3)], m + 2.3 + rnd(), u + (rnd() - 0.5) * 2.2, 0.95 + rnd() * 0.25, floor(rnd() * 3)); stand(L.low[floor(rnd() * 4)], m - 1.3 - rnd() * 0.6, u + (rnd() - 0.5) * 1.6, 0.9 + rnd() * 0.25, floor(rnd() * 3)); if (rnd() < 0.4) stand(L.low[floor(rnd() * 4)], m + 0.6, u - side * 1.7, 0.75, floor(rnd() * 3)); }
  // leaves on the walls of the maze
  for (const q of T.list) if (q.kind === 'bank') for (let i = 0; i < q.line.length - 1; i++) { const a = q.line[i], b = q.line[i + 1]; for (let k = 0; k < 1; k += 0.34) { if (rnd() < 0.45) continue; const m = a.x + (b.x - a.x) * k + (q.x - a.x) * 0.02, u = (a.y + (b.y - a.y) * k) / KU, d = spot(m, u - Math.sign(u - q.y / KU) * 0.2); if (d && d.n.dot(d.up) > 0.9) floras[2].add('falltuft', d.p, d.up, { size: 0.55 + rnd() * 0.35, turn: rnd() * 6 }); } }
  const some = (n, f) => { for (let i = 0; i < n; i++) { const m = rnd() * 2 * LONG, t = metresBack(m), u = (rnd() * 2 - 1) * (wide(t * PI) - 1.6), d = spot(m, u); if (!d || d.n.dot(d.up) < 0.93) continue; at_.m = m; if (f(d) === false) return; } };
  g.flowers(some, 150, d => { const a = wayFar(d.m, d.u, d.t); return a < 1.3 || a > 4.5 || wet(d.p) || inMaze(d.m) ? null : LAND[floor(d.t) % 4].small; }, { wide: 0.7 });
  g.fl = { add: (k, p, n, o) => floras[floor(metresBack(at_.m)) % 4].add(k, p, n, o) }; g.grass(some, 5200, (d, foot) => { if (wayFar(d.m, d.u, d.t) < 0.95 || wet(d.p)) return null; const k = LAND[floor(d.t) % 4].grass; return k && foot && rnd() < 0.12 ? 'tallgrass' : k; }, 0.03); void V; void sin;
}
