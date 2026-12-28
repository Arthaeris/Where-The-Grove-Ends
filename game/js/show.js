// THE SHOW: how a round plays out by itself. The rules (battle.js) work in small steps, and store the save after each. For each step they leave notes (moments) of what happened,
// and for a win also what the team gained (news). This file plays them one after the other: the text, the blow, the health bar, what it does, who falls, who grows.
// Meanwhile `shown` holds what the player has seen so far, as the save is already ahead. If the game is closed in between, it goes on from the last step.
let shown = null, playing = false, held = false, hurried = false, pace = storage.get("pace", 0);
const PACES = [["Normal", 1], ["Fast", 1.7], ["Very fast", 3]], rate = () => PACES[pace][1] * (hurried || held ? 3 : 1);
window.showRate = () => (playing ? rate() : 1);
const talk = document.createElement("div"); talk.className = "talk"; talk.setAttribute("role", "status");
// a finger on the screen makes it all run faster, for as long as it stays there or until the next line
addEventListener("pointerdown", () => { if (playing) held = hurried = true; }, true); for (const e of ["pointerup", "pointercancel", "blur"]) addEventListener(e, () => { held = false; }, true);
// sec seconds of the show. f gets how much of them is over, from 0 to 1
const during = (sec, f) => new Promise(done => { let t = 0, last = performance.now(); const go = now => { t += Math.min(0.1, Math.max(0, now - last) / 1000) * rate(); last = now; const k = Math.min(1, t / sec); f?.(k); if (k < 1) requestAnimationFrame(go); else done(); }; requestAnimationFrame(go); });
const part = id => board.querySelector('[data-id="' + id + '"]'), other = who => (who === "me" ? "foe" : "me");

