// MAIN: loads the data and the save, picks the screen, and draws it anew after each tap
const VERSION = "5", state = { save: null, data: null }, board = document.getElementById("stage");
// what lasts in the browser
const storage = { get: (k, or) => { try { return JSON.parse(localStorage.getItem("grove." + k)) ?? or; } catch { return or; } }, set: (k, v) => { try { localStorage.setItem("grove." + k, JSON.stringify(v)); } catch (e) { console.warn("The save could not be stored", e); } } };
// the screen of a run (r.screen) or between runs (s.view). All others are places with choices: placePage
const PAGES = { menu: battlePage, map: mapPage, team: teamPage, member: cardPage, moves: movesPage, charms: charmsPage, forget: forgetPage, full: fullPage, path: pathPage, over: overPage, home: homePage, hero: heroPage, starter: starterPage, bench: benchPage, kit: kitPage, camp: campPage, book: bookPage, kin: kinPage, entry: entryPage };
// sets what the screens read (see look.js), and gives the tree of the screen that is due
function treeOf() {
  s = openSave(state.save); r = s.run;
  scene = r?.el || (["kin", "entry"].includes(s.view) ? s.at : ["hero", "starter", "kit", "bench"].includes(s.view) ? KIND[s.lead].el : "nature"); look = D.realms[scene];
  foe = inFight(r) ? foeOf(r) : null; boost = r ?? { charms: [], up: s.up };
  if (r) me = r.team[0]; else { me = starterOf(s, s.lead); me.hp = stats(me, boost).hp; }
  place = r ? [cap(scene) + " realm " + (r.realm || ""), count(r.coins, "coin"), r.team.length + " of " + RULE.teamSize] : ["Your camp", s.dust + " dust"];
  return (PAGES[r ? r.screen : s.view] ?? placePage)();
}
let last = "", TALES = {}, screen = "", cell = 0;
// from the map into a room and back: the portal of the room grows, or goes back to its place (stage.js), and the map comes nearer, or goes away
const map2room = (e, m, back, o) => e.animate([{ transformOrigin: m.x + "px " + m.y + "px", transform: "none" }, { transformOrigin: m.x + "px " + m.y + "px", transform: moved(m) }], { direction: back ? "reverse" : "normal", fill: "both", easing: "ease-in-out", ...o });
let moving = []; const Stage_moving = () => !!window.Stage?.moving;
const over = () => { moving.forEach(a => a.finish()); moving = []; }, along = () => { moving.forEach(a => a.pause()); Stage.gate.along = t => moving.forEach(a => { a.currentTime = t * 1000; }); };
function enterRoom(old) {
  const page = board.firstElementChild, live = Stage.canvas, rows = [...page.lastElementChild.children], show = (e, from, delay, duration) => e.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], { delay, duration, fill: "backwards", easing: "cubic-bezier(.2,.9,.3,1.15)" });
  old.inert = true; old.classList.add("past"); Object.assign(old.style, { gridArea: "1 / 1", zIndex: live.style.zIndex }); live.before(old); window.Portals?.hide(r.pos);
  moving = [map2room(old, near2(r.pos), false, { duration: 850 }), old.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: 850, fill: "both" }), ...[...rows[0].children].map((e, i) => show(e, i ? "translateY(30px)" : "translateY(-30px)", 960 + i * 60, 300)), ...rows.slice(1).map((e, i) => show(e, "translateY(120px)", 980 + i * 50, 380))];
  Stage.openGate(portalAt(r.pos), () => { old.remove(); over(); }); along();
}
function leaveRoom(c) {
  const page = board.firstElementChild, live = Stage.canvas, veil = document.createElement("div"); veil.className = "veil"; veil.style.background = look.woodBottom; Object.assign(live.style, { position: "absolute", left: 0, top: 0 }); board.append(veil, live); window.Portals?.hide(c);
  const x = roomAt(r, c), gone = !doors(r).includes(x) && x.c !== r.pos || x.d; moving = [map2room(page, near2(c), true, { duration: 650 }), veil.animate([{ opacity: 0.6 }, { opacity: 0 }], { duration: 600, fill: "both" })];
  Stage.closeGate(portalAt(c), gone, () => { over(); window.Portals?.hide(-1); draw(); }); along();
}
// the controls go and the box comes, or the other way around. The plates glide to their new places
let acted = false, still_ = 0; // no taps until the controls stand still, or a finger could hit the wrong one
function turnOver(page, act, stood) {
  const k = board.getBoundingClientRect().width / W || 1, o = { duration: 380 / Math.min(2, rate()), easing: "cubic-bezier(.3,.8,.3,1)", fill: "backwards" }; still_ = performance.now() + o.duration;
  for (const id in stood) { const e = part(id), a = stood[id], b = e?.querySelector("div > div")?.getBoundingClientRect(); if (a && b) e.animate([{ transform: "translateY(" + (a.top - b.top) / k + "px)" }, { transform: "none" }], o); }
  for (const e of act ? [part("box")] : [...page.lastElementChild.children].slice(1)) e?.animate([{ opacity: 0, transform: "translateY(70px)" }, { opacity: 1, transform: "none" }], o);
}
function draw() {
  const now = state.save.run?.screen ?? "", was = screen, enters = window.Stage && was === "map" && ROOMS.includes(now), leaves = window.Stage && now === "map" && ROOMS.includes(was) && Stage.canvas.isConnected, old = board.firstElementChild; screen = now;
  if (enters) Stage.copyOut(); else if (leaves) Stage.gate.way = "close"; else if (!Stage_moving()) window.Portals?.hide(-1);
  used = new Map; if (enters) kept.clear(); const tree = treeOf(), key = r ? r.screen + r.realm : s.view, page = build(tree, "", look.ink);
  const act = acting(), stood = Object.fromEntries(["meplate", "foeplate"].map(id => [id, part(id)?.querySelector("div > div")?.getBoundingClientRect()])), turns = act !== acted && ((act && screen === last.replace(/\d+$/, "")) || (acted && now === "menu")); acted = act; if (!playing) { moments = []; news = []; }
  board.replaceChildren(page); fit(board);
  if (turns) turnOver(page, act, stood);
  if (enters) enterRoom(old); else if (leaves) leaveRoom(cell); if (ROOMS.includes(now)) cell = r.pos;
  if (enters || leaves) { board.classList.remove("in"); last = key; }
  if (key !== last) { board.classList.remove("in"); void board.offsetWidth; board.classList.add("in"); last = key; }
  // what lies around the page and behind the status bar has the color of the top of the screen
  const over = r && !["map", "path", "team", "member", "moves", "charms", "over", "full"].includes(r.screen) ? (["win", "quit"].includes(r.screen) ? "#8bcbe6" : inRoom() ? look.woodTop : window.Stage?.skyOf(r.el) ?? look.woodTop) : !r && s.view === "home" ? "#6fb8e2" : !r && ["settings", "reset"].includes(s.view) ? "#8bcbe6" : !r && s.view === "hero" ? EL[scene].color : look.woodTop;
  document.documentElement.style.background = document.body.style.background = over; document.querySelector("meta[name=theme-color]").content = over;
}
let busy = false;
async function tapped(name, args) { if (busy || !actions[name] || Stage_moving() || performance.now() < still_) return; busy = true; try { if (TURNS.includes(name) && inFight(state.save.run)) await perform(name, args); else { await actions[name]({ state }, args ?? {}); if (name !== "saves") draw(); } } finally { busy = false; } goOn(); }
// a round that was cut off, by closing the game, goes on
const goOn = () => { const run = state.save?.run; if (run?.screen === "menu" && waits(run) && !busy) { still_ = 0; tapped("next"); } };

