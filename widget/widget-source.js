/* WHERE THE GROVE ENDS, WIDGET EDITION: a creature-collecting roguelike as an iPhone widget, for the extra large size only (342 x 554 points).
Built from widget-source.js in the repository (see ART and CODE.md there): change it there, not here. */
// HOW IT WORKS: load() fetches game-data-2.json into ctx.state.data. use() turns it into the globals D, EL, ELS, KIND, MOVES.
// render() sets the screen globals (s, r, me, foe, look ...) and calls the page of the current screen. Each tap runs one of the actions, which change the save.
// THE SAVE and all its short keys are in CODE.md. They must stay, or people lose their progress.
// NAMES: a and b attacker and target, el element, foe the opponent, me the leader (team[0]), mine true if the player strikes, o more props, w and h width and height, x room or value.
// TAPS: a tap on no control would open the Claude app. So everything else is an idle() button, and all parts must touch without gaps or overlaps.
const ART = "https://raw.githubusercontent.com/Arthaeris/Where-The-Grove-Ends/main/widget/", COLS = 5, ROWS = 4;

// ---------- DATA
// RULE: the numbers for difficulty and growth (balance in the data)
let D = null, CHARMS, ITEMS, RULE, EL, ELS, KIND, MOVES, NORM;
// true if the data is there. KIND: name -> {el, stage 1-3, next forms, legend}. MOVES: "fire0" -> the move with all that its kind does
function use(d) {
  if (!d?.ui || d === D) return !!d?.ui;
  D = d; RULE = d.balance; CHARMS = d.charms; ITEMS = d.items; EL = d.elements; ELS = Object.keys(d.families); KIND = {}; MOVES = {};
  for (const el of ELS) {
    for (const line of d.families[el]) { const forms = line.split(" > ").map(f => f.split(" | ")); forms.forEach((names, i) => names.forEach(n => { KIND[n] = { el, stage: i + 1, next: forms[i + 1] ?? [] }; })); }
    for (const n of d.legends[el] ?? []) KIND[n] = { el, stage: 1, next: [], legend: true };
  }
  // Whimlet takes the element of the realm in which it evolves
  for (const [el, n] of Object.entries(d.whimletForms)) KIND[n] = { el, stage: 2, next: [] };
  KIND.Whimlet.next = Object.values(d.whimletForms);
  // first: the first form of its line
  for (const n in KIND) if (KIND[n].stage === 1) { KIND[n].first = n; for (const a of KIND[n].next) { KIND[a].first = n; for (const b of KIND[a].next) KIND[b].first = n; } }
  for (const el in EL) EL[el].moves.forEach((m, i) => { const [name, kind] = m.split(":"), k = d.kinds[kind], brings = k.st ? EL[el].brings : ""; MOVES[el + i] = { ...k, el, name, brings, text: k.text.replace("{}", d.states[brings]?.does ?? (el === "none" ? "basic" : el)) }; });
  // of each of the four base values: the highest that any creature has, and the average of all
  NORM = [0, 1, 2, 3].map(i => { const l = Object.keys(KIND).map(n => Math.round(baseOf(n)[i])); return [Math.max(...l), l.reduce((a, x) => a + x) / l.length]; });
  return true;
}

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
// a uses its move i on b. Writes the log and what flies over the arena (pop)
function strike(run, a, b, i, mine) {
  const mv = moveOf(a.mv[i]), R = mine ? run : null, Q = mine ? null : run, f = k => boon(a, R, k), said = [], say = (...l) => { run.log = l; };
  if (a.st === "asleep") { if (--a.t > 0) return say(a.n + " is fast asleep."); a.st = ""; return say(a.n + " wakes up."); }
  if (a.tired) { delete a.tired; return say(a.n + " has to rest."); }
  if (a.st === "numb" && chance(0.25)) return say(a.n + " is too numb to move.");
  if (mv.charge && a.ch === undefined) { a.ch = i; return say(a.n + " gathers strength", "for " + mv.name + "."); }
  delete a.ch; a.u[i] = Math.max(0, a.u[i] - 1);
  const line = a.n + " uses " + mv.name + ".";
  if (!chance(aimOf(a, mv, R))) { run.pop = { on: mine, x: "miss" }; return say(line, "It misses."); }
  const word = (by, who) => { for (const k in by) said.push((who === a ? "" : mine ? "foe " : "your ") + STEPS[k] + (by[k] > 0 ? " +" : " ") + by[k]); };
  if (mv.p) {
    const crit = chance(RULE.critChance + (mv.crit ?? 0) + f("crit")), e = effect(mv.el, a, b, R), times = mv.times ? mv.times[0] + rnd(mv.times[1] - mv.times[0] + 1) + f("times") : 1, mid = mv.times ? (mv.times[0] + mv.times[1]) / 2 + f("times") : 1;
    const n = Math.max(1, Math.round(damage(a, b, mv, run, mine) / mid * times * (crit ? 1.5 * (1 + f("critx")) : 1) * (0.9 + Math.random() * 0.15)));
    b.hp = Math.max(0, b.hp - n); if (mine) run.top = Math.max(run.top ?? 0, n);
    said.push(n + " damage", times > 1 && times + " hits", mv.fixed ? "" : e > 1 ? "strong" : e < 1 && "weak", crit && "critical");
    if (!mine && b.hp <= 0 && !run.saved && boon(b, run, "breath")) { b.hp = 1; run.saved = true; said.push("Last Breath"); }
    run.pop = { on: mine, x: "-" + n };
    if (f("suck") || mv.drain) heals(a, R, n * (f("suck") + (mv.drain ?? 0)));
    const back = stats(a, R).hp * ((mv.recoil ?? 0) + boon(b, Q, "thorn")); if (back) a.hp = Math.max(0, a.hp - Math.ceil(back));
    if (b.hp <= 0 && a.hp > 0) heals(a, R, stats(a, R).hp * f("kill"));
    if (mv.tired) a.tired = true;
  }
  // each chance rolls on its own. If several succeed, one of them is picked at random
  const won = [mv.st && chance(mv.st) && mv.brings, ...(mv.p ? [["burn", "burnt"], ["numb", "numb"], ["sleep", "asleep"]].map(([k, v]) => chance(f(k)) && v) : [])].filter(Boolean), st = won[rnd(won.length)];
  if (st && b.hp > 0) { if (b.st) mv.p || said.push("It has no effect"); else if (chance(boon(b, Q, "safe"))) said.push("the Status is resisted"); else { b.st = st; b.t = 2 + rnd(2); said.push(st); } }
  if (mv.up) { shift(a, mv.up); word(mv.up, a); }
  if (mv.down && b.hp > 0) { const by = Object.fromEntries(Object.entries(mv.down).map(([k, v]) => [k, -v])); shift(b, by); word(by, b); }
  if (mv.heal) { const was = a.hp; heals(a, R, stats(a, R).hp * mv.heal); said.push("+" + (a.hp - was) + " health"); }
  if (mv.cure) { a.st = ""; said.push("cured"); }
  if (mv.guard) { a.sh = true; said.push("ready to block"); }
  say(line, cap(said.filter(Boolean).join(", ")) + ".");
}

// ---------- A ROUND GOES IN STEPS: r.q holds who acts next ("me", "foe", "end"), r.i and r.j their moves. Each tap on Next does one step
const lead = r => { const i = r.team.findIndex(m => m.hp > 0); if (i > 0) [r.team[0], r.team[i]] = [r.team[i], r.team[0]]; };
// i: the player's move, or -1 if the turn went into something else, which `said` tells
function round(s, r, i, said) {
  const me = r.team[0], foe = foeOf(r); delete me.sh; delete foe.sh; r.pop = null; r.j = foe.ch ?? pickMove(foe, me, r, false);
  if (i < 0) { r.q = ["foe"]; r.log = said; return; }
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
      if (g || b) { m.hp = Math.max(0, Math.min(max, m.hp + g) - b); r.log.push(m.n + (b ? " burns, -" + b : "") + (g ? " heals, +" + g : "") + "."); }
    }
    return;
  }
  if (me.hp <= 0 || foe.hp <= 0) r.q = [];
  else if (!r.q.length) { if (sick(me) || sick(foe) || grows(me, r) || grows(foe, null)) r.q = ["end"]; else r.turn++; }
}

// ---------- THE MAP: 5 x 4 cells. Each realm has 9 pictures: 3 with 10 rooms, 3 with 11, 3 with 12. Start, foes and contents are new each time
const near = c => [c % COLS > 0 ? c - 1 : -1, c % COLS < COLS - 1 ? c + 1 : -1, c - COLS, c + COLS].filter(x => x >= 0 && x < COLS * ROWS);
const roomAt = (r, c) => r.rooms.find(x => x.c === c), here = r => roomAt(r, r.pos), foeOf = r => here(r).m, isFight = x => ["wild", "elite", "legend"].includes(x.k);
// d: done. A place that was seen but not used stays open, and one can walk on from it. Beaten foes come back for a rematch
const again = x => x.d && ["wild", "elite"].includes(x.k) && (x.n ?? 0) < RULE.rematches, isOpen = x => !x.d || x.k === "shop" || again(x), passed = x => x.d || (x.s && !isFight(x));
const doors = r => r.rooms.filter(x => isOpen(x) && x.c !== r.pos && near(x.c).some(c => { const y = roomAt(r, c); return y && passed(y); })), left = r => r.rooms.filter(x => !x.d).length;
function wildName(el, lv) {
  let e = chance(0.55) ? el : any(ELS);
  // Whimlet is the player's alone: a wonder realm has all kinds, and later its evolved forms
  if (e === "wonder") { if (lv >= RULE.evolveAt[0]) return any(KIND.Whimlet.next); e = any(Object.keys(D.whimletForms)); }
  let n = any(Object.keys(KIND).filter(x => KIND[x].el === e && KIND[x].stage === 1 && !KIND[x].legend));
  for (const at of RULE.evolveAt) if (lv >= at && KIND[n].next.length) n = any(KIND[n].next);
  return n;
}
const makeFoe = (r, n, lv, tr) => newFoe(n, lv, { x: harder(r, "foeHealth"), tw: r.twist, ...(tr ? { tr } : {}) }), anyTrait = () => any(Object.keys(D.traits));
// later foes bring company: elites from realm 3 on, and more and more of the wild ones
const packOf = (r, el, lv, k) => { const [elite, wild, step] = RULE.packs, n = k === "elite" ? Math.min(2, Math.floor((r.realm + elite) / elite) - 1) : chance(Math.min(0.6, (r.realm - wild) * step)) ? 1 : 0; return Array.from({ length: Math.max(0, n) }, () => { const l = Math.max(3, lv - 1 - rnd(2)); return makeFoe(r, wildName(el, l), l); }); };
// every 5th realm has more than one foe at its end: a rival, and in realm 10, 20 ... the Crown, 3 legends
const milestone = n => (n % 10 === 0 ? "The Crown" : n % 5 === 0 ? "A rival" : "");
function newRealm(r, el, twist, boss) {
  r.realm++; r.saved = false; r.el = el; r.twist = twist; r.rests = 0; r.rolls = 0; r.free = r.up.reroll ?? 0;
  const band = Math.min(2, r.realm - 1), lv = Math.max(3, r.realm * 5 - 3), bossLv = lv + (r.realm > 1 ? 2 : 1), W = D.twists[twist];
  r.lay = band * 3 + rnd(3);
  // a letter of the map is a cell: a = 0 to t = 19. The first of the shuffled cells is the start, the farthest from it has the legend
  const cells = shuffle([...D.realms[el].maps[r.lay]].map(c => c.charCodeAt(0) - 97)), far = { [cells[0]]: 0 }, queue = [cells[0]];
  while (queue.length) { const c = queue.shift(); for (const x of near(c)) if (cells.includes(x) && far[x] === undefined) { far[x] = far[c] + 1; queue.push(x); } }
  const last = cells.slice(1).sort((a, b) => far[b] - far[a])[0], rest = cells.slice(1).filter(c => c !== last), must = ["elite", "shop", "chest", "grove", "event", ...(band ? ["event"] : []), ...(W?.rooms ?? [])].slice(0, rest.length - 2), kinds = shuffle([...must, ...Array(rest.length - must.length).fill("wild")]), tales = shuffle(D.events.map((_, i) => i));
  // never an elite beside the start, if there is another place
  kinds.forEach((k, e) => { const w = kinds.findIndex((q, i) => q === "wild" && far[rest[i]] > 1); if (k === "elite" && far[rest[e]] < 2 && w >= 0) [kinds[e], kinds[w]] = ["wild", "elite"]; });
  r.rooms = cells.map(c => {
    const k = c === cells[0] ? "start" : c === last ? "legend" : kinds[rest.indexOf(c)], x = { c, k, d: k === "start", s: k === "start" };
    if (k === "legend") {
      const crowd = milestone(r.realm); x.m = makeFoe(r, boss, bossLv, r.realm > 3 && !crowd ? anyTrait() : null);
      if (crowd) { const others = r.realm % 10 ? [1, 2, ...(r.realm > 10 ? [3] : [])].map(() => wildName(any(ELS), bossLv)) : shuffle(Object.values(D.legends).flat().filter(n => n !== boss)).slice(0, 2); x.q = [...others.slice(1).map(n => makeFoe(r, n, bossLv, anyTrait())), x.m]; x.m = makeFoe(r, others[0], bossLv - 1); }
    }
    if (k === "wild" || k === "elite") { const l = Math.max(3, k === "elite" ? bossLv : lv - 2 + rnd(4)); x.m = makeFoe(r, wildName(el, l), l, k === "elite" || (r.realm > 3 && chance(0.2)) ? anyTrait() : null); x.q = packOf(r, el, l, k); }
    if (k === "event") x.e = tales.pop();
    return x;
  });
  r.pos = cells[0]; r.screen = "map"; r.log = [W?.text ?? "Pick a room."];
}
// up to 3 ways into the next realm: {el, tw}
function choosePath(r) { const tw = shuffle(Object.keys(D.twists)); r.paths = shuffle(Object.keys(D.bosses).filter(e => e !== r.el)).slice(0, 3).map((el, i) => ({ el, tw: r.realm ? tw[i] : null, boss: any(D.bosses[el]) })); r.screen = "path"; r.log = []; }