// types a line, and lets it stand long enough to be read. short: something else follows at once
function type(text) { const a = document.createElement("span"), b = document.createElement("span"); b.className = "ahead"; talk.replaceChildren(a, b); return during(text.length / 55, k => { const i = Math.round(text.length * k); a.textContent = text.slice(0, i); b.textContent = text.slice(i); }); }
async function say(text, short) { hurried = held; await type(text); await during(short ? 0.08 : 0.42 + text.length * 0.009); }
// draws the plate of one side anew, with what is shown now
function refresh(who) { const old = part(who + "plate"), m = who === "me" ? me : foe; if (!old || !m || !shown?.[who]) return; const e = build(plateOf(who, m), "ZStack", look.ink); e.style.cssText += ";grid-area:1/1;z-index:" + old.style.zIndex; old.replaceWith(e); fit(e); window.Stage?.sick?.(who, shown[who].st); }
// the health bar goes to its new length, and the number counts along
function health(who, hp, max = shown[who].max) {
  const from = shown[who].hp, e = part(who + "hp"), x = part(who + "hptext"), wide = e?.parentElement.clientWidth ?? 0; Object.assign(shown[who], { hp, max }); if (from === hp) return Promise.resolve();
  return during(Math.min(0.75, 0.3 + Math.abs(from - hp) / max * 0.9), k => { const n = from + (hp - from) * (1 - (1 - k) ** 2); if (e) { e.style.visibility = n > 0 ? "" : "hidden"; e.style.width = wide * Math.max(0, Math.min(1, n / max)) + "px"; e.style.background = hpColor(n / max); } if (x) x.textContent = Math.ceil(n) + "/" + max; });
}
// a number that jumps out of a creature
function pops(who, text, kind = "") {
  const at = window.Stage?.where(who) ?? { x: W * (who === "foe" ? 0.66 : 0.35), y: H * 0.3 }, e = document.createElement("div"); e.className = "hit " + kind; e.textContent = text; e.style.left = at.x + (Math.random() - 0.5) * 24 + "px"; e.style.top = at.y + "px"; board.append(e);
  const a = e.animate([{ transform: "translate(-50%,-20%) scale(.3)", opacity: 0 }, { transform: "translate(-50%,-90%) scale(1.25)", opacity: 1, offset: 0.16 }, { transform: "translate(-50%,-80%) scale(1)", opacity: 1, offset: 0.3 }, { transform: "translate(-50%,-110%) scale(1)", opacity: 1, offset: 0.72 }, { transform: "translate(-50%,-190%) scale(.9)", opacity: 0 }], { duration: 1150, easing: "ease-out" }); a.playbackRate = Math.min(2, rate()); a.onfinish = () => e.remove();
}
// one note of the rules
async function beat(e) {
  const by = e.by, to = other(by);
  if (e.steps) { shown[by] = e[by]; draw(); }
  if (e.open) await say(e.open, !e.quiet && !e.steps);
  if (e.steps) await during(0.35);
  const time = e.quiet || e.steps ? null : window.Stage?.play(e) ?? { hits: [0.3], end: 0.6 };
  if (time) {
    let t = 0; const parts = e.n ? time.hits.length : 0, was = shown[to]?.hp ?? 0;
    for (let i = 0; i < parts; i++) { await during(Math.max(0.01, time.hits[i] - t)); t = time.hits[i]; pops(to, "-" + (i ? Math.floor(e.n / parts) : e.n - Math.floor(e.n / parts) * (parts - 1)), e.crit ? "crit" : e.good > 1 ? "good" : e.good < 1 ? "bad" : ""); health(to, Math.round(was + (e[to].hp - was) * (i + 1) / parts)); }
    if (e.miss) { await during(time.hits[0]); t = time.hits[0]; pops(to, "miss", "bad"); }
    if (e.burn) { await during(time.hits[0]); t = time.hits[0]; pops(by, "-" + e.burn); }
    if (e.back > 0) { await during(Math.max(0.01, time.hits[0] - t)); t = Math.max(t, time.hits[0]); pops(by, "+" + e.back, "heal"); }
    await Promise.all([during(Math.max(0.05, time.end - t)), health(by, e[by].hp)]); await health(to, e[to].hp);
  } else { await health(by, e[by].hp); await health(to, e[to].hp); }
  for (const who of ["me", "foe"]) { const next = e[who], old = shown[who]; if (!next) continue; const same = next.st === old.st && JSON.stringify(next.g ?? {}) === JSON.stringify(old.g ?? {}); shown[who] = { ...old, ...next }; if (!same) refresh(who); }
  for (const x of e.lines ?? []) await say(x);
  for (const who of ["foe", "me"]) if (shown[who].hp <= 0 && !shown[who].fell) { shown[who].fell = true; window.Stage?.drop(who); await during(0.45); await say(shown[who].n + " is worn out!"); if (who === "foe") { window.Stage?.vanish("foe"); await during(0.3); } }
}
// what the team learned from the fight: the leader in full, the others in a line
async function learned(list) {
  const first = list.find(x => x.i === 0), others = list.filter(x => x.i && x.now.lv > x.was.lv);
  if (first && first.got && shown.me.hp > 0) {
    const { was, now } = first; await say(was.n + " gets " + first.got + " XP.", true);
    for (let lv = was.lv; lv <= now.lv; lv++) {
      const a = lv === was.lv ? was.xp : 0, end = lv === now.lv ? now.xp : lv * 2 + 2, all = lv * 2 + 2, e = part("mexp"), wide = e?.parentElement.clientWidth ?? 0;
      await during(0.2 + 0.5 * (end - a) / all, k => { if (e) { e.style.visibility = ""; e.style.width = wide * (a + (end - a) * k) / all + "px"; } });
      if (lv < now.lv) { Object.assign(shown.me, { lv: lv + 1, xp: 0 }); refresh("me"); window.Stage?.shine("me"); await during(0.15); }
    }
    if (now.lv > was.lv) { Object.assign(shown.me, { hp: now.hp, max: now.max, xp: now.xp }); refresh("me"); await say(was.n + " is now level " + now.lv + "!"); }
    if (now.n !== was.n) { await say(was.n + " begins to glow ...", true); await window.Stage?.evolve("me", now.n, now.n + now.v, during); shown.me.n = now.n; refresh("me"); await say(was.n + " became " + now.n + "!"); await during(0.5); }
    for (const id of first.learns) await say(now.n + " learns " + moveOf(id).name + "!");
  }
  for (const x of others.filter(x => x.now.n !== x.was.n)) await say(x.was.n + " became " + x.now.n + "!");
  const l = others.filter(x => x.now.n === x.was.n).map(x => x.now.n); if (l.length) await say(l.length > 2 ? l.length + " others are a level higher, too." : l.join(" and ") + (l.length > 1 ? " are" : " is") + " a level higher, too.");
}
// name: the action that starts it. Then the round goes on by itself, until the player has a choice again
const TURNS = ["move", "befriend", "honey", "berry", "swap", "wake", "next"], sideOf = (m, run) => ({ n: m.n, v: m.v, tr: m.tr, hp: m.hp, max: stats(m, run).hp, st: m.st, g: { ...m.g }, lv: m.lv, xp: m.xp });
async function perform(name, args) {
  let run = state.save.run; shown = { me: sideOf(run.team[0], run), foe: sideOf(foeOf(run), null) }; for (const k of ["me", "foe"]) shown[k].fell = shown[k].hp <= 0; moments = []; news = []; playing = true; hurried = held = false; talk.replaceChildren();
  try {
    let on = run.screen === "menu"; if (on) draw();
    for (let i = 0; i < 99; i++) {
      await actions[name]({ state }, args ?? {}); run = state.save.run; const notes = moments, gained = news; moments = []; news = [];
      if (!on && run?.screen === "menu") { on = true; if (!notes[0]?.steps) draw(); } if (!on) break;
      for (const e of notes) await beat(e);
      if (gained.length) await learned(gained);
      if (run.screen === "over") await say("Nobody can go on ...");
      if (run.screen !== "menu") break;
      const f = foeOf(run); if (f.n !== shown.foe.n || f.v !== shown.foe.v || (shown.foe.fell && f.hp > 0)) { shown = { me: sideOf(run.team[0], run), foe: sideOf(f, null) }; draw(); await say(f.n + " steps in!"); }
      if (!waits(run)) break; name = "next"; args = {};
    }
  } finally { shown = null; playing = false; moments = []; news = []; draw(); }
}
