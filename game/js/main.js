// MAIN: loads the data and the save, picks the screen, and draws it anew after each tap
const VERSION = "2", state = { save: null, data: null }, board = document.getElementById("stage");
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
let last = "", TALES = {};
function draw() {
  used = new Map; const tree = treeOf(), key = r ? r.screen + r.realm : s.view, page = build(tree, "", look.ink);
  board.replaceChildren(page); fit(board); if (window.Stage && moments.length && foe) Stage.play(moments); moments = [];
  if (key !== last) { board.classList.remove("in"); void board.offsetWidth; board.classList.add("in"); last = key; }
  document.body.style.background = "linear-gradient(" + look.woodTop + "," + look.woodBottom + ")"; document.querySelector("meta[name=theme-color]").content = look.woodTop;
}
let busy = false;
async function tapped(name, args) { if (busy || !actions[name]) return; busy = true; try { await actions[name]({ state }, args ?? {}); if (name !== "saves") draw(); } finally { busy = false; } }

// the page fills the window. On a phone it is as wide as the screen; a window that is wide and low shows it in the middle
function size() {
  const w = innerWidth, h = innerHeight, safe = getComputedStyle(document.getElementById("safe")), top = parseFloat(safe.paddingTop) || 0, low = parseFloat(safe.paddingBottom) || 0;
  const f = Math.min(w / 342, (h - top - low) / 554); W = Math.min(w / f, 384); H = h / f; ST = top / f; SB = Math.max(0, low / f - 10); X = H - ST - SB - 554; EX = (W - 342) / 2;
  if (X > 190) { H -= X - 190; X = 190; } // very tall windows
  board.style.width = W + "px"; board.style.height = H + "px"; board.style.transform = "scale(" + f + ")"; board.style.margin = (h - H * f) / 2 + "px 0 0 " + (w - W * f) / 2 + "px"; board.classList.toggle("card", w > W * f + 2);
}
addEventListener("resize", () => { size(); if (state.save) draw(); }); size();

// keys: 1 to 4 for the moves or choices, Enter or Space for the main button, Escape to go back
addEventListener("keydown", e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || document.querySelector("dialog[open]") || (["Enter", " "].includes(e.key) && document.activeElement?.closest?.("#stage button"))) return;
  const all = [...board.querySelectorAll("button")], of = (...names) => all.filter(b => names.includes(b.dataset.action));
  const b = /^[1-9]$/.test(e.key) ? of("move", "take", "deal", "path", "forget", "buy")[e.key - 1] : ["Enter", " "].includes(e.key) ? of("next", "begin", "home", "rematch", "onward")[0] : e.key === "Escape" ? of("back", "close", "leave", "quit")[0] ?? of("book").find(b => /^Back/.test(b.getAttribute("aria-label"))) : null;
  if (b) { e.preventDefault(); b.click(); }
});

(async () => {
  try {
    const a = await fetch("data/game-data.json?v=" + VERSION); if (!a.ok) throw new Error("No data: " + a.status);
    state.data = await a.json(); fetch("data/creature-texts.json?v=" + VERSION).then(x => x.json()).then(x => { TALES = x; }).catch(() => {}); use(state.data); state.save = openSave(storage.get("save", null)); draw(); navigator.storage?.persist?.();
    document.fonts?.ready.then(() => fit(board));
    addEventListener("stage", draw); if (window.Stage) draw();
  } catch (e) { console.error(e); document.getElementById("wait").textContent = "The game could not be loaded. Please try again."; }
})();