// ---------- PROGRESS
const heal = (r, share, all) => r.team.forEach(m => { if (m.hp > 0 || all) heals(m, r, stats(m, r).hp * share); });
const need = m => m.lv * 2 + 2, dust = (r, n) => { r.dust += Math.round(n * (1 + boon(null, r, "dust"))); }, clear = (r, n) => { dust(r, n); r.cleared++; };
const learnName = (s, n) => { if (!s.dex.includes(n)) { s.dex.push(n); if (s.run) { dust(s.run, 3); s.run.found = [...(s.run.found ?? []), n]; } } };
// a guest is asked about first. After the legend come the next paths, and after the final realm the choice to go home
function toMap(r) {
  r.offer = null; r.then = null; r.team.forEach(refill); lead(r); if (r.guest) { r.screen = "full"; r.look = r.team.length - 1; return; }
  if (here(r).k === "legend" && here(r).d) { heal(r, 0.5, true); if (r.realm === RULE.finalRealm) { r.screen = "win"; r.log = D.ui.win; } else choosePath(r); }
  else { r.screen = "map"; r.log = [count(left(r), "room") + " left."]; }
}
const rarityOf = c => D.rarities[c.rare], rarity = id => rarityOf(CHARMS[id]);
const have = (r, id) => r.charms.filter(c => c === id).length;
// seeds give twice as much every 5 realms
const seedPlus = (r, id) => D.seeds[id].plus * 2 ** Math.floor((r.realm - 1) / 5);
// what there is to choose from. r.of: {t: charm, move, seed or wild, n}
function newOffer(r, of) {
  const me = r.team[0], n = of.n + boon(null, r, "pick") + (r.up.choice ?? 0), has = known(me), luck = boon(null, r, "luck") + r.realm * 0.05, seen = [];
  const charm = () => { const l = Object.entries(CHARMS).filter(([id, c]) => !seen.includes(id) && (c.from ?? 1) <= r.realm && have(r, id) < (c.most ?? 3)).map(([id, c]) => [id, Math.random() ** (1 / (rarityOf(c).weight * (c.rare ? 1 + luck : 1) * (id[1] === "_" ? 0.35 : 1)))]).sort((a, b) => b[1] - a[1]); seen.push(l[0]?.[0]); return { t: "charm", id: l[0]?.[0] ?? "whet" }; };
  const move = () => { const e = chance(0.5) ? elOf(me) : any(Object.keys(EL)), l = Object.keys(MOVES).filter(id => MOVES[id].el === e && +id.slice(-1) < (e === "none" ? 8 : 7) && !has.includes(id) && !seen.includes(id)); const id = any(l) ?? "none7"; seen.push(id); return { t: "move", id }; };
  const seed = () => { const l = D.seeds.map((_, i) => i).filter(i => !seen.includes(i)); const id = l.length ? any(l) : 0; seen.push(id); return { t: "seed", id }; };
  const item = () => ({ t: "item", id: any(["berry", "berry", "honey", "honey", "wake"]) }), one = { charm, move, seed }, wild = [move, seed, () => (chance(0.12) ? charm() : item()), move, seed];
  r.of = of; r.offer = Array.from({ length: Math.min(5, n) }, (_, i) => (one[of.t] ?? wild[i])());
}
const showOffer = (r, of, log) => { newOffer(r, of); r.screen = "offer"; r.then = "map"; r.log = log; };
// gives one thing to the leader or the team. true if a move has to go first
function give(r, o) {
  const m = r.team[0];
  if (o.t === "charm") { const was = r.team.map(x => stats(x, r).hp); r.charms.push(o.id); r.team.forEach((x, k) => { if (x.hp > 0) x.hp = Math.max(1, x.hp + stats(x, r).hp - was[k]); }); }
  else if (o.t === "seed") { const { stat } = D.seeds[o.id], plus = seedPlus(r, o.id); m.b[["hp", "atk", "def"].indexOf(stat)] += plus; if (stat === "hp" && m.hp > 0) m.hp += plus; }
  else if (o.t === "move") { m.kn = [...(m.kn ?? []), o.id]; if (m.mv.length > 3) { r.screen = "forget"; r.learn = o.id; r.log = ["Learn " + moveOf(o.id).name + ".", "Which move makes room?"]; return true; } m.mv.push(o.id); m.u.push(moveOf(o.id).u); }
  else { const id = o.id ?? o.t; r.bag[id] = Math.min(ITEMS[id].most, (r.bag[id] ?? 0) + 1); }
}
// a new level heals fully. Returns the line for the log
function levelUp(s, r, m) {
  const { next, stage } = KIND[m.n], was = m.n, old = known(m); m.lv++; let text = m.n + " is now level " + m.lv + ".";
  if (next.length && m.lv >= RULE.evolveAt[stage - 1]) { m.n = was === "Whimlet" ? D.whimletForms[r.el] ?? any(next) : any(next); if (was === "Whimlet") m.kn = old; learnName(s, m.n); text = was + " became " + m.n + "!"; }
  const got = known(m).filter(id => !old.includes(id)); if (m.mv.length < 4) got.slice(0, 4 - m.mv.length).forEach(id => m.mv.push(id));
  if (got[0] && !text.endsWith("!")) text = m.n + ", level " + m.lv + ", learns " + moveOf(got[0]).name + ".";
  if (m.hp > 0) m.hp = stats(m, r).hp;
  return text;
}
const gainXp = (s, r, m, n) => { let said = ""; m.xp += Math.round(n); while (m.xp >= need(m)) { m.xp -= need(m); const x = levelUp(s, r, m); if (!said || x.endsWith("!")) said = x; } return said; };
// experience for the whole team: more for those far below the foe, less for the bench and for the worn out
function grow(s, r, foe, k, share = 1) {
  let said = ""; const B = RULE;
  for (const m of [...r.team]) { const x = gainXp(s, r, m, (foe.lv + Math.max(0, foe.lv - m.lv) * B.catchUp) * share * (k === "legend" ? 2 : k === "elite" ? 1.5 : 1) * (1 + boon(null, r, "xp") + 0.05 * (r.up.scholar ?? 0)) * (m === r.team[0] ? 1 : B.benchXp + boon(null, r, "bench")) * (m.hp > 0 ? 1 : B.faintXp)); if (!said || x.endsWith("!")) said = x || said; }
  return said;
}
const joinTeam = (r, m) => { delete m.x; delete m.tw; m.hp = Math.max(1, Math.min(m.hp, stats(m, r).hp)); if (r.team.length < RULE.teamSize) { r.team.push(m); return m.n + " joins your team!"; } r.guest = m; return m.n + " wants to join."; };
// the fight is won. friend: the foe was befriended, not beaten
function won(s, r, friend) {
  const x = here(r), foe = x.m, boss = x.k === "legend", re = r.re, k = re ? "wild" : x.k, coins = friend || re ? 0 : Math.round((boss ? 14 : k === "elite" ? 8 : 3 + rnd(2)) * (1 + r.realm * 0.1) * (1 + boon(null, r, "coins"))), share = foe.hp / stats(foe).hp, wake = boon(null, r, "wake");
  if (!re) { x.d = true; clear(r, boss ? 12 : k === "elite" ? 4 : 2); }
  r.coins += coins; r.wins++; r.re = false;
  const said = grow(s, r, foe, k, re ? RULE.rematchXp : 1);
  if (boss) { s.best = Math.max(s.best, r.realm); if (r.realm === RULE.finalRealm) { s.won++; dust(r, RULE.finalDust); } }
  if (wake) r.team.forEach(m => { if (m.hp <= 0) heals(m, r, stats(m, r).hp * wake); });
  r.team.forEach(refill); lead(r);
  if (friend) { learnName(s, foe.n); r.friends = (r.friends ?? 0) + 1; delete foe.x; delete foe.tw; foe.hp = Math.ceil(stats(foe, r).hp * Math.max(0.5, share)); refill(foe); const line = joinTeam(r, foe); toMap(r); r.log = [line, r.log[1]]; return; }
  if (re) { toMap(r); r.log = [said || "Good practice."]; return; }
  showOffer(r, boss || k === "elite" ? { t: "charm", n: 3 } : { t: "wild", n: 3 }, ["You win " + coins + " coins.", said || "Pick a reward."]);
}
// after a creature fell: the next foe, the end of the fight, the next of the team, or the end of the run
function fallen(s, r) {
  const x = here(r), foe = x.m, awake = r.team.some(m => m.hp > 0);
  if (!awake) return finish(s, r, ["The run ends in realm " + r.realm + "."]);
  if (foe.hp <= 0) {
    if (KIND[foe.n].legend && !r.re) { learnName(s, foe.n); s.beat[foe.n] = (s.beat[foe.n] ?? 0) + 1; }
    if (!x.q?.length) return won(s, r, false);
    const said = grow(s, r, foe, "wild", RULE.packXp); x.m = x.q.shift(); r.turn = 0; r.pop = null; r.log = [x.m.n + " steps in.", said];
  }
  if (r.team[0].hp <= 0) { r.screen = "team"; r.from = "menu"; r.look = r.team.findIndex(m => m.hp > 0); }
}
function finish(s, r, log) {
  r.screen = "over"; r.log = log; s.runs++; s.dust += r.dust; s.top = Math.max(s.top, r.realm);
  // creatures sent home get bond for the rooms up to then
  for (const [n, c] of Object.entries({ ...r.gone, ...Object.fromEntries(r.team.map(m => [firstForm(m.n), r.cleared])) })) s.bond[n] = (s.bond[n] ?? 0) + c;
}
// nobody makes friends with a legend, or while others wait for their turn
const shy = r => here(r).k === "legend" || here(r).q?.length > 0;
const befriendOdds = r => { const foe = foeOf(r); return Math.min(0.95, (0.15 + 0.6 * (1 - foe.hp / stats(foe).hp) + (foe.st ? 0.15 : 0)) * (here(r).k === "elite" ? 0.6 : 1) + (r.calm ?? 0) + boon(null, r, "friend")); };
// coins that grow with the realm: a number, or [in realm 1, more in each realm]
const price = (r, p) => Math.max(1, Math.round((Array.isArray(p) ? p[0] + p[1] * (r.realm - 1) : p) * (1 - Math.min(0.6, boon(null, r, "cheap")))));
const restPrice = r => price(r, (6 + 2 * r.realm) * 2 ** (r.rests ?? 0)), rollPrice = r => (r.free > 0 ? 0 : price(r, (3 + r.realm) * 2 ** (r.rolls ?? 0)));
function newShop(r) { const was = [r.of, r.offer]; newOffer(r, { t: "charm", n: 3 }); const l = r.offer.slice(0, 3).map(o => ({ ...o, p: price(r, [rarity(o.id).price, rarity(o.id).more]) })); [r.of, r.offer] = was; return [...l, ...["wake", "dawn", "berry", "honey"].map(id => ({ t: "item", id, p: price(r, [ITEMS[id].price, ITEMS[id].price / 10]) }))]; }
// events and the grove: can it be paid, what it costs in words, and what it brings
const canPay = (r, c) => Object.entries(c.pay ?? {}).every(([k, v]) => (k === "hp" ? r.team[0].hp > 1 : k === "coins" ? r.coins >= price(r, v) : (r.bag[k] ?? 0) >= v)), payText = (r, c) => Object.entries(c.pay ?? {}).map(([k, v]) => (k === "hp" ? "-" + v * 100 + "% health" : k === "coins" ? price(r, v) + " coins" : count(v, k).replace("berrys", "berries"))).join(", ");
function gain(s, r, g) {
  const x = here(r), m = r.team[0]; let line = D.ui.nothing;
  if (g.luck) return gain(s, r, any(g.luck));
  for (const id in ITEMS) if (g[id]) { r.bag[id] = Math.min(ITEMS[id].most, (r.bag[id] ?? 0) + g[id]); line = "Into the bag it goes."; }
  if (g.coins) { const n = Math.round((g.coins[0] + g.coins[1] * (r.realm - 1)) * (1 + boon(null, r, "coins"))); r.coins += n; line = "You find " + n + " coins."; }
  if (g.dust) { dust(r, g.dust); line = "You bring home more dust."; }
  if (g.heal) { heal(r, g.heal, true); line = "Everyone feels better."; }
  if (g.lv) for (let i = 0; i < g.lv; i++) line = levelUp(s, r, m);
  if (g.xp) { r.team.forEach(c => { const t = gainXp(s, r, c, need(c) * g.xp); if (t && !line.endsWith("!")) line = t; }); if (line === D.ui.nothing) line = "Everyone learned something."; }
  if (g.friend) { const n = wildName(r.el, m.lv - 1); learnName(s, n); line = joinTeam(r, newFoe(n, Math.max(3, m.lv - 1))); }
  if (g.fight) { x.k = "elite"; x.d = false; const l = Math.max(3, r.realm * 5 - 1), n = wildName(r.el, l); x.m = makeFoe(r, n, l, anyTrait()); x.q = packOf(r, r.el, l, "elite"); return enter(r, x); }
  for (const t of ["charm", "move", "seed"]) if (g[t]) return showOffer(r, { t, n: g[t] }, D.ui.gift);
  toMap(r); r.log = [line];
}
const enter = (r, x) => { r.screen = "menu"; r.turn = 0; r.calm = 0; r.q = []; r.pop = null; const tr = D.traits[x.m.tr], big = x.k === "legend" && milestone(r.realm), more = x.q?.length; r.log = big ? [big + (more ? " has " + (more + 1) + " creatures!" : "!"), x.m.n + " comes first."] : [(x.k === "legend" ? "The legend " : x.k === "elite" ? "The elite " : "A wild ") + x.m.n + (more ? " and " + count(more, "friend") : "") + "!", tr ? tr.name + ": " + tr.text + "." : "What will " + r.team[0].n + " do?"]; };

