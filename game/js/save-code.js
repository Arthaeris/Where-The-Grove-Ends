// THE SAVE CODE AND THE SAVE WINDOW. The code is the same as in the widget, so a save can move from there to here and back
// the backup code: all that lasts between runs, as letters and digits. saveOf() below reads it. Its bits, in order: version 4, number of creatures 8, short form 1, found creatures, bond, wins over legends 2 each, dust 15, camp, deepest realm 7, deepest legend 7, runs 10, crowns 7, difficulty 2, starter 8, then 4 characters that check it
const ABC = "0123456789ACDEFGHJKLMNPQRTUVWXYZ";
function backupCode(s) {
  const order = D.order.split(", ").slice(0, 255), bit = (n, size) => Math.max(0, Math.min(2 ** size - 1, Math.floor(n) || 0)).toString(2).padStart(size, "0"), points = order.filter(n => firstForm(n) === n).map(n => s.bond[n] ?? 0);
  const all = points.map(p => bit(p, 10)).join(""), some = points.map(p => (p ? "1" + bit(p, 10) : "0")).join(""), short = some.length < all.length;
  const bits = bit(3, 4) + bit(order.length, 8) + bit(short, 1) + order.map(n => bit(s.dex.includes(n), 1)).join("") + (short ? some : all) + order.filter(n => KIND[n].legend).map(n => bit(s.beat[n] ?? 0, 2)).join("") + bit(s.dust, 15) + Object.entries(D.camp).map(([id, u]) => bit(s.up[id] ?? 0, u.most.toString(2).length)).join("") + bit(s.top, 7) + bit(s.best, 7) + bit(s.runs, 10) + bit(s.won, 7) + bit(s.hard, 2) + bit(order.indexOf(s.lead), 8);
  const l = bits.match(/.{1,5}/g).map(x => parseInt(x.padEnd(5, "0"), 2)); let h = 7;
  for (const x of l) h = (h * 33 + x + 1) % 1048573;
  return [...l, h >> 15 & 31, h >> 10 & 31, h >> 5 & 31, h & 31].map((x, i) => ABC[x ^ i * 11 & 31]).join(""); // mixed by place, so that no long rows of one character come
}
// the camp upgrades in a code of version 3, each with as many bits as its highest level needs. If the camp of this game changes, this list stays, and the new code gets version 4
const CODE_CAMP = { vigor: 10, might: 10, grit: 10, stride: 10, pouch: 3, purse: 3, keep: 2, pal: 3, root: 2, reroll: 3, choice: 1, scholar: 5 };
const codeCheck = l => { let h = 7; for (const x of l) h = (h * 33 + x + 1) % 1048573; return [h >> 15 & 31, h >> 10 & 31, h >> 5 & 31, h & 31]; };
// a code back into a save. It throws an Error that can be shown to the player
function saveOf(code) {
  const text = code.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/[OISB]/g, c => "0158"["OISB".indexOf(c)]), l = [...text].map((c, i) => ABC.indexOf(c) ^ i * 11 & 31), good = v => codeCheck(v.slice(0, -4)).join() === v.slice(-4).join();
  if (l.length < 20) throw new Error("That code is too short.");
  let v = l;
  if (!good(l)) {
    // one wrong character can be found and mended
    const fixes = []; l.forEach((x, i) => { for (let y = 0; y < 32; y++) if (y !== x) { const q = [...l]; q[i] = y; if (good(q)) fixes.push(q); } });
    if (fixes.length !== 1) throw new Error("That code has a mistake in it."); v = fixes[0];
  }
  const bits = v.slice(0, -4).map(x => x.toString(2).padStart(5, "0")).join(""); let at = 0;
  const take = n => { at += n; if (at > bits.length) throw new Error("That code is too short."); return parseInt(bits.slice(at - n, at) || "0", 2); };
  if (take(4) !== 3) throw new Error("That code is from another version of the game.");
  const names = D.order.split(", ").slice(0, take(8)), short = take(1), dex = names.filter(() => take(1)), bond = {}, beat = {}, up = {};
  for (const n of names) if (firstForm(n) === n) { const p = !short || take(1) ? take(10) : 0; if (p) bond[n] = p; }
  for (const n of names) if (KIND[n].legend) { const x = take(2); if (x) beat[n] = x; }
  const dust = take(15); for (const [id, most] of Object.entries(CODE_CAMP)) { const x = take(most.toString(2).length); if (x) up[id] = x; }
  const top = take(7), best = take(7), runs = take(10), won = take(7), hard = take(2), lead = names[take(8)];
  return { ...copyOf(FRESH), dex, bond, beat, dust, up, top, best, runs, won, hard, lead };
}
// a code or a whole save file
const readSave = text => { if (!text.trim().startsWith("{")) return saveOf(text); const x = JSON.parse(text); if (x?.v !== 2 || !Array.isArray(x.dex)) throw new Error("That is not a save of this game."); return x; };
const sayOf = x => count(x.dex.length, "creature") + ", " + x.dust + " dust, deepest realm " + x.top + (x.run ? ", with a run in realm " + x.run.realm : "");

// ---------- THE WINDOW
function openSaves() {
  const box = document.getElementById("saves"), q = id => document.getElementById(id), s = state.save, tell = (x, bad) => { q("saves-say").textContent = x; q("saves-say").className = bad ? "bad" : ""; };
  q("saves-have").textContent = sayOf(s); q("saves-code").value = backupCode(s).match(/.{1,4}/g).join(" "); q("saves-in").value = ""; tell("");
  let next = null; const go = q("saves-load"), reset = () => { next = null; go.textContent = "Load it"; };
  const read = text => { reset(); try { next = openSave(readSave(text)); tell("Found: " + sayOf(next) + ". It replaces your save here."); go.textContent = "Replace my save"; } catch (e) { tell(e instanceof SyntaxError ? "That is not a save of this game." : e.message, true); } };
  q("saves-copy").onclick = async () => { try { await navigator.clipboard.writeText(q("saves-code").value); tell("Copied."); } catch { q("saves-code").select(); tell("Select the code and copy it."); } };
  q("saves-file").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: "application/json" })); a.download = "where-the-grove-ends-save.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  q("saves-pick").onchange = async e => { const f = e.target.files[0]; if (f) read(await f.text()); e.target.value = ""; };
  q("saves-in").oninput = reset;
  go.onclick = () => { if (!next) { if (q("saves-in").value.trim()) read(q("saves-in").value); else tell("Paste a code first, or choose a file.", true); return; } state.save = { ...next, view: "home" }; storage.set("save", state.save); box.close(); draw(); };
  box.showModal();
}
