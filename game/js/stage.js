// THE STAGE: the living creatures. One canvas for the whole game, which moves into whatever screen needs it. It has two ways of showing:
//   Stage.arena(...)  a 3D place in the style of the realm, with your creature in front and the foe (or a thing) at the back. It is seen through a round portal
//   Stage.group(...)  creatures alone, on a clear ground, each in a box of the page
// The creatures themselves (shapes, bones, poses) are in creatures/, taken over unchanged from Project Wonder. This file only places, lights and moves them.
import * as THREE from 'three';
import { FORMS, pose } from '../creatures/src/creatures/species.js';
import { makeCreature, requestKit, kitReady } from '../creatures/src/creatures/kit.js';
import { CREATURE_UNIFORMS } from '../creatures/src/creatures/sculpt.js';
import { tune, FIGURES, SHADE } from '../creatures/src/engine/thrift.js';
import { PLACES, buildPlace, buildThing } from './places.js?v=5';
import { EDGE, tones, FULL as SMALL } from './portal.js?v=5';

const canvas = document.createElement('canvas'), gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
canvas.className = 'live'; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false; gl.setPixelRatio(1);
// the shadow pass also sees the coarse doubles that cast the shadows (thrift.js)
const castAll = gl.shadowMap.render; gl.shadowMap.render = function (lights, scene, camera) { camera.layers.enable(SHADE); castAll.call(this, lights, scene, camera); camera.layers.disable(SHADE); };

const scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(30, 1, 0.1, 90), flat = new THREE.OrthographicCamera(0, 1, 1, 0, -2000, 2000);
const sky = new THREE.HemisphereLight('#ffffff', '#a898d0', 1.25), sun = new THREE.DirectionalLight('#fff0d6', 2.1), rim = new THREE.DirectionalLight('#cfe0ff', 0.9);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
scene.add(sky, sun, sun.target, rim, rim.target);
const place = new THREE.Group(); scene.add(place);

