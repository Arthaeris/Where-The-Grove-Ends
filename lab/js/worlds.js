// WHAT THE FIVE WORLDS SHARE: portals one can see and walk through at any angle and size, old stones that listen to two elements, fire bowls that open a lock, and the team
import { THREE, V, UP, HUE, cap, basis, ease, gl, tones } from './core.js?v=3';
import { G, solid } from './kit.js?v=3';
const { sin, cos, PI, abs, min, max, sign, hypot } = Math;
export const OF = { elderbloom: 'nature', mossling: 'nature', emberkit: 'fire', lavalamb: 'fire', flurribun: 'frost', icicub: 'frost', puddlepip: 'water', dribblub: 'water', pebbluff: 'earth', whiffle: 'air', origrue: 'air', zibble: 'spark', arcstag: 'spark', glimmoth: 'light', foalight: 'light', hoolet: 'dusk', umbat: 'dusk', prismite: 'crystal', geckore: 'crystal', puffcap: 'spore', truffloof: 'spore', dozling: 'dream', pillowisp: 'dream', whimlet: 'wonder', squeakit: 'echo' };
const soft = (dt, k) => 1 - Math.exp(-dt * k);

// ---------- WHAT ALL WORLDS HAVE IN COMMON: the golden thread, the sky of the flip side, the stone of the arches
export const NIGHTSKY = ['#1f1a52', '#6a55c0', '#241d58'], ARCH = [['#a89878', '#f0dfb8'], ['#8a7cc4', '#cbbcf7']], THREAD = ['#ffc83a', '#f0b52c'];
// a stitch of golden thread over the seam between the two sides
export const stitch = (k, p, up, along, z = 1) => { const b = basis(up, along), q = V(0, 0.012 * z, 0).applyQuaternion(b).add(p); k.on(q, up, 0, 1, () => {}); const x = new THREE.Vector3().crossVectors(up, along).normalize(); k.plank(q.clone().addScaledVector(up, 0.03 * z), along.clone().addScaledVector(x, 0.55).normalize(), up, 0.055 * z, 0.05 * z, 0.3 * z, THREAD[0], 1.05); };
// the threads every world hangs on, and other torn worlds far away
export function threads(k, r = 5, n = 7) {
  const line = (a, b, w) => { const d = b.clone().sub(a), l = d.length(), m = d.normalize(), u = abs(m.y) > 0.9 ? V(1, 0, 0) : UP, s = 7; let p = a.clone(); for (let i = 1; i <= s; i++) { const t = i / s, q = a.clone().addScaledVector(m, l * t).addScaledVector(u, -sin(t * PI) * l * 0.05), e = q.clone().sub(p), len = e.length(); k.on(p, e.normalize(), 0, 1, () => k.add('tube', THREAD[1], 0, 0, 0, w, len, w, 0, 0, 0, 1.05)); p = q; } };
  for (let i = 0; i < n; i++) { const a = i * 2.4 + 0.5, e = -0.75 + 1.5 * ((i * 0.618) % 1), d = V(cos(a) * cos(e), sin(e), sin(a) * cos(e)); line(d.clone().multiplyScalar(r * 0.93), d.clone().multiplyScalar(62), 0.028); }
  const far = [['box', '#8fb6d8', 1.9], ['ring', '#d8a878', 2.6], ['round', '#7fc08a', 1.8], ['ring', '#b0a0e4', 2.1], ['box', '#c79ad0', 1.4], ['round', '#e6c27a', 1.3]];
  far.forEach(([w, c, s], i) => { const a = i * 1.05 + 0.35, e = (i % 3 - 0.7) * 0.42, d = V(cos(a) * cos(e), sin(e), sin(a) * cos(e)).multiplyScalar(36 + i * 2.5); k.on(d, V(sin(i), 1, cos(i * 2)).normalize(), i, s, () => { if (w === 'ring') for (let j = 0; j < 16; j++) k.add('ball', c, cos(j * 0.3927) * 1.1, 0, sin(j * 0.3927) * 1.1, 0.34, 0.3, 0.34); else k.add(w, c, 0, w === 'box' ? -0.7 : 0, 0, w === 'box' ? 1.4 : 1); }); });
}
// a spindle: turns the shape of the world. All shapes that move have one
export function spindle(L, n) {
  const z = n.gs ?? 1, side = V(...(n.side ?? [0.9, 0.25, 0.5])), f = basis(n.up, side), at = n.p.clone().add(V(0, 0, 0.72 * z).applyQuaternion(f)), g = new THREE.Group(), post = L.build(k => k.on(V(), UP, 0, 1, () => { k.add('tube', '#7a5cae', 0, -0.1, 0, 0.3, 0.18, 0.3); k.add('tube', '#8a5a34', 0, 0, 0, 0.055, 1.25, 0.055); k.add('ball', '#ffc83a', 0, 1.28, 0, 0.11); })), wheel = L.build(k => k.on(V(), UP, 0, 1, () => { k.add('tube', '#a8703f', 0, 0.2, 0, 0.3, 0.07, 0.3); k.add('tube', '#a8703f', 0, 0.9, 0, 0.3, 0.07, 0.3); for (let i = 0; i < 7; i++) k.add('tube', THREAD[i % 2], 0, 0.27 + i * 0.09, 0, 0.17 + 0.05 * sin((i + 0.5) / 7 * PI), 0.088, 0.17 + 0.05 * sin((i + 0.5) / 7 * PI), 0, i * 0.4); k.add('ball', '#fff0b0', 0.24, 0.55, 0, 0.05); }));
  g.add(post, wheel); L.scene.add(g); g.position.copy(at); g.quaternion.copy(f); g.scale.setScalar(z); n.spindle = { g, wheel }; return g;
}

