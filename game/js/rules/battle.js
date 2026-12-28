// ---------- RULES
const chance = p => Math.random() < p, rnd = n => Math.floor(Math.random() * n), any = list => list[rnd(list.length)], cap = x => x[0].toUpperCase() + x.slice(1), count = (n, word) => n + " " + word + (n === 1 ? "" : "s");
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const elOf = m => KIND[m.n].el, moveOf = id => MOVES[id] ?? MOVES.none0, firstForm = n => KIND[n].first;
// a fixed number from 0 to 1 for each creature and value, so that creatures of one stage differ
const trait = (name, i) => { let h = 7 + i * 131; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; };
// all that helps creature m with key k (the keys are in CODE.md): its trait, a legend's own trait, what the realm gives to foes (m.tw), and for the player's side (run) all charms and what the realm gives to the player
function boon(m, run, k) {
  let v = (D.traits[m?.tr]?.e[k] ?? 0) + (D.legendTraits[m?.n]?.e[k] ?? 0) + (D.twists[m?.tw]?.f?.[k] ?? 0);
  if (run) { for (const c of run.charms) v += CHARMS[c]?.e[k] ?? 0; v += D.twists[run.twist]?.e[k] ?? 0; }
  return Math.min(v, RULE.caps[k] ?? 99);
}
// the base values of a kind: [health, attack, defence, speed]
function baseOf(n) { const k = KIND[n], z = RULE.bodySize, size = k.legend ? z.legend : k.stage === 3 ? z.third : k.stage === 2 ? z.second : k.next.length ? z.first : z.firstNoEvolution; return [0, 1, 2, 3].map(i => size * (0.82 + trait(n, i) * 0.36)); }
// the values of a creature. run: only for the player's side. m.x: foes have more health in later realms
function stats(m, run) {
  const [hp, atk, def, spd] = baseOf(m.n).map(b => Math.floor((b + m.v) * 2 * m.lv / 100)), up = (k, more = 0) => Math.max(0.3, 1 + boon(m, run, k)) + more, camp = run?.up ?? {};
  return { hp: Math.round((hp + m.lv + 10 + m.b[0]) * up("hp", 0.04 * (camp.vigor ?? 0)) * (m.x ?? 1)), atk: atk + 5 + m.b[1], def: Math.round((def + 5 + m.b[2]) * up("def", 0.03 * (camp.grit ?? 0))), spd: Math.round((spd + 5) * up("spd", 0.03 * (camp.stride ?? 0))) };
}
// what a move has raised or lowered in this fight, from -3 to 3 steps
const stage = (m, k) => { const g = (m.g?.[k] ?? 0) * RULE.stage; return g >= 0 ? 1 + g : 1 / (1 - g); }, shift = (m, by) => { for (const k in by) m.g = { ...m.g, [k]: Math.max(-3, Math.min(3, (m.g?.[k] ?? 0) + by[k])) }; };
const quick = (m, run, b, other) => stats(m, run).spd * stage(m, "spd") * (m.st === "numb" ? 0.5 : 1) * (1 - Math.min(0.6, boon(b, other, "slow")));
// each line of creatures learns 8 moves of its own: plain first, then from its element, a second one, and general ones
function learnset(n) {
  const first = firstForm(n), key = first === "Whimlet" ? n : first; if (D.learn[key]) return D.learn[key];
  const { el, legend } = KIND[key], own = [1, 2, 3, 4, 5, 6].sort((a, b) => trait(key, 20 + a) - trait(key, 20 + b)), pick = (k, l) => l[Math.floor(trait(key, k) * l.length)], other = pick(9, ELS.filter(e => e !== el));
  const l = [el + 0, "none" + pick(8, [0, 1, 2, 5, 7]), el + own[0], el + own[1], other + pick(7, [1, 2, 3, 4, 5, 6]), el + own[2], el + own[3], el + own[4]];
  // the first of its own is a light one, so that small foes do not hit like big ones
  const heavy = id => MOVES[id].p > 60; if (heavy(l[2])) { const i = l.findIndex((id, i) => i > 2 && !heavy(id)); [l[2], l[i]] = [l[i], l[2]]; }
  if (legend) l[4] = el + (7 + D.legends[el].indexOf(key));
  return l;
}
// what a creature can use: by its level, and what it was taught (kn)
const known = m => [...new Set([...m.mv, ...learnset(m.n).filter((_, i) => m.lv >= RULE.learnAt[i]), ...(m.kn ?? [])])];
const refill = m => { m.u = m.mv.map(id => moveOf(id).u); m.st = ""; m.t = 0; for (const k of ["g", "ch", "tired", "sh"]) delete m[k]; };
function newFoe(n, lv, o) { const m = { n, lv, v: rnd(16), xp: 0, b: [0, 0, 0], mv: [], hp: 0, ...o }, l = known(m); m.mv = l.length > 4 ? [l[0], ...l.slice(-3)] : l; refill(m); m.hp = stats(m).hp; return m; }
const newStarter = (n, lv) => newFoe(n, lv, { v: 10 });
const effect = (el, a, b, run) => { const to = elOf(b), B = RULE; return EL[el].strong.includes(to) ? B.strong * (1 + boon(a, run, "strong")) : EL[to].strong.includes(el) && !boon(a, run, "weak") ? B.weak : 1; };
// how much harder foes hit in this realm, and how much more health they have
const harder = (run, k) => (RULE.early[run.realm - 1] ?? 1) * (1 + RULE[k][0] * (run.realm - 1) + RULE[k][1] * (run.realm - 1) ** 2) * RULE.endless ** Math.max(0, run.realm - RULE.finalRealm) * RULE.difficulty[run.hard ?? 1].factor;
// what a move does on average, before criticals and luck
function damage(a, b, mv, run, mine) {
  if (!mv.p) return 0;
  const R = mine ? run : null, Q = mine ? null : run, A = stats(a, R), B = stats(b, Q), f = k => boon(a, R, k), full = a.hp >= A.hp, half = a.hp < A.hp / 2;
  let n = mv.fixed ? a.lv * 1.2 + 6 : ((0.4 * a.lv + 2) * mv.p * (mv.low ? 2 - a.hp / A.hp : 1) * (mv.ill && b.st ? 2 : 1) * A.atk * stage(a, "atk") / (B.def * (mv.pierce ? Math.min(1, stage(b, "def")) * 0.8 : stage(b, "def"))) / 50 + 2) * effect(mv.el, a, b, R) * (mv.el === elOf(a) ? RULE.ownElement * (1 + f("own")) : 1);
  n *= 1 + f("hit") + f("el_" + mv.el) + (b.st ? f("ill") : 0) + f("fuse") * run.turn + (full ? f("full") : 0) + (half ? f("low") : 0) + (run.turn < 1 ? f("open") : 0) + (mine ? f("lone") * (RULE.teamSize - run.team.length) + f("many") * run.charms.length + f("rich") * run.coins / 10 + 0.03 * (run.up?.might ?? 0) : 0);
  n *= (1 + boon(b, Q, "hurt")) * (b.sh && !mv.pierce ? 0.3 : 1) * (a.st === "burnt" ? 0.8 : 1) * (mine ? 1 : harder(run, "foeHit"));
  return Math.max(1, n) * (mv.times ? (mv.times[0] + mv.times[1]) / 2 + f("times") : 1);
}
// the move that promises most. luck: how much of the choice is chance
function pickMove(a, b, run, mine, luck = 0.6) {
  let best = 0, top = -1; const max = stats(a, mine ? run : null).hp;
  a.mv.forEach((id, i) => {
    if (a.u[i] < 1) return;
    const mv = moveOf(id), room = o => Object.entries(o ?? {}).some(([k, v]) => Math.abs((o === mv.up ? a : b).g?.[k] ?? 0) < (Math.abs(v) > 1 ? 2 : 3));
    const v = (mv.p ? Math.min(1.1, damage(a, b, mv, run, mine) * Math.min(1, mv.h) / b.hp) * (mv.charge || mv.tired ? 0.7 : 1) + (mv.st && !b.st ? 0.12 : 0) + (room(mv.up) || room(mv.down) ? 0.07 : 0)
      : mv.heal ? (a.hp < max * 0.5 ? 0.6 : 0) : mv.guard ? 0.12 : mv.st ? (b.st ? 0 : 0.4) : room(mv.up) || room(mv.down) ? 0.35 * a.hp / max : 0) * (1 - luck / 2 + Math.random() * luck);
    if (v > top) { top = v; best = i; }
  });
  return best;
}
const heals = (m, run, n) => { m.hp = Math.min(stats(m, run).hp, m.hp + Math.ceil(n)); }, STEPS = { atk: "attack", def: "defence", spd: "speed", aim: "aim" };
// the chance to hit: that of the move, and what charms add
const aimOf = (a, mv, run) => mv.h * stage(a, "aim") + boon(a, run, "aim");
// notes for the show (show.js), one for each thing that happens: {by: "me" or "foe", open: the first line, lines: those after it, me and foe: how both are afterwards,
// el, mv, n: damage, hits, good: over 1 if strong, crit, big, miss, self, heal, back: health won, burn, idle, ask, gift, steps: it comes in, quiet: only text}
let moments = [];
const report = (run, e) => { const f = foeOf(run); moments.push({ ...e, me: sideOf(run.team[0], run), foe: f && sideOf(f, null) }); };
const ILL = { burnt: " is burning!", numb: " goes numb!", asleep: " falls asleep!" };
// a uses its move i on b. Writes the log and what flies over the arena (pop)
function strike(run, a, b, i, mine) {
  const mv = moveOf(a.mv[i]), R = mine ? run : null, Q = mine ? null : run, f = k => boon(a, R, k), said = [], say = (...l) => { run.log = l; }, by = mine ? "me" : "foe"; let total = 0, big = false, crit = false, good = 1, times = 1; const more = [], hp0 = a.hp;
  const pause = x => { report(run, { by, idle: true, open: x }); say(x); };
  if (a.st === "asleep") { if (--a.t > 0) return pause(a.n + " is fast asleep."); a.st = ""; return pause(a.n + " wakes up."); }
  if (a.tired) { delete a.tired; return pause(a.n + " has to rest."); }
  if (a.st === "numb" && chance(0.25)) return pause(a.n + " is too numb to move.");
  if (mv.charge && a.ch === undefined) { a.ch = i; report(run, { by, el: mv.el, mv, self: true, open: a.n + " gathers strength for " + mv.name + "." }); return say(a.n + " gathers strength", "for " + mv.name + "."); }
  delete a.ch; a.u[i] = Math.max(0, a.u[i] - 1);
  const line = a.n + " uses " + mv.name + ".";
  if (!chance(aimOf(a, mv, R))) { run.pop = { on: mine, x: "miss" }; report(run, { by, el: mv.el, mv, miss: true, open: line, lines: ["It misses."] }); return say(line, "It misses."); }
  const word = (by, who) => { for (const k in by) { said.push((who === a ? "" : mine ? "foe " : "your ") + STEPS[k] + (by[k] > 0 ? " +" : " ") + by[k]); more.push(who.n + ": " + STEPS[k] + (by[k] > 0 ? " goes up" : " goes down") + (Math.abs(by[k]) > 1 ? " a lot!" : ".")); } };
  if (mv.p) {
    crit = chance(RULE.critChance + (mv.crit ?? 0) + f("crit")); const e = effect(mv.el, a, b, R); times = mv.times ? mv.times[0] + rnd(mv.times[1] - mv.times[0] + 1) + f("times") : 1; const mid = mv.times ? (mv.times[0] + mv.times[1]) / 2 + f("times") : 1;
    const n = Math.max(1, Math.round(damage(a, b, mv, run, mine) / mid * times * (crit ? 1.5 * (1 + f("critx")) : 1) * (0.9 + Math.random() * 0.15)));
    b.hp = Math.max(0, b.hp - n); if (mine) run.top = Math.max(run.top ?? 0, n);
    said.push(n + " damage", times > 1 && times + " hits", mv.fixed ? "" : e > 1 ? "strong" : e < 1 && "weak", crit && "critical"); good = mv.fixed ? 1 : e; if (times > 1) more.push("It hits " + times + " times."); if (crit) more.push("A critical hit!"); if (good !== 1) more.push(good > 1 ? "It is strong against " + b.n + "!" : "It is weak against " + b.n + ".");
    if (!mine && b.hp <= 0 && !run.saved && boon(b, run, "breath")) { b.hp = 1; run.saved = true; said.push("Last Breath"); more.push("Last Breath keeps " + b.n + " on its feet!"); }
    run.pop = { on: mine, x: "-" + n }; total = n; big = crit || e > 1 || b.hp <= 0 || n > stats(b, Q).hp * 0.35;
    if (f("suck") || mv.drain) heals(a, R, n * (f("suck") + (mv.drain ?? 0)));
    const back = stats(a, R).hp * ((mv.recoil ?? 0) + boon(b, Q, "thorn")); if (back) { a.hp = Math.max(0, a.hp - Math.ceil(back)); more.push(a.n + " is hurt, too."); }
    if (b.hp <= 0 && a.hp > 0) heals(a, R, stats(a, R).hp * f("kill"));
    if (mv.tired) a.tired = true;
  }
  // each chance rolls on its own. If several succeed, one of them is picked at random
  const won = [mv.st && chance(mv.st) && mv.brings, ...(mv.p ? [["burn", "burnt"], ["numb", "numb"], ["sleep", "asleep"]].map(([k, v]) => chance(f(k)) && v) : [])].filter(Boolean), st = won[rnd(won.length)];
  if (st && b.hp > 0) { if (b.st) mv.p || (said.push("It has no effect"), more.push("It has no effect.")); else if (chance(boon(b, Q, "safe"))) { said.push("the Status is resisted"); more.push(b.n + " shakes it off."); } else { b.st = st; b.t = 2 + rnd(2); said.push(st); more.push(b.n + ILL[st]); } }
  if (mv.up) { shift(a, mv.up); word(mv.up, a); }
  if (mv.down && b.hp > 0) { const by = Object.fromEntries(Object.entries(mv.down).map(([k, v]) => [k, -v])); shift(b, by); word(by, b); }
  if (mv.heal) { const was = a.hp; heals(a, R, stats(a, R).hp * mv.heal); said.push("+" + (a.hp - was) + " health"); more.push(a.hp > was ? a.n + " feels better." : a.n + " is in full health."); }
  if (mv.cure) { a.st = ""; said.push("cured"); more.push(a.n + " is cured."); }
  if (mv.guard) { a.sh = true; said.push("ready to block"); more.push(a.n + " is ready to block."); }
  report(run, { by, open: line, lines: more, hits: times, crit, good, back: a.hp - hp0, el: mv.el, mv, n: total, big, self: !total && !!(mv.up || mv.heal || mv.guard || mv.cure), heal: !!mv.heal });
  say(line, cap(said.filter(Boolean).join(", ")) + ".");
}