// ---------- THE PICTURE: ink lines where something stands before something else, and a glow around what shines
const quadVS = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
const shader = (fragmentShader, uniforms, o = {}) => new THREE.ShaderMaterial({ vertexShader: quadVS, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...o });
const bright = shader('varying vec2 u; uniform sampler2D t; void main() { vec4 c = texture2D(t, u); gl_FragColor = vec4(min(max(c.rgb - 0.985, 0.0) * c.a * 1.1, vec3(1.6)), 1.0); }', { t: { value: null } });
const blur = shader('varying vec2 u; uniform sampler2D t; uniform vec2 d; void main() { vec3 s = vec3(0.0); float w = 0.0; for (int i = -5; i <= 5; i++) { float k = exp(-float(i * i) / 11.0); s += texture2D(t, u + d * float(i)).rgb * k; w += k; } gl_FragColor = vec4(s / w, 1.0); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
const GRADE = `varying vec2 u; uniform sampler2D t, z, b1, b2; uniform vec2 px; uniform float near, far, ortho, ink;
  float lin(float d) { return mix(near * far / (far - d * (far - near)), near + d * (far - near), ortho); }
  vec4 graded(vec2 u) { vec4 c = texture2D(t, u); float d0 = lin(texture2D(z, u).x), e = 0.0;
    e = max(max(lin(texture2D(z, u + vec2(px.x, 0.0)).x), lin(texture2D(z, u - vec2(px.x, 0.0)).x)), max(lin(texture2D(z, u + vec2(0.0, px.y)).x), lin(texture2D(z, u - vec2(0.0, px.y)).x))) - d0;
    vec3 q = c.rgb / max(c.a, 0.001); q = mix(q, 0.7 + (1.0 - exp(-(q - 0.7) * 1.9)) * 0.29, step(0.7, q));
    float line = smoothstep(ink * 0.4, ink, e / mix(max(1.0, d0 * 0.16), 1.0, ortho)) * step(0.6, c.a) * 0.6 * mix(1.0 - smoothstep(9.0, 20.0, d0), 1.0, ortho); q = mix(q, q * vec3(0.24, 0.16, 0.32), line);
    vec3 g = texture2D(b1, u).rgb * 0.6 + texture2D(b2, u).rgb * 0.75; q = pow(clamp(q + g, 0.0, 1.0), vec3(1.0 / 2.2)); float a = max(c.a, min(1.0, max(g.r, max(g.g, g.b)) * 1.4)); return vec4(q * a, a); }`;
const known = { t: { value: null }, z: { value: null }, b1: { value: null }, b2: { value: null }, px: { value: new THREE.Vector2() }, near: { value: 0.1 }, far: { value: 90 }, ortho: { value: 0 }, ink: { value: 0.14 } }, clear = { transparent: true, blending: THREE.NoBlending };
const final = shader(GRADE + ' void main() { gl_FragColor = graded(u); }', known, clear);
// the room inside a portal. mid_: its middle in points of the page, from below. zoom: how large the room is drawn, 1 is as large as the window can get
const V3 = () => ({ value: new THREE.Vector3() }), window_ = shader(GRADE + EDGE + `uniform vec2 mid_, R; uniform float T, time, k, zoom, wide; uniform vec3 hot, mid, deep;
  void main() { vec2 q = gl_FragCoord.xy / k - mid_, v = 0.5 + bent(q, R, T) / wide / zoom; vec4 c = graded(clamp(v, 0.004, 0.996) * zoom); gl_FragColor = edge(q, R, T, time, 0.7 / k, hot, mid, deep, c.rgb); }`,
  { ...known, mid_: { value: new THREE.Vector2() }, R: { value: new THREE.Vector2() }, T: { value: 1 }, time: { value: 0 }, k: { value: 1 }, zoom: { value: 1 }, wide: { value: 1 }, hot: V3(), mid: V3(), deep: V3() }, clear);
let rt = null, small = [], PW = 0, PH = 0;
let CW = 0, CH = 0;
// cw, ch: the canvas. w, h: the picture of the scene, which can be smaller
function sized(cw, ch, w = cw, h = ch) {
  if (cw !== CW || ch !== CH) { CW = cw; CH = ch; gl.setSize(cw, ch, false); }
  if (w === PW && h === PH) return; PW = w; PH = h; rt?.dispose(); small.forEach(b => b.dispose());
  rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  small = [4, 4, 12, 12].map(k => new THREE.WebGLRenderTarget(Math.ceil(w / k), Math.ceil(h / k), { type: THREE.HalfFloatType }));
}
const pass = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(qs, qc); };
function picture(cam, g = null) {
  if (g) rt.viewport.set(0, 0, Math.ceil(PW * g.zoom), Math.ceil(PH * g.zoom)); else rt.viewport.set(0, 0, PW, PH);
  if (cam === flat) for (const f of FIGURES) { if (f.at !== -1) { f.at = -1; f.mesh.geometry = f.base; } } else tune(cam, PH); gl.setRenderTarget(rt); gl.setClearColor(0x000000, 0); gl.clear(); gl.render(scene, cam);
  bright.uniforms.t.value = rt.texture; pass(bright, small[0]);
  const soft = (a, b, from) => { blur.uniforms.t.value = from.texture; blur.uniforms.d.value.set(1 / a.width, 0); pass(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.d.value.set(0, 1 / a.height); pass(blur, a); };
  soft(small[0], small[1], small[0]); soft(small[2], small[3], small[0]);
  const v = final.uniforms, line = Math.max(1, (g ? g.k * 0.8 : PW / canvas.offsetWidth_ * 0.8)); v.t.value = rt.texture; v.z.value = rt.depthTexture; v.b1.value = small[0].texture; v.b2.value = small[2].texture; v.px.value.set(line / PW, line / PH); v.near.value = cam.near; v.far.value = cam.far; v.ortho.value = cam === flat ? 1 : 0; v.ink.value = cam === flat ? 0.05 : 0.14; if (!g) { pass(final, null); return; }
  const o = window_.uniforms, y = view.h - g.y, far = g.T * 3.5; o.mid_.value.set(g.x, y); o.R.value.set(g.rx, g.ry); o.T.value = g.T; o.time.value = gate.swirl; o.k.value = g.k; o.zoom.value = g.zoom; o.wide.value = WIDE_; for (const n of ['hot', 'mid', 'deep']) o[n].value.set(gate[n].r, gate[n].g, gate[n].b);
  gl.setRenderTarget(null); gl.clear(); gl.setScissor((g.x - g.rx - far) * g.k, (y - g.ry - far) * g.k, (g.rx + far) * 2 * g.k, (g.ry + far) * 2 * g.k); gl.setScissorTest(true); pass(window_, null); gl.setScissorTest(false);
}

// ---------- SPARKS: one cloud of points for all bursts
const MANY = 260, dots = Array.from({ length: MANY }, () => ({ life: 0 })), dotGeo = new THREE.BufferGeometry(), dp = new Float32Array(MANY * 3), dc = new Float32Array(MANY * 3), ds = new Float32Array(MANY); let nextDot = 0;
dotGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dotGeo.setAttribute('color', new THREE.BufferAttribute(dc, 3)); dotGeo.setAttribute('size', new THREE.BufferAttribute(ds, 1));
const dotMat = new THREE.ShaderMaterial({ uniforms: { k: { value: 1 } }, vertexShader: 'attribute vec3 color; attribute float size; uniform float k; varying vec3 c; void main() { c = color; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = size * k / -p.z; }', fragmentShader: 'varying vec3 c; void main() { float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(c * (r < 0.28 ? 1.5 : 1.0), 1.0); }' });
const cloud = new THREE.Points(dotGeo, dotMat); cloud.frustumCulled = false; scene.add(cloud);
const tint = new THREE.Color();
function burst(at, color, n, { speed = 2.4, up = 1, size = 0.13, life = 0.7, fall = 5, to = null, spread = 0.15 } = {}) {
  tint.set(color);
  for (let i = 0; i < n; i++) {
    const d = dots[nextDot = (nextDot + 1) % MANY], a = Math.random() * 6.28, b = Math.acos(1 - 2 * Math.random()), v = speed * (0.4 + Math.random() * 0.6), w = 0.75 + Math.random() * 0.5;
    Object.assign(d, { x: at.x + (Math.random() - 0.5) * spread * 2, y: at.y + (Math.random() - 0.5) * spread * 2, z: at.z + (Math.random() - 0.5) * spread * 2, vx: Math.sin(b) * Math.cos(a) * v, vy: Math.cos(b) * v + up, vz: Math.sin(b) * Math.sin(a) * v, life: life * (0.6 + Math.random() * 0.4), fall, size: size * w, r: tint.r * w, g: tint.g * w, b: tint.b * w, to, t: 0 }); d.all = d.life;
    if (to) Object.assign(d, { x0: d.x, y0: d.y, z0: d.z, life, all: life, wait: i / n * 0.12, vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.7 });
  }
}
function moveDots(dt) {
  dots.forEach((d, i) => {
    if (d.life <= 0) { ds[i] = 0; return; } d.life -= dt; d.t += dt; const k = Math.max(0, d.life / d.all);
    if (d.to) { const q = Math.min(1, Math.max(0, (d.t - d.wait) / (d.all - d.wait - 0.04))), h = Math.sin(q * Math.PI); d.x = d.x0 + (d.to.x - d.x0) * q + d.vx * h; d.y = d.y0 + (d.to.y - d.y0) * q + d.vy * h + h * 0.25; d.z = d.z0 + (d.to.z - d.z0) * q; }
    else { d.vy -= d.fall * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; }
    dp.set([d.x, d.y, d.z], i * 3); dc.set([d.r, d.g, d.b], i * 3); ds[i] = d.size * (d.to ? 1 : Math.sqrt(k));
  });
  for (const k of ['position', 'color', 'size']) dotGeo.attributes[k].needsUpdate = true;
}

// ---------- ONE CREATURE ON THE STAGE
const DOOR = new THREE.Vector3(-0.9, 0, 2.3), actors = new Map(), SPAN = { 1: 1.15, 2: 1.4, 3: 1.65, 4: 2.35 }, middle = new THREE.Vector3();
class Actor {
  constructor(key, n) { this.key = key; this.n = n; this.box = new THREE.Group(); this.c = null; this.age = 0; this.dash = 0; this.dashTo = 0; this.act = null; this.flash = 0; this.spin = 0; this.spun = 0; this.dir = new THREE.Vector3(); this.scale = 1; this.st = ''; this.down = false; this.blink = 2 + Math.random() * 3; scene.add(this.box); }
  get height() { return this.c ? this.c.kit.height * this.size : 1; }
  chest(out = new THREE.Vector3()) { return out.copy(this.box.position).add(middle.set(0, this.height * 0.5, 0)); }
  // pos, yaw: where it stands and looks. span: how large it is, in the units of the scene
  stand(pos, yaw, span) { this.home = pos; this.yaw = yaw; this.span = span; }
  update(dt) {
    if (!this.c) { const kit = requestKit(this.n.toLowerCase()); if (!kit) return; this.c = makeCreature(this.n.toLowerCase(), null, kit); this.box.add(this.c.root); this.age = 0; if (this.puff) burst(this.home.clone().setY(this.home.y + 0.4), '#ffffff', 14, { speed: 1.6, up: 0.6, fall: 1.5, size: 0.2 }); }
    this.age += dt; const { c } = this, st = c.st, k = c.kit; this.size = this.span / Math.max(k.height, k.radius * 1.25);
    const come = Math.min(1, this.age / 0.35), pop = this.puff ? 1 + 2.2 * (come - 1) ** 3 + 1.2 * (come - 1) ** 2 : 1; this.dash += (this.dashTo - this.dash) * (1 - Math.exp(-dt * (this.dashTo ? 22 : 9))); this.spun += (this.spin - this.spun) * (1 - Math.exp(-dt * 12));
    this.come = Math.max(0, (this.come ?? 0) - dt / 0.75); const far = Math.min(1, this.come); this.box.position.copy(this.home).addScaledVector(this.dir, this.dash).addScaledVector(DOOR, far); this.box.rotation.y = this.yaw + this.spun; this.left = (this.left ?? 1) + ((this.gone ? 0 : 1) - (this.left ?? 1)) * (1 - Math.exp(-dt * 12)); this.box.scale.setScalar(Math.max(0.001, this.size * pop * this.scale * this.left));
    st.t += dt; st.moving = Math.min(1, Math.abs(this.dashTo - this.dash) * 1.5 + (far > 0.02 ? 0.9 : 0)); st.phase += dt * 9 * st.moving; const asleep = this.st === 'asleep' && !this.act ? 1 : 0; st.sleep += (asleep - st.sleep) * (1 - Math.exp(-dt * 4)); st.happy *= Math.exp(-dt * 1.2);
    this.blink -= dt; if (this.blink < -0.12) this.blink = 1.6 + Math.random() * 4; st.blink = this.blink < 0 ? 1 : 0; st.lookYaw = Math.sin(st.t * 0.43 + this.n.length) * 0.22; st.lookPitch = Math.sin(st.t * 0.31) * 0.06;
    pose(st, this.down ? 'down' : this.act, dt, this.act === 'hit' ? 18 : this.act ? 14 : 8); c.animate();
    if (this.act === 'yes' && st.pt > 0.8) this.act = null;
    this.flash = Math.max(0, this.flash - dt * 5);
    // what a status looks like
    this.tick = (this.tick ?? 0) - dt; if (this.st && !this.down && this.tick < 0 && !cloudOff) { const at = this.chest(); at.x += (Math.random() - 0.5) * this.span * 0.5; at.y += (Math.random() - 0.2) * this.span * 0.4; if (this.st === 'burnt') { burst(at, Math.random() < 0.5 ? '#ff7a2a' : '#ffc23a', 1, { speed: 0.3, up: 0.9, fall: -0.6, size: 0.13, life: 0.8 }); this.tick = 0.09; } else if (this.st === 'numb') { burst(at, '#fff07a', 3, { speed: 1.5, up: 0, fall: 0, size: 0.07, life: 0.22 }); this.tick = 0.35; } else { burst(at.setY(this.box.position.y + this.height), '#cdbcff', 1, { speed: 0.2, up: 0.7, fall: -0.2, size: 0.12, life: 1.3 }); this.tick = 0.6; } }
  }
  leave() { this.c?.free(); this.box.removeFromParent(); }
}
function keep(list) { for (const [k, a] of actors) if (!list.includes(k)) { a.leave(); actors.delete(k); } }
function actorOf(slot, key, n) { const old = actors.get(slot); if (old && old.key === key && old.n === n) return old; old?.leave(); const a = new Actor(key, n); a.puff = !!old || slot === 'foe'; actors.set(slot, a); return a; }

// ---------- THE TWO WAYS OF SHOWING
let mode = '', view = { w: 1, h: 1 }, placeOf = '', cloudOff = false, shake = 0, push = 0, thing = null;
const ME = new THREE.Vector3(-1.02, 0.16, 1.5), FOE = new THREE.Vector3(1.12, 0.16, -1.7);
const spanOf = n => { const f = FORMS[n.toLowerCase()]; return SPAN[KIND[n]?.legend ? 4 : f?.stage] ?? 1.2; };
function frameOf(w, h) { view = { w, h }; canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; canvas.offsetWidth_ = w; canvas.style.position = ''; wake(); return canvas; }
// the light of a place, or the plain light for creatures on the page
function mood(el) {
  const p = PLACES[el] ?? {}, dim = p.dim ?? 1.25; place.visible = !!el; sky.color.set(p.light ?? '#ffffff'); sky.groundColor.set(p.bounce ?? '#a898d0'); sky.intensity = dim; sun.color.set(p.sun ?? '#fff0d6'); sun.intensity = 2.1 * dim / 1.25; scene.fog = el ? new THREE.Fog(p.sky[1], 11, 30) : null;
}
// each room of a realm looks a little different
function build(el, room = 0) { const key = el + room; if (placeOf === key) return; placeOf = key; place.traverse(o => o.geometry?.dispose()); place.clear(); place.add(buildPlace(el, ME, FOE, room)); }

// THE PORTAL. seat: where it stands while one is in the room, {x, y, rx, ry} on the page. While it opens it grows from its small place on the map to the middle
// of the page, and then goes to its seat. While it closes it goes back to the map
const WIDE_ = 340, gate = { seat: null, from: null, way: '', t: 0, rate: 1, swirl: 0, done: null, ...tones('#ffffff') };
const ease = x => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x)), mix = (a, b, k) => a + (b - a) * k;
function gateNow(k) {
  const s = gate.at ?? gate.seat, big = Math.min(view.w / 2 - 6, 172), mid = { x: view.w / 2, y: Math.max(view.h / 2, s.y), rx: big, ry: big }; let g = gate.at ?? s;
  const between = (a, b, p) => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), rx: mix(a.rx, b.rx, p), ry: mix(a.ry, b.ry, p) });
  if (gate.way === 'open') { const p = ease(gate.t / 0.85), q = ease((gate.t - 0.95) / 0.45); g = between(gate.from, mid, p); const over = 1 + 0.05 * Math.sin(Math.min(1, Math.max(0, (gate.t - 0.5) / 0.6)) * Math.PI); g.rx *= over; g.ry *= over; if (q) g = between(g, s, q); }
  if (gate.way === 'close') { g = between(s, gate.from, ease(gate.t / 0.65)); const e = 1 - ease((gate.t - 0.55) / 0.2) * (gate.gone ? 1 : 0); g.rx *= e; g.ry *= e; }
  const r = Math.max(g.rx, g.ry), size = Math.min(1, r / (WIDE_ / 2)); return { ...g, k, T: 4.5 + 7.5 * size, zoom: Math.min(1, Math.pow(size, 0.72)), size };
}
const LONG = { open: 1.42, close: 0.76 };
function openGate(from, done) { Object.assign(gate, { way: 'open', t: 0, rate: 1, from: { rx: SMALL.x, ry: SMALL.y, ...from }, done }); const a = actors.get('me'); if (a) a.come = 1.7; wake(); }
// gone: the portal vanishes at the end, as nobody can enter it again
function closeGate(from, gone, done) { Object.assign(gate, { way: 'close', t: 0, rate: 1, gone, from: { rx: SMALL.x, ry: SMALL.y, ...from }, done }); wake(); }
function endGate() { const f = gate.done; gate.way = ''; gate.done = null; f?.(); }