// ---------- THE SAVE
const FRESH = { v: 2, dex: ["Whimlet"], best: 0, runs: 0, won: 0, lead: "Whimlet", at: "wonder", see: "Whimlet", view: "home", run: null, up: {}, bond: {}, beat: {}, kit: {}, pals: [], top: 0, dust: 0, hard: 1 };
const copyOf = x => JSON.parse(JSON.stringify(x));
// legends start only after they were beaten 3 times
const canLead = (s, n) => s.dex.includes(n) && (!KIND[n].legend || (s.beat[n] ?? 0) >= RULE.legendWins);
function openSave(x) {
  const s = { ...copyOf(FRESH), ...(x?.v === 2 ? x : {}) }, r = s.run;
  // what the data no longer knows is left out, so that a mistake there cannot break the game
  s.dex = s.dex.filter(n => KIND[n]); if (!s.dex.length) s.dex = ["Whimlet"];
  if (!canLead(s, s.lead)) s.lead = s.dex.find(n => canLead(s, n)) ?? "Whimlet";
  if (!KIND[s.see]) s.see = "Whimlet"; if (!D.families[s.at]) s.at = "wonder";
  if (r) {
    const team = r.team.filter(m => KIND[m.n]); s.run = team.length && r.rooms?.length ? { up: {}, dust: 0, cleared: 0, wins: 0, turn: 0, rests: 0, rolls: 0, free: 0, charms: [], q: [], ...r, bag: { berry: 0, honey: 0, wake: 0, dawn: 0, ...r.bag }, team, charms: r.charms.filter(c => CHARMS[c]) } : null;
    if (s.run?.guest && !KIND[s.run.guest.n]) { s.run.guest = null; s.run.screen = "map"; }
  }
  return s;
}
const points = (s, n) => s.bond[firstForm(n)] ?? 0;
const bondOf = (s, n) => RULE.bondSteps.filter(x => points(s, n) >= x).length, upCost = (s, id) => D.camp[id].price * ((s.up[id] ?? 0) + 1);
// what a starter knows at its first level, and the 4 moves it starts with: chosen by the player (s.kit) only if it knows more than 4
const startLv = (s, n) => RULE.startLevel + bondOf(s, n), knows = (s, n) => learnset(n).filter((_, i) => startLv(s, n) >= RULE.learnAt[i]);
const kitOf = (s, n) => { const l = knows(s, n), on = s.kit[n]?.filter(id => l.includes(id)); return l.length < 5 ? l : on?.length ? on : [l[0], ...l.slice(-3)]; };
const starterOf = (s, n) => { const m = newStarter(n, startLv(s, n)); m.mv = [...new Set([...kitOf(s, n), ...m.mv])].slice(0, 4); refill(m); return m; };
// the backup code: all that lasts between runs, as letters and digits. tools/backup.py in the repository reads it and explains its bits
const ABC = "0123456789ACDEFGHJKLMNPQRTUVWXYZ";
function backupCode(s) {
  const order = D.order.split(", ").slice(0, 255), bit = (n, size) => Math.max(0, Math.min(2 ** size - 1, Math.floor(n) || 0)).toString(2).padStart(size, "0"), points = order.filter(n => firstForm(n) === n).map(n => s.bond[n] ?? 0);
  const all = points.map(p => bit(p, 10)).join(""), some = points.map(p => (p ? "1" + bit(p, 10) : "0")).join(""), short = some.length < all.length;
  const bits = bit(3, 4) + bit(order.length, 8) + bit(short, 1) + order.map(n => bit(s.dex.includes(n), 1)).join("") + (short ? some : all) + order.filter(n => KIND[n].legend).map(n => bit(s.beat[n] ?? 0, 2)).join("") + bit(s.dust, 15) + Object.entries(D.camp).map(([id, u]) => bit(s.up[id] ?? 0, u.most.toString(2).length)).join("") + bit(s.top, 7) + bit(s.best, 7) + bit(s.runs, 10) + bit(s.won, 7) + bit(s.hard, 2) + bit(order.indexOf(s.lead), 8);
  const l = bits.match(/.{1,5}/g).map(x => parseInt(x.padEnd(5, "0"), 2)); let h = 7;
  for (const x of l) h = (h * 33 + x + 1) % 1048573;
  return [...l, h >> 15 & 31, h >> 10 & 31, h >> 5 & 31, h & 31].map((x, i) => ABC[x ^ i * 11 & 31]).join(""); // mixed by place, so that no long rows of one character come
}
// a save that the player gets back from a backup code: { id: any new text, save }. It counts once. Else null
const RESTORE = null;
// Company: who starts on the bench, chosen by the player (s.pals), one for each level. null: an empty slot
const company = (s, n) => Array.from({ length: n }, (_, i) => { const x = s.pals[i]; return x && x !== s.lead && canLead(s, x) ? x : null; });
const inFight = r => !!r && (r.screen === "menu" || (["team", "member", "moves"].includes(r.screen) && r.from === "menu"));
// a round is running, or the leader has no choice: only Next
const waits = r => r.q?.length > 0 || r.team[0].hp <= 0 || foeOf(r).hp <= 0 || r.team[0].ch !== undefined || r.team[0].tired;
// an action that may change the save. The copy in storage brings it back if a new version has to reset the state
const act = f => async (ctx, args) => { if (!use(ctx.state.data)) return; const s = ctx.state.save = openSave(ctx.state.save ?? storage.get("save", null)); f(s, s.run, args ?? {}); storage.set("save", s); };

// ---------- LOOK: a game on a wooden table. Measures are those of a page 342 wide; EX is what a wider iPhone has more at each side
const DARK = "#3A2415", BROWN = "#6B4A33", RED = "#A8392B", CREAM = "#F6E7C6", PAPER = "#FBF1DA", SAND = "#E9CF9C", GOLD = "#F2C35A", GREEN = "#22703A", DIM = "#DCCBA6";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, WIDE = { maxWidth: "infinity" }, LEFT = { ...WIDE, frameAlign: "leading" }, RIGHT = { frameAlign: "trailing" }, INK = { color: DARK }, SOFT = { color: BROWN }, WHITE = { color: "#FFFFFF" }, ROLL = { contentTransition: "numericText" };
// set by render(). boost: the run, or between runs what stands for it: the charms and camp upgrades that stats() needs for the player. scene: the element whose wood and arena are shown
let s, r, me, foe, boost, scene, look, place, W, H, EX;
// a text of 1 line. It shrinks if it is too long, and never ends in dots
const t = (x, size, weight = "regular", o = {}) => Text(String(x), { font: size, weight, color: look.ink, lineLimit: 1, minScale: 0.55, ...o });
const ink = (x, size, weight, o) => t(x, size, weight, { ...INK, ...o }), soft = (x, size, weight, o) => t(x, size, weight, { ...SOFT, ...o });
const pic = (path, w, h, o = {}) => Image(ART + path, { mode: "fit", media: true, width: w, height: h, ...o }), icon = (name, size, o = {}) => Icon(name, { font: size, style: "fill", ...INK, ...o });
const disc = (name, size, d, fill, o = {}) => icon(name, size, { width: d, height: d, clip: "circle", background: fill, ...o });
// creatures look left. The set in cutouts-right looks the other way, cutouts-back is seen from behind (the player's side of a fight), cutouts-small has small pictures
const body = (m, d, set = "cutouts") => pic(set + "/" + m.n.toLowerCase() + ".png", d, d, { opacity: m.hp > 0 ? 1 : 0.35, label: m.n }), small = (m, d) => body(m, d, "cutouts-small");
const row = (h, ...kids) => HStack({ spacing: 0, ...WIDE, height: h }, kids), at = (x, y, node) => ZStack({ padding: { leading: x, top: y } }, node), border = (color, width = 2) => ({ border: { color, width } });
const box = (w, h, fill, o = {}, ...kids) => ZStack({ width: w, height: h, cornerRadius: 14, background: fill, ...o }, kids), col = (w, spacing, ...kids) => VStack({ align: "leading", spacing, width: w }, kids), line = (w, spacing, ...kids) => HStack({ spacing, width: w }, kids);
const tag = (x, fill = GREEN, o = {}) => t(x, 13, "bold", { ...WHITE, padding: { horizontal: 7 }, height: 18, clip: "capsule", background: fill, fixedSize: true, ...o });
// what is no control. h: its height, or all the room that is left
const idle = (label, h, node, o = {}) => Button({ action: "stay", label }, ZStack({ ...WIDE, ...(h ? { height: h } : { maxHeight: "infinity" }), ...o }, node)), rest = (node, label = "Table") => idle(label, 0, node);
// a control. off: it is dim and does nothing. pad: the room around it that takes the tap too
const tap = (c, pad, node) => Button({ action: c.off ? "stay" : c.action, args: c.off ? {} : c.args ?? {}, label: c.say ?? c.name + (c.sub ? ", " + c.sub : "") + (c.off ? ", not now" : "") }, ZStack({ padding: pad }, node));
// the room around the i-th of n controls in a row: 4 on each side, and at the ends all up to the edge
const pads = (i, n, bottom = 4, side = 0) => ({ leading: i ? 4 : 4 + EX + side, trailing: i < n - 1 ? 4 : 4 + EX + side, top: 4, bottom });
// true bars: the length is n / max, to the point
const bar = (n, max, w, h, fill, back = "#E3D3B0") => { const f = Math.max(0, Math.min(1, n / max)); return ZStack({ frameAlign: "leading", width: w, height: h, clip: "capsule", background: back }, Rectangle({ fill, width: w * f, height: h, hidden: n <= 0 })); };
const maxHp = m => stats(m, m === foe ? null : boost).hp, hpText = m => Math.ceil(m.hp) + "/" + maxHp(m);
const hpBar = (m, w, big) => { const max = maxHp(m), f = m.hp / max, x = hpText(m), size = x.length > 7 ? 76 : x.length > 6 ? 60 : 52; return line(w, 5, bar(m.hp, max, w - size - 5, big ? 13 : 12, f > 0.5 ? "#2C8542" : f > 0.25 ? "#B36B00" : "#C8323A", "#33241B"), ink(x, big ? 15 : 13, "bold", { width: size, ...RIGHT, ...ROLL })); };
const xpText = m => m.xp + "/" + need(m), level = m => soft("Lv " + m.lv, 13, "semibold", { fixedSize: true }), tell = m => m.n + ", level " + m.lv + ", health " + Math.ceil(m.hp) + " of " + maxHp(m) + (m.st ? ", " + m.st : "");
const beats = m => EL[elOf(m)].strong, fears = m => ELS.filter(e => EL[e].strong.includes(elOf(m))), growth = m => { const k = KIND[m.n], l = D.legendTraits[m.n]; return k.next.length ? "Evolves at level " + RULE.evolveAt[k.stage - 1] : l ? l.name + ": " + l.text : "Fully grown"; };
// the chance to hit. In a fight with what charms add: 85+12%
const hits = (mv, m) => { const h = Math.round(mv.h * (m ? stage(m, "aim") : 1) * 100), add = m ? Math.round(boon(m, boost, "aim") * 100) : 0; return mv.h > 1 ? "Sure" : h < 100 && add ? h + "+" + add + "%" : Math.min(100, h) + "%"; }, marks = m => Object.entries(m.g ?? {}).filter(([, v]) => v).map(([k, v]) => cap(k) + (v > 0 ? "+" : "") + v).join(" ");
// a sheet of paper or a card behind the controls
const sheet = (x, y, w, h, fill = PAPER, edge = look.edge, round = 16) => at(x + EX, y, ZStack({ width: w, height: h, cornerRadius: round, background: fill, ...(edge ? border(edge) : {}) }));
// tone: a color like that of the picture that covers the wood, as iOS changes a text that does not stand out from them
// a screen: wood, then what lies behind, then the rows, which fill 538 points
const page = (back, ...rows) => ZStack({ fullBleed: true, containerBackground: back.tone ?? { linear: [look.woodTop, look.woodBottom] }, tint: RED, color: look.ink, design: "rounded", align: "topLeading", ...FULL }, back.wood === false ? null : pic("scenes/wood-" + scene + ".jpg", W, H, { mode: "fill", label: "Table" }), back.node, VStack({ spacing: 0, padding: 8, ...FULL }, rows));
const pageOn = (sheets, ...rows) => page({ node: ZStack({ align: "topLeading" }, sheets) }, ...rows);
const cornerKey = (c, name) => Button({ action: c.action, args: c.args, label: c.name }, HStack({ width: 54 + EX, maxHeight: "infinity", padding: { leading: 8, trailing: 12 + EX } }, icon(name, 18, { style: name === "caret-left" ? "bold" : "fill", width: 34, height: 34, background: CREAM, cornerRadius: 12 })));
// 2 lines of text, with a back button if there is a screen to go back to
const lines = (h, size, l, to) => row(h, idle(l.filter(Boolean).join(" ") || "Story", 0, col(to ? 260 : 302, size > 13 ? 6 : 4, [0, 1].map(i => t(l[i] ?? "", size, i && size > 13 ? "semibold" : "bold", LEFT))), { ...FULL, frameAlign: "leading", padding: { leading: 12 + EX } }), to ? cornerKey({ name: "Back", action: "back", args: { to } }, "caret-left") : null);
const face = c => (c.off ? { color: look.ink } : c.main ? WHITE : INK), shell = (c, w, h, round = 14) => ({ width: w, height: h, cornerRadius: round, background: c.off ? "#FFFFFF24" : c.main ? RED : c.fill ?? CREAM, ...(c.off ? {} : border(c.main ? CREAM : c.warn ? RED : look.edge)) });
// big buttons with a name and a text below it, in rows. 2 in a row have room for 2 lines of text if they are high enough. c: {name, sub, icon, tag, fill, action, args, off, main, warn}
const choices = (rows, h) => rows.map((l, y) => row(h + (y < rows.length - 1 ? 8 : 12), l.map((c, i) => { const w = 318 / l.length - 8, f = face(c), wide = w - 16, more = l.length > 1 && h > 48;
  return tap(c, pads(i, l.length, y < rows.length - 1 ? 4 : 8, 4), VStack({ spacing: h > 50 ? 2 : 0, ...shell(c, w, h) }, HStack({ spacing: 5, maxWidth: wide }, c.icon && (rows[0][1] == null || c.name.length < 14) ? icon(c.icon, 15, f) : null, t(c.name, l.length > 1 || h < 40 ? 15 : 17, "bold", f), c.tag ? tag(c.tag, c.off ? "#00000040" : BROWN) : null), t(c.sub, more || h < 40 ? 12 : 13, "regular", { ...f, maxWidth: wide, lineLimit: more ? 2 : 1, textAlign: "center" }))); })));
// smaller buttons at the foot of a card
const footer = (l, h, low, side = 0) => row(h + 4 + low, l.map((c, i) => { const f = c.off ? SOFT : c.main ? WHITE : INK, w = (326 - side * 2) / l.length - 8; return tap(c, pads(i, l.length, low, side), VStack({ spacing: 0, ...shell(c, w, h, 13), ...(c.off ? { background: DIM } : {}) }, c.ic ? icon(c.ic, 20, { ...f, style: "bold" }) : t(c.name, 15, "bold", { ...f, maxWidth: w - 8 }), c.sub ? t(c.sub, 13, "regular", { ...f, maxWidth: w - 8 }) : null)); }));

