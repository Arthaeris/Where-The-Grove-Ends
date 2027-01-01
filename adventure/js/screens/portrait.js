// LIVING PORTRAITS. One small renderer for all of them: it draws each creature in turn and copies the picture into the canvas on the page.
// (An iPhone allows few WebGL contexts. This is the only one besides that of the world, it is made once and kept.)
import * as THREE from 'three';
import { view, box, spot } from '../view.js';
import { pose } from '../../../game/creatures/src/creatures/species.js';
import { makeCreature, requestKit } from '../../../game/creatures/src/creatures/kit.js';
import { holdTail } from '../tailhold.js';
let gl = null, scene, eye, wide = 0, tall = 0, running = false, last = 0, turn = 0; const live = new Set();
function wake() {
  if (gl) return; gl = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); gl.setPixelRatio(1); gl.setClearColor(0x000000, 0); scene = new THREE.Scene(); eye = new THREE.PerspectiveCamera(24, 1, 0.1, 30);
  const sky = new THREE.HemisphereLight('#ffffff', '#b8a8d8', 1.55), sun = new THREE.DirectionalLight('#fff0d6', 2.3), rim = new THREE.DirectionalLight('#cfe0ff', 1.1); sun.position.set(-3, 5, 6); rim.position.set(3, 2.4, -4); scene.add(sky, sun, rim);
}
const fit = (w, h) => { if (w > wide || h > tall) { wide = Math.max(w, wide); tall = Math.max(h, tall); gl.setSize(wide, tall, false); } };
// How far the picture reaches beyond the creature's own place, in parts of that place. The creature stands where it stands and is as large as it is, it only has air all around: nothing of it is cut off when it jumps or opens its wings
const AIR = 0.3;
// o: { yaw, act, rest (the pose it goes back to), turnable (a finger turns it), still (a likeness: gives the bare canvas), open (the picture reaches to the edges of the screen) }. Lives as long as it is on the page
export function portrait(name, px, o = {}) {
  const pic = document.createElement('canvas'), k = Math.min(2.5, devicePixelRatio || 1), c = o.still ? pic : document.createElement('span'), air = o.still || o.open ? 0 : AIR; pic.width = pic.height = Math.round(px * k * (1 + 2 * air)); c.style.width = c.style.height = px + 'px'; if (!o.still) { c.append(pic); pic.style.cssText = `position:absolute;z-index:-1;pointer-events:none;left:${-air * 100}%;top:${-air * 100}%;width:${100 + air * 200}%;height:${100 + air * 200}%`; } c.className = 'portrait'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', name);
  const p = { c, pic, air, k, name, yaw: 0.5, act: '', spin: 0, seed: Math.random() * 9, blink: 1 + Math.random() * 3, seen: false, big: px > 200, ...o, t: 0, body: null, two: pic.getContext('2d') }; live.add(p);
  c.poke = () => { p.act = 'yes'; p.hold = 0.85; const s = p.body?.st; if (s) { s.pt = 0; s.posing = null; } };
  if (o.turnable) { c.style.touchAction = 'none'; let x = null, moved = 0; c.addEventListener('pointerdown', (e) => { x = spot(e)[0]; moved = 0; c.setPointerCapture?.(e.pointerId); }); c.addEventListener('pointermove', (e) => { if (x === null) return; const X = spot(e)[0], d = X - x; x = X; moved += Math.abs(d); p.yaw += d * 0.012; p.spin = d * 0.7; }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { if (x !== null && moved < 6) c.poke(); x = null; }); }
  requestKit(name.toLowerCase()); if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } return c;
}
function free(p) { live.delete(p); if (p.body) { p.body.root.removeFromParent(); p.body.free(); p.body = null; } }
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now; for (const p of live) { if (p.c.isConnected) p.seen = true; else if (p.seen || (p.old = (p.old ?? 0) + dt) > 4) free(p); }
  if (!live.size) { running = false; return; } requestAnimationFrame(loop); step(dt);
}
// draws the large ones each time, and a few of the small ones in turn. all: every one (for tests)
export function step(dt, all = false) {
  wake(); const list = [...live].filter((p) => p.c.isConnected && !document.hidden); for (const p of list) p.t += dt; const near = list.filter((p) => { const r = box(p.c); return r.bottom > -40 && r.top < view.h + 40; }); if (!near.length) return;
  const small = near.filter((p) => !p.big), n = all ? small.length : Math.min(small.length, 4), due = near.filter((p) => p.big); for (let i = 0; i < n; i++) due.push(small[(turn + i) % small.length]); turn += n; for (const p of due) draw(p);
}
function draw(p) {
  if (p.still && p.age > 0.4) return; // a likeness: straight from the start, before it begins to look around
  const dt = Math.min(0.2, p.t); if (!p.body) { const key = p.name.toLowerCase(), kit = requestKit(key); if (!kit) return; p.body = makeCreature(key, null, holdTail(key, kit)); p.body.root.visible = false; scene.add(p.body.root); p.age = 0; }
  const { body } = p, s = body.st, k = body.kit; p.t = 0; p.age += dt; s.t += dt; if (p.hold) { p.hold -= dt; if (p.hold <= 0) { p.hold = 0; p.act = p.rest ?? ''; } } if (p.still) p.blink = 1; p.blink -= dt; if (p.blink < -0.12) p.blink = 1.6 + Math.random() * 4;
  s.blink = p.blink < 0 ? 1 : 0; s.gaze = !p.still; s.lookYaw = p.still ? -0.12 : 0; s.calm = !p.big; s.air = false; s.moving = 0; pose(s, p.act, dt, 9); body.animate(); if (Math.abs(p.spin) > 0.01) { p.yaw += p.spin * dt; p.spin *= Math.exp(-dt * 4); }
  // the world may have given this body a coarse shape, as it is far from its own eye
  body.mesh.geometry = (!p.big && !p.still && k.geo.userData.levels?.[1]?.geo) || k.geo; const high = k.height, span = Math.max(high * 1.12, k.radius * 1.92), pop = Math.min(1, p.age / 0.25), z = 0.6 + 0.4 * (1 - (1 - pop) ** 3);
  body.root.rotation.y = p.yaw; body.root.scale.setScalar(z / span); body.root.visible = true; eye.position.set(0, 0.62, 2.62); eye.lookAt(0, Math.min(0.46, (high / span) * 0.5), 0);
  // the eye looks at the creature's own square. From there the picture goes on to all sides
  const a = p.air; let w = p.pic.width, h = p.pic.height; if (p.open) { const r = box(p.c), S = r.width || 1, L = -r.left, T = -r.top, W = Math.min(view.w, r.left + S * 2.1), H = view.h, K = Math.min(p.k, 2.2); w = Math.max(2, Math.round(W * K)); h = Math.max(2, Math.round(H * K)); if (p.pic.width !== w) p.pic.width = w; if (p.pic.height !== h) p.pic.height = h; const at = [L, T, W, H].map((v) => v.toFixed(1) + 'px'), [l, t, b, d] = at; if (p.at !== at.join()) { p.at = at.join(); Object.assign(p.pic.style, { left: l, top: t, width: b, height: d }); } eye.setViewOffset(S, S, L, T, W, H); } else if (a) eye.setViewOffset(1, 1, -a, -a, 1 + 2 * a, 1 + 2 * a); else eye.clearViewOffset();
  fit(w, h); gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.setScissorTest(true); gl.clear(); gl.render(scene, eye); body.root.visible = false; p.two.clearRect(0, 0, w, h); p.two.drawImage(gl.domElement, 0, gl.domElement.height - h, w, h, 0, 0, w, h);
}
