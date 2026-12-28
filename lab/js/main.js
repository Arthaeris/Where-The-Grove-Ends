// THE LAB: small levels to walk through, one for each idea. ?w=name chooses one
import { Level, THREE, V, canvas, cap, HUE } from './core.js?v=3';
import { LEVELS as A } from './levels-a.js?v=3';
import { LEVELS as B } from './levels-b.js?v=3';
import { LEVELS as C } from './levels-c.js?v=3';
import { LEVELS as D } from './levels-d.js?v=3';
import { wake } from './worlds.js?v=3';
import { shift } from './weave.js?v=3';
const ALL = { ...D, ...C, ...A, ...B }, q = new URLSearchParams(location.search), $ = i => document.getElementById(i), film = q.has('film'); let L = null, name = '';
$('view').append(canvas);
async function open(n) {
  name = ALL[n] ? n : Object.keys(ALL)[0]; const def = ALL[name]; window.ready = false; $('wait').hidden = false; $('wait').textContent = 'Building ' + def.name + ' ...'; document.title = def.name; L?.free(); await new Promise(r => setTimeout(r, 30));
  const l = new Level(def); l.say = say; await def.prepare?.(l); def.make(l); await l.start(def.me, def.friend); L = l; $('name').textContent = def.name; $('hint').textContent = def.hint ?? 'Drag anywhere to walk. Tap a portal to go there.'; $('wait').hidden = true; buttons(); count(); window.ready = true; window.level = L; for (const a of document.querySelectorAll('#pick a')) a.toggleAttribute('aria-current', a.dataset.n === name);
}
// what is said at the bottom, with one thing to do
let act = null;
function say(m) { act = m?.act ?? (m?.node ? () => enter(m.node) : null); $('card').hidden = !m; if (!m) return; $('text').textContent = m.text; $('go').hidden = !m.go; $('go').textContent = m.go ?? ''; count(); }
$('go').onclick = () => act?.();
function enter(n) { $('flash').style.background = n.room.color ?? HUE[n.room.kind] ?? HUE[n.room.el] ?? '#fff'; $('flash').className = 'on'; setTimeout(() => { $('fight').hidden = false; $('what').textContent = n.room.who ? 'Here the fight against ' + cap(n.room.who) + ' would begin.' : 'Here you would look inside.'; $('back').onclick = () => { $('fight').hidden = true; $('flash').className = ''; L.finish(n); count(); }; $('back').focus(); }, 520); }
const count = () => { if (!L) return; const l = [...L.nodes.values()].filter(n => n.room || n.end), d = l.filter(n => n.done || n.taken).length; $('count').textContent = d + ' of ' + l.length + ' found'; };
function buttons() { $('tools').replaceChildren(...(L.def.tools ?? []).map(t => { const b = document.createElement('button'); b.textContent = t.name; b.onclick = () => t.act(L); return b; })); }
// the stick: a finger anywhere on the picture. A short tap goes to what lies there
let hold = null; const stick = $('stick'), knob = $('knob');
canvas.addEventListener('pointerdown', e => { hold = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), far: 0 }; canvas.setPointerCapture?.(e.pointerId); $('hint').hidden = true; });
canvas.addEventListener('pointermove', e => { if (hold?.id !== e.pointerId || !L) return; const x = e.clientX - hold.x, y = e.clientY - hold.y, d = Math.hypot(x, y); hold.far = Math.max(hold.far, d); if (hold.far < 9) return; const k = Math.min(1, d / 46) / (d || 1); L.route = null; L.stick.set(x * k, -y * k, 0); stick.hidden = false; stick.style.left = hold.x + 'px'; stick.style.top = hold.y + 'px'; knob.style.transform = `translate(${x * k * 40}px,${y * k * 40}px)`; });
const drop = e => { if (hold?.id !== e.pointerId) return; if (hold.far < 9 && L && performance.now() - hold.t < 500) { const r = canvas.getBoundingClientRect(); L.tap((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); } hold = null; L?.stick.set(0, 0, 0); stick.hidden = true; };
canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
const keys = new Set, KEY = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }, steer = () => { const s = [0, 0]; for (const k of keys) { s[0] += KEY[k][0]; s[1] += KEY[k][1]; } const l = Math.hypot(...s) || 1; L?.stick.set(s[0] / l, s[1] / l, 0); if (L && keys.size) L.route = null; };
addEventListener('keydown', e => { if (KEY[e.code]) { keys.add(e.code); steer(); e.preventDefault(); } }); addEventListener('keyup', e => { if (KEY[e.code]) { keys.delete(e.code); steer(); } });
$('pick').innerHTML = Object.entries(ALL).map(([n, d], i) => (i === Object.keys(D).length || i === Object.keys(D).length + Object.keys(C).length ? '<hr>' : '') + `<a href="?w=${n}" data-n="${n}">${d.name}</a>`).join(''); $('menu').onclick = () => { $('pick').hidden = !$('pick').hidden; $('menu').setAttribute('aria-expanded', String(!$('pick').hidden)); };
let last = 0, slow = 0, fine = 1;
function tick(now) { requestAnimationFrame(tick); const real = (now - last) / 1000, dt = Math.min(0.05, real); last = now; if (!L || !window.ready || document.hidden || film) return; slow += ((real > 0.03 ? 1 : 0) - slow) * 0.03; if (slow > 0.6 && fine > 0.5) { fine -= 0.12; slow = 0; } L.step(dt); const k = Math.min(2.2, devicePixelRatio) * fine; L.draw(Math.round(innerWidth * k), Math.round(innerHeight * k)); }
requestAnimationFrame(tick); addEventListener('pageshow', () => { last = performance.now(); });
// for pictures and clips: goes through the demo of a level step by step
let plan = null; window.told = []; const goal = s => { const n = L.nodes.get(s); return n; };
function direct(dt) { if (!plan) plan = [...(L.def.demo ?? [])].filter(x => !x.skip).map(x => ({ ...x })); const s = plan[0]; if (!s) return; if (s.wait !== undefined) { s.wait -= dt; if (s.wait <= 0) plan.shift(); } else if (s.do) { s.do(L); plan.shift(); plan.unshift({ wait: s.for ?? 0.9 }); } else if (s.spins) { shift(L); plan.shift(); plan.unshift({ wait: (L.spec.dur ?? 2) + 0.7 }); } else if (s.wakes) { wake(L, L.stones[0]); plan.shift(); plan.unshift({ wait: 2.9 }); } else if (s.win) { L.finish(goal(s.win)); plan.shift(); plan.unshift({ wait: 0.5 }); } else if (s.sail) { if (L.def.sailTo(L, s.sail)) plan.shift(); } else if (s.to) { const n = goal(s.to); if (L.at === n || (s.via && L.at?.gate === s.to)) { window.told.push(s.to); plan.shift(); } else if (!L.route && !L.busy) { if (!L.routeTo(n)) { window.told.push('NO WAY ' + s.to); plan.shift(); } } } }
let gone = 0; const run = to => { while (gone < to) { direct(1 / 30); L.step(1 / 30); gone += 1 / 30; } };
window.demoTime = () => { const p0 = plan, l = L; let t = 0; return l.def.long ?? 14; };
window.film = async (t, w, h) => { run(t); L.over = null; L.draw(w, h); return canvas.toDataURL('image/jpeg', 0.92); };
window.over = (w, h, o = L.def.over) => { o.ready?.(L); for (let i = 0; i < 60; i++) L.step(1 / 30); L.over = { p: V(...o.p), at: V(...o.at), up: o.up ? V(...o.up) : new THREE.Vector3(0, 1, 0), soft: 999 }; L.step(0.001); L.step(0.001); L.draw(w, h); L.over = null; L.cam.fresh = true; if (L.showAll) { L.showAll = false; for (const c of Object.values(L.C)) { c.on = false; c.up = 0; } } for (let i = 0; i < 30; i++) L.step(1 / 30); return canvas.toDataURL('image/jpeg', 0.92); };
open(q.get('w'));