// ---------- THE ARENA: a stand above for the foe, and one below for the player
const plate = node => box(146, 46, CREAM, { cornerRadius: 10, ...border(look.edge) }, node), chip = (x, y, text) => (text ? at(x, y, tag(text, DARK)) : null);
const namePlate = m => plate(col(126, 3, line(126, 4, ink(m.n, 15, "bold", LEFT), m.tr ? icon(D.traits[m.tr].icon, 13, { ...SOFT, label: D.traits[m.tr].name }) : null, m.st ? icon(D.states[m.st].icon, 13, { color: RED, label: m.st }) : null, level(m)), hpBar(m, 126)));
// say: a line of the story below it
function arena(say) {
  // between runs and on the way home: a view of the camp
  if (!r || ["win", "quit"].includes(r.screen)) return idle("Your camp", 230, pic("scenes/camp-top.jpg", 322, 226, { mode: "fill", cornerRadius: 16, ...border(look.edge, 5), label: "Your camp" }), { padding: { top: 2 } });
  const k = here(r).k, prop = ["chest", "shop", "grove", "event"].includes(k) ? k : "gift", pop = foe && r.pop, hurt = pop?.x !== "miss" && pop, more = foe && here(r).q?.length;
  // who strikes leans forward, who is hit is pushed back
  const mx = pop ? (pop.on ? 9 : hurt ? -5 : 0) : 0, fx = pop ? (pop.on ? (hurt ? 5 : 0) : -9) : 0;
  return idle(tell(me) + ". " + (foe ? tell(foe) : place.join(", ")) + (say ?? ""), say ? 252 : 230, VStack({ spacing: 4 }, ZStack({ align: "topLeading", width: 322, height: 226 }, pic("scenes/arena-" + scene + ".jpg", 322, 226, { mode: "fill", cornerRadius: 16, ...border(look.edge, 5), label: "Arena" }),
    foe ? at(188, 3, Group({ offset: { x: fx, y: -fx / 3 } }, body(foe, 104))) : at(198, 28, pic("props/" + prop + ".png", 84, 84, { label: cap(prop) })),
    foe ? at(21, 61, Group({ offset: { x: mx, y: -mx / 2 } }, body(me, 132, "cutouts-back"))) : at(25, 63, body(me, 126, "cutouts-right")),
    at(12, 14, foe ? namePlate(foe) : plate(col(126, 2, ink(place[0], 15, "bold", LEFT), soft(place[1], 13, "semibold", LEFT)))), at(164, 166, namePlate(me)),
    foe ? [chip(20, 65, [more ? "+" + count(more, "foe") : "", marks(foe)].filter(Boolean).join("  ")), chip(172, 143, marks(me)), pop ? at(pop.on ? 290 - pop.x.length * 13 : 28, pop.on ? 76 : 150, t(pop.x, 22, "bold", { ...WHITE, padding: { horizontal: 9 }, height: 28, clip: "capsule", background: hurt ? RED : BROWN, fixedSize: true, transition: "scale" })) : null] : null), say && t(say, 13, "bold", { width: 302, frameAlign: "leading" })), { padding: { top: 2 } });
}
// what stands under a move: the damage to this foe, or its power, and if it would win. KO is certain, KO? needs a little luck
function moveTile(id, c, uses, pad) {
  const mv = moveOf(id), n = foe ? Math.round(damage(me, foe, mv, r, true)) : mv.p, e = foe && mv.p && !mv.fixed ? effect(mv.el, me, foe, r) : 1, sure = aimOf(me, mv, boost) >= 1 && me.st !== "numb", acc = hits(mv, me);
  const note = foe && n && n * 1.05 >= foe.hp ? (n * (mv.times ? 0.5 : 0.9) >= foe.hp && sure ? "KO" : "KO?") : e > 1 ? "strong" : e < 1 ? "weak" : "";
  return tap({ ...c, say: [mv.name, mv.p ? n + (foe ? " damage" : " power") : "", note, mv.text, acc + " accuracy", uses !== undefined ? uses + " left" : "", c.on ? "chosen" : ""].filter(Boolean).join(", ") }, pad, VStack({ align: "leading", spacing: 3, padding: { horizontal: 9 }, width: 155, height: 84, cornerRadius: 14, background: EL[mv.el].color, ...border(c.on || (note && note !== "weak") ? RED : CREAM, c.on ? 3 : 2), opacity: c.off ? 0.5 : 1 },
    HStack({ spacing: 5, width: 137, height: 28 }, icon(EL[mv.el].icon, 20), ink(mv.name, 15, "bold", LEFT), mv.p ? ink(n, n > 999 ? 15 : n > 99 ? 18 : 22, "bold", { fixedSize: true }) : icon(mv.heal ? "heart" : mv.guard ? "shield" : mv.st ? D.states[mv.brings].icon : mv.up ? "arrow-fat-up" : "arrow-fat-down", 20)),
    ink(mv.text, 13, "semibold", LEFT),
    HStack({ spacing: 4, width: 137, height: 18 }, ink(acc + (note || acc === "Sure" ? "" : " accuracy"), 13, "semibold", LEFT), note ? tag(note, note === "weak" ? BROWN : GREEN) : null, uses !== undefined ? ink(uses + "x", 13, "semibold", { fixedSize: true }) : null)));
}
const moveTiles = make => [0, 2].map(y => row(92, [y, y + 1].map((i, k) => (me.mv[i] ? moveTile(me.mv[i], make(i), me.u[i], pads(k, 2)) : idle("Free place for a move", 0, box(155, 84, "#FFFFFF1F", {}, t("Free place", 15, "semibold")), { padding: pads(k, 2) })))));
const itemKey = id => ({ name: ITEMS[id].name, icon: ITEMS[id].icon, sub: r.bag[id] + " left", action: id, off: !r.bag[id] || (id === "berry" && me.hp >= maxHp(me)) });
function battlePage() {
  // one step of a round: what happened, who is next, and the whole lower part goes on
  if (waits(r)) {
    const down = me.hp <= 0 || foe.hp <= 0, next = r.q?.[0], who = down ? "" : next === "end" ? "End of the round" : next ? (next === "me" ? me : foe).n + " is next" : me.n + " goes on";
    return page({}, arena(), Button({ action: "next", label: r.log.join(" ") + " Next" }, ZStack({ ...FULL, padding: { horizontal: 4 + EX, top: 4, bottom: 8 } }, VStack({ spacing: 10, ...FULL, padding: 14, cornerRadius: 18, background: PAPER, ...border(look.edge) }, VStack({ align: "leading", spacing: 6, ...FULL }, r.log.map((x, i) => ink(x, i ? 17 : 20, i ? "semibold" : "bold", { ...LEFT, lineLimit: 3 }))), down ? tag((foe.hp <= 0 ? foe : me).n + " is worn out", foe.hp <= 0 ? GREEN : RED, { padding: { horizontal: 12 } }) : soft(who, 15, "semibold"), HStack({ spacing: 8, ...WIDE, height: 58, cornerRadius: 14, background: RED }, t("Next", 20, "bold", WHITE), icon("caret-right", 18, { ...WHITE, style: "bold" }))))));
  }
  const x = here(r), boss = shy(r), dry = me.u.every(u => u < 1), l = [{ name: "Befriend", sub: boss ? (x.k === "legend" ? "Never" : "Not yet") : Math.round(befriendOdds(r) * 100) + "%", icon: "heart", action: "befriend", off: boss }, { name: "Team", sub: r.team.length + " of " + RULE.teamSize, icon: "paw-print", action: "view", args: { to: "team" } }, itemKey("berry"), { ...itemKey("honey"), ...(x.k === "legend" ? { off: true } : {}) }, { name: "Run", sub: "To map", icon: "sneaker-move", action: "run" }];
  return page({}, arena(), lines(44, 13, r.log), moveTiles(i => ({ action: "move", args: { i }, off: me.u[i] < 1 && !dry })), row(80, l.map((c, i) => tap(c, pads(i, 5, 8), VStack({ spacing: 1, ...shell(c, 57.2, 68) }, icon(c.icon, 20, face(c)), t(c.name, 13, "bold", { ...face(c), maxWidth: 53 }), t(c.sub, 13, "regular", { ...face(c), maxWidth: 53 }))))));
}
const forgetPage = () => page({}, arena(), lines(44, 13, r.log), moveTiles(i => ({ action: "forget", args: { i } })), row(80, tap({ name: "Keep all", action: "forget", args: { i: -1 } }, pads(0, 1, 8), VStack({ spacing: 0, ...shell({}, 318, 68) }, ink("Keep my 4 moves", 17, "bold"), soft("You can change them on its card", 13, "regular")))));
// all other places: choices under the arena, 1 or 2 in a row
function placePage() {
  const l = placeChoices(), rows = [];
  // rewards stand below each other, with Reroll and Skip side by side at the end. Elsewhere more than 5 choices go in pairs
  while (l.length) rows.push(l.splice(0, r?.screen === "offer" ? (l.length > 2 ? 1 : 2) : l.length + rows.length * 2 > 5 ? 2 : 1));
  // 5 rewards need the room of the second line of the story, and the shop that of both: the sign in the arena tells the coins
  const n = rows.length, shop = n > 4 && r.screen !== "offer", tight = shop || n > 5, log = r && r.screen !== "quit" ? r.log : story();
  return page({}, arena(tight && !shop && log.join(" ")), tight ? null : lines(44, 13, log), choices(rows, n > 2 ? (shop ? 304 : tight ? 282 : 260) / n - 8 : 76), n > 2 ? null : rest());
}
const book = (name, sub, to, o) => ({ name, sub, action: "book", args: { to }, ...o });
function placeChoices() {
  if (!r) return s.view === "reset" ? [{ name: "Yes, reset", sub: "Cannot be undone", action: "wipe", warn: true }, book("Keep my save", "Go back", "settings", { main: true })]
    : [{ name: "Difficulty", sub: RULE.difficulty[s.hard].name + " now", action: "tune", icon: "sliders-horizontal" }, book("Backup code", "To keep outside the game", "backup", { icon: "floppy-disk" }), book("Reset save", "Start over", "reset", { warn: true, icon: "trash" }), book("Back", "To menu", "home", { main: true })];
  if (r.screen === "quit") return [{ name: "End run", sub: "With " + r.dust + " dust", action: "retire", warn: true, icon: "sign-out" }, { name: "Keep going", sub: "Back to the map", action: "back", args: { to: "map" }, main: true }];
  const x = here(r), leave = (sub = "It stays open") => ({ name: "Leave", sub, action: "leave", main: true }), cost = rollPrice(r), roll = { name: "Reroll", sub: "Other offers", icon: "arrows-clockwise", tag: cost ? cost : "free", action: "reroll", off: r.coins < cost };
  if (r.screen === "offer") { const pay = skipPay(r); return [...r.offer.map((o, i) => ({ ...offerText(o), action: "take", args: { i } })), roll, { name: "Skip", sub: "+" + pay + " coins", action: "skip", warn: true }]; }
  if (r.screen === "shop") return [...x.shop.map((o, i) => (o.sold ? { name: "Sold", sub: "Thank you", off: true } : { ...offerText(o), tag: o.p, action: "buy", args: { i }, off: r.coins < o.p || (o.t === "item" && r.bag[o.id] >= ITEMS[o.id].most) })), { name: "Rest", sub: "Heals and wakes all", icon: "campfire", tag: restPrice(r), action: "rest", off: r.coins < restPrice(r) }, roll, leave("To map")];
  if (r.screen === "visit") return [{ name: "Rematch", sub: "Level " + rematchLv(r, x) + ", half XP, " + (RULE.rematches - (x.n ?? 0)) + " left", icon: "sword", action: "rematch" }, leave("To map")];
  if (r.screen === "win") return [{ name: "Endless", sub: "Go on, as deep as you can", action: "onward", icon: "infinity" }, { name: "Go home", sub: "With " + r.dust + " dust", action: "retire", main: true }];
  const e = r.screen === "grove" ? D.grove : D.events[x.e] ?? D.events[0];
  return [...e.choices.map((c, i) => ({ name: c.name, sub: [payText(r, c), c.text].filter(Boolean).join(": "), action: "deal", args: { i }, off: !canPay(r, c) })), leave()];
}
const purse = (r, x) => { r.log = [x, "You have " + r.coins + " coins."]; };
const skipPay = r => price({ ...r, charms: [] }, [4, 3]), rematchLv = (r, x) => Math.max(r.team[0].lv, x.m.lv) + 1 + (x.n ?? 0);
const roman = n => ["", "I", "II", "III"][n] ?? n, most = c => c.most ?? 3;
// what a charm does at level n. was: the level before, for "20→40%"
const charmText = (c, n, was) => { let i = 0; const v = Object.values(c.e); return (c.texts?.[Math.min(n, c.texts.length) - 1] ?? c.text).replace(/\{\}/g, () => { const x = v[i++], f = k => Math.round(x * k * 100); return (was ? f(was) + "→" : "") + f(n); }); };
function offerText({ t: kind, id }) {
  if (kind === "charm") { const c = CHARMS[id], was = have(r, id), n = was + 1; return { name: c.name + (n > 1 ? " " + roman(n) : ""), sub: charmText(c, n, was), tag: n > 1 && n === most(c) ? "max" : null, icon: c.icon, fill: rarityOf(c).color }; }
  if (kind === "move") { const mv = moveOf(id); return { name: mv.name, sub: (mv.p > 1 ? "Power " + mv.p + ", " + (mv.h > 1 ? "" : hits(mv) + " accuracy, ") : "") + (mv.p > 1 ? mv.text[0].toLowerCase() + mv.text.slice(1) : mv.text), icon: EL[mv.el].icon, fill: EL[mv.el].color }; }
  if (kind === "seed") return { name: D.seeds[id].name, sub: D.seeds[id].text.replace("{}", seedPlus(r, id)), icon: "plant", fill: "#D5E6B0" };
  const i = ITEMS[id]; return { name: i.name, sub: i.text, icon: i.icon, fill: i.color };
}
const story = () => D.ui[r ? "quit" : s.view];
// the ways into the next realm: a picture of each, who waits at its end, and what is special there
function pathPage() {
  const n = r.realm + 1, big = milestone(n);
  return page({}, lines(50, 15, ["Realm " + n + ": choose your path", big ? big + " waits at the end!" : r.team.some(m => m.n === "Whimlet") ? D.ui.path[0] : D.ui.path[1]]), r.paths.map((p, i) => { const w = D.twists[p.tw], L = D.realms[p.el], b = p.boss, h = i < 2 ? 160 : 168;
    return row(h, tap({ action: "path", args: { i }, say: cap(p.el) + " realm. " + (w ? w.name + ": " + w.text : "") }, pads(0, 1, i < 2 ? 4 : 12), ZStack({ align: "topLeading", width: 318, height: 152, cornerRadius: 18, background: L.edge, ...border(L.edge, 4) }, pic("scenes/card-" + p.el + ".jpg", 318, 152, { mode: "fill", cornerRadius: 18, label: cap(p.el) }),
      at(196, 4, small({ n: b, hp: 1 }, 100)), at(12, 12, tag(cap(p.el) + " realm", DARK, { font: 17, height: 26, padding: { horizontal: 12 } })), at(12, 44, tag(big || b, RED, { padding: { horizontal: 12 } })),
      at(8, 98, box(302, 46, PAPER, { cornerRadius: 12 }, line(286, 8, disc(w?.icon ?? EL[p.el].icon, 16, 32, EL[p.el].color), col(244, 1, ink(w?.name ?? "A calm start", 15, "bold", LEFT), soft(w?.text ?? "Beats " + EL[p.el].strong.join(" and "), 13, "semibold", LEFT)))))))); }));
}

