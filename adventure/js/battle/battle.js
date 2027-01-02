// A FIGHT, right where one met. fight(world, opts) moves the two to their places, takes the eye, and gives all of it back when it is over.
// A round plays out by itself: the only thing to tap is what to do next. See README at the end of this file for the options
import { forms } from '../evolve.js';
import { petals, sure } from '../confidence.js';
import { view } from '../view.js';
import * as THREE from 'three';
import { requestKit } from '../../../game/creatures/src/creatures/kit.js';
import { CREATURE_UNIFORMS } from '../../../game/creatures/src/creatures/sculpt.js';
import { ready, save, store, join, isFull, heal, give, maxHp, meet, wild } from '../save.js';
import { V, Clock, Actor, Camera, findPlace, ease, out } from './stage.js';
import { ShowFx } from './show-fx.js';
import { Show, TONE } from './show.js';
import { Hud } from './hud.js';
import { makeRun, arm, notes, clean, odds, mood, grow, rest, sideOfFoe, sideOfMine } from './rules.js';
const pick = (l) => l[Math.floor(Math.random() * l.length)], SIDE = 0.82;
const ANGER = [['is getting serious!', 'gives up on being polite!', 'stands taller than before!'], ['will not fall today!', 'holds nothing back now!', 'shakes the ground!']];
let going = false; export const fighting = () => going;

export async function fight(world, o) {
  if (going) throw new Error('There is a fight already'); going = true;
  try { return await play(world, o); } finally { going = false; }
}
async function play(world, o) {
  await ready(); const foe = o.foe.mv?.length ? o.foe : wild(o.foe.n, o.foe.lv ?? 5), boss = o.boss ? { need: 3, ...o.boss, wins: save.boss[o.boss.id]?.wins ?? o.boss.wins ?? 0 } : null, run = makeRun(foe, { boss, el: o.el }); if (save.seen && !save.seen.includes(foe.n)) save.seen.push(foe.n);
  const clock = new Clock(), fx = new ShowFx(world.scene), v = V(), hud = new Hud(clock, (p) => { v.copy(p).project(world.eye); return { x: (v.x * 0.5 + 0.5) * view.w, y: (0.5 - v.y * 0.5) * view.h }; }), cam = new Camera(world, clock), show = new Show(world, clock, fx, cam, hud), R = { world, clock, fx, hud, cam, show, run, foe, boss, o, phase: 0, marks: boss ? (boss.wins > 0 ? [0.66, 0.33] : [0.5]) : [], own: new Map(), shy: new Map(), get guests() { return new Set(this.beings.values()); }, extra: [], tries: 0, since: 0 };
  R.void = hud.void = show.void = !!o.void; hud.pilot = !!o.pilot; meetKits(foe, R); run.used = new Set([run.team[0]]); world.hush?.(true); if (o.debug) globalThis.F = R;
  // who is who. The leader of the team may be worn out: then the next one steps in
  const pals = [...(o.pals ?? [])], beings = new Map([[save.team[0], o.me]]); for (const m of save.team.slice(1)) { const i = pals.findIndex((b) => b.m === m || b.name === m.n); if (i >= 0) beings.set(m, pals.splice(i, 1)[0]); } R.beings = beings; for (const b of [o.me, ...(o.pals ?? [])]) if (!b.home0) b.shown = 1;
  const F = (R.enemy = new Actor(o.foeBeing, world)), sizes = Math.max(0.6, o.me.wide ?? 0.5) + Math.max(0.6, F.w), long = Math.min(9, 2 + sizes * 1.0), mid = o.place ? (o.place.p ?? o.place) : V().copy(o.me.box.position).lerp(o.foeBeing.box.position, 0.5);
  const ball0 = (g, h, w) => ({ p: V().copy(g.p).addScaledVector(g.up, h * 0.52), r: w * 0.95, rh: h * 0.58, up: g.up }), judge = (x) => { cam.set(x); const l = [ball0(x.me, o.me.high ?? 1, (o.me.wide ?? 0.6) * 0.72), ball0(x.foe, F.h, F.w)]; return cam.seek(cam.make({ who: () => l, turn: () => SIDE, high: () => 0.2, fov: 46 })); };
  const P = (R.place = findPlace(world, mid, o.me.box.position, o.foeBeing.box.position, long, SIDE, judge)); cam.set(P); world.focus = P.mid; // light and shadow are those of the place where they stand
  R.seats = save.team.map((_, i) => world.drop(V().copy(P.me.p).addScaledVector(P.F, -0.1 - i * 0.55).addScaledVector(cam.R, -1.7 - i * 0.75), P.up));
  const A = (R.actor = (m) => { let a = R.own.get(m); if (!a) { a = new Actor(beings.get(m), world); R.own.set(m, a); } return a; }); for (const m of beings.keys()) A(m);
  await bring(R, run.team[0]); const M = A(run.team[0]); show.set(M, F, P); shots(R);
  const undo = world.clearing?.(P.mid, P.up, long / 2 + 1.8 + Math.max(0, Math.max(o.foeBeing.high ?? 1, ...save.team.map((m) => (R.world.me.kit && o.me.size < o.me.span * 0.999 ? 2.1 : KIND[m.n].legend ? 5.5 : [0, 1.1, 2.4, 3.4][KIND[m.n].stage]))) - 1.4) * 1.7);
  world.takeEye((dt) => { const s = clock.tick(dt); for (const a of new Set([...R.own.values(), F])) a.tick(s); veil(R, s); show.tick(s); cam.tick(s, dt); fx.update(s, world.eye); hud.tick(dt); });
  let end; try { end = await story(R); } finally {
    CREATURE_UNIFORMS.uLift.value = 0; for (const a of new Set([...R.own.values(), F])) a.free(); for (const b of R.shy.keys()) b.shown = 1; for (const b of R.extra) world.removeBeing(b); if (typeof undo === 'function') undo(); cam.room?.(); world.focus = null; const lead = o.me, seat = R.actor(run.team[0]); lead.set(seat.home.p, seat.home.up, P.F); lead.shown = 1; fx.dispose(); hud.dispose(); clock.finish(); clean(foe); foe.mv = foe.mv.filter((id) => !id.startsWith('big_')); foe.u = foe.mv.map((id) => moveOf(id).u); for (const m of save.team) clean(m); world.eye.fov = cam.fov0; world.eye.updateProjectionMatrix(); world.giveEye(); world.hush?.(false); store();
  }
  return { ...end, foe, being: o.foeBeing, place: { p: o.me.box.position.clone(), up: o.me.up.clone(), ahead: P.F.clone() } };
}
// those who only watch make room when they stand before the eye
function veil(R, dt) { const { cam, show, world } = R, e = world.eye.position, t = cam.k > 0.4 ? cam.solo : null, far = t ? t.p.distanceTo(e) + 0.6 : 0; for (const a of R.own.values()) { if (a === show.me && (!t || t === a)) { a.veil = 0; continue; } const d = a.p.distanceTo(e), off = t ? t !== a && d < far : a !== show.me && d < 3; a.veil += ((off ? 1 : 0) - a.veil) * (1 - Math.exp(-dt * 14)); }
  // others who stroll by keep out of the picture
  for (const b of world.beings) { if (R.guests.has(b) || b === R.enemy.b) continue; const near = b.box.position.distanceTo(R.place.mid) < 4.6 || b.box.position.distanceTo(e) < 4; if (near || R.shy.has(b)) { const s = (R.shy.get(b) ?? 0) + ((near ? 1 : 0) - (R.shy.get(b) ?? 0)) * (1 - Math.exp(-dt * 9)); if (s < 0.01) { R.shy.delete(b); b.shown = 1; } else { R.shy.set(b, s); b.shown = 1 - s; } } } }
