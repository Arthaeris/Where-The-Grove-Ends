// ---------- TEAM, CARD, MOVES, CHARMS
// the leader fell: someone has to step in
const must = () => foe && me.hp <= 0;
const sendKey = (i, m) => ({ name: foe ? "Send in" : i ? "Lead" : "Leads", sub: !i ? "In front" : m.hp <= 0 ? "Worn out" : must() ? "Steps in" : foe ? "Costs a turn" : "Goes first", action: "swap", args: { i }, off: !i || m.hp <= 0, main: true });
const valuesOf = m => { const a = stats(m, boost); return [["Attack", a.atk], ["Defence", a.def], ["Speed", a.spd], ["XP", xpText(m)], ["Bond", bondOf(s, m.n) + "/" + RULE.bondSteps.length]]; };
// how much higher than 102 a tile is
const tall = () => plus(0.22);
// a creature as a tile. o: {on, leads, foot}
const tile = (c, act, pad, { on, leads, foot }) => tap({ ...act, say: tell(c) + (leads ? ", leads" : "") + (on ? ", chosen" : "") }, pad, VStack({ align: "leading", spacing: 3, padding: { horizontal: 7 }, width: 155, height: 102 + tall(), cornerRadius: 15, background: on ? PAPER : CREAM, ...border(on ? RED : look.edge, on ? 3 : 2) },
  box(141, 53 + tall(), EL[elOf(c)].color, { cornerRadius: 10 }, small(c, 52 + tall()), leads ? ZStack({ frameAlign: "topLeading", width: 133, height: 45 + tall() }, disc("crown", 13, 22, GOLD, { label: "Leader" })) : null), line(141, 4, ink(c.n, 15, "bold", LEFT), level(c)), foot ?? hpBar(c, 141)));
