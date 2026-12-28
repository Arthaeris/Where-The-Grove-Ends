// ---------- A ROOM: seen through its portal. Around it lies the map, close by and dim
const ROOMS = ["menu", "offer", "shop", "grove", "event", "visit", "forget"], inRoom = () => !!r && ROOMS.includes(r.screen) && !!window.Stage;
// where the portal stands above the controls. It is round, and a little flat on a short screen
const highOf = () => ST + 244 + plus(0.62);
// act: while a round plays, it takes the room of the controls and stands in the middle, above the box with the text
const acting = () => playing && r?.screen === "menu", boxTop = () => H - SB - 98;
const seatOf = (act = acting()) => { if (act) { const top = ST + 4, low = boxTop() - 4, d = Math.min(W / 2 - 11, (low - top) / 2 - 10); return { x: W / 2, y: (top + low) / 2, rx: d, ry: d }; } const top = ST + 2, low = highOf() + 6, ry = Math.min(W / 2 - 13, (low - top) / 2 - 12), rx = Math.min(W / 2 - 13, ry * 1.06); return { x: W / 2, y: low - 13 - ry, rx, ry }; };
// the map comes nearer, until the portal of cell c is where the large one stands
const near2 = c => { const p = portalAt(c), to = seatOf(false); return { x: p.x, y: p.y, dx: to.x - p.x, dy: to.y - p.y, by: 2.1 }; };
function roomBack() {
  if (!inRoom()) return { flush: true };
  const x = here(r), k = x.k, prop = ["chest", "shop", "grove", "event"].includes(k) ? k : "gift", more = foe && x.q?.length;
  const live = Stage.arena(W, H, { el: r.el, room: r.realm * 20 + x.c + 1, prop, seat: seatOf(), color: glowOf(x), me: { n: me.n, key: me.n + me.v, st: (shown?.me ?? me).st, down: (shown?.me ?? me).hp <= 0 }, foe: foe && { n: foe.n, key: foe.n + foe.v + r.pos + (more ?? 0) + (x.n ?? 0), st: (shown?.foe ?? foe).st, down: (shown?.foe ?? foe).hp <= 0 } });
  const shade = (a, b) => ({ linear: [{ color: look.woodBottom, opacity: a }, { color: look.woodBottom, opacity: b }] });
  return { flush: true, wood: false, node: [ZStack({ align: "topLeading", width: W, height: H, move: near2(r.pos) }, pic("scenes/wood-" + scene + ".jpg", W, H, { mode: "fill" }), at(0, ST, pic("maps/" + r.el + "-" + (r.lay ?? 0) + ".jpg", W, 358, { mode: "fill" }))), Rectangle({ fill: shade(0.45, 0.93), width: W, height: H }), live] };
}
// ---------- THE ARENA: a stand above for the foe, and one below for the player
const plate = (node, h = 46) => box(146, h, CREAM, { cornerRadius: 10, ...border(look.edge) }, node), chip = (x, y, text) => (text ? at(x, y, tag(text, DARK)) : null);
const hpColor = f => (f > 0.5 ? "#2C8542" : f > 0.25 ? "#B36B00" : "#C8323A");
// the plate of one side, and what else there is to know below or above it. During a round it shows what the player has seen so far. The parts with an id are moved by the show
function plateOf(who, real) {
  const m = { ...real, ...shown?.[who] }, max = shown?.[who]?.max ?? stats(real, who === "me" ? boost : null).hp, f = Math.max(0, m.hp / max), text = Math.ceil(m.hp) + "/" + max, size = text.length > 7 ? 76 : text.length > 6 ? 60 : 52, wide = 121 - size, mine = who === "me", more = !mine && here(r).q?.length, note = mine ? marks(m) : [more ? "+" + count(more, "foe") : "", marks(m)].filter(Boolean).join("  ");
  const fill = (id, share, w, h, color) => ZStack({ frameAlign: "leading", width: w, height: h, clip: "capsule", background: mine && id === "mexp" ? "#DCCBA6" : "#33241B" }, Rectangle({ id, fill: color, width: w * Math.min(1, share), height: h, hidden: share <= 0 }));
  const card = plate(col(126, mine ? 2 : 3, line(126, 4, ink(m.n, 15, "bold", LEFT), m.tr ? icon(D.traits[m.tr].icon, 13, { ...SOFT, label: D.traits[m.tr].name }) : null, m.st ? icon(D.states[m.st].icon, 14, { color: RED, label: m.st }) : null, level(m)), line(126, 5, fill(who + "hp", f, wide, 12, hpColor(f)), ink(text, 13, "bold", { id: who + "hptext", width: size, ...RIGHT })), mine ? fill("mexp", m.xp / need(m), 126, 5, "#7A5FC0") : null), mine ? 53 : 46);
  const act = acting(), seat = seatOf(), high = highOf(), y = mine ? (act ? Math.min(boxTop() - 60, seat.y + seat.ry - 40) : high - 64) : act ? Math.max(ST + 10, seat.y - seat.ry - 14) : ST + 10, x = mine ? W - 156 : 10;
  return ZStack({ align: "topLeading", frameAlign: "topLeading", width: W, height: 1, id: who + "plate" }, at(x, y, card), note ? at(x + 2, mine ? y - 22 : y + 51, tag(note, DARK)) : null);
}
// say: a line of the story below it
function arena(say) {
  const high = highOf(), w = W, seen = inRoom();
  // between runs and on the way home: a view of the camp
  if (!r || ["win", "quit"].includes(r.screen)) return ZStack({ align: "topLeading", width: w, height: high + (say ? 22 : 0) }, pic("scenes/camp.jpg", w, high, { mode: "fill", position: "50% 28%" }), at(0, high - 4, Rectangle({ fill: look.edge, width: w, height: 4 })));
  const k = here(r).k, prop = ["chest", "shop", "grove", "event"].includes(k) ? k : "gift";
  const view = seen ? null : ZStack({ align: "topLeading", width: w, height: high }, pic("scenes/arena-" + scene + ".jpg", w, high, { mode: "fill" }), at(w * 0.58, high * 0.2, foe ? body(foe, 104) : pic("props/" + prop + ".png", 84, 84)), at(w * 0.08, high * 0.42, body(me, 132, foe ? "cutouts-back" : "cutouts-right")));
  return ZStack({ align: "topLeading", width: w, height: high + (say ? 22 : 0) }, view, seen ? null : at(0, high - 4, Rectangle({ fill: look.edge, width: w, height: 4 })),
    foe ? plateOf("foe", foe) : at(10, ST + 10, plate(col(126, 2, ink(place[0], 15, "bold", LEFT), soft(place[1], 13, "semibold", LEFT)))), plateOf("me", me),
    say ? at(20, high + 5, t(say, 13, "bold", { width: w - 40, frameAlign: "leading" })) : null);
}
// what stands under a move: the damage to this foe, or its power, and if it would win. KO is certain, KO? needs a little luck
function moveTile(id, c, uses, pad) {
  const mv = moveOf(id), n = foe ? Math.round(damage(me, foe, mv, r, true)) : mv.p, e = foe && mv.p && !mv.fixed ? effect(mv.el, me, foe, r) : 1, sure = aimOf(me, mv, boost) >= 1 && me.st !== "numb", acc = hits(mv, me);
  const note = foe && n && n * 1.05 >= foe.hp ? (n * (mv.times ? 0.5 : 0.9) >= foe.hp && sure ? "KO" : "KO?") : e > 1 ? "strong" : e < 1 ? "weak" : "";
  return tap({ ...c, say: [mv.name, mv.p ? n + (foe ? " damage" : " power") : "", note, mv.text, acc + " accuracy", uses !== undefined ? uses + " left" : "", c.on ? "chosen" : ""].filter(Boolean).join(", ") }, pad, VStack({ align: "leading", spacing: 3, padding: { horizontal: 9 }, width: 155, height: 84 + plus(0.13), cornerRadius: 14, background: EL[mv.el].color, ...border(c.on || (note && note !== "weak") ? RED : CREAM, c.on ? 3 : 2), opacity: c.off ? 0.5 : 1 },
    HStack({ spacing: 5, width: 137, height: 28 }, icon(EL[mv.el].icon, 20), ink(mv.name, 15, "bold", LEFT), mv.p ? ink(n, n > 999 ? 15 : n > 99 ? 18 : 22, "bold", { fixedSize: true }) : icon(mv.heal ? "heart" : mv.guard ? "shield" : mv.st ? D.states[mv.brings].icon : mv.up ? "arrow-fat-up" : "arrow-fat-down", 20)),
    ink(mv.text, 13, "semibold", LEFT),
    HStack({ spacing: 4, width: 137, height: 18 }, ink(acc + (note || acc === "Sure" ? "" : " accuracy"), 13, "semibold", LEFT), note ? tag(note, note === "weak" ? BROWN : GREEN) : null, uses !== undefined ? ink(uses + "x", 13, "semibold", { fixedSize: true }) : null)));
}
const moveTiles = make => [0, 2].map(y => row(92 + plus(0.13), [y, y + 1].map((i, k) => (me.mv[i] ? moveTile(me.mv[i], make(i), me.u[i], pads(k, 2)) : idle("Free place for a move", 0, box(155, 84 + plus(0.13), "#FFFFFF1F", {}, t("Free place", 15, "semibold")), { padding: pads(k, 2) })))));
const itemKey = id => ({ name: ITEMS[id].name, icon: ITEMS[id].icon, sub: r.bag[id] + " left", action: id, off: !r.bag[id] || (id === "berry" && me.hp >= maxHp(me)) });
function battlePage() {
  // while a round plays: the portal in the middle, and what happens in the box below (show.js)
  if (acting()) return page(roomBack(), ZStack({ align: "topLeading", width: W, height: H - SB - 8 }, window.Stage ? null : pic("scenes/arena-" + scene + ".jpg", W, boxTop() - 8, { mode: "fill" }), plateOf("foe", foe), plateOf("me", me), at(10, boxTop(), ZStack({ id: "box", width: W - 20, height: 88, cornerRadius: 18, background: PAPER, ...border(look.edge, 3) }, talk))));
  const tr = D.traits[foe.tr], log = r.turn ? ["What will " + me.n + " do?", tr ? tr.name + ": " + tr.text + "." : ""] : r.log;
  const x = here(r), boss = shy(r), dry = me.u.every(u => u < 1), l = [{ name: "Befriend", sub: boss ? (x.k === "legend" ? "Never" : "Not yet") : Math.round(befriendOdds(r) * 100) + "%", icon: "heart", action: "befriend", off: boss }, { name: "Team", sub: r.team.length + " of " + RULE.teamSize, icon: "paw-print", action: "view", args: { to: "team" } }, itemKey("berry"), { ...itemKey("honey"), ...(x.k === "legend" ? { off: true } : {}) }, { name: "Run", sub: "To map", icon: "sneaker-move", action: "run" }];
  return page(roomBack(), arena(), lines(44 - 6 + plus(0.04), 13, log), moveTiles(i => ({ action: "move", args: { i }, off: me.u[i] < 1 && !dry })), row(80 + plus(0.08), l.map((c, i) => tap(c, pads(i, 5, 8), VStack({ spacing: 1, ...shell(c, 57.2, 68 + plus(0.08)) }, icon(c.icon, 20, face(c)), t(c.name, 13, "bold", { ...face(c), maxWidth: 53 }), t(c.sub, 13, "regular", { ...face(c), maxWidth: 53 }))))));
}
const forgetPage = () => page(roomBack(), arena(), lines(38 + plus(0.04), 13, r.log), moveTiles(i => ({ action: "forget", args: { i } })), row(80, tap({ name: "Keep all", action: "forget", args: { i: -1 } }, pads(0, 1, 8), VStack({ spacing: 0, ...shell({}, 318, 68) }, ink("Keep my 4 moves", 17, "bold"), soft("You can change them on its card", 13, "regular")))));
// all other places: choices under the arena, 1 or 2 in a row
function placePage() {
  const l = placeChoices(), rows = [];
  // rewards stand below each other, with Reroll and Skip side by side at the end. Elsewhere more than 5 choices go in pairs
  while (l.length) rows.push(l.splice(0, !r && l.length > 2 ? 2 : r?.screen === "offer" ? (l.length > 2 ? 1 : 2) : l.length + rows.length * 2 > 5 ? 2 : 1));
  // 5 rewards need the room of the second line of the story, and the shop that of both: the sign in the arena tells the coins
  const n = rows.length, shop = n > 4 && r.screen !== "offer", tight = shop || n > 5, log = r && r.screen !== "quit" ? r.log : story();
  return page(roomBack(), arena(tight && !shop && log.join(" ")), tight ? null : lines(44, 13, log), choices(rows, n > 2 ? ((shop ? 304 : tight ? 282 : 260) - 6 + plus(0.38)) / n - 8 : 76 + plus(0.1)), n > 2 ? null : rest());
}
const book = (name, sub, to, o) => ({ name, sub, action: "book", args: { to }, ...o });
function placeChoices() {
  if (!r) return s.view === "reset" ? [{ name: "Yes, reset", sub: "Cannot be undone", action: "wipe", warn: true }, book("Keep my save", "Go back", "settings", { main: true })]
    : [{ name: "Difficulty", sub: RULE.difficulty[s.hard].name + " now", action: "tune", icon: "sliders-horizontal" }, { name: "Fight speed", sub: PACES[pace][0] + " now", action: "pace", icon: "sneaker-move" }, { name: "Save file", sub: "Copy it, or load one", action: "saves", icon: "floppy-disk" }, book("Reset save", "Start over", "reset", { warn: true, icon: "trash" }), book("Back", "To menu", "home", { main: true })];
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
  return page({}, lines(50, 15, ["Realm " + n + ": choose your path", big ? big + " waits at the end!" : r.team.some(m => m.n === "Whimlet") ? D.ui.path[0] : D.ui.path[1]]), r.paths.map((p, i) => { const w = D.twists[p.tw], L = D.realms[p.el], b = p.boss, more = plus(1 / 3), wide = 318, h = (i < 2 ? 160 : 168) + more;
    return row(h, tap({ action: "path", args: { i }, say: cap(p.el) + " realm. " + (w ? w.name + ": " + w.text : "") }, pads(0, 1, i < 2 ? 4 : 12), ZStack({ align: "topLeading", width: wide, height: 152 + more, cornerRadius: 18, background: L.edge, ...border(L.edge, 4) }, pic("scenes/card-" + p.el + ".jpg", wide, 152 + more, { mode: "fill", cornerRadius: 18, label: cap(p.el) }),
      at(196 - more * 0.6, 4, body({ n: b, hp: 1 }, 100 + more * 0.8)), at(12, 12, tag(cap(p.el) + " realm", DARK, { font: 17, height: 26, padding: { horizontal: 12 } })), at(12, 44, tag(big || b, RED, { padding: { horizontal: 12 } })),
      at(8, 98 + more, box(302, 46, PAPER, { cornerRadius: 12 }, line(286, 8, disc(w?.icon ?? EL[p.el].icon, 16, 32, EL[p.el].color), col(244, 1, ink(w?.name ?? "A calm start", 15, "bold", LEFT), soft(w?.text ?? "Beats " + EL[p.el].strong.join(" and "), 13, "semibold", LEFT)))))))); }));
}