// what may be needed soon is made ready early: the next form of the leader
function meetKits(foe, R) { requestKit(foe.n.toLowerCase()); for (const m of save.team) for (const n of [true, false].flatMap((day) => forms(m.n, m.lv + 2, { day, land: R.o.land ?? null, void: !!R.void, others: petals(m, 'others') }))) requestKit(n.toLowerCase()); }
// makes sure that a team member has a body in the world
async function bring(R, m) { if (R.beings.get(m)) return R.actor(m); const s = R.seats[save.team.indexOf(m)] ?? R.seats[0], b = await R.world.addBeing(m.n, s.p, s.up, R.place.F, R.o.me.span); R.extra.push(b); R.beings.set(m, b); const a = R.actor(m); a.hidden = 1; a.stand(s.p, s.up, R.place.foe.p); return a; }

function shots(R) {
  const { cam, hud } = R, ball = (a) => a.seat ? home(a) : ({ p: a.chest(), r: a.w * 0.95, rh: a.h * 0.56, up: a.up }), low = parseFloat(getComputedStyle(hud.low).bottom) || 10, top = parseFloat(getComputedStyle(hud.top).top) || 10;
  // the part of the picture that is free: between the plate of the foe and the buttons
  // while one chooses, the buttons take the lower third. While something happens, only the line of text
  const room = (px) => ({ x0: R.boss ? -0.62 : -0.5, x1: R.boss ? 0.46 : 0.5, y0: Math.min(0, -1 + (2 * (low + px)) / view.h), y1: 1 - (2 * (top + (R.boss ? 48 : 30))) / view.h }); Object.defineProperty(cam, 'region', { get: () => room(hud.tall || 52), configurable: true });
  const home = (a) => { const g = a.seat ?? a.home; return { p: V().copy(g.p).addScaledVector(g.up, a.h * 0.52), r: a.w * 0.95, rh: a.h * 0.58, up: g.up }; };
  // the middle part of the free region, for one alone
  const part = (fill) => { const g = cam.region, x = (g.x0 + g.x1) / 2, y = (g.y0 + g.y1) / 2, w = ((g.x1 - g.x0) / 2) * fill, h = ((g.y1 - g.y0) / 2) * fill; return { x0: x - w, x1: x + w, y0: y - h, y1: y + h }; };
  // one alone is seen from the front, from the side where the other one is, and with its own feet down
  const front = (a) => (a === R.show.foe ? 0 : Math.PI), at = (a) => (a.seat ?? a.home).p, to = (a) => () => V().copy(at(a === R.show.foe ? a : R.show.foe)).sub(at(a === R.show.foe ? R.show.me : a)), rival = (a) => () => { const o = a === R.show.foe ? R.show.me : R.show.foe; return o.hidden > 0.5 || o === a ? [] : [home(o)]; }, alone = (a, k, fov, turn, high) => cam.make({ who: () => [ball(a)], turn, high: () => high, fov, region: () => part(a.h > 2.4 ? Math.max(k, 0.9) : k), base: to(a), solo: a, others: rival(a) });
  const two = { base: () => V().copy(at(R.show.foe)).sub(at(R.show.me)) };
  cam.shots = {
    base: cam.make({ ...two, who: () => [home(R.show.me), home(R.show.foe)], turn: (t) => SIDE + Math.sin(t * 0.23) * 0.05, high: (t) => (R.boss ? 0.15 : 0.24) + Math.sin(t * 0.31) * 0.025, fov: 46, region: () => room(84) }),
    // for the great moves: further round, so that one sees the way between the two
    show: (a, b, kind) => { const up = ['rain', 'bolt', 'coil', 'eclipse', 'pillar', 'eruption', 'slam'].includes(kind); return cam.make({ ...two, who: () => { const L = [home(a), home(b)]; if (up) L.push({ p: V().copy(b.home.p).addScaledVector(b.home.up, b.h + 0.9), r: 0.3, rh: 0.3, free: true }); return L; }, turn: (t) => (a === R.show.me ? 0.6 : 0.3) + Math.sin(t * 0.4) * 0.05, high: () => (up ? 0.2 : 0.3), fov: 50 }); },
    // the face of one, from the front and a little from the side
    face: (a, k = 0.62) => alone(a, k, 40, (t) => front(a) - 0.42 + Math.sin(t * 0.5) * 0.06, 0.12),
    orbit: (a) => { const t0 = cam.t; return alone(a, 0.62, 42, (t) => front(a) - 0.75 + Math.min(1.3, (t - t0) * 0.13), 0.16); },
  };
}

