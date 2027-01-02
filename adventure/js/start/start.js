// THE START: one flight. A still night picture while everything grows, then morning rises over the real planet; title, menu, journeys and settings lie on it,
// and "Continue" flies right down to the spot where one stopped. No cut in between
import { offline, app } from '../offline.js';
import * as THREE from 'three';
import { V, step, mix, clamp } from '../world/field.js';
import { HOME, GR } from '../realms/grove.js';
import { START } from '../realms/hollow-play.js';
import { view } from '../view.js';
import { light, sky } from './light.js';
import { options, codePage, button } from './options.js';
import { opening, bed } from './opening.js';
import * as Save from '../save.js';
const { sin, cos } = Math, Y = V(0, 1, 0), A = V(), B = V(), C = V(), D = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), $ = s => document.querySelector(s), root = $('#load'), wait = s => new Promise(r => setTimeout(r, s * 1000));
const el = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
export const NAME = 'Where the<br>Grove Ends', PLACES = { grove: 'The grove', hollow: 'The hollow world', valley: 'The Long Valley', anti: 'The Anti-Grove', ribbon: 'The Endless Ribbon', ring: 'The Rolling Ring' };
// how far everything is, 0 to 1
export const tell = (text, k) => { const b = root?.querySelector('.st-ld b'); if (b && text) b.textContent = text; if (k !== undefined) { root.style.setProperty('--k', k); const s = root.querySelector('.st-ld small'); if (s) s.textContent = Math.round(k * 100) + ' of 100'; } };
const AZ = Math.atan2(START.ahead.x, START.ahead.z), BODY = { grove: { at: HOME, r: GR, az: AZ, el: 0.16, up: 6 }, hollow: { at: V(0, 0, 0), r: 38, az: Math.atan2(38, 44), el: 0.42, up: 1 } };
// where the eye is after t seconds of circling
export function orbit(e, where, t) { const b = BODY[where] ?? BODY.grove, k = b.r / 19, a = b.az + t * 0.028, d = 88 * k; A.set(sin(a) * cos(b.el), sin(b.el), cos(a) * cos(b.el)); e.position.copy(b.at).addScaledVector(A, d); C.set(cos(a), 0, -sin(a)); B.copy(b.at).addScaledVector(Y, b.up * k).addScaledVector(C, -19 * k); e.up.copy(Y); e.lookAt(B); e.fov = 46; e.updateProjectionMatrix(); return b; }
// where the game's own eye would be right now
const pose = w => { w.cam.fresh = true; w.cam.body = w.me?.high ?? 1; w.cam.step(0.016, w.m, null); const e = w.eye; e.updateMatrixWorld(); return { p: e.position.clone(), q: e.quaternion.clone(), f: e.fov }; };