// ---------- A ROUND GOES IN STEPS: r.q holds who acts next ("me", "foe", "end"), r.i and r.j their moves. The show (show.js) asks for one step after the other
const lead = r => { const i = r.team.findIndex(m => m.hp > 0); if (i > 0) [r.team[0], r.team[i]] = [r.team[i], r.team[0]]; };
// i: the player's move, or -1 if the turn went into something else, which `said` tells
// e: more for the note of that
function round(s, r, i, said, e = { quiet: true }) {
  const me = r.team[0], foe = foeOf(r); delete me.sh; delete foe.sh; r.pop = null; r.j = foe.ch ?? pickMove(foe, me, r, false);
  if (i < 0) { r.q = ["foe"]; r.log = said; report(r, { by: "me", open: said[0], ...e }); return; }
  // moves that strike first come first, then who has Swift Boots or is Swift, then the faster one. Two levels of the boots beat all
  r.i = i; const early = (m, id, run) => { const b = boon(m, run, "first"); return b > 1 ? 9 : (moveOf(id).first ? 2 : 0) + (b ? (run ? 1.5 : 1) : 0); }, d = early(me, me.mv[i], r) - early(foe, foe.mv[r.j], null) || quick(me, r, foe, null) - quick(foe, null, me, r);
  r.q = d >= 0 ? ["me", "foe"] : ["foe", "me"]; step(r);
}
function step(r) {
  const me = r.team[0], foe = foeOf(r), who = r.q.shift(), sick = m => m.st === "burnt", grows = (m, run) => boon(m, run, "regen") && m.hp < stats(m, run).hp;
  r.pop = null;
  if (who === "me") strike(r, me, foe, r.i, true); else if (who === "foe") strike(r, foe, me, r.j, false);
  else {
    r.log = []; r.turn++;
    for (const [m, run] of [[me, r], [foe, null]]) {
      const max = stats(m, run).hp, g = grows(m, run) ? Math.ceil(max * boon(m, run, "regen")) : 0, b = sick(m) ? Math.max(1, Math.round(max / 14)) : 0;
const by = run ? "me" : "foe";
      if (g) { const was = m.hp; m.hp = Math.min(max, m.hp + g); if (m.hp > was) report(r, { by, self: true, heal: true, el: "nature", mv: {}, back: m.hp - was, open: m.n + " gets some health back." }); }
      if (b) { m.hp = Math.max(0, m.hp - b); report(r, { by, burn: b, open: m.n + " is hurt by its burn." }); }
      if (g || b) r.log.push(m.n + (b ? " burns, -" + b : "") + (g ? " heals, +" + g : "") + ".");
    }
    return;
  }
  if (me.hp <= 0 || foe.hp <= 0) r.q = [];
  else if (!r.q.length) { if (sick(me) || sick(foe) || grows(me, r) || grows(foe, null)) r.q = ["end"]; else r.turn++; }
}
