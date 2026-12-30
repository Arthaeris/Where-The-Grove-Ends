// THE OPENING FILM. How the one world came apart, and why the grove is still there. All of it is the game's own picture, moved by one clock (seconds),
// so that every moment looks the same however fast the phone is. The music (tunes.js, 'opening') has bars of 10/3 seconds, and every cut falls on a bar
import * as THREE from 'three';
import { V, step, clamp, mix } from '../world/field.js';
import { whole, R } from './whole.js';
import { strange } from './strange.js';
import { light as shine, sky as mood_ } from './light.js';
import { basis } from '../being.js';
import { HOME, GR } from '../realms/grove.js';
import { START } from '../realms/hollow-play.js';
const { sin, cos, max, min, PI } = Math, BAR = 10 / 3, Y = V(0, 1, 0), AT = V(0, -900, 0), A = V(), B = V(), C = V(), Q = new THREE.Quaternion();
export const LONG = 73.4, TORN = 6 * BAR;
// what is said: from, to, words. Every line speaks of what is seen while it stands there
export const LINES = [
  [1.8, 6.4, 'Once, there was one world.'], [7.2, 12.8, 'You could walk from the snow to the sea, and all the way around.'],
  [14.4, 17.4, 'Then came one night.'], [18, 20.6, 'The ground began to tear.'], [22, 27, 'Land after land broke loose. Nobody saw who did it.'],
  [30.6, 34.6, 'They drifted far out into the dark.'], [35.2, 39.6, 'And out there, they grew into strange shapes.'],
  [40.9, 44.6, 'Only one small piece held on.'], [45.4, 49.7, 'An old tree had its roots around it, and it did not let go.'],
  [51, 55.4, 'And between those roots, somebody small slept through it all.'], [56.4, 59.8, 'Until the morning came.'],
];
const TITLE = [64.6, 70.2], line = t => LINES.find(l => t >= l[0] && t < l[1]);
// a soft way through points [time, x, y, z]: no corners, no stops
const way = (l, t, out) => { let i = 0; while (i < l.length - 2 && t > l[i + 1][0]) i++; const p = l[max(0, i - 1)], a = l[i], b = l[i + 1], n = l[min(l.length - 1, i + 2)], k = clamp((t - a[0]) / (b[0] - a[0])), k2 = k * k, k3 = k2 * k, h = b[0] - a[0], f = j => { const m0 = i ? (b[j] - p[j]) / (b[0] - p[0]) * h : 0, m1 = i < l.length - 2 ? (n[j] - a[j]) / (n[0] - a[0]) * h : 0; return (2 * k3 - 3 * k2 + 1) * a[j] + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * b[j] + (k3 - k2) * m1; }; return out.set(f(1), f(2), f(3)); };
// the place where the sleeper lies: the start of the game. out: away from the old tree, where one looks when one wakes up
export const bed = w => { const d = w.field.drop(START.p), up = d.up.clone(), out = START.p.clone().sub(HOME); out.addScaledVector(up, -out.dot(up)); A.copy(HOME).addScaledVector(Y, GR).sub(d.p); out.copy(A).addScaledVector(up, -A.dot(up)).normalize().negate(); return { p: d.p.clone(), up, out, side: V().crossVectors(up, out).normalize() }; };