// el: the element of the realm. me, foe: {n, key, st, down}. prop: the thing that stands in the place of a foe (places.js). seat, color: of the portal
function arena(w, h, { el, room, me, foe, prop, seat, color }) {
  if (mode !== 'arena' || !canvas.isConnected) gate.at = null; mode = 'arena'; cloudOff = false; build(el, room); mood(el); gate.seat = seat; Object.assign(gate, tones(color)); keep(['me', 'foe'].filter(k => (k === 'me' ? me : foe)));
  const toFoe = Math.atan2(FOE.x - ME.x, FOE.z - ME.z), fresh = !actors.has('me'), a = actorOf('me', me.key, me.n); a.stand(ME, foe ? toFoe : 0.55, spanOf(me.n)); a.st = me.st; a.down = !!me.down; a.dir.copy(FOE).sub(ME).normalize(); a.spin = 0; a.scale = 1;
  if (foe) { const b = actorOf('foe', foe.key, foe.n); if (fresh) b.puff = false; b.stand(FOE, toFoe + Math.PI + 0.12, spanOf(foe.n)); b.st = foe.st; b.down = !!foe.down; b.dir.copy(ME).sub(FOE).normalize(); b.spin = 0; b.scale = 1; }
  setThing(foe ? null : prop); return frameOf(w, h);
}
let thingOf = '';
function setThing(name) { if (thingOf === (name ?? '')) return; thingOf = name ?? ''; if (thing) { thing.removeFromParent(); thing = null; } if (name) { thing = buildThing(name); thing.position.copy(FOE); thing.userData.age = 0; scene.add(thing); } }
// a small still picture of a place, for the portals on the map: the colors, row by row from below
let peep = null;
function glimpse(el) {
  const size = 160, was = { size: fine }; peep ??= new THREE.WebGLRenderTarget(size, size, { samples: 4 }); build(el, 0); mood(el); const off = [...actors.values()].filter(a => a.box.visible); off.forEach(a => { a.box.visible = false; }); if (thing) thing.visible = false; cloud.visible = false;
  aim(1, 0, 0, 0); gl.setRenderTarget(peep); gl.clear(); gl.render(scene, eye); const data = new Uint8Array(size * size * 4); gl.readRenderTargetPixels(peep, 0, 0, size, size, data); for (let i = 0; i < data.length; i++) data[i] = i % 4 === 3 ? 255 : Math.pow(data[i] / 255, 1 / 2.2) * 255;
  off.forEach(a => { a.box.visible = true; }); if (thing) thing.visible = true; cloud.visible = true; gl.setRenderTarget(null); if (mode !== 'arena') mood(null); return { data, size };
}
// list: {n, key, x, y, size, yaw, st, turn}: x, y the top left corner of its box on the page, size its width and height
const UNIT = 100; // points of the page in one unit of the scene
function group(w, h, list) {
  mode = 'group'; gate.way = ''; cloudOff = true; mood(null); setThing(null);
  keep(list.map((_, i) => 'g' + i));
  list.forEach((o, i) => { const a = actorOf('g' + i, o.key ?? o.n, o.n); a.puff = false; a.stand(new THREE.Vector3((o.x + o.size / 2 - w / 2) / UNIT, (h / 2 - o.y - o.size * 0.94) / UNIT, -i * 0.5), o.yaw ?? 0.55, o.size * 0.86 / UNIT); a.st = o.st ?? ''; a.down = !!o.down; a.dir.set(0, 0, 0); a.box.rotation.x = 0; });
  return frameOf(w, h);
}

