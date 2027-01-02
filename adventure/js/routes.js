// WHO LIVES WHERE. Every part of a world has a name and its own creatures: some common, some rare, and a few that live in one single spot of the whole world and nowhere else.
// An area wakes up when one comes near and falls asleep again behind one, so that a large world costs no more than a small one
import { V } from './world/field.js';
import { wild } from './world/things.js';
const { random, sqrt, cos, sin, PI, min } = Math, A = V();
// area: { id, name, at() -> { p, up }, r, n: how many at a time, who: [[name, weight, level from, to, mood]], spot(): a place inside it (else: anywhere around the middle), off() }
// weight: 10 common, 4 now and then, 1 rare. only: [name, ...]: exactly these, always there (a hidden nest)
export class Routes {
  constructor(w, save, game, meet) { Object.assign(this, { w, save, game, meet }); this.list = []; w.routes = this; this.now = null; }
  add(world, areas) { for (const a of areas) { a.world = world; a.live = []; a.owed = a.n; a.d ??= a.at(); this.list.push(a); } return this; }
  drop(world) { for (const a of this.list) if (a.world === world) this.sleep(a); this.list = this.list.filter(a => a.world !== world); }
  pick(a) { const l = a.who.filter(q => this.game.known(q[0]) && (!q[5] || q[5]())); let s = l.reduce((x, q) => x + q[1], 0) * random(); for (const q of l) if ((s -= q[1]) <= 0) return q; return l[0]; }
  place(a) { if (a.spot) return a.spot(); const F = this.w.field, d = a.d, x = V(d.up.y, d.up.z, d.up.x).cross(d.up).normalize(), z = V().crossVectors(d.up, x); for (let i = 0; i < 14; i++) { const t = random() * 2 * PI, r = a.r * sqrt(random()), p = A.copy(d.p).addScaledVector(x, cos(t) * r).addScaledVector(z, sin(t) * r).addScaledVector(d.up, a.look ?? 5).clone(), g = F.below(p, F.up(p), (a.look ?? 5) + 9) ?? F.drop(p); if (F.normal(g.p).dot(F.up(g.p)) > 0.93 && !this.w.solids.some(o => !o.off && o.p.distanceToSquared(g.p) < (o.r + 0.7) ** 2)) return g.p; } return d.p; }
  async born(a, q) {
    const w = this.w; a.owed--; const [name, , lo, hi, mood = 'calm'] = q ?? this.pick(a), lv = lo + Math.floor(random() * (hi - lo + 1)), x = await wild(w, { name, lv, p: this.place(a), mood, roam: min(6, a.r * 0.6), met: this.meet }); if (a.asleep || this.list.indexOf(a) < 0) { x.gone = true; w.drops(x); w.removeBeing(x.b); a.owed++; return; }
    x.area = a; x.src = {}; x.rare = (q ?? a.who.find(y => y[0] === name))[1] <= 1; x.b.shown = 0; w.over(0.6, k => { x.b.shown = k; }); a.live.push(x); w.wilds.push(x); if (x.rare && a.d.p.distanceToSquared(w.m.p) < 1600) w.sound?.play('crystal', { rate: 1.9, gain: 0.35 }); return x;
  }
  sleep(a) { a.asleep = true; for (const x of a.live) if (!x.busy) { x.gone = true; this.w.drops(x); if (this.w.beings.includes(x.b)) this.w.removeBeing(x.b); this.w.wilds = this.w.wilds.filter(y => y !== x); } a.live = []; a.owed = a.n; }
  // whoever is beaten or a friend by now makes room for the next one, after a while
  gone(x) { const a = x.area; if (!a) return false; this.w.wilds = this.w.wilds.filter(y => y !== x); a.live = a.live.filter(y => y !== x); setTimeout(() => { a.owed = min(a.n, a.owed + 1); }, 40000); return true; }
  update(dt) {
    const w = this.w; if ((this.left = (this.left ?? 0) - dt) > 0 || !w.live || w.inFight || w.flying) return; this.left = 0.5; let best = null, top = 0;
    for (const a of this.list) { const l = a.d.p.distanceTo(w.m.p), near = l < a.r + 34, off = a.off?.(); if (near && !off && a.asleep !== false) { a.asleep = false; } else if ((l > a.r + 50 || off) && !a.asleep) this.sleep(a); if (!a.asleep && a.owed > 0 && !a.busy && (l > a.r + 9 || a.first !== false || random() < 0.06)) { a.busy = true; this.born(a).catch(e => console.warn(e)).finally(() => { a.busy = false; }); if (a.owed <= 1) a.first = false; } const inn = 1 - l / (a.r + 2); if (inn > top && !off) { top = inn; best = a; } }
    if (best && best !== this.now) { this.now = best; if (!(this.save.areas ??= {})[best.id]) { this.save.areas[best.id] = 1; for (const m of this.save.team) this.game.sure?.(m, 'self', 1, true); } w.hud.area?.(best.name); } else if (!best) this.now = null;
  }
  // where somebody of an element can be met, as far as one has been there
  where(el) { for (const a of this.list) if (a.who.some(q => KIND[q[0]]?.el === el && q[1] > 1) && this.save.areas?.[a.id]) return a.name; return null; }
}