// who does not want to watch a portal taps the screen
addEventListener("pointerdown", () => { if (Stage_moving()) { Stage.hurry(); } }, true);

// the page fills the window. On a phone it is as wide as the screen; a window that is wide and low shows it in the middle.
// Started from the Home Screen, an iPhone may lay its status bar over the page, and blur it, without telling so. Then the page keeps that strip free
// until a first touch shows where the page really begins on the screen
const app = navigator.standalone === true, STRIP = 60; let shape = "";
let covered = app && storage.get("covered", true);
if (app) addEventListener("touchstart", e => { const q = e.touches[0], gap = q.screenY - q.clientY, now = !(gap > 25); if (now !== covered) { covered = now; storage.set("covered", now); setTimeout(resize, 450); } }, { passive: true });
function size() {
  const w = innerWidth, h = innerHeight, safe = getComputedStyle(document.getElementById("safe")), told = parseFloat(safe.paddingTop) || 0, low = parseFloat(safe.paddingBottom) || 0, top = told ? told + 6 : covered && h > w ? STRIP : 0;
  const f = Math.min(w / 342, (h - top - low) / 554); W = Math.min(w / f, 384); H = h / f; ST = top / f; SB = Math.max(0, low / f - 10); X = H - ST - SB - 554; EX = (W - 342) / 2;
  if (X > 190) { H -= X - 190; X = 190; } // very tall windows
  board.style.width = W + "px"; board.style.height = H + "px"; board.style.transform = "scale(" + f + ")"; board.style.margin = (h - H * f) / 2 + "px 0 0 " + (w - W * f) / 2 + "px"; board.classList.toggle("card", w > W * f + 2);
  const now = [w, h, top, low].join(), other = now !== shape; shape = now; return other;
}
// phones report their size late, and not always with an event
function resize() { if (size() && state.save) draw(); }
for (const e of ["resize", "orientationchange", "pageshow"]) addEventListener(e, resize); visualViewport?.addEventListener("resize", resize); document.addEventListener("visibilitychange", resize); for (const t of [60, 300, 900, 2500]) setTimeout(resize, t); size();

// keys: 1 to 4 for the moves or choices, Enter or Space for the main button, Escape to go back
addEventListener("keydown", e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || document.querySelector("dialog[open]") || (["Enter", " "].includes(e.key) && document.activeElement?.closest?.("#stage button"))) return;
  const all = [...board.querySelectorAll("button")], of = (...names) => all.filter(b => names.includes(b.dataset.action));
  const b = /^[1-9]$/.test(e.key) ? of("move", "take", "deal", "path", "forget", "buy")[e.key - 1] : ["Enter", " "].includes(e.key) ? of("begin", "home", "rematch", "onward")[0] : e.key === "Escape" ? of("back", "close", "leave", "quit")[0] ?? of("book").find(b => /^Back/.test(b.getAttribute("aria-label"))) : null;
  if (b) { e.preventDefault(); b.click(); }
});

(async () => {
  try {
    const a = await fetch("data/game-data.json?v=" + VERSION); if (!a.ok) throw new Error("No data: " + a.status);
    state.data = await a.json(); fetch("data/creature-texts.json?v=" + VERSION).then(x => x.json()).then(x => { TALES = x; }).catch(() => {}); use(state.data); state.save = openSave(storage.get("save", null)); draw(); navigator.storage?.persist?.();
    document.fonts?.ready.then(() => fit(board));
    addEventListener("stage", draw); if (window.Stage) draw(); goOn();
  } catch (e) { console.error(e); document.getElementById("wait").textContent = "The game could not be loaded. Please try again."; }
})();