// ---------- WHAT HAPPENS IN A FIGHT
let plan = [], clock = 0, lift = 0;
const later = (t, f) => plan.push({ t: clock + t, f });
const RANGED = m => m.charge || m.tired || m.p >= 60 || m.times;
const again = (a, act) => { a.act = act; if (a.c) { a.c.st.pt = 0; a.c.st.posing = null; } };
// shows one note of the rules (battle.js). Gives back when it hits, and when it is over, in seconds
function play(e) {
  plan.forEach(p => p.f()); plan = []; const a = actors.get(e.by), b = actors.get(e.by === 'me' ? 'foe' : 'me'); if (!a) return { hits: [0.2], end: 0.4 }; const color = EL[e.el]?.color ?? '#ffffff', to = () => b?.chest() ?? a.chest();
  if (e.idle) { a.act = 'no'; later(0.7, () => { a.act = null; }); return { hits: [0.3], end: 0.75 }; }
  if (e.burn) { later(0.15, () => { again(a, 'hit'); burst(a.chest(), '#ff7a2a', 18, { speed: 1.6, up: 1.6, fall: 0.5, size: 0.17 }); }); later(0.55, () => { a.act = null; }); return { hits: [0.2], end: 0.7 }; }
  if (e.ask || e.gift) { // hearts or honey fly over. The other one thinks about it
    a.act = 'cast'; for (const t of e.ask ? [0.1, 0.45, 0.8] : [0.1, 0.3]) later(t, () => burst(a.chest(), e.ask ? '#ff8fb4' : '#ffc23a', 9, { to: to(), life: 0.55, size: 0.19, spread: 0.2 })); later(0.95, () => { a.act = null; });
    const end = e.ask ? 1.75 : 1.1; later(end - 0.1, () => { if (!b) return; if (e.gift || e.yes) { cheer('foe'); burst(to(), e.ask ? '#ff8fb4' : '#ffd95a', 26, { speed: 1.5, up: 1.6, fall: 0.8, size: 0.18, life: 1 }); } else again(b, 'no'); }); later(end + 0.7, () => { if (b?.act === 'no') b.act = null; }); return { hits: [end], end: end + 0.25 };
  }
  if (!e.n && !e.miss) {   // it changes something in itself or in the other
    a.act = 'cast'; later(0.2, () => { if (e.self) burst(a.box.position.clone().setY(a.box.position.y + 0.15), e.heal ? '#8dea8a' : '#ffd95a', 22, { speed: 0.8, up: 2.2, fall: 0.6, life: 0.9, spread: a.span * 0.4 }); else burst(a.chest(), color, 16, { to: to(), life: 0.42 }); });
    later(0.62, () => { a.act = null; if (!e.self && b) { again(b, 'hit'); burst(to(), color, 12, { speed: 1.4 }); } }); later(0.95, () => { if (b && b.act === 'hit') b.act = null; }); return { hits: [0.4], end: 0.95 };
  }
  const far = RANGED(e.mv), n = e.miss ? 1 : Math.max(1, e.hits ?? 1), hit = far ? 0.62 : 0.42, reach = ME.distanceTo(FOE) - (a.span + (b?.span ?? 1)) * 0.36, hits = Array.from({ length: n }, (_, i) => hit + i * 0.26), all = hits[n - 1];
  a.act = 'wind';
  if (far) later(0.22, () => { a.act = 'cast'; }); else later(0.26, () => { a.act = 'lunge'; a.dashTo = Math.max(0.2, reach); });
  hits.forEach(t => { if (far) later(t - 0.38, () => burst(a.chest(), color, n > 1 ? 14 : 26, { to: to(), life: 0.4, size: 0.2, spread: 0.12 }));
    later(t, () => { if (!b) return; if (e.miss) { again(b, 'roll'); return; } again(b, 'hit'); b.flash = 1; burst(to(), color, e.big ? 34 : 20, { speed: e.big ? 4 : 2.8, size: e.big ? 0.19 : 0.14 }); burst(to(), '#fff6dc', 8, { speed: 1.8, size: 0.1 }); shake = e.big ? 0.16 : 0.07; push = e.big ? 1 : 0.4; }); });
  later(all + 0.12, () => { a.dashTo = 0; a.act = null; }); later(all + 0.36, () => { if (b) b.act = null; }); return { hits, end: all + 0.42 };
}
const drop = who => { const a = actors.get(who); if (a) { a.act = null; a.down = true; } };
function vanish(who) { const a = actors.get(who); if (!a) return; burst(a.chest(), '#ffffff', 24, { speed: 1.5, up: 1, fall: 0.4, size: 0.2, life: 0.8, spread: a.span * 0.3 }); a.gone = true; }
const sick = (who, st) => { const a = actors.get(who); if (a) a.st = st; };
function shine(who) { const a = actors.get(who); if (!a) return; burst(a.box.position.clone().setY(a.box.position.y + 0.1), '#ffd95a', 34, { speed: 0.9, up: 3, fall: 1.2, life: 1, spread: a.span * 0.4 }); cheer(who); }
// it turns into its next form: it glows, swells and shrinks, and comes out as the other one. during: the clock of the show
async function evolve(who, n, key, during) {
  const a = actors.get(who); if (!a) return; soon([n]); a.act = 'cast'; let next = 0;
  await during(2.1, k => { lift = k * 1.6; a.scale = 1 + Math.sin(k * k * 46) * 0.16 * k; a.spin = k * k * 12.566; if (k > next) { next = k + 0.07; burst(a.box.position.clone().setY(a.box.position.y + 0.1), k > 0.6 ? '#ffffff' : '#ffe27a', 12, { speed: 0.7, up: 2.4, fall: -0.5, life: 0.8, spread: a.span * 0.5 }); } });
  for (let i = 0; i < 40 && !kitReady(n.toLowerCase()); i++) { requestKit(n.toLowerCase()); await during(0.1); }
  burst(a.chest(), '#ffffff', 90, { speed: 4.2, up: 1, fall: 1.5, size: 0.24, life: 1 }); shake = 0.12; const b = actorOf(who, key, n); b.stand(a.home, a.yaw, spanOf(n)); b.dir.copy(a.dir); b.scale = 1; await during(0.5, k => { lift = 1.6 * (1 - k); }); lift = 0; cheer(who);
}
// where a creature is on the page
function where(who) { const a = actors.get(who), g = gate.at; if (!a || !g || mode !== 'arena') return null; const p = a.chest().setY(a.box.position.y + a.height * 0.8).project(eye), z = gateNow(1); return { x: z.x + p.x * WIDE_ / 2 * z.zoom, y: z.y - p.y * WIDE_ / 2 * z.zoom }; }
const cheer = (slot = 'me') => { const a = actors.get(slot); if (a && !a.down) { a.act = 'yes'; if (a.c) { a.c.st.happy = 1; a.c.st.pt = 0; a.c.st.posing = null; } } };