// hero: the being that sleeps. root: where the words go. Ends when the film is over or somebody skips it
export function opening(w, { hero, root, sound, pose }) {
  const O = whole(w.scene, AT), odd = ['cube', 'ring', 'ribbon'].map(n => strange(w.scene, n, AT, O.paint, O.form)), b = bed(w), el = document.createElement('div'); el.className = 'op'; el.innerHTML = '<p aria-live="polite"></p><h1>Where the<br>Grove Ends</h1><button class="op-skip">Skip</button>'; root.append(el); const words = el.firstChild, title = el.children[1];
  let t = 0, said = null, over = false, done, last = -1; const end = new Promise(r => { done = r; }), fogA = w.fogA.clone(), fog = [w.scene.fog.near, w.scene.fog.far], sky = w.sky, looks = w.wilds?.map(q => q.b) ?? [];
  el.lastChild.addEventListener('click', () => finish(true));
  const eyeAt = (e, p, to, fov, up = Y, roll = 0) => { e.position.copy(p); e.up.copy(up); e.lookAt(to); if (roll) e.rotateZ(roll); e.fov = fov; e.updateProjectionMatrix(); };
  const mood = (a, c, k) => mood_(w, a, c, k), cue = (s, f) => { if (last < s && t >= s && t - s < 0.5) f(); };
  // when each land breaks free: those one sees best go first, and always on the beat
  const order = ['water', 'frost', 'nature', 'echo', 'dusk', 'light', 'spore', 'fire', 'air', 'earth', 'dream', 'crystal', 'spark'], late = p => (order.indexOf(p.name) ?? 0) * BAR / 8;
  // the light. n: how much night
  let night = 0, dawn = 0, focus = V(); const near = w.beings.filter(x => x !== hero && x.box.position.distanceTo(b.p) < 7).map(x => [x, x.shown]); const light = () => { const s = w.sun, h = w.hemi; shine(w, fogA, night, dawn); if (t < 30) { s.position.copy(AT).add(A.set(-40, 60, 55)); s.target.position.copy(AT); h.position.set(0, 1, 0); } };
  const A2 = new THREE.Color();
  w.skyUp = Y; sky.first = true; w.focus = focus;
  const shot = (e, dt) => {
    const T = t; night = dawn = 0; w.scene.fog.near = 34; w.scene.fog.far = 150;
    if (T < 30) { // ---------- 1, 2: the whole world, and the night in which it tears
      sky.worlds.visible = false; O.box.visible = true; focus.copy(AT); O.U.uT.value = T; const n = step(13.6, 18.2, T), q = max(0, T - TORN); night = n; mood('day', 'night', n);
      // round the old tree, away from it, and there is the whole world: snow to the left, the sea in the middle
      const a = T < 13.4 ? mix(-2.5, 0.02, 1 - (1 - clamp(T / 13.4)) ** 1.5) : 0.02 + (T - 13.4) * 0.016, el_ = mix(0.98, 0.34, step(0.5, 11.5, T)), d = mix(43, 92, step(1.2, 12.5, T)) - 6 * step(13.4, TORN, T) + 26 * (1 - Math.exp(-q * 0.9)) + q * 1.6 - 40 * step(25, 31.5, T), sh = (step(16.6, TORN, T) * 0.12 + 1.5 * Math.exp(-q * 1.1) * (q > 0 ? 1 : 0));
      A.set(sin(a) * cos(el_), sin(el_), cos(a) * cos(el_)).multiplyScalar(d).add(AT); B.copy(AT); B.y += mix(R + 4.5, 5.2, step(1.5, 11.5, T)) + (R - 4) * step(24, 30.5, T); A.x += sin(T * 47) * sh * 0.5; A.y += sin(T * 53 + 1) * sh * 0.5; B.x += sin(T * 41 + 2) * sh * 0.35; eyeAt(e, A, B, mix(42, 46, step(0, 10, T)) + 5 * Math.exp(-q * 2) * (q > 0 ? 1 : 0), Y, sin(T * 37) * sh * 0.006);
      O.crack(step(16.4, TORN, T)); O.U.uHeat.value = step(18, TORN, T) * (1 - 0.8 * step(3, 9, q)); O.apart(T - TORN, late); O.air.material.uniforms.k.value = 0.5 * (1 - step(-1.5, 0.4, T - TORN)) * mix(1, 0.7, n); O.U.uAir.value.set('#bfe4ff').lerp(A2.set('#8f7ae8'), n); O.U.uAirK.value = mix(0.3, 0.42, n);
      LOOKS.glow = 0.55 + 0.5 * Math.exp(-q * 2.2) * (q > 0 ? 1 : 0); LOOKS.dark = max(1 - step(0, 1.7, T), step(29.2, 29.95, T));
    } else if (T < 40) { // ---------- 3: what became of the lands. A long lens on the far worlds of the sky
      sky.worlds.visible = false; O.box.visible = false; night = 0.75; mood('night', 'night', 0); LOOKS.glow = 0.55; const i = min(2, Math.floor((T - 30) / BAR)), s = T - 30 - i * BAR, k = s / BAR, F = FAR[i]; focus.copy(AT); if (last < 30 + i * BAR) sky.first = true; O.U.uT.value = T; O.U.uCrack.value = 0;
      const o = odd[i]; o.grow(step(-0.12, i > 1 ? 0.72 : 0.84, k)); o.box.rotation.set(F.tilt[0], F.spin[0] + F.spin[1] * k, F.tilt[1]); const a = F.az, d = mix(F.d[0], F.d[1], k); A.set(sin(a) * cos(F.el), sin(F.el), cos(a) * cos(F.el)).multiplyScalar(d).add(AT); B.copy(AT); B.y += F.y; eyeAt(e, A, B, 34, Y, mix(F.r, -F.r, k)); LOOKS.dark = max(1 - step(30, 30.7, T), step(39.5, 39.98, T));
    } else if (T < 50) { // ---------- 4: the grove. First from far away, all alone; then the tree and its roots
      sky.worlds.visible = false; O.box.visible = false; night = 1; mood('night', 'night', 0); w.scene.fog.near = 90; w.scene.fog.far = 420; LOOKS.glow = 0.62;
      if (T < 15 * BAR - 5) { const k = (T - 40) / 5, a = b.az + mix(-0.75, -0.45, k), d = mix(122, 90, step(-0.2, 1.1, k)); A.set(sin(a) * cos(0.2), sin(0.2), cos(a) * cos(0.2)).multiplyScalar(d).add(HOME); B.copy(HOME); B.y += 2.5; eyeAt(e, A, B, 40); focus.copy(HOME); }
      else { const k = (T - 45) / 5, s = k * k * (3 - 2 * k) * 0.6 + k * 0.4, a = b.az + mix(0.95, 0.42, s); w.scene.fog.near = 50; w.scene.fog.far = 220; A.set(sin(a), 0, cos(a)).multiplyScalar(mix(16.5, 13.5, s)).add(HOME); A.y += GR + mix(9.5, 1.6, s); B.copy(HOME); B.y += GR + mix(4.6, 2.6, s); eyeAt(e, A, B, mix(50, 46, s)); focus.copy(HOME).addScaledVector(Y, GR); }
      LOOKS.dark = max(1 - step(40, 40.8, T), step(49.5, 49.98, T));
    } else { // ---------- 5: the sleeper, the morning, the sky, and into the game
      sky.worlds.visible = true; O.box.visible = false; focus.copy(b.p); const m1 = step(55.6, 59.6, T), m2 = step(59, 64.4, T); night = 1 - step(56, 61.5, T); dawn = step(56, 59, T) * (1 - step(60.5, 66, T)); if (m2 > 0) mood('sunset', 'day', m2); else mood('night', 'sunset', m1); LOOKS.glow = 0.6;
      const P = b.p, U = b.up, F = b.out, S = b.side, q = step(50, 59.4, T);
      if (T < 19 * BAR) { // in front of it, the old tree behind it, always nearer
        const near = step(59.6, 62.6, T), d = mix(mix(5.6, 3.7, q), 2.7, near); A.copy(P).addScaledVector(F, d).addScaledVector(S, mix(mix(-1.5, 0.9, q), 0.5, near)).addScaledVector(U, mix(mix(1.5, 0.62, q), 0.55, near)); B.copy(P).addScaledVector(U, mix(mix(1.5, 0.95, q), 0.72, near)).addScaledVector(S, mix(0.5, 0.1, near)); eyeAt(e, A, B, mix(42, 36, q), U); LOOKS.dark = 1 - step(50, 51, T); }
      else { // behind it: up into the sky, and down again until the game begins
        const k = (T - 19 * BAR), dn = step(5.4, 10, k), g = pose; A.copy(P).addScaledVector(F, -2.5 - k * 0.09).addScaledVector(S, 0.7 - k * 0.05).addScaledVector(U, 0.62 + k * 0.03); const an = mix(0.2, 0.93, step(0.2, 3.6, k)); B.copy(A).addScaledVector(F, 10 * cos(an)).addScaledVector(U, 10 * sin(an)).addScaledVector(S, mix(-0.6, 1.9, step(0, 7, k))); eyeAt(e, A, B, mix(50, 60, step(0, 3.4, k)), U); e.position.lerp(g.p, dn); e.quaternion.slerp(g.q, dn); e.fov = mix(60, g.f, dn); e.updateProjectionMatrix(); LOOKS.dark = 0; }
    }
    for (const [x, s] of odd.entries()) s.box.visible = T >= 30 && T < 40 && x === min(2, Math.floor((T - 30) / BAR)); for (const [x, s] of near) x.shown = T < 19 * BAR ? 0 : s;
    // the sleeper
    if (T >= 45 && hero.c) { const s = hero.c.st, wake = 60.6, z = 1 - step(wake - 0.2, wake + 0.5, T), up_ = step(61.7, 62.6, T) * (1 - step(68.6, 71, T)); hero.shown = 1; hero.act = ''; s.sleep = z; hero.blink = T < wake ? -0.05 : T < wake + 0.35 ? 1 : T < wake + 0.47 ? -0.05 : T < wake + 0.75 ? 1 : T < wake + 0.87 ? -0.05 : max(hero.blink, 0.3); s.lookPitch = -0.42 * up_; hero.look = T > 60 && T < 63.4 ? 0.5 * sin(clamp((T - 61.1) / 0.6) * PI) : 0; const ly = 1 - step(wake + 0.15, wake + 0.7, T); hero.offset.y = -0.13 * ly; hero.squash = 1 - 0.13 * ly + (ly > 0.5 ? 0.022 * sin(T * 1.9) : 0.1 * Math.exp(-max(0, T - wake - 0.6) * 5) * sin((T - wake - 0.6) * 16) * (T > wake + 0.6 ? 1 : 0)); }
    // sounds that belong to things one sees
    cue(TORN, () => { sound.play('roar', { rate: 0.5, gain: 0.8 }); sound.play('heavy', { rate: 0.5 }); }); cue(16.6, () => sound.play('stone', { rate: 0.4 })); cue(17.7, () => sound.play('stone', { rate: 0.5, gain: 1.2 })); cue(18.8, () => sound.play('heavy', { rate: 0.6, gain: 0.7 })); for (let i = 1; i < 9; i++) cue(TORN + i * BAR / 4, () => sound.play('heavy', { rate: 0.55 + (i % 3) * 0.1, gain: 0.5, pan: i % 2 ? 0.5 : -0.5 })); cue(60.7, () => sound.play('blip', { rate: 1.5, gain: 0.5 })); cue(61.8, () => sound.play('blip', { rate: 1.9, gain: 0.5 })); cue(TITLE[0], () => sound.play('wonder', { gain: 0.6 }));
    const l = line(T); if (l !== said) { said = l; words.classList.toggle('on', !!l); if (l) words.textContent = l[2]; } title.classList.toggle('on', T > TITLE[0] && T < TITLE[1]); el.classList.toggle('late', T > LONG - 8); last = T;
  };
  b.az = Math.atan2(b.out.x, b.out.z); w.me.shown = hero === w.me ? 1 : 0; Q.copy(basis(b.up, b.out)); if (hero !== w.me) hero.set(b.p, b.up, b.out);
  w.takeEye((dt, e) => { if (over) return; t += dt; const m = sound.time?.('opening'); if (m !== null && m !== undefined) { const off = m - t; t += Math.abs(off) > 0.6 ? off : off * min(1, dt * 1.5); } if (t >= LONG) { t = LONG; shot(e, dt); return finish(false); } shot(e, dt); }); w.lastly = light;
  function finish(cut) { if (over) return; over = true; if (cut) el.classList.add('cut'); done(cut); }
  return { end, get t() { return t; }, set t(x) { t = x; last = x; }, words: el, gone() { for (const o of odd) o.free(); O.free(); for (const [x, s] of near) x.shown = s; w.lastly = null; w.skyUp = null; w.focus = null; w.fogA.copy(fogA); [w.scene.fog.near, w.scene.fog.far] = fog; sky.worlds.visible = true; sky.set('day'); w.blended = undefined; LOOKS.dark = 0; LOOKS.glow = 0.55; if (hero.c) { hero.c.st.sleep = 0; hero.c.st.lookPitch = 0; } hero.look = undefined; hero.offset.set(0, 0, 0); hero.squash = 1; setTimeout(() => el.remove(), 700); el.classList.add('gone'); } };
}
import { LOOK as LOOKS } from '../world/picture.js';
// a cube, a ring, a ribbon: from where one looks, how they turn, how near one comes
const FAR = [{ az: 0.7, el: 0.42, d: [39, 33], y: -1.6, r: 0.05, tilt: [0.1, 0.12], spin: [0.2, 0.75] }, { az: -1.4, el: 0.5, d: [33, 30], y: -1.9, r: -0.05, tilt: [0.35, 0.1], spin: [-0.9, 0.8] }, { az: 2.6, el: 0.78, d: [29, 31], y: -1.6, r: 0.05, tilt: [0.3, -0.12], spin: [2.4, 0.7] }];