// take(n, anew): lets the journey n move in (main.js). begin(kind) is called when the game starts: 'new', 'cut' or 'back'
export function startScreen({ w, game, H, sound, take, begin }) {
  // where one was: the big bodies one can fly down to. Filled when a journey is chosen
  const bodyOf = place => (!place || place === PLACES.grove || place === PLACES.valley ? 'grove' : 'hollow'); let was = 'grove', R = null, inV = false, inA = false, inR = false, inF = false, where = bodyOf(Save.latest()?.place); const hud = $('#hud'), day = w.fogA.clone(), DAY = 'grove'; let t = 0, dawn = 0, up = 0, page = 'load', busy = false, eyeOn = null;
  const shade = root.querySelector('.st-shade') ?? root.appendChild(el('st-shade')), body = root.appendChild(el('st-page'));
  const circle = () => { w.skyUp = Y; w.sky.first = true; w.scene.fog.near = 90; w.scene.fog.far = 420; w.me.shown = 1; w.takeEye(eyeOn = (dt, e) => { if (up) dawn = Math.min(1, dawn + dt / 5.5); t += dt; const b = orbit(e, where, t), n = 1 - step(0.1, 0.75, dawn), pink = step(0.12, 0.45, dawn) * (1 - step(0.5, 1, dawn)); w.focus = b.at; if (dawn < 0.5) sky(w, 'night', 'sunset', step(0.05, 0.5, dawn)); else sky(w, 'sunset', DAY, step(0.5, 1, dawn)); w.lastly = () => light(w, day, n, pink); }); };
  const free = () => { w.lastly = null; w.skyUp = null; w.focus = null; w.fogA.copy(day); w.scene.fog.near = 34; w.scene.fog.far = 150; w.sky.set('day'); w.blended = undefined; };
  const show = (name, ...kids) => { page = name; root.dataset.page = name; const p = el('st-in ' + name); p.append(...kids); body.replaceChildren(p); };
  const back = (f = menu) => button('st-back', 'Back', f, icon('caret-left', 18), 'Back'), head = text => el('st-head', text), tap = (n = 1.2) => sound.play('blip', { rate: n, gain: 0.5 });
  const icon = (n, z) => { const s = document.createElement('i'); s.innerHTML = `<svg viewBox="0 0 256 256" width="${z}" height="${z}" fill="currentColor" aria-hidden="true"><path d="${ICONS[n][0]}"/></svg>`; return s; };
  const item = (cls, name, text, f) => { const b = button('st-item ' + cls, name, () => { if (busy) return; tap(); f(); }); if (text) { const s = document.createElement('small'); s.textContent = text; b.append(s); } return b; };
  const pals = j => (j.friends ? j.friends === 1 ? '1 friend' : j.friends + ' friends' : 'No friends yet'), free_ = () => { for (let n = 1; n <= Save.SLOTS; n++) if (!Save.journey(n)) return n; return 0; }, who = j => `${j.lead}, level ${j.lv}`, long = s => (s < 60 ? 'Just begun' : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}`), pic = j => (j.place === PLACES.valley ? 'valley' : j.place === PLACES.grove ? 'grove' : j.place === PLACES.anti ? 'anti' : j.place === PLACES.ribbon ? 'ribbon' : j.place === PLACES.ring ? 'ring' : 'hollow');
  // A JOURNEY IS CHOSEN: it moves into the world that is already there, behind a short dark moment. Then one flies down to it
  const pick = async n => {
    if (busy) return; busy = true; const j = Save.journey(n), d = el('st-wait', `<i></i><b>${who(j)}</b><small>${j.place}</small>`); root.append(d); void d.offsetWidth; d.classList.add('on'); await wait(0.4);
    try { R = await take(n); was = R.where; inV = was === 'valley'; inA = was === 'anti'; inR = was === 'ribbon'; inF = was === 'ring'; if (inV) R.val.leave(); if (inA) R.anti.leave(); if (inR) R.rib.leave(); if (inF) R.fir.leave(); } catch (e) { console.error(e); d.innerHTML = '<b>This journey could not be opened.</b><small>Nothing was changed. Please load the page again.</small>'; return; }
    const at = bodyOf(j.place); if (at !== where) { where = at; t = 0; } dawn = up = 1; body.replaceChildren(); await wait(0.15); d.classList.remove('on'); setTimeout(() => d.remove(), 600); busy = false; await down();
  };
  const title = () => { const h = el('st-title', NAME), p = el('st-tap', 'Tap to start'); show('title', h, p); if (root.dataset.cut) p.append(Object.assign(document.createElement('small'), { textContent: root.dataset.cut })); };
  const menu = () => { const j = Save.latest(), l = el('st-list'); l.append(j ? item('on', 'Continue', `${j.place} · ${who(j)}`, () => pick(j.n)) : item('on', 'New Game', 'It begins with a story', () => film(1)), item('', 'Load Game', '', () => saves()), ...(!j && app ? [item('', 'Bring a save along', '', code)] : []), item('', 'Settings', '', settings)); show('menu', el('st-title small', NAME), l); fresh(); };
  // a new version has been loaded in the background: it comes when one likes, or with the next start
  const fresh = () => { if (page !== 'menu' || busy || !offline.fresh() || body.querySelector('.st-new')) return; body.firstChild.append(button('st-new', 'New version, update', () => { if (!busy) offline.update(); }, 'New version', el('st-get', 'Update'))); }; offline.on(fresh);
  // the three places. put: a journey from a code looks for a place of its own here
  const saves = put => {
    sound.ready('opening'); const row = el('st-saves'); for (let n = 1; n <= Save.SLOTS; n++) {
      const j = Save.journey(n), c = el('st-slot' + (j && n === Save.latest()?.n ? ' on' : '')), go = f => () => { if (busy) return; tap(); f(); };
      if (j) c.append(button('st-ball ' + pic(j), `${put ? 'Replace' : 'Go on with'} ${who(j)}`, go(() => (put ? sure(n, j, put) : pick(n))), ''), el('st-cap', `<b>${j.place}</b><small>${who(j)}</small><small>${pals(j)} · ${long(j.time)}</small>`), ...(put ? [] : [button('st-del', `Start over in place ${n}, where ${who(j)} is`, go(() => sure(n, j)), 'Start over')]));
      else c.append(button('st-ball none', put ? 'Put it here' : 'New Game', go(() => (put ? put(n) : film(n))), '+'), el('st-cap', `<b>${put ? 'Free' : 'New Game'}</b>`)); row.append(c); }
    show('saves', back(put ? settings : menu), head(put ? 'Which journey should it replace?' : 'Load Game'), row);
  };
  const sure = (n, j, put) => { const two = el('st-two'); two.append(button('st-no', 'Keep it', () => saves(put)), button('st-yes', put ? 'Replace it' : 'Start over', () => { if (busy) return; if (put) put(n); else film(n); })); show('sure', head(put ? 'Replace this journey?' : 'Start over here?'), el('st-ball ' + pic(j)), el('st-cap', `<b>${who(j)}</b><small>${pals(j)} · ${long(j.time)}. This journey will be gone for good.</small>`), two); };
  const settings = () => show('set', back(), head('Settings'), options({ game, sound, again: settings, watch: () => film(0), code }));
  const code = () => show('code', back(settings), head('Save code'), codePage({ has: !!Save.latest(), put: x => { const into = n => { if (!Save.insert(n, x)) { show('sure', back(settings), head('There is no room to keep it.')); return; } busy = false; pick(n); }, n = free_(); setTimeout(() => (n ? into(n) : saves(into)), 900); return n ? `${x.s.team[0].n}, level ${x.s.team[0].lv}. Welcome back!` : 'All three places are taken.'; } }));

  // ---------- THE FLIGHT DOWN: the edges close, the eye falls out of the sky, and they open when the game is one's own
  async function down() {
    if (busy) return; busy = true; root.classList.add('gone'); H.film('fly'); sound.play('whoosh', { rate: 0.6 }); const inside = was === 'inside' || inV || inA || inR || inF, g = inside ? null : pose(w), up1 = w.m.up.clone(), e = w.eye; eyeOn?.(0, e); const b = BODY[where], c = b.at, p0 = e.position.clone(), q0 = e.quaternion.clone(), up0 = e.up.clone(), look0 = B.copy(c).addScaledVector(Y, b.up * b.r / 19).addScaledVector(V(1, 0, 0).applyQuaternion(q0), -19 * b.r / 19).clone(), r0 = p0.distanceTo(c), d0 = p0.clone().sub(c).normalize(), end = g ? g.p : c.clone().addScaledVector(d0, b.r + 11), r1 = end.distanceTo(c), d1 = end.clone().sub(c).normalize(), turn = new THREE.Quaternion().setFromUnitVectors(d0, d1), at1 = w.m.p.clone(), L = g ? 5 : 3; let k = 0;
    const n0 = 1 - dawn; w.lastly = null; let end_; const landed = new Promise(r => { end_ = r; });
    w.takeEye((dt, e) => { k = Math.min(1, k + dt / L); const x = k * k * k * (k * (k * 6 - 15) + 10), a = step(0, 0.86, k), r = mix(r0, r1, step(0.05, 1, k) * 0.45 + x * 0.55); dawn = 1 - n0 * (1 - step(0, 0.6, k)); if (n0 > 0.01) { sky(w, dawn < 0.5 ? 'night' : 'sunset', dawn < 0.5 ? 'sunset' : DAY, dawn < 0.5 ? dawn * 2 : dawn * 2 - 1); w.lastly = () => light(w, day, 1 - step(0.1, 0.75, dawn), 0); } else if (w.lastly) free();
      w.scene.fog.near = mix(90, 34, a); w.scene.fog.far = mix(420, 150, a); e.position.copy(d0).applyQuaternion(Q.identity().slerp(turn, a)).multiplyScalar(r).add(c); w.focus = B.copy(k < 0.4 ? c : at1).clone(); C.copy(look0).lerp(g ? at1 : c, step(0, 0.7, k)); D.copy(up0).lerp(up1, a).normalize(); w.skyUp = D.clone(); if (g) { M.lookAt(e.position, C, D); e.quaternion.setFromRotationMatrix(M).slerp(g.q, step(0.45, 1, k)); e.up.copy(D); } else { e.up.copy(up0); e.lookAt(C); } e.fov = mix(46, g ? g.f : 40, a) + 9 * sin(k * Math.PI) ** 2; e.updateProjectionMatrix(); if (k >= 1) end_(); });
    if (!g) { await wait(L - 0.45); H.veil(true); } await landed; await play('back', !g);
  }
  // the world is one's own now
  async function play(kind, veiled) {
    if (veiled) await wait(0.3); const from = kind === 'back' ? null : bed(w); if (from) { w.put(from.p, from.out); w.me.shown = 1; } free(); if (inV && kind === 'back') R.val.enter(); if (inA && kind === 'back') R.anti.enter(); if (inR && kind === 'back') R.rib.enter(); if (inF && kind === 'back') R.fir.enter(); if (veiled || kind === 'cut') { w.eyeBy = null; w.cam.fresh = true; } else w.giveEye(); w.meSet = false; H.veil(false); H.film(); Save.waiting.on = false; if (kind !== 'back') Save.begin(); Save.store(); setTimeout(() => root.remove(), 800); await begin(kind);
  }
  // ---------- THE FILM. mine: the place where a new journey begins with it. 0: one only watches it, and is back in the menu afterwards
  async function film(mine) {
    if (busy) return; busy = true; root.classList.add('gone'); H.film('tale'); H.veil(true, '#05070c'); await wait(0.45); if (mine) await take(mine, true); const m = w.m, keep = { p: m.p.clone(), a: m.ahead.clone() }, b = bed(w); free(); w.put(b.p, b.out); let who = w.me; if (!mine) { who = await w.addBeing('Whimlet', b.p, b.up, b.out, 1); who.always = true; w.me.shown = 0; }
    const F = opening(w, { hero: who, root: hud, sound, pose: pose(w) }); window.theFilm = F; sound.music('opening', 0.05, () => F.t); H.veil(false, '#05070c'); const cut = await F.end;
    if (cut || !mine) { H.veil(true, '#05070c'); await wait(0.45); } F.gone(); sound.music('meadow', cut ? 0.8 : 3); setTimeout(() => sound.forget?.('opening'), 5000);
    if (mine) { root.classList.add('gone'); await play(cut ? 'cut' : 'new'); H.veil(false, '#05070c'); return; }
    w.removeBeing(who); w.put(keep.p, keep.a); H.film(); dawn = up = 1; circle(); H.veil(false, '#05070c'); root.classList.remove('gone'); busy = false; menu();
  }
  // ---------- the first touch: from here on there is sound
  const first = async e => { if (page !== 'title' || busy || e.type === 'keydown' && e.repeat) return; busy = true; setTimeout(() => { if (page === 'menu') busy = false; }, 350); removeEventListener('keydown', first); root.removeEventListener('pointerup', first); sound.wake(); busy = false; sound.music('meadow'); menu(); busy = true; };
  return { get page() { return page; }, set t(x) { t = x; }, set dawn(x) { dawn = x; }, down, film, menu, saves, settings, orbit: circle,
    async open() { circle(); tell('', 1); title(); let eager = null; const early = e => { eager = e; }; root.addEventListener('pointerup', early); body.classList.add('wait'); await wait(0.5); root.classList.add('live'); up = 1; await wait(0.9); body.classList.remove('wait'); root.removeEventListener('pointerup', early); root.addEventListener('pointerup', first); addEventListener('keydown', first); if (eager) first(eager); } };
}
