// HOW FAST IT REALLY IS, ON THIS PHONE. The version before (../before) and the one of today (../adventure) draw the same places in the same size,
// one after the other, as fast as they can. Reading one pixel back makes the page wait until the graphics chip is really done.
// Order: before, now, now, before, so that a phone that gets warm is unfair to neither.
// In every place one also runs for a few seconds as in the game, and the test counts the pictures that came too late. After that the new version leaves out one step after the other: what it saves is what the step costs
const M = document.getElementById('m'), wait = ms => new Promise(r => setTimeout(r, ms)), q = new URLSearchParams(location.search);
const PLACES = [['wake', 'The grove'], ['orchard', 'The orchard'], ['choir', 'Inside the hollow world'], ['summer', 'The ribbon'], ['warm', 'The ring'], ['hollow-dark', 'The Anti-Grove'], ['valley', 'Long Valley']], ORDER = ['before', 'adventure', 'adventure', 'before'], K = +q.get('k') || 20, ROUNDS = 3, WALK = +q.get('walk') || 3500, PARTS = ['wake', 'choir', 'warm', 'hollow-dark'];
const say = (h, p) => { M.innerHTML = `<h1>${h}</h1><p>${p}</p>`; }, mid = l => { const s = [...l].sort((a, b) => a - b); return s[s.length >> 1]; }, lower = (a, b) => Math.round((1 - b / a) * 100);
if (q.has('short')) { PLACES.splice(2, 9); PARTS.splice(1, 9); } // only to try out the test itself
let lock = null;

// everything is open and free, so that all there is can be seen
function open(g) { const { world: w, game, save, AN } = g; w.live = true; w.sky.first = true; game.fight = async () => {}; game.boss = async () => {}; save.realm.hollow ??= {}; for (const k of ['anti', 'ribbon', 'ring', 'valley']) save.realm[k] ??= {};
  Object.assign(save.realm.hollow, { boss: 3, untied: true, grand: true, lamps: [0, 1, 2] }); save.realm.anti.seen = true; save.realm.anti.free?.splice(0, 9, 0, 1, 2); Object.assign(save.realm.ribbon, { seen: true, done: true, voices: ['plates', 'canon', 'note', 'light'], boss: 4 }); Object.assign(save.realm.ring, { seen: true, done: true, vents: [0, 1, 2], boss: 3 }); Object.assign(save.realm.valley, { known: true, seen: true });
  for (let k = 0; k < 4; k++) game.rib.hush.song.value.setComponent(k, 1); for (let k = 0; k < 3; k++) game.ring.heat.cool.value.setComponent(k, 1); for (const i of [1, 2]) { const h = AN.HOLES[i]; h.f = h.open = 1; } for (const h of AN.HOLES) h.r = game.anti.size(h); }
function go(g, id) { const { world: w, game, PL } = g, all = [game.anti, game.rib, game.ring]; if (id === 'valley') { for (const r of all) r.leave(); game.val.enter(); const s = game.val.home?.(); if (s) w.put(s.p, s.ahead); w.inside = 0; } else { if (game.val.here) game.val.leave(); const p = PL.PLACES.find(x => x.id === id), to = p.side ? game.anti : { ribbon: game.rib, ring: game.ring }[p.world]; for (const r of all) if (r !== to) r.leave(); to?.enter(); const s = p.at(); w.put(s.p, s.ahead); w.inside = p.inner || p.side < 0 ? 1 : 0; } w.blended = -1; w.cam.zoom = 13; w.cam.fresh = true; }


const STEPS = { // name: [what is left out, what it stands for]
  shadows: 'Shadows', keep: 'Shadows anew each time', smooth: 'Smooth edges', corners: 'Dark corners', lines: 'Lines', glow: 'Glow', rays: 'Sun rays', halfsky: 'Sky in full size', thin: 'Thick in-between pictures', plants: 'Plants', land: 'Land', beings: 'Creatures', rest: 'Other things', scene: 'Whole world', small: 'Half the points' };
const late = { before: [], adventure: [] };