// a body of its own shape. color(p, n): the color at one corner of a face
export function body(L, geo, color, { cast = false, parent = L.scene, smooth = true } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, c = new Float32Array(p.count * 3), a = V(), n = V(), q = new THREE.Color(); if (!g.attributes.normal) g.computeVertexNormals();
  for (let i = 0; i < p.count; i += 3) { a.set(0, 0, 0); n.set(0, 0, 0); for (let j = 0; j < 3; j++) { a.x += p.getX(i + j) / 3; a.y += p.getY(i + j) / 3; a.z += p.getZ(i + j) / 3; n.x += g.attributes.normal.getX(i + j); n.y += g.attributes.normal.getY(i + j); n.z += g.attributes.normal.getZ(i + j); } if (!smooth || color.length > 2) { q.set(color(a, n.normalize(), i)); for (let j = 0; j < 3; j++) q.toArray(c, (i + j) * 3); } else for (let j = 0; j < 3; j++) { q.set(color(a.fromBufferAttribute(p, i + j), n.fromBufferAttribute(g.attributes.normal, i + j))); q.toArray(c, (i + j) * 3); } }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); const m = new THREE.Mesh(g, solid); m.receiveShadow = true; m.castShadow = cast; parent.add(m); return m;
}
// a round spot at every place, in its colors
export const spots = (L, k, pick, r = 0.56) => { for (const n of L.nodes.values()) if (!n.gate && !n.bare) { const c = pick(n); if (!c) continue; const s = r * (n.gs ?? 1); k.on(n.p, n.up, 0, 1, () => { k.add('tube', c[0], 0, -0.07 * s, 0, s * 1.14, 0.1 * s, s * 1.14); k.add('tube', c[1], 0, -0.03 * s, 0, s, 0.1 * s, s); }); } };
export const lit = (L, at, { color = '#fff0d6', sun = 2.1, sky = 1.25, far = 13, side = -7, back = -8 } = {}) => { const { p, up, right, ahead } = at, z = L.lights; z.sky.position.copy(up).multiplyScalar(10); z.sky.intensity = sky; z.sun.intensity = sun; z.sun.color.set(color); z.sun.position.copy(p).addScaledVector(right, side).addScaledVector(up, far).addScaledVector(ahead, back); z.sun.target.position.copy(p); z.rim.position.copy(p).addScaledVector(right, 6).addScaledVector(up, 4).addScaledVector(ahead, 8); z.rim.target.position.copy(p); for (const l of [z.sun, z.rim]) { l.updateMatrixWorld(); l.target.updateMatrixWorld(); } z.sky.updateMatrixWorld(); };
export const paint = (L, [a, b, c]) => { const u = L.dome.material.uniforms; u.a.value.copy(a); u.b.value.copy(b); u.c.value.copy(c); };
export const tint = l => l.map(x => new THREE.Color(x));
export const mix = (a, b, k) => a.map((x, i) => x.clone().lerp(b[i], k));
export const stand = L => { const f = L.frame; return { p: L.pos.p, up: f.up, ahead: f.ahead, right: new THREE.Vector3().crossVectors(f.ahead, f.up) }; };

