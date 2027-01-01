// HOW FAST IT REALLY IS, ON THIS PHONE. The version before (../before) and the one of today (../adventure) draw the same places in the same size,
// one after the other, as fast as they can. Reading one pixel back makes the page wait until the graphics chip is really done.
// Order: before, now, now, before, so that a phone that gets warm is unfair to neither
const M = document.getElementById('m'), wait = ms => new Promise(r => setTimeout(r, ms)), q = new URLSearchParams(location.search);
const PLACES = [['wake', 'The grove'], ['orchard', 'The orchard'], ['choir', 'Inside the hollow world'], ['summer', 'The ribbon'], ['warm', 'The ring'], ['hollow-dark', 'The Anti-Grove'], ['valley', 'Long Valley']], ORDER = ['before', 'adventure', 'adventure', 'before'], K = +q.get('k') || 20, ROUNDS = 3;
const say = (h, p) => { M.innerHTML = `<h1>${h}</h1><p>${p}</p>`; }, mid = l => { const s = [...l].sort((a, b) => a - b); return s[s.length >> 1]; }, lower = (a, b) => Math.round((1 - b / a) * 100);
let lock = null;

// everything is open and free, so that all there is can be seen
function open(g) { const { world: w, game, save, AN } = g; w.live = true; w.sky.first = true; game.fight = async () => {}; game.boss = async () => {}; save.realm.hollow ??= {}; for (const k of ['anti', 'ribbon', 'ring', 'valley']) save.realm[k] ??= {};
  Object.assign(save.realm.hollow, { boss: 3, untied: true, grand: true, lamps: [0, 1, 2] }); save.realm.anti.seen = true; save.realm.anti.free?.splice(0, 9, 0, 1, 2); Object.assign(save.realm.ribbon, { seen: true, done: true, voices: ['plates', 'canon', 'note', 'light'], boss: 4 }); Object.assign(save.realm.ring, { seen: true, done: true, vents: [0, 1, 2], boss: 3 }); Object.assign(save.realm.valley, { known: true, seen: true });
  for (let k = 0; k < 4; k++) game.rib.hush.song.value.setComponent(k, 1); for (let k = 0; k < 3; k++) game.ring.heat.cool.value.setComponent(k, 1); for (const i of [1, 2]) { const h = AN.HOLES[i]; h.f = h.open = 1; } for (const h of AN.HOLES) h.r = game.anti.size(h); }
function go(g, id) { const { world: w, game, PL } = g, all = [game.anti, game.rib, game.ring]; if (id === 'valley') { for (const r of all) r.leave(); game.val.enter(); const s = game.val.home?.(); if (s) w.put(s.p, s.ahead); w.inside = 0; } else { if (game.val.here) game.val.leave(); const p = PL.PLACES.find(x => x.id === id), to = p.side ? game.anti : { ribbon: game.rib, ring: game.ring }[p.world]; for (const r of all) if (r !== to) r.leave(); to?.enter(); const s = p.at(); w.put(s.p, s.ahead); w.inside = p.inner || p.side < 0 ? 1 : 0; } w.blended = -1; w.cam.zoom = 13; w.cam.fresh = true; }

