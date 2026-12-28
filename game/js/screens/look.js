// ---------- LOOK: a game on a wooden table. Measures are those of a page 342 wide; EX is what a wider iPhone has more at each side
const DARK = "#3A2415", BROWN = "#6B4A33", RED = "#A8392B", CREAM = "#F6E7C6", PAPER = "#FBF1DA", SAND = "#E9CF9C", GOLD = "#F2C35A", GREEN = "#22703A", DIM = "#DCCBA6";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, WIDE = { maxWidth: "infinity" }, LEFT = { ...WIDE, frameAlign: "leading" }, RIGHT = { frameAlign: "trailing" }, INK = { color: DARK }, SOFT = { color: BROWN }, WHITE = { color: "#FFFFFF" }, ROLL = { contentTransition: "numericText" };
// set by render(). boost: the run, or between runs what stands for it: the charms and camp upgrades that stats() needs for the player. scene: the element whose wood and arena are shown
let s, r, me, foe, boost, scene, look, place;
// the page (set by size() in main.js): W x H fill the whole window, about 342 wide on a phone. ST and SB: what the notch and the home bar take at the top and the bottom.
// X: how much higher the page is than the 554 points that the screens need at least. Each screen shares it out: plus(0.5) is half of it
let W = 342, H = 554, EX = 0, ST = 0, SB = 0, X = 0;
const plus = share => X * share;
// a text of 1 line. It shrinks if it is too long, and never ends in dots
const t = (x, size, weight = "regular", o = {}) => Text(String(x), { font: size, weight, color: look.ink, lineLimit: 1, minScale: 0.55, ...o });
const ink = (x, size, weight, o) => t(x, size, weight, { ...INK, ...o }), soft = (x, size, weight, o) => t(x, size, weight, { ...SOFT, ...o });
const pic = (path, w, h, o = {}) => Image("art/" + path, { mode: "fit", media: true, width: w, height: h, ...o }), icon = (name, size, o = {}) => Icon(name, { font: size, style: "fill", ...INK, ...o });
const disc = (name, size, d, fill, o = {}) => icon(name, size, { width: d, height: d, clip: "circle", background: fill, ...o });
// creatures look left. The set in cutouts-right looks the other way, cutouts-back is seen from behind (the player's side of a fight), cutouts-small has small pictures
const body = (m, d, set = "cutouts") => pic(set + "/" + m.n.toLowerCase() + ".png", d, d, { opacity: m.hp > 0 ? 1 : 0.35, label: m.n }), small = (m, d, look) => pic("cutouts-small/" + m.n.toLowerCase() + ".png", d, d, { opacity: m.hp > 0 ? 1 : 0.35, look });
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
const bar = (n, max, w, h, fill, back = "#E3D3B0", glide) => { const f = Math.max(0, Math.min(1, n / max)); return ZStack({ frameAlign: "leading", width: w, height: h, clip: "capsule", background: back }, Rectangle({ fill, width: w * f, height: h, hidden: n <= 0, glide })); };
const maxHp = m => stats(m, m === foe ? null : boost).hp, hpText = m => Math.ceil(m.hp) + "/" + maxHp(m);
const hpBar = (m, w, big) => { const max = maxHp(m), f = m.hp / max, x = hpText(m), size = x.length > 7 ? 76 : x.length > 6 ? 60 : 52; return line(w, 5, bar(m.hp, max, w - size - 5, big ? 13 : 12, f > 0.5 ? "#2C8542" : f > 0.25 ? "#B36B00" : "#C8323A", "#33241B", foe && (m === foe ? "foe" + foe.n + foe.v : m === me ? "me" + me.n : null)), ink(x, big ? 15 : 13, "bold", { width: size, ...RIGHT, ...ROLL })); };
const xpText = m => m.xp + "/" + need(m), level = m => soft("Lv " + m.lv, 13, "semibold", { fixedSize: true }), tell = m => m.n + ", level " + m.lv + ", health " + Math.ceil(m.hp) + " of " + maxHp(m) + (m.st ? ", " + m.st : "");
const beats = m => EL[elOf(m)].strong, fears = m => ELS.filter(e => EL[e].strong.includes(elOf(m))), growth = m => { const k = KIND[m.n], l = D.legendTraits[m.n]; return k.next.length ? "Evolves at level " + RULE.evolveAt[k.stage - 1] : l ? l.name + ": " + l.text : "Fully grown"; };
// the chance to hit. In a fight with what charms add: 85+12%
const hits = (mv, m) => { const h = Math.round(mv.h * (m ? stage(m, "aim") : 1) * 100), add = m ? Math.round(boon(m, boost, "aim") * 100) : 0; return mv.h > 1 ? "Sure" : h < 100 && add ? h + "+" + add + "%" : Math.min(100, h) + "%"; }, marks = m => Object.entries(m.g ?? {}).filter(([, v]) => v).map(([k, v]) => cap(k) + (v > 0 ? "+" : "") + v).join(" ");
// a sheet of paper or a card behind the controls
const sheet = (x, y, w, h, fill = PAPER, edge = look.edge, round = 16) => at(x + EX, y, ZStack({ width: w, height: h, cornerRadius: round, background: fill, ...(edge ? border(edge) : {}) }));
// tone: a color like that of the picture that covers the wood, as iOS changes a text that does not stand out from them
// a screen: wood, then what lies behind, then the rows, which fill 538 points
// back: {node, wood: false if it covers all, tone, flush: true if the first row starts at the very top, behind the notch}
const page = (back, ...rows) => ZStack({ containerBackground: back.tone ?? { linear: [look.woodTop, look.woodBottom] }, color: look.ink, align: "topLeading", width: W, height: H }, back.wood === false ? null : pic("scenes/wood-" + scene + ".jpg", W, H, { mode: "fill" }), back.node, back.more, VStack({ spacing: 0, frameAlign: "top", padding: { horizontal: 8, top: back.flush ? 0 : 8 + ST, bottom: 8 + SB }, ...FULL }, rows));
const pageOn = (sheets, ...rows) => page({ node: at(0, ST, ZStack({ align: "topLeading" }, sheets)) }, ...rows);
// a page on which everything is put at its place: free(tone, at(x, y, node), ...)
const free = (tone, ...kids) => ZStack({ background: tone, color: look.ink, align: "topLeading", width: W, height: H }, kids);
// living creatures on a clear ground, or still pictures until the stage is there, or while it still shows a portal that closes. list: {n, x, y, size, yaw}
const living = (w, h, list) => (window.Stage && Stage.moving !== "close" ? Stage.group(w, h, list) : ZStack({ align: "topLeading", width: w, height: h }, list.map(o => at(o.x, o.y, body({ n: o.n, hp: 1 }, o.size, "cutouts-right")))));
const cornerKey = (c, name) => Button({ action: c.action, args: c.args, label: c.name }, HStack({ width: 54 + EX, maxHeight: "infinity", padding: { leading: 8, trailing: 12 + EX } }, icon(name, 18, { style: name === "caret-left" ? "bold" : "fill", width: 34, height: 34, background: CREAM, cornerRadius: 12 })));
// 2 lines of text, with a back button if there is a screen to go back to
const lines = (h, size, l, to) => row(h, idle(l.filter(Boolean).join(" ") || "Story", 0, col(to ? 260 : 302, size > 13 ? 6 : 4, [0, 1].map(i => t(l[i] ?? "", size, i && size > 13 ? "semibold" : "bold", LEFT))), { ...FULL, frameAlign: "leading", padding: { leading: 12 + EX } }), to ? cornerKey({ name: "Back", action: "back", args: { to } }, "caret-left") : null);
const face = c => (c.off ? { color: look.ink } : c.main ? WHITE : INK), shell = (c, w, h, round = 14) => ({ width: w, height: h, cornerRadius: round, background: c.off ? "#FFFFFF24" : c.main ? RED : c.fill ?? CREAM, ...(c.off ? {} : border(c.main ? CREAM : c.warn ? RED : look.edge)) });
// big buttons with a name and a text below it, in rows. 2 in a row have room for 2 lines of text if they are high enough. c: {name, sub, icon, tag, fill, action, args, off, main, warn}
const choices = (rows, h) => rows.map((l, y) => row(h + (y < rows.length - 1 ? 8 : 12), l.map((c, i) => { const w = 318 / l.length - 8, f = face(c), wide = w - 16, more = l.length > 1 && h > 48;
  return tap(c, pads(i, l.length, y < rows.length - 1 ? 4 : 8, 4), VStack({ spacing: h > 50 ? 2 : 0, ...shell(c, w, h) }, HStack({ spacing: 5, maxWidth: wide }, c.icon && (rows[0][1] == null || c.name.length < 14) ? icon(c.icon, 15, f) : null, t(c.name, l.length > 1 || h < 40 ? 15 : 17, "bold", f), c.tag ? tag(c.tag, c.off ? "#00000040" : BROWN) : null), t(c.sub, more || h < 40 ? 12 : 13, "regular", { ...f, maxWidth: wide, lineLimit: more ? 2 : 1, textAlign: "center" }))); })));
// smaller buttons at the foot of a card
const footer = (l, h, low, side = 0) => row(h + 4 + low, l.map((c, i) => { const f = c.off ? SOFT : c.main ? WHITE : INK, w = (326 - side * 2) / l.length - 8; return tap(c, pads(i, l.length, low, side), VStack({ spacing: 0, ...shell(c, w, h, 13), ...(c.off ? { background: DIM } : {}) }, c.ic ? icon(c.ic, 20, { ...f, style: "bold" }) : t(c.name, 15, "bold", { ...f, maxWidth: w - 8 }), c.sub ? t(c.sub, 13, "regular", { ...f, maxWidth: w - 8 }) : null)); }));