const teamTiles = sel => [0, 2, 4].map(y => row(110 + tall(), [y, y + 1].map((i, k) => (r.team[i] ? tile(r.team[i], { action: "pick", args: { i } }, pads(k, 2), { on: i === sel, leads: !i }) : idle("Free place " + (i + 1), 0, box(155, 102 + tall(), "#FFFFFF1F", {}, t("Free place", 15, "semibold")), { padding: pads(k, 2) })))));
const chosen = () => Math.max(0, Math.min(r.look ?? 0, r.team.length - 1));
// the team is full and a guest wants to join: who makes room?
function fullPage() {
  const sel = chosen(), m = r.team[sel], g = r.guest, cells = (l, first, look2) => line(226, 0, l.map((v, k) => ink(v, 13, k ? "bold" : "semibold", { ...(k ? { width: 32 } : LEFT), ...look2(v, k) }))), vals = x => { const a = stats(x, r); return [a.hp, a.atk, a.def, a.spd]; }, old = vals(m);
  return pageOn([sheet(10, 392 + 3 * tall(), 322, 152 + X - 3 * tall())], lines(50, 15, [g.n + " wants to join.", "Your team is full. Who makes room?"]), teamTiles(sel),
    idle(tell(g), 0, HStack({ spacing: 8 }, box(64, 74, EL[elOf(g)].color, { cornerRadius: 10 }, small(g, 60)), col(226, 1, cells(["Lv " + g.lv + ", new", "HP", "Atk", "Def", "Spd"], 0, () => SOFT), cells([g.n, ...vals(g)], 1, (v, k) => (k && v > old[k - 1] ? { color: GREEN } : {})), cells([m.n, ...old], 2, () => ({})), soft(g.mv.map(x => moveOf(x).name).join(", "), 13, "semibold", { ...LEFT, lineLimit: 2 }))), { padding: { top: 6 } }),
    footer([{ name: "Send home", sub: g.n, action: "trade", args: {} }, { name: "Swap in", sub: "for " + m.n, action: "trade", args: { i: sel }, main: true }], 44, 12, 6));
}
function teamPage() {
  const sel = chosen(), m = r.team[sel], known = m.mv.map(moveOf), root = id => ({ name: ITEMS[id].name, sub: r.bag[id] + " left", action: "wake", args: { i: sel, id }, off: !r.bag[id] });
  return pageOn([sheet(10, 392 + 3 * tall(), 322, 152 + X - 3 * tall())], lines(50, 15, must() ? ["Who steps in?", me.n + " is worn out"] : ["Your team", m.n + " is chosen"], must() ? null : r.from), teamTiles(sel),
    idle(valuesOf(m).map(x => x.join(" ")).join(", "), 52, line(306, 0, valuesOf(m).map(([a, b]) => VStack({ spacing: 1, width: 61.2 }, soft(a, 13, "semibold"), ink(b, 15, "bold")))), { padding: { top: 6 } }),
    idle("Moves: " + known.map(x => x.name).join(", "), 0, VStack({ spacing: 4 }, [0, 2].map(y => HStack({ spacing: 6 }, [y, y + 1].map(k => { const mv = known[k]; return HStack({ spacing: 5, padding: { horizontal: 8 }, width: 148, height: 22, cornerRadius: 8, background: mv ? EL[mv.el].color : "#E9DDC0" }, mv ? icon(EL[mv.el].icon, 14) : null, ink(mv ? mv.name : "Free", 13, "bold", LEFT), mv ? ink(mv.p > 1 ? mv.p : "", 13, "bold") : null); }))))),
    footer([{ name: "Card", sub: "And moves", action: "card", args: { i: sel } }, ...(m.hp > 0 ? [sendKey(sel, m)] : [root("wake"), root("dawn")])], 40, 10, 6));
}
// 2 elements with a word over them
const tags = (name, l) => col(142, 3, soft(name, 13, "bold", LEFT), line(142, 4, l.map(e => line(69, 4, disc(EL[e].icon, 13, 23, EL[e].color), ink(cap(e), 13, "bold", LEFT)))));
const cardBack = el => [sheet(12, 10, 318, 476 + X, el.color, null, 20), sheet(20, 18, 302, 460 + X, PAPER, null, 13)];
const picture = (el, m, w, h, d, y) => ZStack({ align: "top", width: w, height: h, cornerRadius: 14, background: look.edge, ...border(look.edge, 4) }, pic("scenes/card-" + el + ".jpg", w, h, { mode: "fill", cornerRadius: 14 }), window.Stage ? [Stage.group(w, h, [{ n: m.n, key: m.n, x: (w - d) / 2, y, size: d, yaw: 0.5, down: m.hp <= 0 }]), Stage.grip(w, h)] : ZStack({ padding: { top: y } }, body(m, d)));
const cardTop = (m, text, o) => idle(m.n + ", " + text, 46, line(278, 6, ink(m.n, 20, "bold", { layoutPriority: 1 }), icon(EL[elOf(m)].icon, 17, SOFT), soft(text, 15, "bold", { ...WIDE, ...RIGHT, ...o })), { padding: { top: 8 } });
const valueRow = (name, share, tone, n) => line(278, 8, soft(name, 13, "bold", { width: 58, frameAlign: "leading" }), bar(share, 1, 156, 11, tone), ink(n, 15, "bold", { width: 48, ...RIGHT }));
// a trading card with 2 sides
function cardPage() {
  const i = chosen(), m = r.team[i], el = EL[elOf(m)], known = [0, 1, 2, 3].map(k => m.mv[k] && moveOf(m.mv[k])), a = stats(m, boost), full = m.lv * 2.2 + 8, low = { padding: { bottom: 10 } }, share = [a.atk / full, a.def / full, a.spd / full, m.xp / need(m), bondOf(s, m.n) / RULE.bondSteps.length];
  const moves = idle("Moves: " + known.filter(Boolean).map(v => v.name + ", " + v.text).join(", "), 0, VStack({ spacing: 5 }, known.map(v => HStack({ spacing: 8, padding: { horizontal: 10 }, width: 282, height: 38 + plus(0.055), cornerRadius: 11, background: v ? EL[v.el].color : "#EFE3C6" }, v ? [icon(EL[v.el].icon, 20), col(190, 0, ink(v.name, 15, "bold", LEFT), ink(v.text, 13, "semibold", LEFT)), ink(v.p > 1 ? v.p : "", 20, "bold", { width: 34, ...RIGHT })] : soft("Free place for a move", 13, "semibold")))), low);
  const front = () => [idle("Picture", 214 + plus(0.75), picture(r.el, m, 282, 210 + plus(0.75), 168 + plus(0.6), 7 + plus(0.1))), idle("Health " + hpText(m), 32, hpBar(m, 278, true)), moves];
  const back = () => [idle("Strong against " + beats(m).join(" and ") + ". Weak to " + fears(m).join(" and ") + ". " + growth(m), 226 + plus(0.4), line(278, 10, picture(r.el, m, 126, 214 + plus(0.4), 116, 50 + plus(0.2)), col(142, 8, hpBar(m, 142), tags("Beats", beats(m)), tags("Fears", fears(m)), soft("Next form", 13, "bold", LEFT), ink(growth(m), 13, "bold", { ...LEFT, lineLimit: 2 })))),
    idle("Values", 0, VStack({ spacing: 14 + plus(0.08) }, valuesOf(m).map(([name, n], k) => valueRow(name, share[k], D.ui.tones[k], n))), low)];
  return pageOn(cardBack(el), cardTop(m, "Level " + m.lv), r.flip ? back() : front(), footer([{ name: "Back", sub: "To team", action: "close" }, { name: "Turn", sub: r.flip ? "To front" : "Values", action: "flip" }, ...(foe ? [] : [{ name: "Moves", sub: known.length < 4 ? "Change" : "Of " + allMoves(m).length, action: "moves" }]), sendKey(i, m)], 44, 8));
}
const allMoves = m => known(m);
// the 4 moves in use, and all others that it knows: tap one above, then the one that takes its place
function movesPage() {
  const m = r.team[chosen()], keep = me, slot = Math.min(r.slot ?? 0, Math.max(0, m.mv.length - 1)), others = known(m).filter(id => !m.mv.includes(id)).slice(-8); me = m;
  const top = moveTiles(i => ({ action: "slot", args: { i }, on: i === slot })), h = 50; me = keep;
  return pageOn([sheet(10, 244 + plus(0.26), 322, 300 + plus(0.74))], lines(50, 15, [m.n + ": moves in use", D.ui.moves[0]], "member"), top, idle("Others that it knows", 34, soft(others.length ? "It also knows" : D.ui.free, 15, "bold"), { padding: { top: 8 } }),
    [0, 2, 4, 6].map(y => row(h + 8 + plus(0.12), [y, y + 1].map((i, k) => { const id = others[i], mv = id && moveOf(id); return mv ? tap({ name: mv.name, sub: mv.text, action: "teach", args: { id } }, pads(k, 2, 4, 6), HStack({ spacing: 6, padding: { horizontal: 8 }, width: 149, height: h, cornerRadius: 11, background: EL[mv.el].color }, col(133, 1, line(133, 5, icon(EL[mv.el].icon, 16), ink(mv.name, 15, "bold", LEFT), mv.p > 1 ? ink(mv.p, 15, "bold", { fixedSize: true }) : null), ink(mv.text, 13, "semibold", LEFT)))) : idle("Table", h + 8); }))), rest());
}
// all charms of the run, the rarest first, and below what the chosen one does
function charmsPage() {
  const kinds = [...new Set(r.charms)].sort((a, b) => CHARMS[b].rare - CHARMS[a].rare), n = id => have(r, id), id = kinds.includes(r.read) ? r.read : kinds[0], c = CHARMS[id], wide = 326 / 8, rows = Math.max(4 + Math.floor(X / 60), Math.ceil(kinds.length / 8)), high = rows * 42;
  const ring = (x, d, on) => ZStack({ width: d, height: d }, disc(CHARMS[x].icon, d * 0.5, d, rarity(x).color, on ? border(RED, 3) : {}), n(x) > 1 ? t(n(x), 13, "bold", { ...WHITE, width: 16, height: 16, clip: "circle", background: BROWN, offset: { x: d * 0.36, y: d * 0.36 } }) : null);
  return pageOn([sheet(5, 58, 332, high + 8), sheet(5, 74 + high, 332, 470 - high + X, CREAM, RED)], lines(54, 15, ["Your charms: " + r.charms.length, kinds.length + " of " + Object.keys(CHARMS).length + " kinds. Doubles raise their level"], "map"),
    Array.from({ length: rows }, (_, y) => row(42, [0, 1, 2, 3, 4, 5, 6, 7].map(j => { const x = kinds[y * 8 + j], side = j % 7 ? 0 : EX, spot = { width: wide + side, height: 42, padding: { leading: j ? 0 : side, trailing: j ? side : 0 } }; return x ? tap({ action: "read", args: { id: x }, say: CHARMS[x].name + ", " + charmText(CHARMS[x], n(x)) + (x === id ? ", chosen" : "") }, 0, ZStack({ ...spot }, ring(x, 35, x === id))) : idle("Table", 42, null, spot); }))),
    idle(c ? c.name + ", " + charmText(c, n(id)) : "No charms yet", 0, HStack({ spacing: 14, width: 290 }, c ? ring(id, 60) : icon("star", 40, { color: RED }), VStack({ align: "leading", spacing: 5, ...LEFT }, ink(c ? c.name + " " + roman(n(id)) : "No charms yet", 20, "bold", LEFT), soft(c ? charmText(c, n(id)) + (c.more ? ". " + c.more : "") : D.ui.none, 15, "semibold", { ...LEFT, lineLimit: 3 }), c ? tag(rarityOf(c).name + ", " + (n(id) < most(c) ? "level " + n(id) + " of " + most(c) : "highest level"), BROWN) : null)), { padding: { top: 16 } }));
}