// ---------- PORTALS TO WALK THROUGH
// face: the way out of it. to: the other end. gs: its size
export const gate = (L, id, p, up, face, to, color, o = {}) => L.node(id, V(...p).toArray(), { up: V(...up).toArray(), face: V(...face).toArray(), gate: to, room_: color, back: 0, ...o });
const place = n => new THREE.Matrix4().compose(n.p, basis(n.up, V(...n.face)), V(1, 1, 1).multiplyScalar(n.gs ?? 1));
export const through = (a, b) => place(b).multiply(new THREE.Matrix4().makeRotationY(PI)).multiply(place(a).invert());
export function arches(L, look = () => ['#b8b0d0', '#e2dcf2']) { for (const n of L.nodes.values()) if (n.gate) { const [c, d] = look(n); n.arch = L.build(k => k.on(n.p, n.up, 0, 1, () => {})); n.arch.add(L.build(k => k.on(V(), UP, 0, 1, () => { for (const x of [-0.98, 0.98]) { k.add('box', c, x, -0.1, 0, 0.26, 1.6, 0.34); k.add('box', d, x, 1.45, 0, 0.36, 0.14, 0.44); } k.add('half', c, 0, 1.58, 0, 0.98, 0.98, 1.2); k.add('box', d, 0, -0.06, 0.1, 1.7, 0.08, 0.7); }))); n.arch.position.copy(n.p); n.arch.quaternion.copy(basis(n.up, V(...n.face))); n.arch.scale.setScalar(n.gs ?? 1); } L.rt = [0, 1].map(() => new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: 2 })); }
export function cross(L, n) {
  const o = L.nodes.get(n.gate), M = through(n, o), dir = v => v.transformDirection(M), q = new THREE.Quaternion(), z = (o.gs ?? 1) / (n.gs ?? 1); M.decompose(V(), q, V());
  L.at = o; L.near = o; L.k *= z; if (abs(L.k - 1) < 0.01) L.k = 1; L.pos.p.copy(o.p); L.pos.up.copy(o.up); dir(L.pos.ahead); dir(L.frame.ahead); dir(L.frame.up); L.cam.p.applyMatrix4(M); L.cam.at.applyMatrix4(M); dir(L.cam.up);
  L.history.forEach(h => { h.p.applyMatrix4(M); dir(h.up); dir(h.ahead); }); for (const b of [L.me, ...L.pals]) { b.box.position.applyMatrix4(M); b.q.premultiply(q); b.box.quaternion.copy(b.q); b.size *= z; b.box.scale.setScalar(b.size); } L.me.box.position.copy(o.p); if (L.route) L.route = null; L.def.crossed?.(L, n, o);
}
// what lies behind the two nearest portals is drawn first, seen from where one would stand there, and lit as it would be there
export function before(L, w, h) {
  const all = [...L.nodes.values()].filter(n => n.gate && n.portal), list = [], eye = L.eye.position; L.eye.updateMatrixWorld();
  for (const n of all) { const front = V(...n.face).dot(eye.clone().sub(n.p)) > 0.03; n.shows = front; const d = n.p.distanceTo(L.pos.p); if (front && d < 11 * L.k + 3 && eye.clone().sub(n.p).dot(n.up) > 0) { n.far = d; list.push(n); } n.portal.visible = n.arch.visible = false; }
  list.sort((a, b) => a.far - b.far); const W = Math.round(w * 0.6), H = Math.round(h * 0.6), live = new Set, me = stand(L);
  list.slice(0, 2).forEach((n, i) => {
    const o = L.nodes.get(n.gate); if (!o) return; const M = through(n, o), cam = L['gateEye' + i] ??= new THREE.PerspectiveCamera(), rt = L.rt[i]; live.add(n);
    cam.near = L.eye.near; cam.far = L.eye.far; cam.projectionMatrix.copy(L.eye.projectionMatrix); cam.matrixAutoUpdate = cam.matrixWorldAutoUpdate = false; cam.matrix.multiplyMatrices(M, L.eye.matrixWorld); cam.matrixWorld.copy(cam.matrix); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    // nothing in front of the other end may be in the way: the picture starts right at it
    const N = V(...o.face), pl = new THREE.Plane().setFromNormalAndCoplanarPoint(N, o.p.clone().addScaledVector(N, 0.02 * (o.gs ?? 1))).applyMatrix4(cam.matrixWorldInverse), P = cam.projectionMatrix.elements, c = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), q = new THREE.Vector4((sign(c.x) + P[8]) / P[0], (sign(c.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); c.multiplyScalar(2 / c.dot(q)); P[2] = c.x; P[6] = c.y; P[10] = c.z + 1; P[14] = c.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    if (rt.width !== W || rt.height !== H) rt.setSize(W, H); const dir = v => v.clone().transformDirection(M), there = { p: me.p.clone().applyMatrix4(M), up: dir(me.up), ahead: dir(me.ahead), right: dir(me.right), gate: o };
    const keep = L.dome.position.clone(), turn = L.dome.quaternion.clone(); L.def.mood(L, there, true); L.dome.position.setFromMatrixPosition(cam.matrixWorld); L.dome.quaternion.setFromUnitVectors(UP, there.up); L.dome.updateMatrixWorld(); gl.setRenderTarget(rt); gl.clear(); gl.render(L.scene, cam); gl.setRenderTarget(null); L.dome.position.copy(keep); L.dome.quaternion.copy(turn);
    const u = n.portal.material.uniforms; u.far_.value = rt.texture; u.px.value.set(1 / w, 1 / h); });
  if (list.length) L.def.mood(L, me, false);
  for (const n of all) { const u = n.portal.material.uniforms, on = live.has(n); u.live.value = on ? 1 : 0; u.open.value = on ? n.wide ?? 1 : 0; const z = n.gs ?? 1, away = n.p.distanceTo(L.pos.p), block = (!n.shows && away < 2.4 * L.k) || (away > 1.6 * z && n.p.clone().addScaledVector(n.up, z).distanceTo(eye) < 1.9 * z); n.portal.visible = n.arch.visible = !block; }
}

// ---------- OLD STONES: two elements together wake them. What they open is never needed to get through
// way: the hidden way. look: what it is made of. steps grow one after the other
export const SEE = { flower: ['#ff9ccb', '#ffd95a', '#ffffff'], light: ['#fff3b0', '#ffd84a'], ice: ['#d8f2ff', '#a8dcf6'], mushroom: ['#e2614a', '#e8936c'], star: ['#fff2c4', '#ffd95a'] };
export function stone(L, id, w, need, look, { size = 0.34, wide = 0.3, aside = 0.75 } = {}) {
  const n = L.nodes.get(id), z = n.gs ?? 1, s = { n, w, need, k: 0, on: false, steps: [] }; n.stone = s; w.hush = true; w.open = () => s.k >= 1; (L.stones ??= []).push(s);
  const f = basis(n.up, V(...(n.side ?? [1, 0.2, 0.3]))), at = n.p.clone().add(V(0, 0, aside * z).applyQuaternion(f)), g = L.build(k => k.on(V(), UP, 0, z, () => { k.add('box', '#8d86a4', 0, -0.15, 0, 0.62, 1.05, 0.26, 0, 0, 0.04); k.add('stone', '#a49dba', 0, 0.92, 0, 0.36, 0.2, 0.18); need.forEach((e, i) => { k.add('gem', '#4c4666', i ? 0.15 : -0.15, 0.5, 0.1, 0.13, 0.08, 0.13, PI / 2); k.add('ball', HUE[e], i ? 0.15 : -0.15, 0.5, 0.17, 0.1, 0.1, 0.07, 0, 0, 0, 1.15); k.add('ball', HUE[e], i ? 0.15 : -0.15, 0.5, -0.12, 0.1, 0.1, 0.07, 0, 0, 0, 1.15); }); }));
  g.position.copy(at); g.quaternion.copy(basis(n.up, n.p.clone().sub(at)));
  const c = SEE[look], m = max(3, Math.round(w.long / (size * z))); for (let i = 1; i < m; i++) { const q = L.spot(w, i / m * w.long), h = L.build(k => k.on(V(), UP, 0, z, () => { const col = c[i % c.length];
    if (look === 'flower') { k.add('tube', '#5cae56', 0, -0.16, 0, wide * 0.7, 0.1, wide * 0.7); for (let j = 0; j < 6; j++) k.add('ball', col, cos(j * 1.047) * wide * 0.62, -0.05, sin(j * 1.047) * wide * 0.62, wide * 0.42, 0.05, wide * 0.42); k.add('ball', '#ffc83a', 0, -0.03, 0, wide * 0.32, 0.05, wide * 0.32); }
    else if (look === 'light') k.add('gem', col, 0, -0.09, 0, wide, 0.08, wide, 0, i, 0, 1.12); else if (look === 'ice') { k.add('gem', col, 0, -0.12, 0, wide * 1.1, 0.12, wide * 1.1, 0, i * 0.8); k.add('gem', '#ffffff', wide * 0.8, -0.1, 0.05, 0.06, 0.26, 0.06, 0, 0, -0.3); }
    else if (look === 'mushroom') { k.add('tube', '#fff0d8', 0, -0.6, 0, 0.09, 0.5, 0.09); k.add('ball', col, 0, -0.12, 0, wide * 1.15, 0.12, wide * 1.15); for (let j = 0; j < 3; j++) k.add('disc', '#fff6e4', cos(j * 2.1 + i) * wide * 0.6, 0.0, sin(j * 2.1 + i) * wide * 0.6, 0.06); }
    else k.add('star', col, 0, -0.06, 0, wide * 1.25, wide * 1.25, 0.3, PI / 2, 0, i, 1.12); })); h.position.copy(q.p); h.quaternion.copy(basis(q.up, q.along)); h.scale.setScalar(0.001); h.visible = false; s.steps.push(h); } return s;
}
export const has = (L, e) => [L.me, ...L.pals].find(b => OF[b.name] === e);
export function wake(L, s) { if (s.on) return; const who = s.need.map(e => has(L, e)); if (who.some(x => !x)) return; s.on = true; L.busy = true; L.say(null); s.who = who; who.forEach(b => { b.act = 'cast'; }); }
const list = l => l.length < 2 ? l[0] : l.slice(0, -1).join(', ') + ' and ' + l.at(-1);

// ---------- FIRE BOWLS: when all burn, the lock on w opens
export function bowls(L, ids, w, { aside = 0.8 } = {}) {
  L.bowls = ids.map(id => { const n = L.nodes.get(id), z = n.gs ?? 1, f = basis(n.up, V(...(n.side ?? [1, 0.2, 0.3]))), at = n.p.clone().add(V(0, 0, aside * z).applyQuaternion(f)), put = g => { g.position.copy(at); g.quaternion.copy(basis(n.up, V(...(n.side ?? [1, 0.2, 0.3])))); return g; };
    n.stand_ = put(L.build(k => k.on(V(), UP, 0, z, () => { k.add('tube', '#8f86a8', 0, -0.1, 0, 0.16, 0.65, 0.16); k.add('gem', '#6e6688', 0, 0.75, 0, 0.36, -0.25, 0.36); k.add('disc', '#2c2540', 0, 0.755, 0, 0.29); k.add('ring', '#ffc83a', 0, 0.76, 0, 0.36); })));
    n.fire = put(L.build(k => k.on(V(), UP, 0, z, () => { k.add('ball', '#ff7a2a', 0, 0.84, 0, 0.24, 0.24, 0.24, 0, 0, 0, 1.3); k.add('cone', '#ff8a34', 0, 0.84, 0, 0.22, 0.72, 0.22, 0, 0, 0, 1.3); k.add('cone', '#ffcf5a', 0.03, 0.82, 0.08, 0.14, 0.46, 0.14, 0, 0, 0, 1.35); }))); n.fire.scale.setScalar(0.001); n.fire.visible = false; n.bowl = true; return n; });
  const q = L.spot(w, w.long * 0.5), z = w.a.gs ?? 1; L.lock = { w, left: 1, g: L.build(k => k.on(V(), UP, 0, z, () => { for (const x of [-0.56, 0.56]) { k.add('tube', '#6e6688', x, -0.1, 0, 0.09, 1.25, 0.09); k.add('ball', '#ffc83a', x, 1.18, 0, 0.12); } for (let i = 0; i < 5; i++) k.add('tube', '#c9a13c', -0.38 + i * 0.19, -0.1, 0, 0.035, 1.05, 0.035); k.add('box', '#c9a13c', 0, 0.3, 0, 1.05, 0.07, 0.07); k.add('box', '#c9a13c', 0, 0.78, 0, 1.05, 0.07, 0.07); for (let i = 0; i < 8; i++) { const a = i * 0.785; k.add('ball', i % 2 ? '#ffd86a' : '#f0b52c', cos(a) * 0.17, 0.55 + sin(a) * 0.17, 0.05 * (i % 2 ? 1 : -1), 0.12); } k.add('ball', '#fff0b0', 0, 0.55, 0.1, 0.12); })) }; L.lock.g.position.copy(q.p); L.lock.g.quaternion.copy(basis(q.up, q.along)); w.lock = true; w.open = () => L.lock.left < 0.05;
}
export const burning = L => (L.bowls ?? []).filter(n => n.burns).length;
export function light(L, n) { if (n.burns) return; n.burns = true; n.fire.visible = true; const left = L.bowls.length - burning(L); L.say({ text: left ? 'It burns. ' + (left === 1 ? 'One more bowl is cold.' : left + ' more bowls are cold.') : 'Both bowls burn. Somewhere a knot comes undone.' }); }

// what one is told on arriving
export function meet(L, n) {
  if (n.gate) return cross(L, n); if (n.room || n.end) return;
  if (n.bowl) return L.say(n.burns ? { text: 'The fire bowl burns.' } : { text: 'A cold fire bowl.', go: 'Light it', act: () => light(L, n) });
  if (n.stone && !n.stone.on) { const e = n.stone.need, b = e.map(x => has(L, x)); return L.say(b.every(Boolean) ? { text: list(b.map(x => cap(x.name))) + ' can wake the old stone.', go: 'Wake it', act: () => wake(L, n.stone) } : { text: `An old stone. It listens to ${e[0]} and ${e[1]} together.` }); }
  const l = L.lock; if (l && l.left > 0.5 && n.ways.includes(l.w)) return L.say({ text: `A knot of thread. ${burning(L)} of ${L.bowls.length} fire bowls burn.` }); L.def.told?.(L, n);
}
export function going(L, dt) {
  L.def.mood(L, stand(L), false); L.dome.quaternion.setFromUnitVectors(UP, L.frame.up);
  for (const s of L.stones ?? []) if (s.on && s.k < 1) { s.t = (s.t ?? 0) + dt; s.k = min(1, max(0, (s.t - 0.5) / 1.9)); L.look_ = s.k < 1 ? L.spot(s.w, s.w.long * min(0.75, 0.15 + s.k * 0.7)).p : null; if (s.k >= 1) { L.busy = false; s.who.forEach(b => { b.act = ''; }); } s.steps.forEach((g, i) => { const x = ease((s.k * (s.steps.length + 3) - i) / 3); g.visible = x > 0.01; g.scale.setScalar(max(0.001, x)); }); }
  for (const n of L.bowls ?? []) if (n.burns) { n.up_ = (n.up_ ?? 0) + (1 - (n.up_ ?? 0)) * soft(dt, 6); const f = 1 + 0.08 * sin(L.t * 13 + n.p.x) + 0.05 * sin(L.t * 21); n.fire.scale.set(n.up_, max(0.001, n.up_ * f), n.up_); }
  const l = L.lock; if (l && l.left > 0 && burning(L) === L.bowls.length) { l.left = max(0, l.left - dt * 0.9); l.g.scale.set(1, max(0.001, ease(l.left)), 1); l.g.visible = l.left > 0.01; }
}
// ---------- THE TEAM: another one to try what the stones do
export const TEAM = { name: 'Change team', act: async L => { if (L.busy || L.swaps) return; L.swaps = true; const t = L.def.teams; L.team = ((L.team ?? 0) + 1) % t.length; const old = L.pals; L.pals = []; const l = []; for (const f of t[L.team]) l.push(await L.being(f, L.pos.p, L.pos.up, 0, (L.def.span ?? 0.95) * 0.62)); for (const b of old) { L.scene.remove(b.box); L.beings = L.beings.filter(x => x !== b); b.c?.free(); } L.pals = l; L.history = []; L.swaps = false; L.near = null; L.say({ text: 'With you now: ' + l.map(b => cap(b.name) + ', ' + OF[b.name]).join(' and ') + '.' }); } };