async function open_(dir, title, line, extra = '') {
  const f = document.createElement('iframe'); f.src = `../${dir}/speed.html?speed${extra}`; document.body.prepend(f); say(title, line); const g = f.contentWindow; for (let i = 0; !(g.world?.allBorn && g.ready && g.loaded); i++) { await wait(200); if (g.safe === false) throw new Error('This browser does not allow a separate storage. Nothing was started.'); if (i > 900) throw new Error('The game did not load.'); }
  const a = Math.max(innerWidth, innerHeight), b = Math.min(innerWidth, innerHeight), r = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.15e6 / (a * b))), W = Math.round(a * r), H = Math.round(b * r), c = g.PX.gl.getContext(), px = new Uint8Array(4), done = () => { c.bindFramebuffer(c.FRAMEBUFFER, null); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, px); }; open(g); await wait(300);
  return { g, W, H, done, async close() { c.getExtension('WEBGL_lose_context')?.loseContext(); f.src = 'about:blank'; await wait(200); f.remove(); await wait(1500); } };
}
// as in the game: one picture whenever the screen wants one, while one runs and looks around
const walk = ({ g, W, H }, ms) => new Promise(ok => { const gaps = [], work = [], I = g.world.I, t0 = performance.now(); let last = 0; const step = () => { const t = performance.now(); if (last) gaps.push(t - last); const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60; last = t; I.move.set(Math.sin(t / 900) * 0.6, 0.8); I.look.x += 2; g.hop(dt * 0.999, dt); g.world.draw(W, H); work.push(performance.now() - t); if (t - t0 < ms) g.requestAnimationFrame(step); else { I.move.set(0, 0); ok({ gaps, work }); } }; g.requestAnimationFrame(step); });
const settle = async (x, n = 4) => { for (let k = 0; k < n; k++) { x.g.hop(0.5, 1 / 30); x.g.world.draw(x.W, x.H); await wait(60); } x.done(); };

async function visit(dir, n) {
  const name = dir === 'before' ? 'The version before' : 'The new version', part = `part ${n + 1} of ${ORDER.length + 2}`, x = await open_(dir, name, `Loading, ${part}`), { g, W, H, done } = x, out = {}, now = () => performance.now();
  for (const [id, title] of PLACES) {
    say(name, `${title}, ${part}`); await wait(50); go(g, id); const first = await walk(x, WALK), again = await walk(x, WALK); go(g, id); await settle(x); const pic = [], think = [];
    for (let j = 0; j < ROUNDS; j++) { await wait(80); let t = now(); for (let k = 0; k < K; k++) g.hop(1 / 61, 1 / 60); think.push((now() - t) / K); done(); t = now(); for (let k = 0; k < K; k++) { g.hop(1 / 61, 1 / 60); g.world.draw(W, H); } done(); pic.push((now() - t) / K); }
    out[id] = { all: mid(pic), think: mid(think), first, again }; }
  out.size = `${W} x ${H}`; await x.close(); return out;
}
// leaves out one step after the other
async function parts(maths) {
  const x = await open_('adventure', maths ? 'With the old sums' : 'What each step costs', `Loading, part ${ORDER.length + (maths ? 2 : 1)} of ${ORDER.length + 2}`, maths ? '&maths' : ''), { g, W, H, done } = x, { LOOK } = g.PX, w = g.world, out = {}, now = () => performance.now();
  const kind = o => (o.quilt ? 'land' : o.userData.plants ? 'plants' : w.beings.some(b => b.box === o) || o === w.me.box ? 'beings' : o === w.sky.dome || o === w.sky.worlds || o === w.sky.banks || o.isLight || w.sky.near?.includes(o) ? 'sky' : 'rest');
  const time = (key, k) => { const fresh = key === 'smooth' || key === 'thin', gone = []; if (['plants', 'land', 'beings', 'rest', 'scene'].includes(key)) for (const o of w.scene.children) if (o.visible && (key === 'scene' ? kind(o) !== 'sky' : kind(o) === key)) { gone.push(o); o.visible = false; } else if (key) LOOK.off[key] = true; if (fresh) LOOK.rest(); const s = key === 'small' ? Math.SQRT1_2 : 1, a = Math.round(W * s), b = Math.round(H * s); for (let i = 0; i < 3; i++) w.draw(a, b); done(); const t = now(); for (let i = 0; i < k; i++) w.draw(a, b); done(); const e = (now() - t) / k; for (const o of gone) o.visible = true; for (const q in LOOK.off) delete LOOK.off[q]; if (fresh || s < 1) LOOK.rest(); w.draw(W, H); return e; };
  for (const id of PARTS) { say(maths ? 'With the old sums' : 'What each step costs', PLACES.find(p => p[0] === id)[1]); go(g, id); await settle(x); const keys = maths ? [] : Object.keys(STEPS), all = { '': [] }; for (const k of keys) all[k] = []; for (let j = 0; j < (maths ? 8 : 4); j++) { await wait(60); all[''].push(time('', K)); for (const k of keys) { all[k].push(time(k, K)); await wait(20); } all[''].push(time('', K)); } out[id] = Object.fromEntries(Object.entries(all).map(([k, l]) => [k, mid(l)])); }
  await x.close(); return out;
}