// ---------- THE MAP: the picture shows the rooms, each in a cell of 60.5 x 57. What is known of a room stands on it
const put = (x, y, node) => Group({ offset: { x, y } }, node);
const cloud = () => put(0, 7, ZStack({ width: 52, height: 28 }, Path({ d: D.ui.cloud, fill: look.cloud, width: 52, height: 28 }), t("?", 15, "bold", { color: look.cloudMark, width: 22, height: 19, background: look.cloud, cornerRadius: 9, offset: { x: 0, y: 3 } })));
const sign = (name, fill, n) => [Rectangle({ fill: DARK, width: 3, height: 20, offset: { x: 6, y: 5 } }), put(3, -13, HStack({ spacing: 3, width: 44, height: 23, cornerRadius: 6, background: fill, ...border(DARK) }, icon(name, 13), n === "" ? null : ink(n, 15, "bold")))];
// Thick Mist hides a room in reach until you were in it, but never the way out
const misty = x => D.twists[r.twist]?.mist && !x.s && !x.d && x.k !== "legend";
// open: the rooms in reach. shown: those of them that get a picture
function mapCell(c, open, shown) {
  const x = roomAt(r, c), col = c % COLS, side = [0, COLS - 1].includes(col) ? 11.75 + EX : 0, size = { width: 60.5, height: 57 }, spot = { width: 60.5 + side, height: 57, padding: { leading: col ? 0 : side, trailing: col ? side : 0 } };
  const no = (label, ...kids) => idle(label, 57, ZStack({ ...size }, kids), spot);
  if (!x) return no("Nothing here");
  if (c === r.pos) return no("You are here", put(0, -7, small(me, 52)));
  if (!open.includes(x)) return x.d ? no("Done", put(0, 9, disc("check", 15, 22, { color: CREAM, opacity: 0.8 }, { style: "bold", label: "Done" }))) : no("Unknown room", cloud());
  const kind = D.rooms[x.k], e = x.m && EL[elOf(x.m)], name = kind?.name ?? cap(elOf(x.m)), mist = misty(x), c2 = { action: "go", args: { c }, say: (mist ? "Hidden room" : name) + (mist ? "" : x.d ? ", rematch" : x.m ? ", " + x.m.n + ", level " + x.m.lv : "") + ", row " + (Math.floor(c / COLS) + 1) + ", column " + (col + 1) }, mark = mist ? sign("question", SAND, "") : x.m ? sign(kind?.icon ?? e.icon, kind ? "#F4C540" : e.color, x.m.lv) : sign(kind.icon, CREAM, "");
  return tap(c2, 0, ZStack({ ...spot }, ZStack({ ...size }, x.d && x.m ? put(0, 9, disc("sword", 14, 24, CREAM, border(BROWN))) : mist || !shown.includes(x) ? mark : x.m ? [put(0, 8, small(x.m, 42)), put(-3, -5, mark[1])] : put(0, -3, pic("props/" + x.k + ".png", 44, 44, { label: name })))));
}
function mapPage() {
  const done = r.rooms.length - left(r), half = 163 + EX, open = doors(r), shown = open.filter(x => x.k !== "event" && !(x.d && x.m) && !misty(x)).sort((a, b) => !!b.m - !!a.m).slice(0, 5); // 8 pictures per screen: map, leader twice, 5 rooms
  const tile = (name, n, ic, fill, i, of, top, c) => { const w = 163 / of - 8 + (of < 3 ? 0 : 0.3), pad = { top: top ? 25 : 4, bottom: 4, leading: 4, trailing: i === of - 1 ? 4 + EX : 4 }, few = of < 3, long = String(n).length > 3, d = disc(ic, few && !long ? 19 : 15, few && !long ? 32 : 25, fill), node = VStack({ spacing: few ? 6 : 2, width: w, height: 72, cornerRadius: 14, background: c?.off ? "#D9C59B" : CREAM, ...border(look.edge) }, few ? HStack({ spacing: long ? 3 : 5, maxWidth: w - 8 }, d, ink(n, long ? 15 : 20, "bold", ROLL)) : [d, ink(n, 15, "bold", ROLL)], soft(name, 13, "bold", { maxWidth: w - 6 })); return c && !c.off ? tap({ ...c, say: name + ", " + n }, pad, node) : idle(name + ", " + n, 0, node, { padding: pad }); };
  return page({ wood: false, node: pic("maps/" + r.el + "-" + (r.lay ?? 0) + ".jpg", W, 358, { mode: "fill", label: "Map" }) },
    row(55, idle(place[0] + ". " + (r.log[0] ?? ""), 0, col(172, 0, t(place[0], 20, "bold", LEFT), t(r.log.filter(Boolean).slice(0, 1).join(" "), 13, "semibold", LEFT)), { frameAlign: "topLeading", padding: { leading: 12 + EX, top: 2 } }), idle(done + " of " + r.rooms.length + " rooms done", 0, VStack({ align: "trailing", spacing: 5, width: 79 }, t(done + "/" + r.rooms.length + " rooms", 13, "bold"), bar(done, r.rooms.length, 79, 11, GOLD, "#33241B")), { width: 81, frameAlign: "topTrailing", padding: { top: 9 } }), cornerKey({ name: "End run", action: "quit" }, "sign-out")),
    [0, 1, 2, 3].map(y => row(57, [0, 1, 2, 3, 4].map(x => mapCell(y * COLS + x, open, shown)))),
    row(255, Button({ action: "view", args: { to: "member", i: 0 }, label: tell(me) + ", leads. See its card" }, ZStack({ width: half, maxHeight: "infinity", padding: { leading: 2 + EX, trailing: 3, top: 21, bottom: 8 } }, box(158, 226, PAPER, { cornerRadius: 16, ...border(look.edge) }, col(138, 7, box(138, 98, EL[elOf(me)].color, { cornerRadius: 10 }, body(me, 94)), line(138, 4, ink(me.n, 15, "bold", LEFT), level(me)), hpBar(me, 138), line(138, 6, soft("XP", 13, "bold", { width: 20 }), bar(me.xp, need(me), 60, 11, "#7A5FC0"), ink(xpText(me), 13, "bold", { width: 46, ...RIGHT })), ink("Beats " + beats(me).join(", "), 13, "semibold", LEFT))))),
      VStack({ spacing: 0, width: half, height: 255 }, row(101, tile("Berry", r.bag.berry, "cherries", "#F2A0A0", 0, 3, true, itemKey("berry")), tile("Honey", r.bag.honey, "drop", GOLD, 1, 3, true), tile("Roots", r.bag.wake + r.bag.dawn, "carrot", "#C9E3A0", 2, 3, true, { action: "view", args: { to: "team" } })), row(80, tile("Coins", r.coins, "coin", "#F9C08A", 0, 2), tile("Charms", r.charms.length, "crown", "#CBBCF7", 1, 2, false, { action: "view", args: { to: "charms" } })),
        Button({ action: "view", args: { to: "team" }, label: "Team, " + place[2] }, ZStack({ ...FULL, padding: { leading: 4, trailing: 4 + EX, top: 4, bottom: 8 } }, HStack({ spacing: 12, ...FULL, cornerRadius: 16, background: RED, ...border(CREAM) }, icon("paw-print", 28, WHITE), VStack({ align: "leading", spacing: 0 }, t("Team", 17, "bold", WHITE), t(place[2], 13, "semibold", WHITE))))))));
}

// ---------- TEAM, CARD, MOVES, CHARMS
// the leader fell: someone has to step in
const must = () => foe && me.hp <= 0;
const sendKey = (i, m) => ({ name: foe ? "Send in" : i ? "Lead" : "Leads", sub: !i ? "In front" : m.hp <= 0 ? "Worn out" : must() ? "Steps in" : foe ? "Costs a turn" : "Goes first", action: "swap", args: { i }, off: !i || m.hp <= 0, main: true });
const valuesOf = m => { const a = stats(m, boost); return [["Attack", a.atk], ["Defence", a.def], ["Speed", a.spd], ["XP", xpText(m)], ["Bond", bondOf(s, m.n) + "/" + RULE.bondSteps.length]]; };
// a creature as a tile. o: {on, leads, foot}
const tile = (c, act, pad, { on, leads, foot }) => tap({ ...act, say: tell(c) + (leads ? ", leads" : "") + (on ? ", chosen" : "") }, pad, VStack({ align: "leading", spacing: 3, padding: { horizontal: 7 }, width: 155, height: 102, cornerRadius: 15, background: on ? PAPER : CREAM, ...border(on ? RED : look.edge, on ? 3 : 2) },
  box(141, 53, EL[elOf(c)].color, { cornerRadius: 10 }, small(c, 52), leads ? ZStack({ frameAlign: "topLeading", width: 133, height: 45 }, disc("crown", 13, 22, GOLD, { label: "Leader" })) : null), line(141, 4, ink(c.n, 15, "bold", LEFT), level(c)), foot ?? hpBar(c, 141)));
const teamTiles = sel => [0, 2, 4].map(y => row(110, [y, y + 1].map((i, k) => (r.team[i] ? tile(r.team[i], { action: "pick", args: { i } }, pads(k, 2), { on: i === sel, leads: !i }) : idle("Free place " + (i + 1), 0, box(155, 102, "#FFFFFF1F", {}, t("Free place", 15, "semibold")), { padding: pads(k, 2) })))));
const chosen = () => Math.max(0, Math.min(r.look ?? 0, r.team.length - 1));
// the team is full and a guest wants to join: who makes room?
function fullPage() {
  const sel = chosen(), m = r.team[sel], g = r.guest, cells = (l, first, look2) => line(226, 0, l.map((v, k) => ink(v, 13, k ? "bold" : "semibold", { ...(k ? { width: 32 } : LEFT), ...look2(v, k) }))), vals = x => { const a = stats(x, r); return [a.hp, a.atk, a.def, a.spd]; }, old = vals(m);
  return pageOn([sheet(10, 392, 322, 152)], lines(50, 15, [g.n + " wants to join.", "Your team is full. Who makes room?"]), teamTiles(sel),
    idle(tell(g), 0, HStack({ spacing: 8 }, box(64, 74, EL[elOf(g)].color, { cornerRadius: 10 }, small(g, 60)), col(226, 1, cells(["Lv " + g.lv + ", new", "HP", "Atk", "Def", "Spd"], 0, () => SOFT), cells([g.n, ...vals(g)], 1, (v, k) => (k && v > old[k - 1] ? { color: GREEN } : {})), cells([m.n, ...old], 2, () => ({})), soft(g.mv.map(x => moveOf(x).name).join(", "), 13, "semibold", { ...LEFT, lineLimit: 2 }))), { padding: { top: 6 } }),
    footer([{ name: "Send home", sub: g.n, action: "trade", args: {} }, { name: "Swap in", sub: "for " + m.n, action: "trade", args: { i: sel }, main: true }], 44, 12, 6));
}
function teamPage() {
  const sel = chosen(), m = r.team[sel], known = m.mv.map(moveOf), root = id => ({ name: ITEMS[id].name, sub: r.bag[id] + " left", action: "wake", args: { i: sel, id }, off: !r.bag[id] });
  return pageOn([sheet(10, 392, 322, 152)], lines(50, 15, must() ? ["Who steps in?", me.n + " is worn out"] : ["Your team", m.n + " is chosen"], must() ? null : r.from), teamTiles(sel),
    idle(valuesOf(m).map(x => x.join(" ")).join(", "), 52, line(306, 0, valuesOf(m).map(([a, b]) => VStack({ spacing: 1, width: 61.2 }, soft(a, 13, "semibold"), ink(b, 15, "bold")))), { padding: { top: 6 } }),
    idle("Moves: " + known.map(x => x.name).join(", "), 0, VStack({ spacing: 4 }, [0, 2].map(y => HStack({ spacing: 6 }, [y, y + 1].map(k => { const mv = known[k]; return HStack({ spacing: 5, padding: { horizontal: 8 }, width: 148, height: 22, cornerRadius: 8, background: mv ? EL[mv.el].color : "#E9DDC0" }, mv ? icon(EL[mv.el].icon, 14) : null, ink(mv ? mv.name : "Free", 13, "bold", LEFT), mv ? ink(mv.p > 1 ? mv.p : "", 13, "bold") : null); }))))),
    footer([{ name: "Card", sub: "And moves", action: "card", args: { i: sel } }, ...(m.hp > 0 ? [sendKey(sel, m)] : [root("wake"), root("dawn")])], 40, 10, 6));
}
// 2 elements with a word over them
const tags = (name, l) => col(142, 3, soft(name, 13, "bold", LEFT), line(142, 4, l.map(e => line(69, 4, disc(EL[e].icon, 13, 23, EL[e].color), ink(cap(e), 13, "bold", LEFT)))));
const cardBack = el => [sheet(12, 10, 318, 476, el.color, null, 20), sheet(20, 18, 302, 460, PAPER, null, 13)];
const picture = (el, m, w, h, d, y) => ZStack({ align: "top", width: w, height: h, cornerRadius: 14, background: look.edge, ...border(look.edge, 4) }, pic("scenes/card-" + el + ".jpg", w, h, { mode: "fill", cornerRadius: 14 }), ZStack({ padding: { top: y } }, body(m, d)));
const cardTop = (m, text, o) => idle(m.n + ", " + text, 46, line(278, 6, ink(m.n, 20, "bold", { layoutPriority: 1 }), icon(EL[elOf(m)].icon, 17, SOFT), soft(text, 15, "bold", { ...WIDE, ...RIGHT, ...o })), { padding: { top: 8 } });
const valueRow = (name, share, tone, n) => line(278, 8, soft(name, 13, "bold", { width: 58, frameAlign: "leading" }), bar(share, 1, 156, 11, tone), ink(n, 15, "bold", { width: 48, ...RIGHT }));
// a trading card with 2 sides
function cardPage() {
  const i = chosen(), m = r.team[i], el = EL[elOf(m)], known = [0, 1, 2, 3].map(k => m.mv[k] && moveOf(m.mv[k])), a = stats(m, boost), full = m.lv * 2.2 + 8, low = { padding: { bottom: 10 } }, share = [a.atk / full, a.def / full, a.spd / full, m.xp / need(m), bondOf(s, m.n) / RULE.bondSteps.length];
  const moves = idle("Moves: " + known.filter(Boolean).map(v => v.name + ", " + v.text).join(", "), 0, VStack({ spacing: 5 }, known.map(v => HStack({ spacing: 8, padding: { horizontal: 10 }, width: 282, height: 38, cornerRadius: 11, background: v ? EL[v.el].color : "#EFE3C6" }, v ? [icon(EL[v.el].icon, 20), col(190, 0, ink(v.name, 15, "bold", LEFT), ink(v.text, 13, "semibold", LEFT)), ink(v.p > 1 ? v.p : "", 20, "bold", { width: 34, ...RIGHT })] : soft("Free place for a move", 13, "semibold")))), low);
  const front = () => [idle("Picture", 214, picture(r.el, m, 282, 210, 168, 7)), idle("Health " + hpText(m), 32, hpBar(m, 278, true)), moves];
  const back = () => [idle("Strong against " + beats(m).join(" and ") + ". Weak to " + fears(m).join(" and ") + ". " + growth(m), 226, line(278, 10, picture(r.el, m, 126, 214, 116, 50), col(142, 8, hpBar(m, 142), tags("Beats", beats(m)), tags("Fears", fears(m)), soft("Next form", 13, "bold", LEFT), ink(growth(m), 13, "bold", { ...LEFT, lineLimit: 2 })))),
    idle("Values", 0, VStack({ spacing: 14 }, valuesOf(m).map(([name, n], k) => valueRow(name, share[k], D.ui.tones[k], n))), low)];
  return pageOn(cardBack(el), cardTop(m, "Level " + m.lv), r.flip ? back() : front(), footer([{ name: "Back", sub: "To team", action: "close" }, { name: "Turn", sub: r.flip ? "To front" : "Values", action: "flip" }, ...(foe ? [] : [{ name: "Moves", sub: known.length < 4 ? "Change" : "Of " + allMoves(m).length, action: "moves" }]), sendKey(i, m)], 44, 8));
}
const allMoves = m => known(m);
// the 4 moves in use, and all others that it knows: tap one above, then the one that takes its place
function movesPage() {
  const m = r.team[chosen()], keep = me, slot = Math.min(r.slot ?? 0, Math.max(0, m.mv.length - 1)), others = known(m).filter(id => !m.mv.includes(id)).slice(-8); me = m;
  const top = moveTiles(i => ({ action: "slot", args: { i }, on: i === slot })), h = 50; me = keep;
  return pageOn([sheet(10, 244, 322, 300)], lines(50, 15, [m.n + ": moves in use", D.ui.moves[0]], "member"), top, idle("Others that it knows", 34, soft(others.length ? "It also knows" : D.ui.free, 15, "bold"), { padding: { top: 8 } }),
    [0, 2, 4, 6].map(y => row(h + 8, [y, y + 1].map((i, k) => { const id = others[i], mv = id && moveOf(id); return mv ? tap({ name: mv.name, sub: mv.text, action: "teach", args: { id } }, pads(k, 2, 4, 6), HStack({ spacing: 6, padding: { horizontal: 8 }, width: 149, height: h, cornerRadius: 11, background: EL[mv.el].color }, col(133, 1, line(133, 5, icon(EL[mv.el].icon, 16), ink(mv.name, 15, "bold", LEFT), mv.p > 1 ? ink(mv.p, 15, "bold", { fixedSize: true }) : null), ink(mv.text, 13, "semibold", LEFT)))) : idle("Table", h + 8); }))), rest());
}
// all charms of the run, the rarest first, and below what the chosen one does
function charmsPage() {
  const kinds = [...new Set(r.charms)].sort((a, b) => CHARMS[b].rare - CHARMS[a].rare), n = id => have(r, id), id = kinds.includes(r.read) ? r.read : kinds[0], c = CHARMS[id], wide = 326 / 8, rows = Math.max(4, Math.ceil(kinds.length / 8)), high = rows * 42;
  const ring = (x, d, on) => ZStack({ width: d, height: d }, disc(CHARMS[x].icon, d * 0.5, d, rarity(x).color, on ? border(RED, 3) : {}), n(x) > 1 ? t(n(x), 13, "bold", { ...WHITE, width: 16, height: 16, clip: "circle", background: BROWN, offset: { x: d * 0.36, y: d * 0.36 } }) : null);
  return pageOn([sheet(5, 58, 332, high + 8), sheet(5, 74 + high, 332, 470 - high, CREAM, RED)], lines(54, 15, ["Your charms: " + r.charms.length, kinds.length + " of " + Object.keys(CHARMS).length + " kinds. Doubles raise their level"], "map"),
    Array.from({ length: rows }, (_, y) => row(42, [0, 1, 2, 3, 4, 5, 6, 7].map(j => { const x = kinds[y * 8 + j], side = j % 7 ? 0 : EX, spot = { width: wide + side, height: 42, padding: { leading: j ? 0 : side, trailing: j ? side : 0 } }; return x ? tap({ action: "read", args: { id: x }, say: CHARMS[x].name + ", " + charmText(CHARMS[x], n(x)) + (x === id ? ", chosen" : "") }, 0, ZStack({ ...spot }, ring(x, 35, x === id))) : idle("Table", 42, null, spot); }))),
    idle(c ? c.name + ", " + charmText(c, n(id)) : "No charms yet", 0, HStack({ spacing: 14, width: 290 }, c ? ring(id, 60) : icon("star", 40, { color: RED }), VStack({ align: "leading", spacing: 5, ...LEFT }, ink(c ? c.name + " " + roman(n(id)) : "No charms yet", 20, "bold", LEFT), soft(c ? charmText(c, n(id)) + (c.more ? ". " + c.more : "") : D.ui.none, 15, "semibold", { ...LEFT, lineLimit: 3 }), c ? tag(rarityOf(c).name + ", " + (n(id) < most(c) ? "level " + n(id) + " of " + most(c) : "highest level"), BROWN) : null)), { padding: { top: 16 } }));
}

