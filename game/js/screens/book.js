// ---------- THE CREATURE BOOK: elements, all creatures of one, and the page of one creature
const kinOf = el => { const l = D.sheets?.[el] ?? []; return [...l, ...Object.keys(KIND).filter(n => KIND[n].el === el && !l.includes(n))]; };
function bookPage() {
  const all = Object.keys(KIND);
  return pageOn([sheet(10, 58, 322, 486 + X)], lines(50, 15, ["Creature book", s.dex.length + " of " + all.length + " creatures found"], "home"), [0, 4, 8, 12].map(k => { const l = ELS.slice(k, k + 4), low = k === 12 ? 8 : 0; return row(120 + low + plus(0.25), l.map((e, i) => { const of = all.filter(x => KIND[x].el === e).length, n = s.dex.filter(x => KIND[x].el === e).length;
    return tap({ action: "book", args: { to: "kin", at: e }, say: cap(e) + ", " + n + " of " + of }, pads(i, 4, 4 + low, 11), VStack({ spacing: 3, width: 68, height: 112 + plus(0.25), cornerRadius: 12, background: EL[e].color, ...border(n ? DARK : "#D9C59B") }, icon(EL[e].icon, 24), ink(cap(e), 13, "bold"), ink(n + "/" + of, 13, "semibold"))); }), l.length < 4 ? idle("Table", 120 + low + plus(0.25)) : null); }));
}
// all creatures of an element, 3 in a row. Those not found yet are only shadows
function kinPage() {
  const l = kinOf(s.at), found = l.filter(n => s.dex.includes(n)).length, h = (488 + X) / 5;
  return pageOn([sheet(6, 54, 330, 494 + X)], lines(50, 15, [cap(s.at), found + " of " + l.length + " found"], "book"),
    [0, 3, 6, 9, 12].map(y => row(h, { padding: { horizontal: EX } }, [y, y + 1, y + 2].map(i => { const n = l[i], own = s.dex.includes(n);
      return !n ? idle("Table", h) : tap({ action: "book", args: { to: "entry", see: n }, say: n + (own ? ", found" : ", not found yet") }, { horizontal: 3, vertical: 2 }, VStack({ spacing: 1, width: 102, height: h - 4 }, ZStack({ width: 102, height: h - 22, cornerRadius: 12, frameAlign: "topTrailing", background: own ? EL[s.at].color : "#E9DDC0" }, small({ n, hp: 1 }, h - 24, own ? null : "shadow"), own ? ZStack({ padding: 4 }, disc("check", 11, 18, GREEN, { color: "#FFFFFF", style: "bold" })) : null), (own ? ink : soft)(n, 13, "bold", { maxWidth: 100 }))); }))));
}
function entryPage() {
  const n = s.see, k = KIND[n], el = EL[k.el], own = s.dex.includes(n), b = baseOf(n).map(Math.round), l = kinOf(k.el), next = l[(l.indexOf(n) + 1) % l.length], m = { n, hp: 1 }, first = firstForm(n), up = KIND[first].next, ready = canLead(s, n), beat = s.beat[n] ?? 0;
  // Whimlet has 13 second forms: too many for one row
  const chain = first === "Whimlet" ? (n === first ? [] : [first, n]) : up.length ? [...new Set([first, ...up, ...up.flatMap(x => KIND[x].next)])].slice(0, 4) : [], w = 302 / (chain.length || 1), tale = X > 50 && TALES[n]?.about, room = X - (tale ? 66 : 0), high = (chain.length ? 142 : 206) + room * 0.8;
  return pageOn(cardBack(el), cardTop(m, own ? "Found" : "Not found yet", { font: 13, ...(own ? { color: GREEN } : {}) }), idle("Picture", high + 4, picture(k.el, m, 282, high, high - 16, 6)), tale ? idle("Story", 66, soft(tale, 13, "semibold", { width: 280, lineLimit: 4 })) : null,
    idle("Base values: health " + b[0] + ", attack " + b[1] + ", defence " + b[2] + ", speed " + b[3], 112, VStack({ spacing: 2 }, HStack({ spacing: 0, width: 278, height: 20 }, t("Base stats", 15, "bold", { color: RED, ...LEFT }), soft("Total " + b.reduce((x, y) => x + y), 13, "bold", { fixedSize: true })), D.ui.stats.map(([name, , tone], i) => HStack({ height: 20 }, valueRow(name, b[i] / 105, tone, b[i]))))),
    idle("Beats " + beats(m).join(" and ") + ", fears " + fears(m).join(" and "), 0, line(284, 0, tags("Beats", beats(m)), tags("Fears", fears(m)))),
    idle(growth(m), 22, line(278, 0, soft(chain.length ? "Evolution" : growth(m), 13, "bold", LEFT), chain.length || n === "Whimlet" ? soft(n === "Whimlet" ? up.length + " forms, by realm" : growth(m), 13, "bold", { fixedSize: true }) : null)),
    chain.length ? row(92, chain.map((x, i) => { const end = 12 + EX, spot = { leading: i ? 0 : end, trailing: i < chain.length - 1 ? 0 : end, bottom: 18 }; return tap({ action: "book", args: { to: "entry", see: x, at: KIND[x].el }, say: x + (x === n ? ", shown" : "") }, spot, VStack({ spacing: 0, width: w, height: 74 }, box(Math.min(w - 6, 80), 56, x === n ? "#F2D9A8" : "#EFE3C6", { cornerRadius: 10, ...(x === n ? border(RED) : {}) }, small({ n: x, hp: 1 }, 52)), ink(x, 13, "bold", { maxWidth: w - 4 }))); })) : idle("Table", 24),
    footer([{ name: "Back", sub: "To " + k.el, action: "book", args: { to: "kin", at: k.el } }, { name: "Next", sub: next, action: "book", args: { to: "entry", see: next } }, { name: s.lead === n ? "Starter" : "Start with", sub: s.lead === n ? "Is chosen" : ready ? "Next run" : k.legend ? "Beaten " + beat + " of " + RULE.legendWins : "Not found yet", action: "lead", args: { n }, off: !ready || s.lead === n, main: true }], 44, 8));
}
