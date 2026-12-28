// ---------- THE MAP: the picture shows the rooms, each in a cell of 60.5 x 57. What is known of a room stands on it
const put = (x, y, node) => Group({ offset: { x, y } }, node);
// the label at the foot of a portal
const sign = (name, fill, n) => put(n === "" ? 19 : 8, 35, HStack({ spacing: 3, width: n === "" ? 23 : 45, height: 18, cornerRadius: 9, background: fill, ...border(DARK, 1.5) }, icon(name, 11), n === "" ? null : ink(n, 13, "bold")));
// each room is a portal that stands on its stump. Its color tells what waits behind it
const GLOW = { chest: "#FFC83A", shop: "#FF8A3C", grove: "#59D67A", event: "#A67CFF", elite: "#FFB020", legend: "#FFD23A" };
const glowOf = x => (x.k === "legend" || !misty(x) ? GLOW[x.k] ?? (x.m ? EL[elOf(x.m)].color : "#A67CFF") : "#9FB8D0");
const portalAt = c => ({ x: 8 + (c % COLS ? 11.75 + EX : 11.75 + EX) + (c % COLS) * 60.5 + 30.25, y: ST + 63 + Math.floor(c / COLS) * 57 + 17 });
const portalState = (x, open) => (x.c === r.pos ? "done" : open.includes(x) ? (x.d && x.m ? "again" : misty(x) || x.k === "event" ? "veiled" : "open") : x.d ? "done" : "asleep");
// Thick Mist hides a room in reach until you were in it, but never the way out
const misty = x => D.twists[r.twist]?.mist && !x.s && !x.d && x.k !== "legend";
// a plain ring, where the living portals cannot be drawn
const still = color => put(12, -4, Ellipse({ fill: DARK, stroke: color, lineWidth: 4, width: 37, height: 44 }));
// open: the rooms in reach. shown: those of them that get a picture
function mapCell(c, open, shown) {
  const x = roomAt(r, c), col = c % COLS, side = [0, COLS - 1].includes(col) ? 11.75 + EX : 0, size = { width: 60.5, height: 57 }, spot = { width: 60.5 + side, height: 57, padding: { leading: col ? 0 : side, trailing: col ? side : 0 } };
  const no = (label, ...kids) => idle(label, 57, ZStack({ ...size }, kids), spot);
  if (!x) return no("Nothing here");
  if (c === r.pos) return no("You are here", put(0, -7, small(me, 52)));
  if (!open.includes(x)) return x.d ? no("Done", put(0, 9, disc("check", 13, 22, { color: CREAM, opacity: 0.8 }, { style: "bold", label: "Done" }))) : no("Unknown room", window.Portals ? null : still("#8A93A8"));
  const kind = D.rooms[x.k], e = x.m && EL[elOf(x.m)], name = kind?.name ?? cap(elOf(x.m)), mist = misty(x), c2 = { action: "go", args: { c }, say: (mist ? "Hidden room" : name) + (mist ? "" : x.d ? ", rematch" : x.m ? ", " + x.m.n + ", level " + x.m.lv : "") + ", row " + (Math.floor(c / COLS) + 1) + ", column " + (col + 1) }, mark = mist ? sign("question", SAND, "") : x.m ? sign(kind?.icon ?? e.icon, kind ? "#F4C540" : e.color, x.m.lv) : sign(kind.icon, CREAM, "");
  const inner = x.d && x.m ? put(19, 14, disc("sword", 13, 22, CREAM, border(BROWN))) : mist || x.k === "event" ? put(19, 2, t("?", 23, "bold", { ...WHITE, width: 22, height: 30 })) : x.m ? [put(13, 1, small(x.m, 34)), mark] : [put(15, 2, pic("props/" + x.k + ".png", 31, 31, { label: name })), mark];
  return tap(c2, 0, ZStack({ ...spot }, ZStack({ ...size, align: "topLeading", frameAlign: "topLeading" }, window.Portals ? null : still(glowOf(x)), inner)));
}
function mapPage() {
  window.Stage?.soon([...r.team, ...doors(r).map(x => x.m)].filter(Boolean).map(m => m.n)); // so that they are ready when a fight starts
  const done = r.rooms.length - left(r), half = 163 + EX, open = doors(r), shown = open.filter(x => x.k !== "event" && !(x.d && x.m) && !misty(x)).sort((a, b) => !!b.m - !!a.m);
  const tile = (name, n, ic, fill, i, of, top, c) => { const w = 163 / of - 8 + (of < 3 ? 0 : 0.3), pad = { top: top ? 25 : 4, bottom: 4, leading: 4, trailing: i === of - 1 ? 4 + EX : 4 }, few = of < 3, long = String(n).length > 3, d = disc(ic, few && !long ? 19 : 15, few && !long ? 32 : 25, fill), node = VStack({ spacing: few ? 6 : 2, width: w, height: 72 + plus(0.3), cornerRadius: 14, background: c?.off ? "#D9C59B" : CREAM, ...border(look.edge) }, few ? HStack({ spacing: long ? 3 : 5, maxWidth: w - 8 }, d, ink(n, long ? 15 : 20, "bold", ROLL)) : [d, ink(n, 15, "bold", ROLL)], soft(name, 13, "bold", { maxWidth: w - 6 })); return c && !c.off ? tap({ ...c, say: name + ", " + n }, pad, node) : idle(name + ", " + n, 0, node, { padding: pad }); };
  return page({ wood: false, node: at(0, ST, pic("maps/" + r.el + "-" + (r.lay ?? 0) + ".jpg", W, 358, { mode: "fill" })), more: window.Portals && at(0, 0, Portals.map(W, ST + 310, r.el + r.realm, r.el, r.rooms.filter(x => x.k !== "start").map(x => ({ c: x.c, ...portalAt(x.c), state: portalState(x, open), color: open.includes(x) || x.d ? glowOf(x) : "#93A2BC" })))) },
    row(55, idle(place[0] + ". " + (r.log[0] ?? ""), 0, col(146, 0, t(place[0], 20, "bold", LEFT), t(r.log.filter(Boolean).slice(0, 1).join(" "), 13, "semibold", LEFT)), { frameAlign: "topLeading", padding: { leading: 12 + EX, top: 2 } }), idle(done + " of " + r.rooms.length + " rooms done", 0, VStack({ align: "trailing", spacing: 5, width: 79 }, t(done + "/" + r.rooms.length + " rooms", 13, "bold"), bar(done, r.rooms.length, 79, 11, GOLD, "#33241B")), { width: 81, frameAlign: "topTrailing", padding: { top: 9 } }), cornerKey({ name: "End run", action: "quit" }, "sign-out")),
    [0, 1, 2, 3].map(y => row(57, [0, 1, 2, 3, 4].map(x => mapCell(y * COLS + x, open, shown)))),
    row(255 + X, Button({ action: "view", args: { to: "member", i: 0 }, label: tell(me) + ", leads. See its card" }, ZStack({ width: half, maxHeight: "infinity", padding: { leading: 2 + EX, trailing: 3, top: 21, bottom: 8 } }, box(158, 226 + X, PAPER, { cornerRadius: 16, ...border(look.edge) }, col(138, 7, box(138, 98 + X, EL[elOf(me)].color, { cornerRadius: 10 }, living(138, 98 + X, [{ n: me.n, x: 69 - Math.min(134, 92 + X) / 2, y: 98 + X - Math.min(134, 92 + X) - plus(0.12), size: Math.min(134, 92 + X), yaw: 0.45 }])), line(138, 4, ink(me.n, 15, "bold", LEFT), level(me)), hpBar(me, 138), line(138, 6, soft("XP", 13, "bold", { width: 20 }), bar(me.xp, need(me), 60, 11, "#7A5FC0"), ink(xpText(me), 13, "bold", { width: 46, ...RIGHT })), ink("Beats " + beats(me).join(", "), 13, "semibold", LEFT))))),
      VStack({ spacing: 0, width: half, height: 255 + X }, row(101 + plus(0.3), tile("Berry", r.bag.berry, "cherries", "#F2A0A0", 0, 3, true, itemKey("berry")), tile("Honey", r.bag.honey, "drop", GOLD, 1, 3, true), tile("Roots", r.bag.wake + r.bag.dawn, "carrot", "#C9E3A0", 2, 3, true, { action: "view", args: { to: "team" } })), row(80 + plus(0.3), tile("Coins", r.coins, "coin", "#F9C08A", 0, 2), tile("Charms", r.charms.length, "crown", "#CBBCF7", 1, 2, false, { action: "view", args: { to: "charms" } })),
        Button({ action: "view", args: { to: "team" }, label: "Team, " + place[2] }, ZStack({ ...FULL, padding: { leading: 4, trailing: 4 + EX, top: 4, bottom: 8 } }, HStack({ spacing: 12, ...FULL, cornerRadius: 16, background: RED, ...border(CREAM) }, icon("paw-print", 28, WHITE), VStack({ align: "leading", spacing: 0 }, t("Team", 17, "bold", WHITE), t(place[2], 13, "semibold", WHITE))))))));
}