// ---------- BETWEEN RUNS: menu, starter, camp, the end of a run
const pips = (n, of, d = 11) => HStack({ spacing: 4 }, Array.from({ length: of }, (_, i) => Circle({ fill: i < n ? RED : "#E3D3B0", width: d, height: d })));
const bondText = n => { const b = points(s, n), next = RULE.bondSteps.find(x => x > b); return next ? b + " of " + next : b + ", full"; };
const title = (h, a, b, color, key) => row(h, idle(a + ", " + b, 0, col(250, 1, t(a, 20, "bold", { ...LEFT, color }), t(b, 13, "semibold", { ...LEFT, color })), { ...FULL, frameAlign: "leading", padding: { leading: 12 + EX, top: 6 } }), key);
// the camp: one picture with a tent and a book. Your starter stands in it, and those who come along with the upgrade Company
function homePage() {
  const n = s.lead, sign = (c, w, x, y) => tap(c, 0, ZStack({ align: "topLeading", width: w + EX, height: 222 }, at(x, y, VStack({ spacing: 0, width: 110, height: 42, cornerRadius: 10, background: CREAM, ...border("#5B3524") }, ink(c.name, 15, "bold"), soft(c.sub, 13, "semibold", { maxWidth: 102 })))));
  return page({ wood: false, tone: "#6BAA6E", node: ZStack({ align: "topLeading" }, pic("scenes/camp.jpg", W, H, { mode: "fill", label: "Your camp" }), company(s, s.up.pal ?? 0).map((n, i) => { if (!n) return null; const [x, y, d] = [[130, 196, 56], [246, 322, 88], [212, 398, 70]][i]; return [at(x + EX + d * 0.12, y + d * 0.86, Ellipse({ fill: "#00000033", width: d * 0.76, height: d * 0.17 })), at(x + EX, y, small({ n, hp: 1 }, d))]; })) },
    title(52, "Where the Grove Ends", s.runs ? count(s.runs, "run") + ", deepest realm " + s.top + (s.won ? ", " + count(s.won, "crown") : "") : D.ui.home, "#132B1C", cornerKey({ name: "Settings", action: "book", args: { to: "settings" } }, "gear-six")),
    row(222, sign(book("Camp", s.dust + " dust", "camp"), 132, 21 + EX, 176), idle("Path", 222), sign(book("Creatures", s.dex.length + " of " + Object.keys(KIND).length, "book"), 134, 7, 178)),
    row(140, tap({ ...book("Your starter", n, "hero") }, 0, ZStack({ align: "topLeading", width: 172 + EX, height: 140 }, at(28 + EX, 0, body(me, 136, "cutouts-right")))), idle("Meadow", 140)),
    row(54, tap(book(n, "level " + me.lv + ", bond " + bondText(n), "hero"), { leading: 8 + EX, top: 2, bottom: 4 }, HStack({ spacing: 6, padding: { horizontal: 10 }, ...shell({}, 190, 48) }, VStack({ align: "leading", spacing: 4, ...LEFT }, ink(n, 17, "bold"), pips(bondOf(s, n), RULE.bondSteps.length, 9)), level(me), icon("caret-right", 14, { style: "bold" }))), idle("Meadow", 54)),
    row(70, tap({ name: "Start run", sub: RULE.difficulty[s.hard].name, action: "begin" }, pads(0, 1, 8, 4), VStack({ spacing: 1, ...shell({ main: true }, 310, 58, "concentric") }, t("Start run", 22, "bold", WHITE), t(RULE.difficulty[s.hard].name + " difficulty", 13, "semibold", WHITE)))));
}
// the four base values: v without, now with the camp upgrades. A full bar is the best of all creatures, the line on it the average of all, both with the same upgrades
const baseNow = n => baseOf(n).map((x, i) => { const [name, ic, tone, id, step] = D.ui.stats[i], up = 1 + step * (s.up[id] ?? 0), v = Math.round(x); return { name, ic, tone, id, v, up, now: Math.round(v * up), best: NORM[i][0] * up, mean: NORM[i][1] * up }; }), total = l => l.reduce((a, x) => a + x.now, 0);
// your starter: its base values, and the ways to another one and to its moves
function heroPage() {
  const n = s.lead, l = baseNow(n), W2 = 302;
  return page({ wood: false, tone: "#A89878", node: ZStack({ align: "topLeading" }, pic("scenes/stage-" + scene + ".jpg", W, H, { mode: "fill", label: "Stage" }), at(0, 273, Rectangle({ fill: "#F5E7C6", width: W, height: H - 273 }))) }, title(50, "Your starter", "Leads the next run", DARK, cornerKey({ name: "Back", action: "back", args: { to: "home" } }, "caret-left")), idle(n, 214, body(me, 176), { frameAlign: "top", padding: { top: 20 } }),
    idle(n + ", level " + me.lv + ", bond " + bondText(n), 60, VStack({ spacing: 4 }, line(W2, 8, ink(n, 24, "bold", LEFT), HStack({ spacing: 4, padding: { horizontal: 9 }, height: 24, clip: "capsule", background: EL[scene].color }, icon(EL[scene].icon, 14), ink(cap(scene), 13, "bold")), ink("Lv " + me.lv, 15, "bold", { fixedSize: true })), line(W2, 0, soft("Bond " + bondText(n), 13, "semibold", LEFT), soft("Total " + total(l), 13, "bold", { fixedSize: true })))),
    l.map(x => { const add = x.now - x.v, mean = Math.round(x.mean); return idle(x.name + " " + x.now + (add ? ", " + add + " of it from the camp" : "") + ", average " + mean, 40, VStack({ spacing: 2, width: W2 }, line(W2, 5, icon(x.ic, 15, { color: x.tone }), ink(x.name, 14, "bold", LEFT), add ? t(D.camp[x.id].name + " +" + Math.round(x.up * 100 - 100) + "%", 13, "bold", { color: "#8A4B00", fixedSize: true }) : null, soft("Avg " + mean + ", best " + Math.round(x.best), 13, "semibold", { width: 114, ...RIGHT })),
      ZStack({ align: "leading", width: W2, height: 18, frameAlign: "leading", clip: "capsule", background: "#E3D3B0" }, HStack({ spacing: 0 }, HStack({ spacing: 5, width: W2 * x.v / x.best, height: 18, background: x.tone }, t(x.v, 14, "bold", { ...WHITE, fixedSize: true, padding: { leading: 9 } }), t(add ? "+" + add : "", 14, "bold", { color: "#FFE08A", ...LEFT })), Rectangle({ fill: "#FFC93C", width: W2 * add / x.best, height: 18, hidden: !add })), Rectangle({ fill: DARK, width: 2.5, height: 18, offset: { x: W2 * x.mean / x.best } })))); }),
    choices([[{ ...book("Change", "Starter", "starter"), icon: "swap" }, { ...book("Moves", knows(s, n).length + " of " + learnset(n).length, "kit"), icon: "list-bullets" }, { ...book("Bench", s.up.pal ? company(s, s.up.pal).filter(Boolean).length + " of " + s.up.pal : "Who comes along", "bench"), icon: "paw-print" }]], 42));
}
// who starts the next run: the frontrunner, and the bench with one slot for each level of Company
function benchPage() {
  const n = s.up.pal ?? 0, l = [s.lead, ...company(s, D.camp.pal.most)];
  return pageOn([sheet(10, 290, 322, 134)], lines(50, 15, ["Your team for the next run", "Tap a slot to change it"], "hero"), [0, 2].map(y => row(110, [y, y + 1].map((i, k) => { const x = i <= n && l[i], act = { action: "book", args: { to: "starter", slot: i } };
    return x ? tile(starterOf(s, x), act, pads(k, 2), { on: !i, leads: !i, foot: pips(bondOf(s, x), RULE.bondSteps.length, 9) }) : tap({ ...act, name: "Bench " + i, sub: i > n ? "needs Company " + i + " in your camp" : "empty", off: i > n }, pads(k, 2), box(155, 102, "#FFFFFF1F", {}, VStack({ spacing: 4 }, icon(i > n ? "lock" : "plus", 20, { color: look.ink }), t(i > n ? "Company level " + i : "Empty", 15, "semibold")))); }))),
    idle(D.ui.bench.join(" "), 150, VStack({ spacing: 5 }, D.ui.bench.map((x, i) => soft(x, 15, i ? "semibold" : "bold"))), { padding: { top: 6 } }), rest());
}
// all that can start a run, those with the most bond first. s.slot: the slot of the bench that is chosen for, 0 for the frontrunner
function starterPage() {
  const bench = s.slot, team = [s.lead, ...company(s, s.up.pal ?? 0)], now = team[bench ?? 0], own = baseNow(now ?? s.lead);
  const l = [...(bench ? [""] : []), ...s.dex.filter(n => canLead(s, n) && (!bench || n === now || !team.includes(n)))].sort((a, b) => !a ? -1 : !b ? 1 : points(s, b) - points(s, a) || KIND[b].stage - KIND[a].stage), of = Math.ceil(l.length / 8), p = Math.min(s.pg ?? 0, of - 1);
  return page({ wood: false }, lines(50, 15, [bench ? "Who takes bench " + bench + "?" : "Who leads the next run?", "Green: better than " + (now ?? s.lead)], bench ? "bench" : "hero"), [0, 2, 4, 6].map(y => row(110, [y, y + 1].map((i, k) => { const n = l[p * 8 + i], on = n === (now ?? ""), act = { action: "lead", args: { n } }; if (n === undefined) return idle("Table", 110); if (!n) return tap({ ...act, name: "Leave it empty" }, pads(k, 2), box(155, 102, on ? PAPER : CREAM, border(on ? RED : look.edge, on ? 3 : 2), ink("Leave it empty", 15, "bold"))); const v = baseNow(n), sum = total(v), tint = (a, b) => (a > b ? { color: GREEN } : a < b ? { color: RED } : {});
    return tap({ name: n, sub: "level " + startLv(s, n) + ", " + v.map(x => x.name + " " + x.now).join(", ") + ", total " + sum + (on ? ", chosen" : ""), ...act }, pads(k, 2), VStack({ spacing: 2, width: 155, height: 102, cornerRadius: 15, background: on ? PAPER : CREAM, ...border(on ? RED : look.edge, on ? 3 : 2) },
      line(143, 1, box(52, 54, EL[KIND[n].el].color, { cornerRadius: 10 }, small({ n, hp: 1 }, 52)), v.map((x, j) => VStack({ spacing: 1, width: 21.5 }, ZStack({ align: "bottom", frameAlign: "bottom", width: 15, height: 35, cornerRadius: 5, background: "#E3D3B0" }, Rectangle({ fill: x.tone, width: 15, height: 35 * x.now / x.best }), Rectangle({ fill: DARK, width: 15, height: 1.5, offset: { y: -35 * x.mean / x.best } })), ink(x.now, x.now > 99 ? 11 : 13, "bold", { fixedSize: true, ...tint(x.now, own[j].now) })))),
      line(141, 4, ink(n, 15, "bold", LEFT), soft("Lv " + startLv(s, n), 13, "semibold", { fixedSize: true })), line(141, 5, pips(bondOf(s, n), RULE.bondSteps.length, 9), soft("Total", 13, "semibold", { ...WIDE, ...RIGHT }), ink(sum, 14, "bold", { fixedSize: true, ...tint(sum, total(own)) })))); }))),
    of > 1 ? footer([{ name: "Page up", ic: "caret-up", action: "turn", args: { d: -1 }, off: !p }, { name: p + 1 + " of " + of, off: true }, { name: "Page down", ic: "caret-down", action: "turn", args: { d: 1 }, off: p >= of - 1 }], 36, 8) : rest());
}
// the 8 moves of your starter by level, and the 4 it starts with
function kitPage() {
  const n = s.lead, all = learnset(n), know = knows(s, n), on = kitOf(s, n), free = know.length > 4, rail = (i, fill) => at(31 + EX, 80, Rectangle({ fill, width: 6, height: 44 * i }));
  return page({ wood: false, node: ZStack({ align: "topLeading" }, rail(7, "#00000059"), rail(know.length - 1, RED), sheet(10, 414, 322, 130)) }, lines(50, 15, [n + "'s moves", "Level " + me.lv + ", learns " + all.length + " in all"], "hero"),
    all.map((id, i) => { const mv = moveOf(id), has = i < know.length, is = on.includes(id), lv = RULE.learnAt[i];
      return row(44, tap({ name: mv.name, sub: "level " + lv + ", " + mv.text + (is ? ", starts with it" : has ? ", known" : ", later"), action: "kit", args: { id }, off: !free || !has || (!is && on.length > 3) || (is && on.length < 2) }, { leading: 9 + EX, trailing: 8 + EX, vertical: 1.5 }, HStack({ spacing: 7 }, VStack({ spacing: -2, width: 34, height: 34, clip: "circle", background: has ? RED : SAND, ...border(CREAM) }, t("Lv", 11, "bold", has ? WHITE : INK), t(lv, 14, "bold", has ? WHITE : INK)),
        HStack({ spacing: 8, padding: { horizontal: 10 }, width: 268, height: 41, cornerRadius: 13, background: EL[mv.el].color, opacity: has ? 1 : 0.76, ...border(is ? RED : CREAM, is ? 3 : 2) }, icon(EL[mv.el].icon, 19), VStack({ align: "leading", spacing: 0, ...LEFT }, ink(mv.name, 15, "bold"), ink(mv.text, 13, "semibold")), mv.p > 1 ? ink(mv.p, 17, "bold", { fixedSize: true }) : null, is ? disc("check", 13, 22, RED, { ...WHITE, style: "bold" }) : has ? Circle({ stroke: "#3A241580", lineWidth: 2, width: 20, height: 20 }) : icon("lock", 17, { width: 22 }))))); }),
    idle("The run starts with " + on.map(id => moveOf(id).name).join(", "), 0, VStack({ spacing: 5 }, line(298, 0, ink("The run starts with", 15, "bold", LEFT), soft(free ? on.length + " of 4" : "Fixed for now", 13, "bold", { fixedSize: true })), [0, 2].map(y => HStack({ spacing: 6 }, [y, y + 1].map(k => { const mv = on[k] && moveOf(on[k]); return HStack({ spacing: 5, padding: { horizontal: 8 }, width: 146, height: 27, cornerRadius: 9, background: mv ? EL[mv.el].color : "#E9DDC0" }, mv ? icon(EL[mv.el].icon, 14) : null, ink(mv ? mv.name : free ? "Pick one" : "Free", 14, "bold", LEFT)); }))),
      soft(free ? (on.length < 4 ? "Tap a move to add it" : "Tap a move to take it out") : know.length < 4 ? "Learns the next at level " + RULE.learnAt[know.length] : "From level " + RULE.learnAt[4] + " on you can choose", 13, "semibold")), { padding: { top: 2 } }));
}
function campPage() {
  const l = Object.entries(D.camp), h = 486 / l.length;
  return pageOn([sheet(8, 56, 326, 490)], lines(52, 15, ["Camp: " + s.dust + " dust", "Upgrades hold for every run"], "home"), l.map(([id, u]) => { const n = s.up[id] ?? 0, full = n >= u.most, cost = upCost(s, id), off = full || s.dust < cost;
    return row(h, tap({ name: u.name, sub: u.text + ", level " + n + " of " + u.most + (full ? "" : ", " + cost + " dust"), action: "improve", args: { id }, off }, { horizontal: 4 + EX }, HStack({ spacing: 9, padding: { horizontal: 8 }, width: 318, height: h }, disc(u.icon, 17, 34, full ? GOLD : off ? DIM : "#F9C08A"), col(134, 0, ink(u.name, 15, "bold", LEFT), soft(u.text, 13, "semibold", LEFT)), VStack({ spacing: 3, width: 56 }, soft(n + " of " + u.most, 13, "bold"), bar(n, u.most, 56, 9, RED)), t(full ? "Full" : cost, 15, "bold", { ...(off ? SOFT : WHITE), width: 50, height: 30, clip: "capsule", background: off ? DIM : RED })))); }));
}
// the end of a run: who was there, and what it brought
function overPage() {
  const sum = [["Fights won", r.wins, "sword"], ["Creatures befriended", r.friends ?? 0, "heart"], ["New in your book", r.found?.length ?? 0, "book-open"], ["Best hit", r.top ?? 0, "lightning"], ["Charms", r.charms.length, "crown"], ["Bond for each of the team", "+" + r.cleared, "paw-print"], ["Dust for your camp", "+" + r.dust, "campfire"]], few = r.team.length < 4; // a small team gets larger pictures
  return pageOn([sheet(8, 61, 326, 146), sheet(8, 213, 326, 251)], lines(56, 15, [r.log[0], r.realm > s.best && s.top === r.realm ? "Your deepest realm so far!" : "Well played."]), idle("Your team", 152, VStack({ spacing: 4 }, [0, 3].map(y => r.team[y] && HStack({ spacing: 4 }, r.team.slice(y, y + 3).map(m => VStack({ spacing: 0, width: 101 }, few ? small({ ...m, hp: 1 }, 84) : HStack({ spacing: 4 }, small({ ...m, hp: 1 }, 48), soft("Lv " + m.lv, 13, "semibold")), ink(m.n, 13, "bold"), few && soft("Lv " + m.lv, 13, "semibold")))))), { frameAlign: "top", padding: { top: few ? 11 : 5 } }),
    sum.map(([name, n, ic], i) => idle(name + " " + n, i < 6 ? 35 : 41, line(298, 10, disc(ic, 15, 27, SAND), ink(name, 15, "semibold", LEFT), ink(n, 17, "bold", { fixedSize: true })), i < 6 ? {} : { padding: { bottom: 6 } })), choices([[{ name: "Go home", sub: "With " + r.dust + " dust", action: "home", main: true }]], 67));
}
function backupPage() {
  const groups = backupCode(s).match(/.{1,4}/g), rows = Array.from({ length: Math.ceil(groups.length / 5) }, (_, i) => groups.slice(i * 5, i * 5 + 5)), bonds = Object.values(s.bond).filter(n => n > 0).length;
  return pageOn([sheet(10, 58, 322, 486)], lines(50, 15, ["Backup code", D.ui.backup[0]], "settings"),
    idle("Backup code: " + groups.join(" "), 0, VStack({ spacing: 8 }, rows.map(l => HStack({ spacing: 14 }, [0, 1, 2, 3, 4].map(i => ink(l[i] ?? "", 18, "bold", { frameAlign: "leading", design: "monospaced", width: 46 })))))),
    idle("What it holds", 92, col(282, 4, t(D.ui.backup[1], 15, "bold", { color: RED, ...LEFT }), [s.dex.length + " creatures, " + count(bonds, "line") + " with bond, " + s.dust + " dust", "Deepest realm " + s.top + ", " + count(s.runs, "run") + ". If it is lost, give this to Claude."].map(x => soft(x, 13, "semibold", LEFT)))));
}

