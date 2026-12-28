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
// news: what each of the team gained, for the show: {i: its place, got: XP, was, now, learns: moves}
let news = [];
const gainXp = (s, r, m, n) => { let said = ""; const was = sideOf(m, r), had = [...m.mv], note = { i: r.team.indexOf(m), got: Math.round(n), was }; m.xp += Math.round(n); while (m.xp >= need(m)) { m.xp -= need(m); const x = levelUp(s, r, m); if (!said || x.endsWith("!")) said = x; } note.now = sideOf(m, r); note.learns = m.mv.filter(id => !had.includes(id)); news.push(note); return said; };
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