async function visit(dir, n) {
  const f = document.createElement('iframe'), name = dir === 'before' ? 'The version before' : 'The new version'; f.src = `../${dir}/speed.html?speed`; document.body.prepend(f); say(name, `Loading, part ${n + 1} of ${ORDER.length}`);
  const g = f.contentWindow, out = {}; for (let i = 0; !(g.world?.allBorn && g.ready && g.loaded); i++) { await wait(200); if (g.safe === false) throw new Error('This browser does not allow a separate storage. Nothing was started.'); if (i > 900) throw new Error('The game did not load.'); }
  const a = Math.max(innerWidth, innerHeight), b = Math.min(innerWidth, innerHeight), r = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.15e6 / (a * b))), W = Math.round(a * r), H = Math.round(b * r), R = g.PX.gl, c = R.getContext(), px = new Uint8Array(4), done = () => { c.bindFramebuffer(c.FRAMEBUFFER, null); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, px); }, now = () => performance.now(); open(g); await wait(300);
  for (const [id, title] of PLACES) { say(name, `${title}, part ${n + 1} of ${ORDER.length}`); go(g, id); for (let k = 0; k < 4; k++) { g.hop(0.5, 1 / 30); g.world.draw(W, H); await wait(60); } done(); const pic = [], think = [];
    for (let j = 0; j < ROUNDS; j++) { await wait(80); let t = now(); for (let k = 0; k < K; k++) g.hop(1 / 61, 1 / 60); think.push((now() - t) / K); done(); t = now(); for (let k = 0; k < K; k++) { g.hop(1 / 61, 1 / 60); g.world.draw(W, H); } done(); pic.push((now() - t) / K); }
    out[id] = { all: mid(pic), think: mid(think) };
    if (n === 1) { // where the time goes: once, with a stop after each part
      const sum = { shadow: 0, scene: 0, finish: 0 }, or = R.render, sh = R.shadowMap.render, back = () => { const t = R.getRenderTarget(); R.setRenderTarget(null); done(); R.setRenderTarget(t); }, lap = (k, fn) => { back(); const t = now(); fn(); back(); sum[k] += now() - t; }; let inner = 0; let t = now(); for (let k = 0; k < 50; k++) back(); const idle = (now() - t) / 50;
      R.render = (s, e) => lap(s === g.world.scene || s === g.world.sky.alone ? 'scene' : 'finish', () => or.call(R, s, e)); R.shadowMap.render = function (l, s, e) { if (!l.length) return sh.call(this, l, s, e); const t0 = now(); lap('shadow', () => sh.call(this, l, s, e)); inner += now() - t0; };
      for (let k = 0; k < 10; k++) { g.hop(1 / 61, 1 / 60); g.world.draw(W, H); } R.render = or; R.shadowMap.render = sh; out[id].parts = { shadow: sum.shadow / 10, scene: (sum.scene - inner) / 10, finish: sum.finish / 10, idle }; } }
  out.size = `${W} x ${H}`; c.getExtension('WEBGL_lose_context')?.loseContext(); f.src = 'about:blank'; await wait(200); f.remove(); await wait(1500); return out;
}

async function run() {
  document.body.classList.add('runs'); try { lock = await navigator.wakeLock?.request('screen'); } catch { /* then the screen may go dark */ } const got = { before: [], adventure: [] };
  try { for (let n = 0; n < ORDER.length; n++) got[ORDER[n]].push(await visit(ORDER[n], n)); } catch (e) { document.querySelector('iframe')?.remove(); document.body.classList.remove('runs'); say('The test stopped', e.message + ' Your save was not touched.'); return; }
  lock?.release?.(); document.body.classList.remove('runs'); show(got);
}
function show(got) {
  const two = (d, id, k) => got[d].reduce((s, x) => s + x[id][k], 0) / got[d].length, f1 = x => x.toFixed(1), part = id => got.adventure[0][id].parts; let A = 0, B = 0, TA = 0, TB = 0; const P = { shadow: 0, scene: 0, finish: 0 };
  const rows = PLACES.map(([id, t]) => { const a = two('before', id, 'all'), b = two('adventure', id, 'all'), l = lower(a, b), p = part(id); A += a; B += b; TA += two('before', id, 'think'); TB += two('adventure', id, 'think'); for (const k in P) P[k] += p[k]; return `<tr><td>${t}</td><td>${f1(a)}</td><td>${f1(b)}</td><td class="${l >= 0 ? 'b' : 'w'}">${l >= 0 ? l + '% less' : -l + '% more'}</td></tr>`; }), n = PLACES.length, l = lower(A, B);
  M.innerHTML = `<h1>${l >= 0 ? l + '% less work' : -l + '% more work'} per picture</h1><p>Milliseconds per picture. For 60 pictures a second it has to stay below 16.7.</p><table><tr><th>Place</th><th>Before</th><th>Now</th><th></th></tr>${rows.join('')}<tr class="all"><td>Average</td><td>${f1(A / n)}</td><td>${f1(B / n)}</td><td>${l >= 0 ? '-' : '+'}${Math.abs(l)}%</td></tr></table><p><small>Of that, game logic: before ${f1(TA / n)}, now ${f1(TB / n)}. New version, drawing: shadows ${f1(P.shadow / n)}, world ${f1(P.scene / n)}, finishing ${f1(P.finish / n)} (each with up to ${f1(part('wake').idle * 2)} of waiting). Picture ${got.adventure[0].size}.</small></p><p>Please send Claude a screenshot of this page.</p><button id="again">Once more</button>`;
  window.result = got; document.getElementById('again').onclick = run;
}
M.innerHTML = '<h1>Speed test</h1><p>Your phone draws seven places with the version before and with the new one, and compares the time. It takes a few minutes. Please keep this page open, hold the phone sideways and close other apps.</p><button id="go">Start</button><p><small>Your save is not touched.</small></p>'; document.getElementById('go').onclick = run;
