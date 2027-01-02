// WHERE ONE CAN TRAVEL TO: the worlds, their places, and which of them one has been to.
//   WORLDS: id -> { name, sub }   PLACES: [{ id, world, name, sub, side, inner, at() }]   at() gives { p, ahead } for landing, pin() the spot on the map
import { V } from '../world/field.js';
import * as GROVE from '../realms/grove.js';
import * as HOLLOW from '../realms/hollow.js';
import * as RIBBON from '../realms/ribbon.js';
import * as RING from '../realms/ring.js';
import * as ANTI from '../realms/anti.js';
const W = () => globalThis.world, S = () => globalThis.save, G = () => globalThis.game;
export const WORLDS = {
  grove: { name: 'The grove', sub: 'Where it all began' }, valley: { name: 'Long Valley', sub: 'Your friends live here' },
  hollow: { name: 'Hollow world', sub: 'Realm of dusk', hole: 0 }, ribbon: { name: 'The ribbon', sub: 'Realm of the four seasons', hole: 1 }, ring: { name: 'The ring', sub: 'Realm of the last fire', hole: 2 },
};
const real = p => p.every(Number.isFinite), toward = (a, b) => b.clone().sub(a).normalize();
// on the grove [how far from the top, round it], on the hollow world [latitude, longitude]
const onG = (a, b) => () => { const u = GROVE.T.dir(...a), p = GROVE.at(a[0], a[1], 24).add(GROVE.HOME), g = W().field.below(p, u, 46)?.p ?? p; return { p: g, ahead: toward(p, GROVE.at(b[0], b[1], 12).add(GROVE.HOME)) }; }, pinG = (s, l, h = 2) => () => GROVE.at(s, l, h).add(GROVE.HOME);
const onH = (a, b) => () => { const p = HOLLOW.at(...a, HOLLOW.R + 19), u = p.clone().normalize(); return { p: W().field.below(p, u, 24)?.p ?? W().field.drop(HOLLOW.at(...a, HOLLOW.R + 1)).p, ahead: toward(p, HOLLOW.at(...b, HOLLOW.R + 19)) }; }, pinH = (a, r = HOLLOW.R + 1) => () => HOLLOW.at(...a, r);
const onR = (t, u) => () => { const q = RIBBON.place(t, u ?? RIBBON.wayAt(t), 6), g = W().field.below(q.p, q.up, 20); return { p: g ? g.p : q.p, ahead: q.ahead }; }, pinR = (t, u) => () => RIBBON.place(t, u ?? RIBBON.wayAt(t), 1).p;
const onO = (q, on) => () => { const a = RING.place(q[0], q[1], 6), b = RING.place(on[0], on[1], 6); return { p: W().field.drop(RING.place(q[0], q[1], 1.2).p).p, ahead: toward(a.p, b.p) }; }, pinO = q => () => RING.place(q[0], q[1], 1).p;
const below = (i, s) => () => { const a = i ? G().anti.by(i) : G().anti.at(); if (s < 0) a.p.y = ANTI.AT.y - ANTI.THICK - 0.5; return { p: a.p, ahead: a.ahead }; };
const hol = () => S().realm.hollow ?? {}, rib = () => S().realm.ribbon ?? {}, rin = () => S().realm.ring ?? {}, ant = () => S().realm.anti ?? {}, free = i => !!ant().seen && (i === 0 || !!ant().free?.includes(i));
const P = (id, world, name, at, pin, was, x = {}) => ({ id, world, name, at, pin, was, ...x });
// the way to the next piece on the ring, so that one looks along it when one lands
const next = (t, d = 0.03) => [t + d, RING.wayAt(t + d)];
export const PLACES = [
  P('wake', 'grove', 'Where you woke up', onG([18, -4], [42, -30]), pinG(18, -4, 6), () => true),
  P('tree', 'grove', 'The old tree', onG([27, 68], [10, 66]), pinG(0.1, 0, 17), () => hol().grand),
  P('pond', 'grove', 'The pond', onG([35, -27], [48, -46]), pinG(46, -44, 5), () => hol().grand),
  P('orchard', 'grove', 'The orchard', onG([37, 70.5], [54, 72]), pinG(52, 72, 6), () => hol().grand),
  P('end', 'grove', 'End of the grove', onG([97, -8], [103, -5]), pinG(101, 0, -3), () => hol().grand),
  P('stairs', 'grove', 'The giant\'s stairs', onG([50, 150], [63, 142]), pinG(63, 142, 19), () => false), P('wood', 'grove', 'The deep wood', onG([60, -84], [72, -98]), pinG(72, -98, 6), () => false), P('marsh', 'grove', 'The reed marsh', onG([68, 40], [78, 44]), pinG(76, 42, 3), () => false),
  P('landing', 'hollow', 'Landing place', onH([0.98, 0.1], [0.52, 0.62]), pinH(HOLLOW.S.land), () => hol().grand, { over: true }),
  P('tiles', 'hollow', 'The golden tiles', onH([0.68, 0.5], [0.52, 0.62]), pinH(HOLLOW.S.tiles), () => hol().lamps?.includes(0)),
  P('lake', 'hollow', 'The lake', onH([0.5, -0.7], [0.75, -1.05]), pinH(HOLLOW.S.lake), () => hol().lamps?.length > 2),
  P('snow', 'hollow', 'The snow peak', onH([0.3, -1.96], [0.12, -2.45]), pinH(HOLLOW.S.snow), () => hol().lamps?.length > 2),
  P('desert', 'hollow', 'The desert', onH([-0.16, 1.92], [-0.42, 2.25]), pinH(HOLLOW.S.desert), () => hol().lamps?.length > 2),
  P('choir', 'hollow', 'The singing crystals', () => { const c = W().choir.center, l = W().lamps[2].p.clone().sub(c.p).normalize(); return { p: c.p.clone().addScaledVector(c.up, 0.6).addScaledVector(l, -5), ahead: l }; }, pinH(HOLLOW.IS.tune, HOLLOW.IN - 1), () => hol().lamps?.includes(2), { inner: true, sub: 'inside' }),
  P('rift', 'hollow', 'The rift', () => { const r = W().rift, out = V(0, 0, 0).crossVectors(r.up, V(0.3, 1, 0.2)).normalize(); return { p: r.p.clone().addScaledVector(r.up, 0.4).addScaledVector(out, 4.2), ahead: out.negate() }; }, () => W().rift.p.clone().addScaledVector(W().rift.up, 1), () => ant().seen, { inner: true, sub: 'inside, by the sun' }),
  P('spring', 'ribbon', 'Spring', onR(0.1, 0), pinR(0.1, 0), () => rib().seen, { sub: 'where one lands' }),
  P('summer', 'ribbon', 'Summer', onR(1.1), pinR(1.3), () => rib().done || rib().voices?.length > 0),
  P('autumn', 'ribbon', 'Autumn', onR(2.16), pinR(2.4), () => rib().done || rib().voices?.length > 1),
  P('winter', 'ribbon', 'Winter', onR(3.08), pinR(3.15), () => rib().done || rib().voices?.length > 2),
  P('stage', 'ribbon', 'The old stage', onR(3.44), pinR(3.5, 0), () => rib().done, { sub: 'in the winter' }),
  P('arch', 'ring', 'The stone arch', onO(RING.S.land, next(0.08)), pinO(RING.S.land), () => rin().seen, { sub: 'where one lands' }),
  P('warm', 'ring', 'The warm lake', onO([1.4, RING.wayAt(1.4) + 2], RING.S.lake), pinO(RING.S.lake), () => rin().done || rin().vents?.length > 1),
  P('square', 'ring', 'The great square', onO([2.74, RING.wayAt(2.74)], RING.S.third), pinO(RING.S.third), () => rin().done),
  ...['hollow', 'ribbon', 'ring'].flatMap((w, i) => [1, -1].map(s => P(w + (s > 0 ? '-light' : '-dark'), w, s > 0 ? 'Anti-Grove, light side' : 'Anti-Grove, dark side', below(i, s), () => V(ANTI.HOLES[i].x, s * 2, ANTI.HOLES[i].z).add(ANTI.AT), () => free(i), { side: s }))),
];
export const known = q => !!(S().realm.travel?.[q.id] || q.was()), of = (world, f = () => true) => PLACES.filter(q => q.world === world && f(q)), open = world => (world === 'valley' ? !!G().val?.state.known : of(world).some(known)), pic = id => new URL(`../../img/travel/${id}-s.webp`, import.meta.url).href;
export const torn = () => ANTI.HOLES.filter(h => !free(h.i)), isFree = free;
// which world one is in right now
export const hereIn = () => { const g = G(), p = W().m.p; return g.val.here ? 'valley' : g.anti.here ? 'anti' : g.rib.here ? 'ribbon' : g.ring.here ? 'ring' : GROVE.onGrove(p) ? 'grove' : 'hollow'; };
// whoever comes by a place has it on the map from then on
export function watch(w, save, H) {
  let left = 2; const spots = new Map(), at = q => { if (q.world === 'ring') return q.at().p; let p = spots.get(q); if (!p) spots.set(q, p = q.at().p); return p; };
  w.thing({ update(o, dt) { if ((left -= dt) > 0) return; left = 0.7; if (w.busy || w.flying || w.inFight || !w.live || !w.m.ground) return; const here = hereIn(), p = w.m.p, s = p.y > ANTI.AT.y ? 1 : -1; for (const q of PLACES) { if (known(q) || (here === 'anti' ? q.side !== s : q.side || q.world !== here)) continue; const to = at(q); if (!real(to.toArray()) || to.distanceTo(p) > 9) continue; (save.realm.travel ??= {})[q.id] = 1; G().store(); H.toast(q.name, 'Now on your map'); break; } } });
}