// ---------- THE CREATURE BOOK: elements, all creatures of one, and the page of one creature
const kinOf = el => { const l = D.sheets?.[el] ?? []; return [...l, ...Object.keys(KIND).filter(n => KIND[n].el === el && !l.includes(n))]; };
function bookPage() {
  const all = Object.keys(KIND);
  return pageOn([sheet(10, 58, 322, 486)], lines(50, 15, ["Creature book", s.dex.length + " of " + all.length + " creatures found"], "home"), [0, 4, 8, 12].map(k => { const l = ELS.slice(k, k + 4), low = k === 12 ? 8 : 0; return row(120 + low, l.map((e, i) => { const of = all.filter(x => KIND[x].el === e).length, n = s.dex.filter(x => KIND[x].el === e).length;
    return tap({ action: "book", args: { to: "kin", at: e }, say: cap(e) + ", " + n + " of " + of }, pads(i, 4, 4 + low, 11), VStack({ spacing: 3, width: 68, height: 112, cornerRadius: 12, background: EL[e].color, ...border(n ? DARK : "#D9C59B") }, icon(EL[e].icon, 24), ink(cap(e), 13, "bold"), ink(n + "/" + of, 13, "semibold"))); }), l.length < 4 ? idle("Table", 120 + low) : null); }));
}
// one baked picture holds all creatures of an element, 3 in a row (tools/bake_dex.py). A creature that is not in it yet gets an icon
function kinPage() {
  const l = kinOf(s.at), baked = D.sheets?.[s.at] ?? [], found = l.filter(n => s.dex.includes(n)).length, wide = 326 / 3;
  return page({ node: ZStack({ align: "topLeading" }, sheet(6, 54, 330, 15 + 95 * Math.ceil(l.length / 3)), baked.length ? at(8 + EX, 58, pic("dex/" + s.at + ".jpg", 326, 95 * Math.ceil(baked.length / 3), { cornerRadius: 12, label: cap(s.at) + " creatures" })) : null) }, lines(50, 15, [cap(s.at), found + " of " + l.length + " found"], "book"),
    [0, 3, 6, 9, 12].map(y => row(y < 12 ? 95 : 108, [y, y + 1, y + 2].map((i, k) => { const n = l[i], own = s.dex.includes(n), side = k === 1 ? 0 : EX, h = y < 12 ? 95 : 108, spot = { width: wide + side, height: h, frameAlign: "top", padding: { leading: k ? 0 : side, trailing: k === 2 ? side : 0 } };
      return !n ? idle("Table", h, null, spot) : tap({ action: "book", args: { to: "entry", see: n }, say: n + (own ? ", found" : ", not found yet") }, 0, ZStack({ ...spot }, VStack({ spacing: 1, width: wide, height: 95 }, ZStack({ width: 101, height: 73, cornerRadius: 11, frameAlign: "topTrailing", background: baked.includes(n) ? { color: PAPER, opacity: own ? 0 : 0.6 } : EL[s.at].color }, baked.includes(n) ? null : icon("paw-print", 30, { width: 101, height: 73 }), own ? ZStack({ padding: 4 }, disc("check", 12, 19, GREEN, { color: "#FFFFFF", style: "bold", label: "Found" })) : null), (own ? ink : soft)(n, 13, "bold", { maxWidth: 100 })))); }))));
}
function entryPage() {
  const n = s.see, k = KIND[n], el = EL[k.el], own = s.dex.includes(n), b = baseOf(n).map(Math.round), l = kinOf(k.el), next = l[(l.indexOf(n) + 1) % l.length], m = { n, hp: 1 }, first = firstForm(n), up = KIND[first].next, ready = canLead(s, n), beat = s.beat[n] ?? 0;
  // Whimlet has 13 second forms: too many for one row
  const chain = first === "Whimlet" ? (n === first ? [] : [first, n]) : up.length ? [...new Set([first, ...up, ...up.flatMap(x => KIND[x].next)])].slice(0, 4) : [], w = 302 / (chain.length || 1), high = chain.length ? 142 : 206;
  return pageOn(cardBack(el), cardTop(m, own ? "Found" : "Not found yet", { font: 13, ...(own ? { color: GREEN } : {}) }), idle("Picture", high + 4, picture(k.el, m, 282, high, high - 16, 6)),
    idle("Base values: health " + b[0] + ", attack " + b[1] + ", defence " + b[2] + ", speed " + b[3], 112, VStack({ spacing: 2 }, HStack({ spacing: 0, width: 278, height: 20 }, t("Base stats", 15, "bold", { color: RED, ...LEFT }), soft("Total " + b.reduce((x, y) => x + y), 13, "bold", { fixedSize: true })), D.ui.stats.map(([name, , tone], i) => HStack({ height: 20 }, valueRow(name, b[i] / 105, tone, b[i]))))),
    idle("Beats " + beats(m).join(" and ") + ", fears " + fears(m).join(" and "), 0, line(284, 0, tags("Beats", beats(m)), tags("Fears", fears(m)))),
    idle(growth(m), 22, line(278, 0, soft(chain.length ? "Evolution" : growth(m), 13, "bold", LEFT), chain.length || n === "Whimlet" ? soft(n === "Whimlet" ? up.length + " forms, by realm" : growth(m), 13, "bold", { fixedSize: true }) : null)),
    chain.length ? row(92, chain.map((x, i) => { const end = 12 + EX, spot = { leading: i ? 0 : end, trailing: i < chain.length - 1 ? 0 : end, bottom: 18 }; return tap({ action: "book", args: { to: "entry", see: x, at: KIND[x].el }, say: x + (x === n ? ", shown" : "") }, spot, VStack({ spacing: 0, width: w, height: 74 }, box(Math.min(w - 6, 80), 56, x === n ? "#F2D9A8" : "#EFE3C6", { cornerRadius: 10, ...(x === n ? border(RED) : {}) }, small({ n: x, hp: 1 }, 52)), ink(x, 13, "bold", { maxWidth: w - 4 }))); })) : idle("Table", 24),
    footer([{ name: "Back", sub: "To " + k.el, action: "book", args: { to: "kin", at: k.el } }, { name: "Next", sub: next, action: "book", args: { to: "entry", see: next } }, { name: s.lead === n ? "Starter" : "Start with", sub: s.lead === n ? "Is chosen" : ready ? "Next run" : k.legend ? "Beaten " + beat + " of " + RULE.legendWins : "Not found yet", action: "lead", args: { n }, off: !ready || s.lead === n, main: true }], 44, 8));
}

// ---------- WITHOUT DATA, AND IN THE SMALLER SIZES (iOS offers them for each widget, but the game needs the room of the big one)
const PLAIN = { ink: "#F6E2B8", woodTop: "#6E4A30", woodBottom: "#4C3020" };
// a creature or an icon over 2 lines of text, and a button if there is one
const note = (ctx, node, a, b, button) => VStack({ fullBleed: true, containerBackground: { linear: [PLAIN.woodTop, PLAIN.woodBottom] }, tint: RED, color: PLAIN.ink, design: "rounded", spacing: 0, padding: 8, ...FULL }, idle(a + ". " + b.join(". "), 0, VStack({ spacing: 4 }, node, t(a, ctx.family === "small" ? 15 : 20, "bold", { lineLimit: 2, textAlign: "center", width: ctx.width - 40 }), b.map(x => t(x, ctx.family === "small" ? 13 : 15, "semibold")))), button);
const PAGES = { menu: battlePage, map: mapPage, team: teamPage, member: cardPage, moves: movesPage, charms: charmsPage, forget: forgetPage, full: fullPage, path: pathPage, over: overPage, home: homePage, hero: heroPage, starter: starterPage, bench: benchPage, kit: kitPage, camp: campPage, backup: backupPage, book: bookPage, kin: kinPage, entry: entryPage };

