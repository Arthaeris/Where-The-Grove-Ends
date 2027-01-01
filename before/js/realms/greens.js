// HOW THINGS GROW, for every world: what stands by hand (a list of places), and what finds its own place by rules: flowers in families beside the ways, grass at the foot of walls and trees
import { V, random } from '../world/field.js';
import { KINDS } from '../art/flora.js';
const { sin, cos } = Math;
// F: the field. some(f): calls f({ p, up, n, z }) for spots all over the land, until it gives back false. keep: places that stay free
export class Greens {
  constructor(w, F, keep, { flora = w.flora, seed = 11, plant } = {}) { this.w = w; this.F = F; this.keep = keep; this.fl = flora; this.rnd = random(seed); this.feet = []; this.own = plant; }
  pick(l) { return l[Math.floor(this.rnd() * l.length)]; }
  lies(p, r) { return this.keep.some(q => q.bare && q.p.distanceTo(p) < q.r + r); }
  open(p, up) { return this.F.far(V().copy(p).addScaledVector(up, 0.8)); }
  put(k, d, o = {}) { if (!KINDS[k]) { console.warn('no such plant', k); return; } if (this.own) this.own(k, d.p, o.flat ? d.n : d.up, o); else this.w.plant(k, d.p, o.flat ? d.n : d.up, o); }
  // [kind, a, b, size, v, tint]: on(a, b) gives the ground there
  set(list, on, way) { for (const [k, a, b, size = 1, v, tint] of list) { const d = on(a, b); if (!d) { console.warn('no ground', k, a, b); continue; } const r = (KINDS[k]?.radius ?? 0) * size; if (way && r > 0.1 && way(d) < r + 0.7) console.warn('on the way:', k, a, b); this.feet.push({ p: d.p.clone(), r }); this.put(k, d, { size, v, tint, turn: (a * 7 + b * 13) % 6.283 }); } }
  // families of flowers. ok(d): the kinds that may grow there, or nothing
  flowers(some, many, ok, { wide = 0.8 } = {}) { let n = 0; const { rnd, F } = this; some(many * 40, d => { if (n >= many) return false; const l = ok(d); if (!l || this.lies(d.p, 1)) return; const k = this.pick(l), a = V(d.up.y, d.up.z, d.up.x).cross(d.up).normalize(), b = V().crossVectors(d.up, a), m = 7 + Math.floor(rnd() * 8), r0 = wide * (1 + rnd()); for (let i = 0; i < m; i++) { const r = r0 * Math.sqrt(rnd()) * (0.4 + 0.6 * rnd()), an = rnd() * 6.283, g = F.below(d.p.clone().addScaledVector(a, cos(an) * r).addScaledVector(b, sin(an) * r).addScaledVector(d.up, 0.8), d.up, 1.7); if (!g) continue; const nn = F.normal(g.p); if (nn.dot(d.up) < 0.92 || this.lies(g.p, 0.1)) continue; this.put(k, { p: g.p, up: d.up, n: nn }, { flat: true, size: 0.9 + rnd() * 0.45, turn: rnd() * 6.283 }); } n++; }); }
  // grass: thick at the foot of things, thin tufts on the lawn. ok(d, foot): the kind, or nothing
  grass(some, many, ok, lawn = 0.07) { let n = 0; const { rnd } = this; some(many * 5, d => { if (n >= many) return false; if (this.lies(d.p, 0)) return; const foot = this.open(d.p, d.up) < 0.62 || this.feet.some(o => o.p.distanceToSquared(d.p) < (o.r + 0.75) ** 2), wave = sin(d.p.x * 0.6 + sin(d.p.y * 0.33) * 2) * sin(d.p.z * 0.55 + sin(d.p.x * 0.27) * 2); if (!foot && rnd() > (wave > 0.35 ? lawn * 6 : lawn)) return; const k = ok(d, foot, wave); if (!k) return; this.fl.add(k, d.p, d.n, { turn: rnd() * 6.283, size: (foot ? 1 : 0.8) + rnd() * 0.5 }); n++; }); }
}
