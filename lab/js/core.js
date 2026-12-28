// THE ENGINE OF THE LAB: a level is a net of paths in space. One walks along them with the stick, whatever way they lead: up a trunk, over an edge, upside down.
// A level (see levels-*.js) gives: nodes (places), ways between them, what stands around, and how the camera follows
import * as THREE from 'three';
import { canvas, gl, sized, picture, setScene } from './picture.js?v=3';
import { buildPlace, PLACES } from './kit.js?v=3';
import { EDGE, tones } from '../../game/js/portal.js?v=6';
import { pose } from '../../game/creatures/src/creatures/species.js';
import { makeCreature, requestKit } from '../../game/creatures/src/creatures/kit.js';
import { CREATURE_UNIFORMS } from '../../game/creatures/src/creatures/sculpt.js';
export { THREE, canvas, gl, PLACES };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
export const HUE = { nature: '#6CC46A', fire: '#F08840', spark: '#FFD84A', dusk: '#A99BE6', water: '#5FB8F0', frost: '#8fd4ff', crystal: '#D49CFF', spore: '#E8936C', dream: '#C3B2F5', earth: '#D9A860', air: '#9FD0FF', light: '#FFE08A', chest: '#FFC83A', legend: '#FFC83A', shop: '#FF8A3C', event: '#A67CFF', way: '#5FE0C8' };
const ease = x => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x));
// what is seen in a portal: a small still picture of that realm
const rooms = {};
function roomTex(el) {
  if (rooms[el]) return rooms[el]; const s = new THREE.Scene(), p = PLACES[el]; lightsFor(s, p, V(0, 0, -0.2), 5); s.add(buildPlace(el, V(-1.02, 0.16, 1.5), V(1.12, 0.16, -1.7), 0)); s.fog = new THREE.Fog(p.sky[1], 11, 30);
  const c = new THREE.PerspectiveCamera(34, 1, 0.1, 90); c.position.set(-1.2, 2.2, 6); c.lookAt(0, 0.9, -0.6); const rt = new THREE.WebGLRenderTarget(192, 192, { samples: 4, type: THREE.HalfFloatType }); setScene(s); gl.setRenderTarget(rt); gl.clear(); gl.render(s, c); gl.setRenderTarget(null); return rooms[el] = rt.texture;
}
function lightsFor(s, p, at, wide, dir = [-3.6, 6.4, 4.6]) {
  const sky = new THREE.HemisphereLight(p.light ?? '#ffffff', p.bounce ?? '#a898d0', p.dim ?? 1.25), sun = new THREE.DirectionalLight(p.sun ?? '#fff0d6', p.power ?? 2.1 * (p.dim ?? 1.25) / 1.25), rim = new THREE.DirectionalLight('#cfe0ff', 0.9);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4; const S = sun.shadow.camera; S.left = S.bottom = -wide; S.right = S.top = wide; S.near = 0.1; S.far = wide * 8;
  const place = p2 => { sun.position.copy(p2).add(V(...dir).multiplyScalar(wide / 2.6)); sun.target.position.copy(p2); rim.position.copy(p2).add(V(4, 3, -5)); rim.target.position.copy(p2); }; place(at); s.add(sky, sun, sun.target, rim, rim.target); return { sky, sun, rim, place };
}
const heavenVS = 'varying float y; void main() { y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
function heaven([a, b], low) { const m = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color(a) }, b: { value: new THREE.Color(b) }, c: { value: new THREE.Color(low ?? b) } }, vertexShader: heavenVS, fragmentShader: 'varying float y; uniform vec3 a, b, c; void main() { gl_FragColor = vec4(y > 0.0 ? mix(b, a, smoothstep(0.0, 0.5, y)) : mix(b, c, smoothstep(0.0, 0.5, -y)), 1.0); }' })); m.renderOrder = -1; m.frustumCulled = false; return m; }