widget = {
  layout: 2,
  initialState: { save: null, data: null },
  refreshMinutes: 720,
  // the save comes back from storage if a new version had to reset the state. If the data cannot be fetched, the last copy goes on
  async load(ctx) {
    if (RESTORE && storage.get("restored", null) !== RESTORE.id) { ctx.state.save = copyOf(RESTORE.save); storage.set("restored", RESTORE.id); }
    if (ctx.state.save) storage.set("save", ctx.state.save); else ctx.state.save = storage.get("save", null);
    try {
      const a = await fetch(ART + "game-data-2.json"); if (a.status !== 200) throw new Error("No data: " + a.status);
      const d = await a.json(); if (d.version !== 2 || !d.ui || !d.events) throw new Error("Odd data");
      delete d.about; ctx.state.data = d;
    } catch (e) { if (ctx.state.data?.version !== 2) throw e; }
    if (use(ctx.state.data) && ctx.state.save) ctx.state.save = openSave(ctx.state.save);
  },
  render(ctx) {
    look = PLAIN;
    const known = ctx.state.data?.version === 2 && use(ctx.state.data), big = ctx.family === "extraLarge", size = ctx.height - (ctx.family === "small" ? 98 : ctx.family === "large" ? 132 : 112);
    s = known ? openSave(ctx.state.save) : null;
    if (!big || !known) return note(ctx, known ? body({ n: s.lead, hp: 1 }, size) : icon("paw-print", big ? 120 : size * 0.6, { color: GOLD }), known ? (ctx.family === "small" ? "Where the\nGrove Ends" : "Where the Grove Ends") : "Fetching the game",
      !known ? ["Needs internet once"] : ctx.family === "small" ? ["Tallest size only"] : ["Made for the tallest widget size", count(s.dex.length, "creature") + ", deepest realm " + s.top, ctx.family === "large" ? count(s.runs, "run") + " played, " + s.dust + " dust" : null].filter(Boolean),
      big ? Button({ action: "refetch", label: "Try again" }, ZStack({ ...WIDE, padding: { horizontal: 8, bottom: 8 } }, box(302, 48, RED, {}, t("Try again", 17, "bold", WHITE)))) : null);
    r = s.run; W = ctx.width; H = ctx.height; EX = (W - 342) / 2; scene = r?.el || (["kin", "entry"].includes(s.view) ? s.at : ["hero", "starter", "kit", "bench"].includes(s.view) ? KIND[s.lead].el : "nature"); look = D.realms[scene];
    foe = inFight(r) ? foeOf(r) : null; boost = r ?? { charms: [], up: s.up };
    if (r) me = r.team[0]; else { me = starterOf(s, s.lead); me.hp = stats(me, boost).hp; }
    place = r ? [cap(scene) + " realm " + (r.realm || ""), count(r.coins, "coin"), r.team.length + " of " + RULE.teamSize] : ["Your camp", s.dust + " dust"];
    return (PAGES[r ? r.screen : s.view] ?? placePage)();
  },
  actions: {
    stay: async () => {},
    refetch: async ctx => { await widget.load(ctx); },
    // between runs
    book: act((s, r, { to, at, see, slot }) => { if (r) return; s.view = to; s.pg = 0; s.slot = slot ?? 0; if (at) s.at = at; if (see) s.see = see; }),
    lead: act((s, r, { n }) => {
      if (r || (n && !canLead(s, n))) return;
      if (s.slot) { const l = company(s, D.camp.pal.most); l[s.slot - 1] = n || null; s.pals = l; s.view = "bench"; } else if (n) { s.lead = n; s.view = "hero"; }
      s.slot = 0;
    }),
    // takes a move into the start moves of your starter, or out of them
    kit: act((s, r, { id }) => { const l = knows(s, s.lead), on = kitOf(s, s.lead); if (r || l.length < 5 || !l.includes(id)) return; const to = on.includes(id) ? on.filter(x => x !== id) : [...on, id]; if (to.length && to.length < 5) s.kit = { ...s.kit, [s.lead]: to }; }),
    turn: act((s, r, { d }) => { s.pg = Math.max(0, (s.pg ?? 0) + d); }),
    tune: act((s, r) => { if (!r) s.hard = (s.hard + 1) % RULE.difficulty.length; }),
    // deletes the save, only from the second question. act() then writes the new one over the copy in storage
    wipe: act((s, r) => { if (!r && s.view === "reset") Object.assign(s, copyOf(FRESH)); }),
    improve: act((s, r, { id }) => { const u = D.camp[id], n = s.up[id] ?? 0; if (r || !u || n >= u.most || s.dust < upCost(s, id)) return; s.dust -= upCost(s, id); s.up = { ...s.up, [id]: n + 1 }; }),
    begin: act((s, r) => {
      if (r) return;
      const up = s.up, n = up.pouch ?? 0; s.view = "home";
      r = s.run = { realm: 0, el: "", hard: s.hard, up: { ...up }, team: [s.lead, ...company(s, up.pal ?? 0).filter(Boolean)].map(x => starterOf(s, x)), bag: { berry: 3 + n, honey: 2 + n, wake: up.root ?? 0, dawn: 0 }, coins: 5 + 6 * (up.purse ?? 0), charms: shuffle(Object.keys(CHARMS).filter(c => !CHARMS[c].rare)).slice(0, up.keep ?? 0), rooms: [{ c: 0, k: "start", d: true, s: true }], pos: 0, q: [], wins: 0, turn: 0, calm: 0, dust: 0, cleared: 0, offer: null, saved: false, log: [] };
      r.team.forEach(m => { m.hp = stats(m, r).hp; }); choosePath(r);
    }),
    home: act((s, r) => { if (r?.screen === "over") { s.run = null; s.view = "home"; } }),
    // the way through the realms
    path: act((s, r, { i }) => { const p = r?.screen === "path" && r.paths[i]; if (!p) return; newRealm(r, p.el, p.tw, p.boss); r.paths = null; }),
    onward: act((s, r) => { if (r?.screen === "win") choosePath(r); }),
    // the button on the map asks first
    quit: act((s, r) => { if (r?.screen === "map") r.screen = "quit"; }),
    retire: act((s, r) => { if (r?.screen === "win") finish(s, r, ["You come home with the crown!"]); else if (r?.screen === "quit") finish(s, r, ["You head home from realm " + r.realm + "."]); }),
    // screens of a run
    back: async (ctx, args) => widget.actions.view(ctx, args),
    close: async ctx => widget.actions.view(ctx, { to: "team" }),
    card: async (ctx, { i }) => widget.actions.view(ctx, { to: "member", i }),
    view: act((s, r, { to, i }) => {
      if (!r) { s.view = to; return; }
      if (!["menu", "map", "quit", "charms", "team", "member", "moves"].includes(r.screen) || (inFight(r) && r.team[0].hp <= 0 && !["team", "member"].includes(to))) return;
      const home = inFight(r) ? "menu" : "map";
      if (to === "team") { if (!["member", "moves"].includes(r.screen)) r.look = home === "menu" && r.team[1] ? 1 : 0; r.from = home; r.screen = to; }
      else if (to === "member") { if (r.team[i ?? r.look]) { r.from = home; r.look = i ?? r.look; r.flip = false; r.screen = to; } }
      else if (to === home || (home === "map" && to === "charms")) r.screen = to;
    }),
    pick: act((s, r, { i }) => { if (["team", "full"].includes(r?.screen) && r.team[i]) r.look = i; }),
    flip: act((s, r) => { if (r?.screen === "member") r.flip = !r.flip; }),
    read: act((s, r, { id }) => { if (r?.screen === "charms") r.read = id; }),
    // the moves of a creature, outside of fights
    moves: act((s, r) => { if (r?.screen === "member" && !inFight(r)) { r.screen = "moves"; r.slot = 0; } }),
    slot: act((s, r, { i }) => { if (r?.screen === "moves") r.slot = i; }),
    teach: act((s, r, { id }) => { const m = r?.screen === "moves" && r.team[r.look]; if (!m || !known(m).includes(id) || m.mv.includes(id)) return; const i = m.mv.length < 4 ? m.mv.length : r.slot ?? 0; if (m.mv[i]) m.kn = [...new Set([...(m.kn ?? []), m.mv[i]])]; m.mv[i] = id; refill(m); r.slot = i; }),
    // into a room, by its cell
    go: act((s, r, { c }) => {
      const x = r?.screen === "map" ? doors(r).find(d => d.c === c) : null;
      if (!x) return;
      r.pos = c;
      // a room seen for the first time gives strength back, to the team and to foes it ran from
      if (!x.s) { x.s = true; heal(r, RULE.roomHeal + boon(null, r, "rest"), false); for (const o of r.rooms) if (o.m && o !== x && !o.d) { const max = stats(o.m).hp; o.m.hp = Math.min(max, o.m.hp + Math.ceil(max * 0.15)); } }
      if (isFight(x) && x.d) { r.screen = "visit"; r.log = D.ui.visit; }
      else if (isFight(x)) enter(r, x);
      else if (x.k === "chest") { x.d = true; clear(r, 1); showOffer(r, { t: "charm", n: 3 }, D.ui.chest); }
      else if (x.k === "shop") { x.shop ??= newShop(r); x.d = true; r.screen = "shop"; purse(r, "A small shop."); }
      else { const e = x.k === "grove" ? D.grove : D.events[x.e] ?? D.events[0]; r.screen = x.k; r.log = [e.name + ".", e.line]; }
    }),
    // a new foe in a beaten room: half the experience, no coins, and it is stronger each time
    rematch: act((s, r) => { const x = r?.screen === "visit" && here(r); if (!x || !again(x)) return; const l = rematchLv(r, x); x.n = (x.n ?? 0) + 1; x.q = null; x.m = makeFoe(r, wildName(r.el, l), l); x.k = "wild"; r.re = true; enter(r, x); }),
    // in a fight: choose, then Next goes through the round
    move: act((s, r, { i }) => { if (inFight(r) && !waits(r) && (r.team[0].u[i] > 0 || !r.team[0].u.some(n => n > 0))) round(s, r, i); }),
    next: act((s, r) => { if (!inFight(r)) return; const m = r.team[0]; if (r.q?.length) step(r); else if (m.hp <= 0 || foeOf(r).hp <= 0) fallen(s, r); else if (m.ch !== undefined || m.tired) round(s, r, m.ch ?? 0); }),
    befriend: act((s, r) => { if (!inFight(r) || waits(r) || shy(r)) return; if (chance(befriendOdds(r))) won(s, r, true); else round(s, r, -1, [foeOf(r).n + " is not sure yet."]); }),
    honey: act((s, r) => { if (!inFight(r) || waits(r) || !r.bag.honey || here(r).k === "legend") return; r.bag.honey--; r.calm += 0.25; round(s, r, -1, [foeOf(r).n + " likes the honey.", D.ui.odds]); }),
    berry: act((s, r) => {
      const m = r?.team[0], max = m ? stats(m, r).hp : 0, fight = inFight(r);
      if (!r || !r.bag.berry || m.hp <= 0 || m.hp >= max || !(fight ? !waits(r) : r.screen === "map")) return;
      r.bag.berry--; heals(m, r, max * (0.5 + boon(null, r, "berry")));
      if (fight) round(s, r, -1, [m.n + " eats a berry."]); else r.log = ["That berry did some good."];
    }),
    // a root wakes a creature. In a fight this costs a turn, but not if the leader fell
    wake: act((s, r, { i, id }) => { const m = r?.screen === "team" && r.team[i]; if (!m || m.hp > 0 || !r.bag[id]) return; r.bag[id]--; heals(m, r, stats(m, r).hp * (id === "dawn" ? 1 : 0.5)); if (inFight(r) && r.team[0].hp > 0 && i) { r.screen = "menu"; round(s, r, -1, [m.n + " wakes up."]); } else if (inFight(r) && !i) { r.screen = "menu"; round(s, r, -1, [m.n + " wakes up."]); } }),
    run: act((s, r) => { if (!inFight(r) || waits(r)) return; const x = here(r); if (r.re) { r.re = false; toMap(r); return; } r.pos = near(x.c).find(c => { const y = roomAt(r, c); return y && passed(y); }) ?? r.rooms[0].c; r.team.forEach(refill); refill(x.m); r.screen = "map"; r.log = [D.ui.away]; }),
    // creature i takes the lead. In a fight this costs a turn, but not if the leader fell
    swap: act((s, r, { i }) => {
      const m = r?.team[i], fight = inFight(r), fell = r?.team[0].hp <= 0;
      if (!i || !m || m.hp <= 0 || !(fight || ["map", "team", "member"].includes(r.screen))) return;
      const old = r.team[0], st = old.st, u = old.u, tt = old.t; if (fight) { refill(old); Object.assign(old, { st, u, t: tt }); }
      [r.team[0], r.team[i]] = [m, old]; r.log = [m.n + " leads now."]; r.look = 0;
      if (fight) { r.screen = "menu"; r.pop = null; if (fell) r.log = [m.n + " steps in.", "What will it do?"]; else round(s, r, -1, [m.n + " steps in."]); } else { r.screen = "team"; r.from = "map"; }
    }),
    // rewards
    take: act((s, r, { i }) => { const o = r?.screen === "offer" ? r.offer[i] : null; if (o && !give(r, o)) toMap(r); }),
    forget: act((s, r, { i }) => { if (r?.screen !== "forget") return; const m = r.team[0]; if (i >= 0) { m.kn = [...new Set([...(m.kn ?? []), m.mv[i]])]; m.mv[i] = r.learn; m.u[i] = moveOf(r.learn).u; } r.learn = null; if (r.then === "shop") { r.screen = "shop"; purse(r, "A good deal."); } else toMap(r); }),
    skip: act((s, r) => { if (r?.screen !== "offer") return; r.coins += skipPay(r); toMap(r); }),
    reroll: act((s, r) => {
      const cost = r && rollPrice(r); if (!["offer", "shop"].includes(r?.screen) || r.coins < cost) return;
      r.coins -= cost; if (r.free > 0) r.free--; else r.rolls++;
      if (r.screen === "shop") { here(r).shop = newShop(r); purse(r, "New goods for you."); } else newOffer(r, r.of);
    }),
    // shop, grove, events
    buy: act((s, r, { i }) => { const o = r?.screen === "shop" && here(r).shop[i]; if (!o || o.sold || r.coins < o.p) return; r.coins -= o.p; if (o.t !== "item") o.sold = true; r.then = "shop"; if (!give(r, o)) purse(r, "A good deal."); }),
    rest: act((s, r) => { const p = r?.screen === "shop" && restPrice(r); if (!p || r.coins < p) return; r.coins -= p; r.rests++; heal(r, 1, true); purse(r, "Everyone feels better."); }),
    deal: act((s, r, { i }) => {
      const x = r && here(r), e = r?.screen === "grove" ? D.grove : r?.screen === "event" ? D.events[x.e] ?? D.events[0] : null, c = e?.choices[i]; if (!c || !canPay(r, c)) return;
      x.d = true; clear(r, 1);
      for (const [k, v] of Object.entries(c.pay ?? {})) if (k === "coins") r.coins -= price(r, v); else if (k !== "hp") r.bag[k] -= v;
      // a new level heals, so what costs health is paid after it
      const m = r.team[0], late = c.get.lv, hurt = () => { m.hp = Math.max(1, Math.floor(m.hp - stats(m, r).hp * (c.pay?.hp ?? 0))); };
      if (!late) hurt(); gain(s, r, c.get); if (late) hurt();
    }),
    leave: act((s, r) => { if (["shop", "event", "grove", "visit"].includes(r?.screen)) toMap(r); }),
    // the team is full: the guest takes the place of creature i, or with no i it waits at home
    trade: act((s, r, { i }) => {
      if (r?.screen !== "full") return;
      const m = r.guest, old = r.team[i]; r.guest = null;
      if (old) { r.team[i] = m; r.gone = { ...r.gone, [firstForm(old.n)]: r.cleared }; }
      toMap(r); r.log = [old ? m.n + " joins, " + old.n + " goes home." : m.n + " waits at home."];
    }),
  },
};
// the smaller sizes only say where to play
widget.leftOut = Object.fromEntries(["small", "medium", "large"].map(f => [f, Object.keys(widget.actions).filter(a => a !== "stay")]));