// ---------- THE WHOLE FIGHT
async function story(R) {
  const { world, clock, hud, cam, show, run, foe, boss, place: P, o } = R, F = R.enemy, N = foe.n;
  world.sound?.music?.(boss ? 'boss' : 'battle'); show.sfx('fight'); hud.flash('#ffffff', 0.55); cam.now.pos.copy(world.eye.position); cam.now.quat.copy(world.eye.quaternion); cam.now.fov = world.eye.fov;
  // everybody hops to their places, while the eye swings in
  const M = R.actor(run.team[0]); M.seat = P.me; F.seat = P.foe; // the eye already knows where they will land
  const come = cam.go(boss ? cam.shots.face(F, 0.7) : cam.shots.base, boss ? 1.5 : 1.35); await Promise.all([show.hop(M, P.me.p, P.me.up, P.foe.p, 0.55), show.hop(F, P.foe.p, P.foe.up, P.me.p, 0.6, 0.8), ...save.team.filter((m) => m !== run.team[0] && R.beings.get(m) && !R.extra.includes(R.beings.get(m))).map((m, i) => clock.wait(0.08 * (i + 1)).then(() => { const s = R.seats[save.team.indexOf(m)]; return show.hop(R.actor(m), s.p, s.up, P.foe.p, 0.5); }))]);
  M.seat = F.seat = null; if (M.b.shown === 0 || M.hidden) await show.appear(M);
  const mine = () => sideOfMine(run.team[0]);
  if (boss) {
    await come; const tone = TONE[elOf(foe)], gone = hud.title(N, boss.title ?? D.legendTraits[N]?.name ?? 'Boss creature'); F.pose('growl'); F.squash = 1.08; show.sfx('roar', 0.75); cam.shake = 1; hud.dim(0.5); for (let i = 0; i < 3; i++) show.at(i * 0.18, () => { R.fx.ring(F.p, F.up, tone.c, 3.4 + F.w, 0.7); cam.shake = 0.7; }); R.fx.burst(F.chest(), [...tone.bits, 'streak'], [tone.c, tone.c2], 40, { speed: 6, up: 2, size: 0.42, life: 1 }); await clock.wait(1.5); F.pose(''); hud.dim(0); gone();
    if (boss.wins > 0) await hud.tell(pick(['It remembers you.', 'You again! It looks glad.', 'It has been waiting for you.'])); hud.hush(); cam.go(cam.shots.base, 1.1); await clock.wait(0.8);
  } else { hud.say('A wild ' + N + '!', 0.2); F.pose('yes'); show.at(0.85, () => F.pose('')); await come; }
  hud.plate('foe', sideOfFoe(foe), { boss, marks: R.marks, title: boss ? boss.title ?? D.legendTraits[N]?.name ?? 'Boss' : '', pips: boss ? [boss.wins, boss.need] : null }); await clock.wait(0.2); hud.plate('me', mine()); await clock.wait(boss ? 0.5 : 0.3);

  for (;;) {
    const me = run.team[0]; let act;
    if (me.ch !== undefined) act = { move: me.ch, auto: true }; else if (me.tired) act = { move: 0, auto: true }; else act = await hud.choose(run, { boss, mood: boss ? 0 : mood(run), pilot: o.pilot, ate: R.ate });
    show.sfx('tap'); moments = []; news = []; if (!act.food) R.ate = false;
    if (act.run) { if (++R.tries > 1 || Math.random() < 0.75 || quick(me, run, foe, null) >= quick(foe, null, me, run)) return flee(R); await hud.say(N + ' is in the way!', 0.2); await turns(R, -1, ['']); }
    else if (act.treat) { const yes = await befriend(R, act.treat); if (yes) return friend(R); await turns(R, -1, ['']); }
    else if (act.food && !(o.pilot && R.ate)) { // an item goes before what one does: once each turn, and the turn stays
      const x = run.team[act.who ?? 0], max = stats(x, run).hp, was = Math.max(0, x.hp), front = x === me; R.ate = true; give(act.food, -1); x.hp = Math.min(max, was + Math.ceil(max * 0.5)); sure(x, 'others', act.food === 'wake' ? 3 : 2); hud.say(x.n + (act.food === 'wake' ? ' wakes up!' : ' eats a berry.'), 0);
      if (front) { show.play({ by: 'me', back: x.hp - was, el: 'nature' }); hud.pop(show.me.chest(V(), 0.9), '+' + (x.hp - was), 'heal'); await hud.health('me', x.hp); } else show.sfx('heal'); await clock.wait(0.5); continue; }
    else if (act.swap) { if (me.hp > 0 && me.hp < stats(me, run).hp * 0.35) sure(me, 'others', 3); await swapIn(R, act.swap); await turns(R, -1, ['']); }
    else { if (act.weary) me.u[act.move] = 1; await turns(R, act.move, null); }
    // who is still standing?
    if (foe.hp <= 0) return won(R);
    if (run.team[0].hp <= 0) { if (!run.team.some((m) => m.hp > 0)) return lost(R); const left = run.team.filter((m) => m.hp > 0); let i; if (left.length === 1) i = run.team.indexOf(left[0]); else if (o.pilot) i = run.team.indexOf(left[0]); else i = await hud.ask(run); await swapIn(R, i, true); }
    if (run.turn > 60) return won(R);   // nobody should have to fight forever
  }
}
// one round. i: the move of the player, or -1 if the turn went into something else
async function turns(R, i, said) {
  const { run, foe, boss } = R; let first = true; R.since++;
  if (boss) { const big = foe.mv.findIndex((id) => id.startsWith('big_')), due = R.phase > 0 && foe.ch === undefined && !foe.tired && foe.st !== 'asleep' && R.since >= 3; R.keep = foe.u; if (due) { foe.u = foe.mv.map((_, k) => (k === big ? 1 : 0)); R.since = 0; } }
  // five petals of confidence in others: burnt, numb and asleep pass sooner
  { const m = run.team[0]; if (m.st && petals(m, 'others') >= 5) { R.ill = (R.ill ?? 0) + 1; if (m.st === 'asleep') m.t = Math.min(m.t ?? 1, 1); else if (R.ill > 2) { m.st = ''; R.ill = 0; R.show.me.st = ''; R.hud.refresh('me', sideOfMine(m)); await R.hud.say(m.n + ' looks at you, and feels better.', 0.3); } } else R.ill = 0; }
  for (let n = 0; n < 6; n++) {
    const hp0 = foe.hp; if (first) { round(save, run, i, said ?? undefined); if (boss) foe.u = R.keep; if (i < 0) { notes(); first = false; continue; } first = false; } else if (run.q.length) step(run); else break;
    const list = notes(); let turn = false, broke = false;
    if (boss) {
      // a boss does not fall through its phases in one blow
      const max = stats(foe).hp, mark = R.marks[R.phase]; if (mark && foe.hp < max * mark) { foe.hp = Math.ceil(max * mark); turn = true; for (const e of list) if (e.foe) e.foe.hp = Math.max(e.foe.hp, foe.hp); }
      const mineHit = list.find((e) => e.by === 'me' && e.n); if (foe.ch !== undefined && mineHit && hp0 - foe.hp > 0 && (mineHit.good > 1 || mineHit.crit || mineHit.n > max * 0.1)) { delete foe.ch; foe.tired = true; broke = true; }
    }
    // five petals in itself: it holds on with its last strength, once in a fight
    const mine_ = run.team[0], holds = mine_.hp <= 0 && petals(mine_, 'self') >= 5 && !(R.held ??= new Set()).has(mine_); if (holds) { R.held.add(mine_); mine_.hp = 1; if (foe.hp > 0 && !run.q.length) run.turn++; for (const e of list) if (e.me && e.me.hp <= 0) e.me.hp = 1; }
    for (const e of list) await beat(R, e);
    if (holds) { R.show.cheer(R.show.me); R.hud.pop(R.show.me.chest(V(), 1.1), 'Not yet!', 'word'); await R.hud.say(mine_.n + ' believes in itself and holds on!', 0.35); }
    if (broke) { R.hud.pop(R.enemy.chest(V(), 1), 'Off balance!', 'word calm'); await R.hud.say(foe.n + ' loses its grip on the big one!'); }
    if (turn) { R.phase++; foe.st = ''; delete foe.ch; const tone = TONE[elOf(foe)]; R.hud.say(foe.n + ' ' + pick(ANGER[Math.min(1, R.phase - 1)]), 0); shift(foe, R.phase === 1 ? { atk: 1 } : { spd: 1, atk: 1 }); R.since = 2; await R.show.enrage(R.enemy, tone); R.enemy.rage = tone; R.hud.refresh('foe', sideOfFoe(foe)); }
    if (run.team[0].hp <= 0 || foe.hp <= 0) break;
  }
  if (R.void && run.team[0].hp > 0 && foe.hp > 0) await gnaw(R);
  R.hud.refresh('foe', sideOfFoe(foe)); R.enemy.st = foe.st;
}
// THE VOID in a fight: at the end of each round it takes a bit of health from one's own. Nothing else, and it goes along with any other status
async function gnaw(R) { const m = R.run.team[0], n = Math.max(1, Math.round(stats(m, R.run).hp / 16)); m.hp = Math.max(0, m.hp - n); await beat(R, { by: 'me', burn: n, void: true, open: 'The Void eats away at ' + m.n + '.', me: sideOfMine(m), foe: sideOfFoe(R.foe), good: 1, n: 0, lines: [] }); }
const WORDS = { good: ['That stings!', 'Ouch!', 'It feels that one!'], bad: ['Barely a scratch', 'It shrugs it off', 'Hardly felt'], crit: ['Bullseye!', 'What a hit!', 'Perfect!'] };
// plays one note of the rules: the text, the blow, the bars, and what comes of it
async function beat(R, e) {
  const { hud, show, clock, cam } = R, by = e.by, to = by === 'me' ? 'foe' : 'me', A = by === 'me' ? show.me : show.foe, B = by === 'me' ? show.foe : show.me, plate = hud.plates[to];
  if (e.quiet) return; const nm = e.by === 'foe' && !R.boss && e.me.n === e.foe.n ? 'Wild ' : ''; hud.say(nm + e.open, 0, by); await clock.wait(e.charging ? 0.2 : e.idle ? 0.1 : 0.34); if (e.charging && by === 'foe' && e.mv.grand) hud.say(e.foe.n + ' gathers all its strength. Hit it hard!', 0, 'warn');
  const T = show.play(e); let t = 0; const n = e.n ? T.hits.length : 0, was = plate?.seen ?? 0, until = async (x) => { if (x > t) { await clock.wait(x - t); t = x; } };
  for (let i = 0; i < n; i++) { await until(T.hits[i] + 0.01); const part = Math.floor(e.n / n), d = i ? part : e.n - part * (n - 1); hud.pop(B.chest(V(), 1.12), String(d), e.crit ? 'crit' : e.good > 1 ? 'good' : e.good < 1 ? 'bad' : ''); hud.health(to, i === n - 1 ? e[to].hp : Math.max(e[to].hp, Math.round(was + ((e[to].hp - was) * (i + 1)) / n))); if (i === n - 1) { const w = e.crit ? 'crit' : e.good > 1 ? 'good' : e.good < 1 ? 'bad' : ''; if (w) clock.at(0.22, () => hud.pop(B.chest(V(), -0.35), pick(WORDS[w]), 'word' + (w === 'bad' ? ' weak' : ''))); if (n > 1) clock.at(0.4, () => hud.pop(B.chest(V(), -0.8), n + ' hits', 'word weak')); } }
  if (e.miss) { await until(T.hits[0]); hud.pop(B.chest(V(), 1), pick(['Missed!', 'Too slow!', 'Dodged!']), 'word weak'); }
  if (e.burn) { await until(T.hits[0]); hud.pop(A.chest(V(), 0.85), String(e.burn), ''); hud.health(by, e[by].hp); }
  if (e.back > 0) clock.at(Math.max(0.01, (e.mv?.drain ? T.end - 0.45 : T.hits[0]) - t), () => { hud.pop(A.chest(V(), 0.85), '+' + e.back, 'heal'); hud.health(by, e[by].hp); }); else if (e.back < 0) clock.at(Math.max(0.01, T.hits[0] + 0.3 - t), () => { hud.pop(A.chest(V(), 0.85), String(-e.back), 'bad'); hud.health(by, e[by].hp); });
  const more = (e.lines ?? []).filter((x) => !/critical hit|is strong against|is weak against|It hits|It misses/.test(x)), felt = e[to].hp > 0 || !e.n; await until(Math.max(T.end - (more.length ? 0.25 : 0.05), 0.05));
  hud.health(by, e[by].hp); await hud.health(to, e[to].hp);
  for (const who of ['me', 'foe']) { const x = e[who], a = who === 'me' ? show.me : show.foe, P = hud.plates[who]; if (!x || !P) continue; const ups = Object.keys({ ...P.m.g, ...x.g }).filter((k) => (x.g?.[k] ?? 0) !== (P.m.g?.[k] ?? 0)); if (ups.length) { const up = (x.g?.[ups[0]] ?? 0) > (P.m.g?.[ups[0]] ?? 0); R.fx.burst(a.p, 'streak', up ? ['#ffd23a', '#fff6c8'] : ['#7a86ff', '#c9ceff'], 16, { speed: 0.1, up: up ? 3.6 : -2.6, fall: 0, size: 0.15, stretch: 0.9, life: 0.7, spread: a.w * 0.9, spin: 0 }); show.sfx(up ? 'up' : 'down'); } if (x.st !== a.st) { a.st = x.st; } hud.refresh(who, { ...x, hp: P.m.hp, max: x.max }); }
  if (felt) for (const x of more) await hud.say(x, 0.28);
  for (const who of ['foe', 'me']) { const a = who === 'me' ? show.me : show.foe; if (e[who].hp <= 0 && !a.down) { await show.faint(a, who === 'foe' && !R.boss); await hud.say(e[who].n + ' is worn out!', 0.3); } }
}
// ---------- SWAP
async function swapIn(R, i, fell = false) {
  const { run, show, hud, cam, clock } = R, old = run.team[0], next = run.team[i], a = R.actor(old); if (!next || next === old || next.hp <= 0) return; clean(old); arm(run); const seat = R.seats[save.team.indexOf(old)] ?? R.seats[0];
  hud.plates.me.box.classList.add('out'); hud.say(fell ? next.n + ', your turn!' : old.n + ', come back! Go, ' + next.n + '!', 0); await show.leave(a); a.down = false; a.pose(''); a.stand(seat.p, seat.up, R.place.foe.p);
  [run.team[0], run.team[i]] = [run.team[i], run.team[0]]; run.used.add(next); arm(run); const b = await bring(R, next); if (b.hidden < 1 && !R.extra.includes(b.b)) await show.leave(b); b.stand(R.place.me.p, R.place.me.up, R.place.foe.p); b.st = next.st; b.along = b.side = b.air = 0; show.me = b; hud.plate('me', sideOfMine(next)); cam.go(cam.shots.base, 0.6); await show.appear(b); await clock.wait(0.35);
}
// ---------- BEFRIEND
async function befriend(R, treat) {
  const { run, show, hud, cam, clock, foe } = R, p = odds(R.run, treat), roll = Math.random(), yes = R.o.luck === undefined ? roll < p : R.o.luck; give(treat, -1); const near = yes ? 3 : p > 0.6 || roll < p + 0.12 ? 2 : p > 0.3 ? 1 : 0;
  hud.say(run.team[0].n + ' offers ' + (treat === 'honey' ? 'some honey.' : 'a berry.'), 0); await clock.wait(0.3); await show.taste(treat, near, yes); if (yes) return true; run.calm += treat === 'honey' ? 0.14 : 0.1; cam.go(cam.shots.base, 0.8); await hud.say(near === 2 ? 'So close! ' + foe.n + ' nearly said yes.' : near === 1 ? foe.n + ' liked it, but is not sure yet.' : foe.n + ' does not trust you yet.', 0.4); return false;
}
// ---------- HOW IT CAN END
async function friend(R) {
  R.hud.plates.foe?.box.classList.add('out'); const { hud, foe, show, cam, clock } = R; cam.go(cam.shots.orbit(R.enemy), 1); await hud.say(foe.n + ' wants to come with you!', 0.6); await learn(R, true); return welcomeIn(R);
}
async function welcomeIn(R) {
  const { foe, hud, clock } = R; const fresh = !save.dex.includes(foe.n); foe.st = ''; clean(foe); foe.mv = foe.mv.filter((id) => !id.startsWith('big_')); delete foe.x; foe.hp = Math.max(foe.hp, Math.ceil(maxHp(foe) * 0.6)); rested(R); let to, sent = null;
  if (!isFull()) { to = join(foe); await hud.tell(foe.n + ' joins your team!'); } else { hud.hush(); if (R.o.pilot) { to = join(foe); } else { const { welcome } = await import('../screens/screens.js'); ({ to, sent } = await welcome(foe)); } await hud.tell(sent ? sent.n + ' goes to the camp and waits there.' : foe.n + ' goes to the camp and waits there.'); }
  store(); await clock.wait(0.2); return { end: 'friend', friend: foe, to, sent, fresh };
}
async function won(R) {
  const { show, hud, cam, clock, foe, boss, run } = R, M = show.me, F = R.enemy; hud.plates.foe?.box.classList.add('out'); R.world.sound?.music?.('win'); show.sfx('win');
  if (boss) {
    const wins = boss.wins + 1, last = wins >= boss.need; save.boss[boss.id] = { ...save.boss[boss.id], wins }; F.rage = null; await clock.wait(0.3); F.down = false; F.st = ''; F.pose('no'); F.squash = 0.85; cam.go(cam.shots.face(F, 0.6), 0.9); await clock.wait(0.8); F.pose(''); const loot = spoils(R); await learn(R, false, loot);
    cam.go(cam.shots.face(F, 0.6), 0.9); if (last && boss.stays) { F.hidden = 0; const l = line_(boss); await hud.tell(l ?? 'The darkness lets go of ' + foe.n + '.', l ? foe.n : ''); show.cheer(F); show.sfx('friend'); R.fx.burst(F.chest(), ['star', 'spark'], ['#ffe27a', '#ffffff', '#ffd2a0'], 44, { speed: 4, up: 3.4, fall: 0.6, size: 0.42, life: 1.5, spin: 1 }); await clock.wait(0.7); rested(R); return { end: 'won', loot, boss: { id: boss.id, wins, last } }; }
    if (last) { await hud.tell(foe.n + ' looks at you for a long time.'); show.cheer(F); show.sfx('friend'); R.fx.burst(F.chest(), ['heart', 'star'], ['#ff6f9e', '#ffe27a', '#ffffff'], 36, { speed: 3.4, up: 3, fall: 1.6, size: 0.46, life: 1.4, spin: 1 }); await hud.tell('It bows its head. It wants to go with you!'); const e = await welcomeIn(R); return { ...e, boss: { id: boss.id, wins, last } }; }
    await hud.tell(said(boss) ?? pick(['Not bad, little one. Come back when you are stronger.', 'We will meet again.']), foe.n);
    F.pose('wind'); await clock.wait(0.35); F.pose(''); show.sfx('jump'); show.dust(F.p, 14); cam.shake = 0.5; await clock.during(0.9, (k) => { F.air = 11 * k * k + 2 * k; F.hidden = ease((k - 0.6) / 0.4); }); F.hidden = 1; cam.go(cam.shots.orbit(M), 1); await hud.tell(foe.n + ' is gone, for now. ' + (boss.need - wins) + ' more ' + (boss.need - wins === 1 ? 'win' : 'wins') + '.'); rested(R); return { end: 'won', left: true, loot, boss: { id: boss.id, wins, last } };
  }
  meet; await clock.wait(0.1); const loot = spoils(R); await learn(R, false, loot); rested(R); void run; return { end: 'won', loot };
}
const rested = (R) => { if (!R.void) rest(); }; // nobody catches their breath in the Void
const said = (b) => (Array.isArray(b.line) ? b.line[Math.min(b.wins, b.line.length - 1)] : b.line);
const line_ = (b) => (Array.isArray(b.line) ? b.line.at(-1) : b.line);
function spoils(R) { const { foe, boss } = R, coins = Math.round((boss ? 12 : 2) + foe.lv * (boss ? 1.5 : 0.5)), berry = boss ? 2 : Math.random() < 0.4 ? 1 : 0, honey = boss ? 1 : Math.random() < 0.08 ? 1 : 0; save.coins += coins; if (berry) give('berry', berry); if (honey) give('honey', honey); const l = [berry && (berry > 1 ? berry + ' berries' : 'a berry'), honey && 'some honey', coins + (coins === 1 ? ' hum' : ' hums')].filter(Boolean); return { coins, berry, honey, text: 'You find ' + (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' : '') + l.at(-1) + '.' }; }
// experience and levels for the whole team at once, then new forms and moves
async function learn(R, asFriend, loot = null) {
  // what it does to their confidence: whoever won stands taller, the others saw it, and whoever was left lying remembers that, too
  const sayLater = []; for (const m of save.team) { const fell = m.hp <= 0; if (fell) { sure(m, 'others', -2); continue; } if (R.run.used?.has(m) || m === R.run.team[0]) { if (sure(m, 'self', R.boss ? 6 : 2) > 0) sayLater.push(m.n + ' is surer of itself now.'); } if (sure(m, 'others', R.boss ? 3 : 1) > 0) sayLater.push(m.n + ' trusts you a little more.'); }
  const { run, foe, show, hud, cam, clock, boss } = R, list = grow(run, foe, { boss: !!boss, friend: asFriend, el: R.o.el, at: { land: R.o.land ?? null, void: !!R.void } }), lead = list.find((x) => x.m === run.team[0]), rest_ = list.filter((x) => x !== lead), M = show.me;
  if (lead && lead.m.hp > 0) { cam.go(cam.shots.orbit(M), 1.1); if (!asFriend) show.cheer(M); } hud.plates.me?.box.classList.add('out'); hud.tall = 112; await clock.wait(0.35);
  await hud.gain(list, { faces: R.o.faces, loot, level: (x) => { if (x === lead && lead.m.hp > 0) show.shine(M); else show.sfx('levelup', 1.12, 0.8); }, tick: (k) => show.sfx('blip', 0.9 + k * 0.7, 0.22) }); hud.tall = 0;
  if (lead && lead.m.hp > 0) {
    const { was, now, m } = lead, P = hud.plates.me;
    if (now.n !== was.n) await evolve(R, M, was, now); P.m.xp = now.xp; hud.refresh('me', now);
    for (const id of lead.learns) { show.sfx('learn'); await hud.tell(now.n + ' learns ' + moveOf(id).name + '!'); } for (const id of lead.wants) await offer(R, m, id);
  }
  for (const t of sayLater) await hud.tell(t);
  for (const x of rest_) { if (x.now.n !== x.was.n) { const a = R.beings.get(x.m) && !R.extra.includes(R.beings.get(x.m)) ? R.actor(x.m) : null; if (a) { a.hidden = 0; await evolve(R, a, x.was, x.now); } else await hud.tell(x.was.n + ' became ' + x.now.n + '!'); } for (const id of x.wants) await offer(R, x.m, id); }
}
async function evolve(R, a, was, now) { const { hud, show, cam } = R; hud.say(was.n + ' begins to glow ...', 0.3); await R.clock.wait(0.5); hud.hush(); await show.evolve(a, now.n, a.b.span); if (a === show.me) hud.refresh('me', now); const gone = hud.title(now.n, 'New form of ' + was.n); await R.clock.wait(1.6); gone(); await hud.tell(was.n + ' became ' + now.n + '!'); void cam; }
async function offer(R, m, id) { const { hud, show } = R; if (R.o.pilot) return; hud.hush(); const i = await hud.forget(m, id); if (i < 0) { await hud.say(m.n + ' keeps its old moves.', 0.3); return; } const old = moveOf(m.mv[i]).name; m.kn = [...new Set([...(m.kn ?? []), m.mv[i], id])]; m.mv[i] = id; m.u = m.mv.map((x) => moveOf(x).u); show.sfx('learn'); await hud.say(m.n + ' forgets ' + old + ' and learns ' + moveOf(id).name + '!', 0.5); }
async function flee(R) { const { hud, show, cam } = R, M = show.me; hud.say('You get away.', 0); show.sfx('flee'); M.turn = Math.PI; M.pose(''); void cam; await R.clock.during(0.55, (k) => { M.along = -0.45 * out(k); M.air = Math.abs(Math.sin(k * Math.PI * 2)) * 0.5; }); M.home.p.copy(M.p); M.home.up.copy(M.up); M.along = 0; rest0(); return { end: 'fled' }; }
const rest0 = () => { for (const m of save.team) refill(m); };
async function lost(R) { sure(R.run.team[0], 'self', -1); const { hud, clock, cam, show } = R; cam.go(cam.shots.face(show.me, 0.5), 1.2); await hud.tell('Nobody can go on ...'); hud.dim(1); await hud.tell('You wake up at the camp.'); heal(); void clock; return { end: 'lost' }; }
/* README
fight(world, {
  foe,        // a creature of the rules (save.js: wild('Mossling', 5)), or just { n, lv }
  foeBeing,   // its Being in the world
  me,         // the Being of the leader, save.team[0]
  pals,       // Beings of the others in the team, as far as they are there (matched by name). Who has none is made for the time of the fight
  boss,       // stays: true: beaten once and for all it is free and stays where it is, instead of coming along. { id: 'umbrarch', need: 3, line: 'text' or ['after win 1', 'after win 2'], title: 'Night Terror' }. The wins are kept in save.boss[id].wins
  place,      // where: a Vector3 or { p }. Without it: in the middle between the two
  el,         // the element of the land. Decides what Whimlet becomes
}) gives { end: 'won' | 'friend' | 'lost' | 'fled', foe, being, place: { p, up, ahead } where the leader stands now,
  friend: the new creature, to: 'team' | 'camp', sent: who went to the camp instead (or null), fresh: never had one before, left: a boss that leaves, loot, boss: { id, wins, last } }
Optional in the world: solids [{ p, r }], field.clear(from, dir, most, wide), clearing(p, up, radius) -> undo (hide plants that stand in the way) */