// ---------- THE CLOCK
let last = 0, running = false, slow = 0, fine = 1; const look = new THREE.Vector3();
function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
function tick(now) {
  if (!canvas.isConnected || document.hidden) { running = false; return; } requestAnimationFrame(tick);
  const real = (now - last) / 1000, dt = Math.min(0.05, real) * (gate.way ? 1 : window.showRate?.() ?? 1); last = now; clock += dt; if (!dt) return;
  const due = plan.filter(p => p.t <= clock); if (due.length) { plan = plan.filter(p => p.t > clock); due.forEach(p => p.f()); }
  for (const a of actors.values()) a.update(dt); moveDots(dt); if (thing) { const k = Math.min(1, thing.userData.age += dt / 0.45) - 1; thing.scale.setScalar(Math.max(0.01, 1 + 2.7 * k ** 3 + 1.7 * k * k)); } CREATURE_UNIFORMS.uCT.value = clock; CREATURE_UNIFORMS.uGlow.value = 0.8; let f = 0; for (const a of actors.values()) f = Math.max(f, a.flash); CREATURE_UNIFORMS.uLift.value = lift;
  shake *= Math.exp(-dt * 9); push *= Math.exp(-dt * 5); // if the phone cannot keep up, the picture gets a little coarser
  slow += ((real > 0.03 ? 1 : 0) - slow) * 0.03; if (slow > 0.6 && fine > 0.55) { fine -= 0.15; slow = 0; }
  if (gate.seat) { const s = gate.seat, a = gate.at; if (!a || gate.way) gate.at = { ...s }; else for (const k in s) a[k] += (s[k] - a[k]) * (1 - Math.exp(-dt * 11)); }
  if (gate.way) { gate.t += dt * gate.rate; gate.swirl += dt * 2.2; gate.along?.(gate.t); if (gate.t >= LONG[gate.way]) endGate(); } gate.swirl += dt * (STILL.matches ? 0.12 : 0.8);
  if (!canvas.isConnected) return; paint();
}
const STILL = matchMedia('(prefers-reduced-motion: reduce)');
// the eye. a: width by height. x, y: how far it stands aside, as one who looks through a window from the side. back: how far behind it
function aim(a, x, y, back) {
  const wide = Math.tan(20.6 * Math.PI / 180); eye.fov = 2 * Math.atan(wide / a) * 180 / Math.PI; eye.aspect = a;
  eye.position.set(-1.5 + Math.sin(clock * 0.41) * 0.2 + x, 2.75 + Math.sin(clock * 0.53) * 0.08 + y, 6.4 - push * 0.35 + back); look.set(0.02 + (Math.random() - 0.5) * shake, 0.72 + (Math.random() - 0.5) * shake, -0.6); eye.lookAt(look); eye.updateProjectionMatrix();
  sun.position.set(-3.6, 6.4, 4.6); sun.target.position.set(0, 0, -0.2); rim.position.set(4, 3, -5); const S = sun.shadow.camera; if (S.right !== 4.4) { S.left = S.bottom = -4.4; S.right = S.top = 4.4; S.near = 0.5; S.far = 20; S.updateProjectionMatrix(); }
}
function paint() {
  const k = Math.min(2.5, devicePixelRatio) * scaleOf() * fine, w = Math.round(view.w * k), h = Math.round(view.h * k);
  if (mode === 'arena') {
    const side = Math.round(WIDE_ * k), g = gateNow(k); sized(w, h, side, side); aim(1, (view.w / 2 - g.x) / 60 * (1 - g.size), (g.y - view.h / 2) / 160 * (1 - g.size), (1 - g.size) * 1.6); dotMat.uniforms.k.value = side * g.zoom / (2 * Math.tan(eye.fov * Math.PI / 360));
    if (thing) { const f = thing.userData.floats; thing.rotation.y = f ? -0.3 + Math.sin(clock * 1.1) * 0.45 : -0.42; thing.position.y = FOE.y + (f ? 0.12 + Math.sin(clock * 2) * 0.06 : 0); }
    picture(eye, g);
  } else {
    sized(w, h); flat.right = view.w / 2 / UNIT; flat.left = -flat.right; flat.top = view.h / 2 / UNIT; flat.bottom = -flat.top; flat.position.set(0, 0, 5); flat.near = 0.1; flat.far = 14; flat.updateProjectionMatrix();
    for (const a of actors.values()) a.box.rotation.set(0.16, a.yaw + a.spun, 0, 'XYZ');
    sun.position.set(-3, 5, 6); sun.target.position.set(0, 0, 0); rim.position.set(3, 2.4, -4); const S = sun.shadow.camera; if (S.right !== 5) { S.left = S.bottom = -5; S.right = S.top = 5; S.near = 0.1; S.far = 20; S.updateProjectionMatrix(); }
    picture(flat);
  }
}
// puts a still copy in the place of the canvas, so that the canvas can go on to the next screen
function copyOut() { if (!canvas.isConnected) return; paint(); const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); c.style.cssText = canvas.style.cssText; canvas.replaceWith(c); }
// along: called at each step of the way with its time, so that the page moves together with the portal
canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { PW = CW = 0; wake(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
const scaleOf = () => canvas.getBoundingClientRect().width / view.w || 1;
// a clear sheet to lay over creature number i of a group: a finger turns it, a tap makes it jump
function grip(w, h, i = 0) {
  const e = document.createElement('div'); e.className = 'grip'; e.style.width = w + 'px'; e.style.height = h + 'px'; let held = null; const who = () => actors.get('g' + i);
  e.onpointerdown = q => { held = { x: q.clientX, from: who()?.spin ?? 0, moved: false }; e.setPointerCapture?.(q.pointerId); };
  e.onpointermove = q => { if (!held || !who()) return; const d = q.clientX - held.x; if (Math.abs(d) > 5) held.moved = true; if (held.moved) who().spin = held.from + d * 0.012; };
  e.onpointerup = e.onpointercancel = () => { if (held && !held.moved) cheer('g' + i); held = null; }; return e;
}
// sculpts creatures before they are needed
const soon = names => { for (const n of names) if (FORMS[n.toLowerCase()] && !kitReady(n.toLowerCase())) requestKit(n.toLowerCase()); };

// the color that the realm has at the top of the picture, for the status bar of the phone
const skyOf = el => '#' + new THREE.Color(PLACES[el].sky[1]).lerp(new THREE.Color(PLACES[el].sky[0]), 0.4).getHexString();
window.Stage = { gate, paint, openGate, closeGate, copyOut, glimpse, get moving() { return gate.way; }, hurry() { gate.rate = 3; }, calm: STILL, arena, group, grip, skyOf, play, drop, vanish, sick, shine, evolve, where, cheer, soon, has: n => !!FORMS[n.toLowerCase()], ready: n => kitReady(n.toLowerCase()), get busy() { return plan.length > 0; }, actors, canvas };
window.dispatchEvent(new Event('stage'));