// ---------- PORTALS
const PORTAL_FS = 'varying vec2 q; uniform vec2 R, px; uniform float T, t, open, live, see; uniform vec3 hot, mid, deep; uniform sampler2D room, far_;' + EDGE + `void main() { vec2 b = bent(q, R, T); float r = length(b / R), a = atan(b.y, b.x), s = 0.5 + 0.5 * sin(a * 3.0 + log(r + 0.08) * 5.5 + t * 2.2); vec3 eddy = mix(deep * 0.55, mid, smoothstep(0.45, 0.62, s) * 0.8); eddy = mix(eddy, hot, smoothstep(0.35, 0.0, r) * 0.8);
  vec3 seen = pow(clamp(texture2D(room, vec2(0.5, 0.5) + b / max(R.x, R.y) * 0.42).rgb, 0.0, 1.0), vec3(1.0 / 2.2)); if (live > 0.5) seen = pow(clamp(texture2D(far_, gl_FragCoord.xy * px).rgb, 0.0, 1.0), vec3(1.0 / 2.2));
  vec4 c = edge(q, R, T, t, length(fwidth(q)) * 0.6, hot, mid, deep, mix(eddy, seen, open)); if (c.a < 0.004) discard; vec3 lin = pow(max(c.rgb / max(c.a, 0.001), 0.0), vec3(2.2)); lin *= 1.0 + 0.2 * smoothstep(0.55, 1.0, max(lin.r, max(lin.g, lin.b))); gl_FragColor = vec4(lin * c.a, c.a) * see; }`;