async function run() {
  document.body.classList.add('runs'); try { lock = await navigator.wakeLock?.request('screen'); } catch { /* then the screen may go dark */ } const got = { before: [], adventure: [] };
  try { for (let n = 0; n < ORDER.length; n++) got[ORDER[n]].push(await visit(ORDER[n], n)); got.parts = await parts(false); got.maths = await parts(true); } catch (e) { document.querySelector('iframe')?.remove(); document.body.classList.remove('runs'); say('The test stopped', e.message + ' Your save was not touched.'); window.failed = e; return; }
  lock?.release?.(); document.body.classList.remove('runs'); show(got);
}
function show(got) {
  const two = (d, id, k) => got[d].reduce((s, x) => s + x[id][k], 0) / got[d].length, f1 = x => x.toFixed(1), n = PLACES.length, sum = (d, k) => PLACES.reduce((s, [id]) => s + two(d, id, k), 0) / n, A = sum('before', 'all'), B = sum('adventure', 'all'), l = lower(A, B), word = l => `<td class="${l >= 0 ? 'b' : 'w'}">${l >= 0 ? l + '% less' : -l + '% more'}</td>`, text = [`size ${got.adventure[0].size}`, 'ms per picture, before / now'];
  const rows = PLACES.map(([id, t]) => { const a = two('before', id, 'all'), b = two('adventure', id, 'all'); text.push(`${id} ${a.toFixed(2)} / ${b.toFixed(2)}`); return `<tr><td>${t}</td><td>${f1(a)}</td><td>${f1(b)}</td>${word(lower(a, b))}</tr>`; });
  // how evenly the pictures came
  const even = (d, k) => { const gaps = [], work = [], tops = []; for (const v of got[d]) for (const [id] of PLACES) { gaps.push(...v[id][k].gaps); work.push(...v[id][k].work); tops.push(Math.max(...v[id][k].gaps)); } const s = [...gaps].sort((a, b) => a - b), ws = [...work].sort((a, b) => a - b); return { n: gaps.length, mid: mid(gaps), late: gaps.filter(x => x > 25).length, bad: gaps.filter(x => x > 50).length, top: Math.max(...gaps), tops, p99: s[Math.floor(s.length * 0.99)], work: mid(work), work99: ws[Math.floor(ws.length * 0.99)] }; }, E = {}; for (const d of ['before', 'adventure']) for (const k of ['first', 'again']) { const e = E[d + k] = even(d, k); text.push(`${d} ${k}: ${e.n} pictures, usual ${f1(e.mid)}, late ${e.late}, over 50 ms ${e.bad}, longest ${Math.round(e.top)}, 99% ${f1(e.p99)}, page work ${f1(e.work)} / 99% ${f1(e.work99)}, longest by place ${e.tops.map(Math.round).join(' ')}`); }
  const line = (t, k, fn) => { const a = fn(E['before' + k]), b = fn(E['adventure' + k]); return `<tr><td>${t}</td><td>${a}</td><td>${b}</td></tr>`; }, per = e => f1(e.late / e.n * 100) + '%';
  const keys = Object.keys(STEPS), cost = k => PARTS.reduce((s, id) => s + got.parts[id][''] - got.parts[id][k], 0) / PARTS.length, m = PARTS.reduce((s, id) => s + got.maths[id][''] - got.parts[id][''], 0) / PARTS.length; for (const id of PARTS) text.push(`${id} all ${got.parts[id][''].toFixed(2)}, without: ${keys.map(k => `${k} ${got.parts[id][k].toFixed(2)}`).join(', ')}; old sums ${got.maths[id][''].toFixed(2)}`);
  M.innerHTML = `<h1>${l >= 0 ? l + '% less work' : -l + '% more work'} per picture</h1><p>Done. Please copy the result and paste it to Claude.</p><button id="copy">Copy result</button><table><tr><th>Milliseconds per picture</th><th>Before</th><th>Now</th><th></th></tr>${rows.join('')}<tr class="all"><td>Average</td><td>${f1(A)}</td><td>${f1(B)}</td><td>${l >= 0 ? '-' : '+'}${Math.abs(l)}%</td></tr></table>
<table><tr><th>How evenly it runs</th><th>Before</th><th>Now</th></tr>${line('Late, just arrived', 'first', per)}${line('Longest stop, just arrived', 'first', e => Math.round(e.top))}${line('Late, later on', 'again', per)}${line('Longest stop, later on', 'again', e => Math.round(e.top))}</table>
<table><tr><th>What is saved without it</th><th>ms</th></tr>${keys.map(k => `<tr><td>${STEPS[k]}</td><td>${cost(k).toFixed(2)}</td></tr>`).join('')}<tr><td>Old sums instead of tables</td><td>${(-m).toFixed(2)}</td></tr></table><button id="again">Once more</button>`;
  window.result = text.join('\n'); const c = document.getElementById('copy'); c.onclick = async () => { try { await navigator.clipboard.writeText(window.result); c.textContent = 'Copied'; } catch { const t = document.createElement('textarea'); t.value = window.result; t.style.cssText = 'width:100%;height:160px;font-size:16px'; c.replaceWith(t); t.select(); } }; document.getElementById('again').onclick = run;
}
M.innerHTML = '<h1>Speed test</h1><p>Your phone compares the version before with the new one: how long a picture takes, whether pictures come too late, and what each step costs. It takes about five minutes. Please keep this page open, hold the phone sideways and close other apps.</p><button id="go">Start</button><p><small>Your save is not touched.</small></p>'; document.getElementById('go').onclick = run;