export function portal(w, h, color, el, { open = 1, T = 0.14 } = {}) {
  const c = tones(color), k = 2.1, vec = x => ({ value: V(x.r, x.g, x.b) }), m = new THREE.Mesh(new THREE.PlaneGeometry(w * k, h * k).translate(0, h / 2, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { R: { value: new THREE.Vector2(w / 2, h / 2) }, T: { value: w * T }, t: { value: Math.random() * 20 }, hot: vec(c.hot), mid: vec(c.mid), deep: vec(c.deep), room: { value: roomTex(el) }, far_: { value: null }, px: { value: new THREE.Vector2(1, 1) }, open: { value: open }, live: { value: 0 }, see: { value: 1 } },
    vertexShader: 'varying vec2 q; uniform vec2 R; void main() { q = position.xy - vec2(0.0, R.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: PORTAL_FS }));
  m.h = h; m.w = w; return m;
}

// ---------- THE LEVEL
export class Level {
  constructor(def) {
    this.def = def; this.scene = new THREE.Scene(); this.nodes = new Map(); this.ways = []; this.t = 0; this.stick = V(); this.route = null; this.history = []; this.found = 0; this.moving = 0; this.say = () => {}; this.enter = null; this.beings = []; this.spin = []; this.k = 1;
    const p = { ...PLACES[def.el], ...def.look }; this.look = p; setScene(this.scene); this.scene.add(this.dome = heaven(p.sky, p.low)); this.lights = lightsFor(this.scene, p, V(), def.wide ?? 7, def.sun); if (p.fog) this.scene.fog = new THREE.Fog(p.fogColor ?? p.sky[1], ...p.fog);
    this.eye = new THREE.PerspectiveCamera(def.fov ?? 42, 1, 0.1, 160); this.cam = { p: V(0, 5, 10), at: V(), up: UP.clone(), fresh: true }; this.frame = { up: UP.clone(), ahead: V(0, 0, -1) };
  }
  // a place. room: {who, lv, color, el} or {thing}. end: a dead end with something small to find
  node(id, p, o = {}) { const n = { id, p: V(...p), up: V(...(o.up ?? [0, 1, 0])).normalize(), ways: [], ...o }; n.up = V(...(o.up ?? [0, 1, 0])).normalize(); this.nodes.set(id, n); return n; }
  // a way between two places. via: points in between, or f(t) -> [point, up]. open: a function, or false while it is shut. look: how it is paved
  way(a, b, o = {}) {
    const A = this.nodes.get(a), B = this.nodes.get(b), w = { a: A, b: B, open: true, ...o }, pts = [], ups = []; let curve = o.f; if (!curve) { const l = [A.p, ...(o.via ?? []).map(q => V(...q)), B.p], c = new THREE.CatmullRomCurve3(l, false, 'centripetal'); curve = t => [c.getPoint(t), (o.up ? V(...o.up(t)) : A.up.clone().lerp(B.up, t)).normalize()]; }
    for (let i = 0; i <= 48; i++) { const [p, u] = curve(i / 48); pts.push(p.isVector3 ? p : V(...p)); ups.push(u.isVector3 ? u : V(...u)); } w.pts = pts; w.ups = ups; w.len = [0]; for (let i = 1; i < pts.length; i++) w.len.push(w.len[i - 1] + pts[i].distanceTo(pts[i - 1])); w.long = w.len.at(-1); this.ways.push(w); A.ways.push(w); B.ways.push(w); return w;
  }
  drop(w) { this.ways = this.ways.filter(x => x !== w); for (const n of [w.a, w.b]) n.ways = n.ways.filter(x => x !== w); }
  can(w) { return typeof w.open === 'function' ? w.open(this) : w.open; }
  spot(w, s) { let i = 1; while (i < 48 && w.len[i] < s) i++; const k = (s - w.len[i - 1]) / Math.max(1e-6, w.len[i] - w.len[i - 1]), p = w.pts[i - 1].clone().lerp(w.pts[i], k), up = w.ups[i - 1].clone().lerp(w.ups[i], k).normalize(), j = Math.max(1, Math.min(47, i)), along = w.pts[j + 1].clone().sub(w.pts[j - 1]).normalize(); return { p, up, along }; }
  // what stands there. draw(k) uses the building kit; moves: a group that can be turned or lifted later
  build(draw, seed = 0) { const g = buildPlace(this.def.el, V(), V(), seed, draw); this.scene.add(g); return g; }
  // paves a way with boards or stones
  pave(k, w, { wide = 0.62, step = 0.27, colors = ['#c98f57', '#b57c47'], thick = 0.07, gap = 0.72, from = 0, to = 1 } = {}) { const n = Math.max(2, Math.round(w.long / step)); for (let i = 0; i <= n; i++) { const t = i / n; if (t < from || t > to) continue; const q = this.spot(w, t * w.long); k.plank(q.p, q.along, q.up, wide, thick, step * gap, colors[i % colors.length]); } }
  async being(name, p, up, turn, span, o = {}) { const b = new Being(this, name, span); b.home = { p: p.clone(), up: up.clone().normalize(), ahead: o.ahead }; b.turn = turn; b.follow = o.follow; await b.load(); b.put(b.home.p, b.home.up, o.ahead ?? null, turn); this.beings.push(b); return b; }
  async start(who = 'elderbloom', friend = 'whimlet') {
    for (const n of this.nodes.values()) if (n.gate) { n.portal = portal(1.62 * (n.gs ?? 1), 2.25 * (n.gs ?? 1), n.room_, 'nature', { T: 0.09 }); this.scene.add(n.portal); } else if (n.room && !n.portal) { const r = n.room, big = (r.kind === 'legend' ? 1.5 : 1) * (n.gs ?? 1); n.portal = portal(0.95 * big * (this.def.ps ?? 1), 1.3 * big * (this.def.ps ?? 1), r.color ?? HUE[r.kind] ?? HUE[r.el], r.el ?? 'light', { open: r.kind === 'event' ? 0 : 1 }); this.scene.add(n.portal); }
    this.me = await this.being(who, V(), UP, 0, this.def.span ?? 0.95); this.pals = []; for (const f of [friend].flat().filter(Boolean)) this.pals.push(await this.being(f, V(), UP, 0, (this.def.span ?? 0.95) * 0.62));
    await Promise.all([...this.nodes.values()].filter(n => n.room?.who).map(async n => { n.foe = await this.being(n.room.who, n.p, n.up, 0, (n.room.kind === 'legend' ? 1.25 : 0.66) * (this.def.ps ?? 1) * (n.gs ?? 1)); }));
    this.at = this.nodes.get(this.def.start); this.way_ = null; this.pos = { p: this.at.p.clone(), up: this.at.up.clone(), ahead: V(...(this.def.ahead ?? [0, 0, -1])) }; this.frame.up.copy(this.pos.up); this.frame.ahead.copy(this.pos.ahead); this.def.ready?.(this); this.step(0.001); this.cam.fresh = true;
  }
  // on the screen, in the same measure for both directions
  shown(p) { const q = p.clone().project(this.eye); return new THREE.Vector2(q.x * this.eye.aspect, q.y); }
  // the stick points somewhere on the screen: which way leads there best?
  aimed(p, dir) { const a = this.shown(p), b = this.shown(p.clone().addScaledVector(dir, 0.3)).sub(a), l = b.length(); return l < 1e-5 ? 0 : (b.x * this.stick.x + b.y * this.stick.y) / l; }
  walk(dt) {
    const z = this.k, speed = (this.def.speed ?? 2.3) * dt * z; let go = 0;
    if (this.stick.length() <= 0.15) this.heading = 0;
    if (this.route) { // it walks there by itself
      const next = this.route[0]; if (!next) this.route = null; else if (!this.way_) { const w = this.at.ways.find(w => this.can(w) && (w.a === next || w.b === next)); if (!w) this.route = null; else { this.way_ = w; this.s = w.a === this.at ? 0.001 : w.long - 0.001; } }
      if (this.route && this.way_) { const to = this.way_.a === next ? -1 : this.way_.b === next ? 1 : 0; if (!to) this.route = null; else go = to * speed; }
    } else if (this.stick.length() > 0.15) {
      const push = Math.min(1, this.stick.length());
      if (!this.way_) { let best = null, top = 0.32 * push; for (const w of this.at.ways) { if (!this.can(w)) continue; const s = w.a === this.at ? 0.02 * z : w.long - 0.02 * z, q = this.spot(w, w.a === this.at ? Math.min(0.5 * z, w.long / 2) : w.long - Math.min(0.5 * z, w.long / 2)), v = this.aimed(this.at.p, q.p.clone().sub(this.at.p).normalize()); if (v > top) { top = v; best = [w, s]; } } if (best) { [this.way_, this.s] = best; this.chose = this.stick.clone(); this.heading = this.way_.a === this.at ? 1 : -1; } }
      // as long as the stick is held the same way, one keeps going, also where the way drops out of sight or bends. Otherwise the picture decides which way is meant
      if (this.way_) { const w = this.way_, same = this.chose && this.chose.dot(this.stick) > 0.6 * this.chose.length() * this.stick.length();
        if (!same || !this.heading) { const q = this.spot(w, this.s), on = this.spot(w, Math.min(w.long, this.s + 0.45 * z)).p.sub(this.spot(w, Math.max(0, this.s - 0.45 * z)).p).normalize(), v = this.aimed(q.p, on); if (Math.abs(v) > 0.2 * push) { this.heading = Math.sign(v); this.chose = this.stick.clone(); } else { this.heading = 0; if (this.at && Math.min(this.s, w.long - this.s) < 0.36 * z) this.way_ = null; } }
        go = (this.heading ?? 0) * speed * push; }
    }
    if (this.way_ && go) {
      const w = this.way_; this.s += go; w.used = true; if (!this.can(w)) { this.s -= go; go = 0; }
      if (this.s <= 0 || this.s >= w.long) { const n = this.s <= 0 ? w.a : w.b; this.at = n; this.way_ = null; this.heading = 0; this.pos.p.copy(n.p); this.pos.up.copy(n.up); if (this.route?.[0] === n) { this.route.shift(); if (!this.route.length) this.route = null; } this.arrive(n); }
      else { const q = this.spot(w, this.s); this.pos.p.copy(q.p); this.pos.up.copy(q.up); this.pos.ahead.copy(q.along).multiplyScalar(Math.sign(go)); if (this.at && (this.s > 0.7 * z && this.s < w.long - 0.7 * z)) { this.left?.(this.at); this.at = this.at && null; this.near = null; this.say(null); } }
    }
    this.moving += ((go ? 1 : 0) - this.moving) * (1 - Math.exp(-dt * 10)); return !!go;
  }
  arrive(n) { if (this.near === n) return; if (n.gate) { this.def.arrive(this, n); return; } this.near = n; this.def.arrive?.(this, n); if (n.end && !n.taken) { n.taken = true; this.found++; if (n.prize) n.prize.visible = false; this.say({ text: 'A dead end, but you find ' + n.end + '.' }); } else if (n.room && !n.done) this.say({ text: n.room.who ? cap(n.room.who) + ', level ' + n.room.lv : n.room.kind === 'chest' ? 'A chest' : n.room.kind === 'shop' ? 'A shop' : 'Something waits here', go: n.room.who ? 'Fight' : 'Go in', node: n }); }
  // the shortest way that is open now
  routeTo(goal) { const from = this.at ?? (this.s < this.way_.long / 2 ? this.way_.a : this.way_.b), seen = new Map([[from, null]]), q = [from]; while (q.length) { const n = q.shift(); if (n === goal) break; for (const w of n.ways) { if (!this.can(w)) continue; const m = w.a === n ? w.b : w.a; if (!seen.has(m)) { seen.set(m, n); q.push(m); } } } if (!seen.has(goal)) return false; const l = []; for (let n = goal; n; n = seen.get(n)) l.unshift(n); if (this.at) l.shift(); this.route = l.length ? l : null; return true; }
  tap(x, y) { let best = null, top = 0.16; for (const n of this.nodes.values()) { const a = this.shown(n.p.clone().addScaledVector(n.up, 0.5)), d = Math.hypot(a.x - x * this.eye.aspect, a.y - y); if (d < top && !this.hidden(n)) { top = d; best = n; } } if (best && best !== this.at) return this.routeTo(best); return false; }
  // on a round world the far side lies behind the ground
  hidden(n) { return this.def.round ? this.eye.position.clone().sub(n.p).dot(n.up) < 0 : false; }
  finish(n) { n.done = true; if (n.foe) n.foe.away = true; this.found += 0; this.def.done?.(this, n); this.say(null); }
  step(dt) {
    this.t += dt; const walks = this.def.move ? this.def.move(this, dt) : this.walk(dt); if (walks) { const h = this.history, l = h.at(-1); if (!l || l.p.distanceTo(this.pos.p) > 0.05 * this.k) { h.push({ p: this.pos.p.clone(), up: this.pos.up.clone(), ahead: this.pos.ahead.clone() }); if (h.length > 60) h.shift(); } }
    // the frame turns along with what is up, so that left stays left, even when one walks over an edge
    this.turnFrame(this.pos.up, 1 - Math.exp(-dt * (this.def.tilt ?? 7)));
    // on a round world the eye slowly comes round behind, otherwise the next portal would lie beyond the horizon
    if (this.def.turns && walks) { const f = this.frame, d = this.pos.ahead.clone().addScaledVector(f.up, -this.pos.ahead.dot(f.up)); if (d.lengthSq() > 0.05) { d.normalize(); const x = new THREE.Vector3().crossVectors(f.ahead, d).dot(f.up), a = Math.atan2(x, f.ahead.dot(d)), off = Math.abs(a) - 0.35; if (off > 0) f.ahead.applyAxisAngle(f.up, Math.sign(a) * Math.min(off, dt * this.def.turns * Math.min(1, 0.3 + off))); } }
    const face = this.pos.ahead.clone().addScaledVector(this.pos.up, -this.pos.ahead.dot(this.pos.up)).normalize(); this.me.go(this.pos.p, this.pos.up, face, this.moving, dt); this.pals.forEach((b, i) => { if (b.busy) return; const h = this.history.at(-1 - Math.min(this.history.length - 1, 13 + i * 11)); if (h && this.history.length > 12) b.go(h.p, h.up, h.ahead, this.moving, dt); else b.go(this.pos.p.clone().addScaledVector(new THREE.Vector3().crossVectors(this.pos.up, face), 0.55 * this.k * (i % 2 ? -1 : 1)).addScaledVector(face, -0.35 * i * this.k), this.pos.up, face, 0, dt); });
    // a companion right before the eye is not drawn
    for (const b of this.pals) { const near = b.box.position.distanceTo(this.eye.position) < 1.7 * this.k; b.shown += ((near ? 0 : 1) - b.shown) * (1 - Math.exp(-dt * 14)); }
    this.def.update?.(this, dt); this.follow(dt); for (const b of this.beings) b.tick(dt);
    for (const n of this.nodes.values()) if (n.portal) { const u = n.portal.material.uniforms, k = n.done ? 0 : 1; u.t.value += dt * 0.8; n.size = (n.size ?? 1) + (k - (n.size ?? 1)) * (1 - Math.exp(-dt * 5)); n.portal.visible = n.size > 0.02 && !n.shut; this.stand(n, n.portal, n.size); if (n.foe) { n.foe.shown = n.shut || n.hush ? 0 : n.size; const f = this.toEye(n); n.foe.place(n.p.clone().addScaledVector(n.up, 0.01).addScaledVector(f.right, (n.foeAside ?? 0.34) * (n.gs ?? 1)).addScaledVector(f.face, (n.foeBack ?? -0.1) * (n.gs ?? 1)), n.up, f.face, dt); } }
  }
  toEye(n) { const face = n.face ? V(...n.face) : this.eye.position.clone().sub(n.p); face.addScaledVector(n.up, -face.dot(n.up)).normalize(); return { face, right: new THREE.Vector3().crossVectors(n.up, face).normalize() }; }
  stand(n, o, k = 1) { const f = this.toEye(n), m = new THREE.Matrix4().makeBasis(f.right, n.up, f.face); o.quaternion.setFromRotationMatrix(m); o.position.copy(n.p).addScaledVector(n.up, 0.02).addScaledVector(f.face, -(n.back ?? 0.42) * (n.gs ?? 1)); o.scale.setScalar(Math.max(0.001, k)); }
  turnFrame(up, k) { const f = this.frame, to = f.up.clone().lerp(up, k); if (to.lengthSq() < 1e-4) to.copy(up); to.normalize(); const q = new THREE.Quaternion().setFromUnitVectors(f.up, to); f.ahead.applyQuaternion(q); f.up.copy(to); f.ahead.addScaledVector(f.up, -f.ahead.dot(f.up)).normalize(); }
  follow(dt) {
    const c = this.cam, d = this.def, f = this.frame; let w = d.camera?.(this, dt); if (!w) { const [back, high, ahead = 0.6] = d.view ?? [6, 5]; const z = this.k; w = { p: this.pos.p.clone().addScaledVector(f.ahead, -back * z).addScaledVector(f.up, high * z), at: this.pos.p.clone().addScaledVector(f.ahead, ahead * z).addScaledVector(f.up, 0.3 * z), up: f.up }; }
    // something else to look at for a moment, such as a way that appears
    this.glance = (this.glance ?? 0) + ((this.look_ ? 1 : 0) - (this.glance ?? 0)) * (1 - Math.exp(-dt * 3)); if (this.look_) this.seen_ = this.look_; if (this.glance > 0.01 && this.seen_) { const g = this.glance; w = { ...w, p: w.p.clone().addScaledVector(f.up, g * 0.7 * this.k), at: w.at.clone().lerp(this.seen_, g * 0.42) }; }
    if (this.over) w = this.over; const k = c.fresh ? 1 : 1 - Math.exp(-dt * (w.soft ?? 5)); c.fresh = false; c.p.lerp(w.p, k); c.at.lerp(w.at, k); c.up.lerp(w.up ?? UP, k).normalize(); this.eye.position.copy(c.p); this.eye.up.copy(c.up); this.eye.lookAt(c.at); this.eye.updateMatrixWorld(); if (!d.fixedSun) this.lights.place(this.pos.p); this.dome.position.copy(this.eye.position);
  }
  draw(w, h) { setScene(this.scene); this.eye.aspect = w / h; this.eye.fov = (this.def.fov ?? 42) * (w / h > 0.75 ? 0.82 : 1); this.eye.updateProjectionMatrix(); this.def.before?.(this, w, h); sized(w, h); CREATURE_UNIFORMS.uGlow.value = 0.8; CREATURE_UNIFORMS.uCT.value = this.t; setScene(this.scene); picture(this.eye); }
  free() { this.scene.traverse(o => { o.geometry?.dispose(); }); this.beings.forEach(b => b.c?.free()); }
}
export const cap = x => x[0].toUpperCase() + x.slice(1);
// ---------- A CREATURE THAT WALKS
class Being {
  constructor(level, name, span) { this.level = level; this.name = name; this.span = span; this.box = new THREE.Group(); this.q = new THREE.Quaternion(); this.shown = 1; this.blink = 1 + Math.random() * 3; level.scene.add(this.box); }
  async load() { for (;;) { const k = requestKit(this.name); if (k) { this.c = makeCreature(this.name, null, k); this.box.add(this.c.root); this.size = this.span / Math.max(k.height, k.radius * 1.25); this.size *= this.level.k; this.box.scale.setScalar(this.size); return; } await new Promise(r => setTimeout(r, 50)); } }
  put(p, up, ahead, turn = 0) { this.box.position.copy(p); this.q.copy(basis(up, ahead ?? V(0, 0, 1))).multiply(new THREE.Quaternion().setFromAxisAngle(UP, turn)); this.box.quaternion.copy(this.q); }
  go(p, up, ahead, moving, dt) { this.box.position.lerp(p, dt > 0.5 || this.box.position.distanceTo(p) > 1.2 ? 1 : 1 - Math.exp(-dt * 16)); this.q.slerp(basis(up, ahead), 1 - Math.exp(-dt * 11)); this.box.quaternion.copy(this.q); this.move = moving; }
  place(p, up, ahead) { this.box.position.copy(p); this.box.quaternion.copy(basis(up, ahead)); }
  tick(dt) { if (!this.c) return; const s = this.c.st; s.t += dt; s.moving = this.move ?? 0; s.phase += dt * 10 * s.moving; this.blink -= dt; if (this.blink < -0.12) this.blink = 1.6 + Math.random() * 4; s.blink = this.blink < 0 ? 1 : 0; s.lookYaw = Math.sin(s.t * 0.43 + this.name.length) * 0.22; s.happy *= Math.exp(-dt * 1.2); pose(s, this.act ?? '', dt, 9); this.box.visible = this.shown > 0.02; if (!this.box.visible) return; this.box.scale.setScalar(this.size * this.shown); this.c.animate(); }
}
export function basis(up, ahead) { const z = ahead.clone().addScaledVector(up, -ahead.dot(up)); if (z.lengthSq() < 1e-6) z.set(up.y, up.z, up.x).addScaledVector(up, -(up.y * up.x + up.z * up.y + up.x * up.z)); z.normalize(); const x = new THREE.Vector3().crossVectors(up, z).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, z)); }
export { ease, tones };
