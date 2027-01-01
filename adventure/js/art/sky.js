// THE SKY: a dome around the eye, clouds above and a sea of clouds below, the sun, stars, and other torn worlds far away.
// new Sky(scene, 'day'); update(t, eye, up); blend('night', k); clouds(center, radius, { n }) for soft clouds one can come near to.
// sky.sun: the direction to the sun. sky.light: colours for the lights of the scene, blended along with the sky
import * as THREE from 'three';
import { haze } from './haze.js';
import { each } from '../world/unseen.js';
import { Clay, Form, blend as mixed, ink, random, clamp } from './clay.js';

// top, mid, low: the sky from above to the horizon. deep: below. lit, dim: clouds in light and in shade. cover: how many. star, neb: at night
export const THEMES = {
  day: { top: '#1f6fe0', mid: '#56b0f5', low: '#c2e2fb', deep: '#4a9ae8', lit: '#ffffff', dim: '#9cc6f2', cover: 0.52, sun: '#fff3c8', size: 1, star: 0, neb: 0, nebA: '#6a7fe0', nebB: '#ff9ad0', at: [0.42, 0.62, -0.66], light: { sun: '#fff1d2', sky: '#dcefff', ground: '#b7c48e', fog: '#cdeafa' } },
  sunset: { top: '#4a4fb8', mid: '#f08fa0', low: '#ffd9a0', deep: '#c47ab8', lit: '#ffe6c4', dim: '#c47aa8', cover: 0.5, sun: '#ffd890', size: 1.7, star: 0.25, neb: 0.12, nebA: '#8a5ad0', nebB: '#ff8fb0', at: [0.35, 0.2, -0.9], light: { sun: '#ffc890', sky: '#f3c8de', ground: '#a8789a', fog: '#f7c2b4' } },
  night: { top: '#0f1140', mid: '#2a2a78', low: '#6f62c4', deep: '#1c1a58', lit: '#8f8ae0', dim: '#322f7c', cover: 0.4, sun: '#eaf0ff', size: 0.8, star: 1, neb: 0.85, nebA: '#3f6ff0', nebB: '#d060d8', at: [-0.4, 0.55, -0.7], light: { sun: '#c9d2ff', sky: '#8f8fe8', ground: '#4a3f8a', fog: '#4a429c' } },
  snow: { top: '#4d8fe0', mid: '#a5d3f7', low: '#fbfdff', deep: '#b8d8f2', lit: '#ffffff', dim: '#b4cdee', cover: 0.62, sun: '#fffbe8', size: 0.8, star: 0, neb: 0, nebA: '#7fe0d0', nebB: '#a0a0ff', at: [-0.45, 0.42, -0.79], light: { sun: '#fff3e0', sky: '#e6f1ff', ground: '#a9c0e8', fog: '#e3f0fb' } },
  desert: { top: '#2f8fd0', mid: '#8fd0e0', low: '#fff0c4', deep: '#e8b888', lit: '#fff6e0', dim: '#e6b48f', cover: 0.3, sun: '#fff0b8', size: 1.3, star: 0, neb: 0, nebA: '#ffb060', nebB: '#ff80a0', at: [0.3, 0.7, -0.65], light: { sun: '#ffe9bd', sky: '#fdf0dc', ground: '#d29a68', fog: '#f9e3bd' } },
};
// the Grove: clean and bright, warm towards the horizon, few thin clouds and many heaped ones
THEMES.grove = { ...THEMES.day, top: '#2673e6', mid: '#62bdf8', low: '#e6f5ff', deep: '#63b4f0', lit: '#ffffff', dim: '#b2c6fa', cover: 0.2, sun: '#fff0c0', size: 1.5, at: [0.5, 0.5, -0.7], light: { sun: '#fff0cf', sky: '#dcefff', ground: '#c8c0a8', fog: '#d6ecfa' } };
// inside a hollow planet one sees the day through the holes: the same sky, a little deeper; only the light is another
THEMES.inside = { ...THEMES.grove, light: { sun: '#c8f4ff', sky: '#9a8af0', ground: '#4f3f98', fog: '#35246f' } };
// the Anti-Grove: a pale sky over the light side, nothing but night under the dark one
THEMES.anti = { ...THEMES.day, top: '#6f6cbc', mid: '#b3a0d0', low: '#d8c4cc', deep: '#c4b0c4', lit: '#fff8f2', dim: '#c9bcd8', cover: 0.4, sun: '#ffffff', size: 0, at: [-0.35, 0.42, -0.8], light: { sun: '#fff3e2', sky: '#f6efff', ground: '#c9bcd8', fog: '#eadcd6' } };
THEMES.antinight = { ...THEMES.night, top: '#07061a', mid: '#0d0a2a', low: '#171040', deep: '#0a0820', lit: '#2a2560', dim: '#151238', cover: 0.22, size: 0, star: 1, neb: 0.5, light: { sun: '#c9b8ff', sky: '#6a5ac0', ground: '#2a1f5a', fog: '#171040' } };
// the Rolling Ring: smoke and embers all around one last fire
THEMES.ember = { ...THEMES.night, top: '#1d1030', mid: '#6a2c48', low: '#e8794a', deep: '#5a1e34', lit: '#c8705a', dim: '#4a2440', cover: 0.55, sun: '#ffb070', size: 0, star: 0.7, neb: 0.5, nebA: '#c84a3a', nebB: '#8a3ac8', at: [0.3, 0.12, -0.9], light: { sun: '#ffb890', sky: '#c8a0c8', ground: '#6a3a4a', fog: '#7a3a4c' } };
// the colours above are what is meant to be seen. The picture (js/world/picture.js) bends light like film, so they are bent the other way first
export const film = c => { for (const k of ['r', 'g', 'b']) { const y = Math.min(0.8, c[k]), a = 2.3 - 2.05 * y, b = 0.12 - 0.62 * y; c[k] = Math.min(0.78, (-b + Math.sqrt(b * b + 0.52 * y * a)) / (2 * a) / 1.02); } return c; };
const COLORS = ['top', 'mid', 'low', 'deep', 'lit', 'dim', 'sun', 'nebA', 'nebB'], NUMS = ['cover', 'size', 'star', 'neb'], LIGHTS = ['sun', 'sky', 'ground', 'fog'];
const ready = Object.fromEntries(Object.entries(THEMES).map(([k, o]) => [k, { ...o, ...Object.fromEntries(COLORS.map(c => [c, c === 'sun' ? new THREE.Color(o[c]) : film(new THREE.Color(o[c]))])), at: new THREE.Vector3(...o.at).normalize(), light: Object.fromEntries(LIGHTS.map(c => [c, new THREE.Color(o.light[c])])) }]));

const FS = `varying vec3 vD; uniform sampler2D uH; uniform float uT, cover, size, star, neb; uniform vec3 top, mid, low, deep, lit, dim, sun, nebA, nebB, uSun, uUp; uniform mat3 uIn;
  float h31(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  // stars: at most one in each cell of a cube around the eye
  vec3 stars(vec3 d, float n, float t) { vec3 a = abs(d), q; if (a.x > a.y && a.x > a.z) q = vec3(d.yz / a.x, sign(d.x) * 1.0); else if (a.y > a.z) q = vec3(d.xz / a.y, sign(d.y) * 2.0); else q = vec3(d.xy / a.z, sign(d.z) * 3.0); vec2 g = q.xy * n, i = floor(g), f = fract(g) - 0.5; vec3 s = vec3(i, q.z * 7.0 + n); float r = h31(s); if (r < 0.62) return vec3(0.0); vec2 o = vec2(h31(s + 3.1), h31(s + 7.7)) * 0.7 - 0.35; float l = length(f - o), b = (r - 0.62) / 0.38, w = 0.035 + 0.06 * b * b; float k = smoothstep(w, w * 0.25, l) * (0.4 + 0.9 * b) + exp(-l * 22.0) * b * b * 0.7; vec2 e = abs(f - o); k += smoothstep(0.32, 0.0, e.x + e.y) * exp(-min(e.x, e.y) * 90.0) * step(0.86, b) * 0.8; return mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.86, 0.72), h31(s + 1.3)) * k * (0.7 + 0.3 * sin(t * (1.0 + b * 2.0) + r * 60.0)); }
  // a layer of clouds. rgb: colour, a: how thick
  vec4 layer(vec3 d, float h, float scale, float drift, float cov, float bias) { vec2 p = d.xz / (h + 0.22) * scale + vec2(uT * drift, uT * drift * 0.35), s = uSun.xz * 0.035; vec4 a = texture2D(uH, p, bias); float fine = texture2D(uH, p * 2.7 + 0.31, bias).g, v = a.r * 0.82 + fine * 0.18, w = texture2D(uH, p + s, bias).r * 0.82 + fine * 0.18; float e = 1.0 - cov, k = smoothstep(e, e + 0.13, v), l = clamp(0.62 + (v - w) * 2.6 - (v - e) * 0.55, 0.0, 1.0); return vec4(mix(dim, lit, smoothstep(0.1, 0.8, l)), k); }
  void main() {
    vec3 w = normalize(vD), d = uIn * w; float y = d.y, c = dot(d, uSun);
    vec3 col = y > 0.0 ? mix(low, mid, smoothstep(-0.05, 0.13, y)) : mix(mix(low, mid, 0.28), deep, smoothstep(0.0, 0.22, -y)); col = mix(col, top, smoothstep(0.1, 0.75, y)); col = mix(col, deep * 0.8, smoothstep(0.4, 1.0, -y));
    if (star > 0.01) { float n1 = texture2D(uH, w.xy * 0.33 + w.z * 0.21).r, n2 = texture2D(uH, w.zy * 0.42 - w.x * 0.17 + 0.4).r, bw = dot(w, normalize(vec3(0.35, 0.6, 0.72))) * 2.1 + (n1 - 0.5) * 0.9, band = exp(-bw * bw * 2.2), m = smoothstep(0.4, 0.95, n1 * 0.6 + n2 * 0.55) ; vec3 g = mix(nebA, nebB, smoothstep(0.3, 0.7, n2)); col += g * neb * (band * (0.16 + 0.5 * m) + m * 0.1); col += (stars(w, 13.0, uT) * 1.1 + stars(w.zxy, 30.0, uT * 1.3) * (0.4 + band * 0.7)) * star; }
    // the sun: a bright disc, a soft ring, and light all around
    if (size > 0.01) { float r = acos(clamp(c, -1.0, 1.0)), R = 0.05 * size; col += sun * (0.42 * exp(-r * 4.2 / size) + 0.5 * exp(-r * 13.0 / size)) * (0.6 + 0.4 * (1.0 - star)); col = mix(col, sun * 1.9, smoothstep(R, R * 0.86, r)); col += sun * 0.06 * smoothstep(0.012, 0.0, abs(r - R * 2.6)) ; }
    float h = abs(y), fade = smoothstep(0.015, 0.2, h);
    vec4 far_ = layer(d, h, y > 0.0 ? 0.11 : 0.15, 0.0016, cover * (y > 0.0 ? 0.72 : 0.68), 0.0), near_ = layer(d.zyx * vec3(1.0, 1.0, -1.0), h, y > 0.0 ? 0.19 : 0.24, 0.0034, cover * (y > 0.0 ? 0.5 : 0.6), 0.0);
    float glow = pow(max(c, 0.0), 10.0) * 0.35; col = mix(col, mix(far_.rgb, col, 0.42) + sun * glow, far_.a * fade * (y > 0.0 ? 0.42 : 0.8)); col = mix(col, near_.rgb + sun * glow * 0.7, near_.a * fade * (y > 0.0 ? 0.3 : 0.9));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`;
const pin = 'gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * p, 1.0);';

export class Sky {
  constructor(scene, theme = 'day') {
    this.scene = scene; this.a = theme; this.b = theme; this.k = 0; this.frame = new THREE.Quaternion(); this.up = new THREE.Vector3(0, 1, 0); this.sun = new THREE.Vector3(); this.first = true; this.t = 0;
    this.light = Object.fromEntries(LIGHTS.map(k => [k, new THREE.Color()])); this.local = new THREE.Vector3(); this.turn = new THREE.Quaternion(); this.mat = new THREE.Matrix4();
    const U = this.U = { uH: { value: haze() }, uT: { value: 0 }, uUp: { value: this.up }, uSun: { value: this.local }, uIn: { value: new THREE.Matrix3() } }; for (const c of COLORS) U[c] = { value: new THREE.Color() }; for (const n of NUMS) U[n] = { value: 0 };
    this.dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: false, uniforms: U, vertexShader: `varying vec3 vD; void main() { vD = position; vec3 p = position * 10.0; ${pin} gl_Position.z = gl_Position.w * 0.999999; }`, fragmentShader: FS })); this.full = this.dome.material; this.half = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: false, uniforms: { pic: { value: null }, one: { value: new THREE.Vector2() } }, vertexShader: `void main() { vec3 p = position * 10.0; ${pin} gl_Position.z = gl_Position.w * 0.999999; }`, fragmentShader: 'uniform sampler2D pic; uniform vec2 one; void main() { gl_FragColor = vec4(texture2D(pic, gl_FragCoord.xy * one).rgb, 1.0); }' }); this.alone = new THREE.Scene(); this.dome.frustumCulled = false; this.dome.renderOrder = 901; /* after everything solid: only where one really sees the sky it is worked out */ scene.add(this.dome);
    this.worlds = distant(U); this.banks = banks(U, this); scene.add(this.worlds, this.banks); this.near = []; this.set(theme);
  }
  // by day the sky is all soft: it is painted at half the size first and then laid in, which nobody can tell apart. With stars in it, or when one looks at the ground, it is painted as ever
  ahead(gl, eye, a, b) {
    const d = this.dome, soft = this.U.star.value < 0.01 && d.visible && !(window.world?.inside > 0.5) && v0.set(0, 0, -1).transformDirection(eye.matrixWorld).dot(this.up) > -0.55; d.material = soft ? this.half : this.full; if (!soft) return; const p = a + 1 >> 1, q = b + 1 >> 1; if (!this.pic || this.pic.width !== p || this.pic.height !== q) { this.pic?.dispose(); this.pic = new THREE.WebGLRenderTarget(p, q, { type: THREE.HalfFloatType, depthBuffer: false }); this.half.uniforms.pic.value = this.pic.texture; }
    this.half.uniforms.one.value.set(1 / a, 1 / b); if (!this.twin) { this.twin = new THREE.Mesh(d.geometry, this.full); this.twin.frustumCulled = false; this.alone.add(this.twin); } const old = gl.getRenderTarget(); gl.setRenderTarget(this.pic); gl.render(this.alone, eye); gl.setRenderTarget(old);
  }
  rest() { this.pic?.dispose(); this.pic = null; }
  set(theme) { this.a = this.b = theme; this.k = 0; this.fill(); }
  // towards another theme: k from 0 to 1. At 1 the new theme stays
  blend(theme, k) { if (!THEMES[theme]) return; this.b = theme; this.k = clamp(k); this.fill(); if (k >= 1) this.a = theme; }
  fill() { const A = ready[this.a] ?? ready.day, B = ready[this.b] ?? A, k = this.k, U = this.U; for (const c of COLORS) U[c].value.lerpColors(A[c], B[c], k); for (const n of NUMS) U[n].value = A[n] + (B[n] - A[n]) * k; this.local.lerpVectors(A.at, B.at, k).normalize(); for (const l of LIGHTS) this.light[l].lerpColors(A.light[l], B.light[l], k); }
  update(t, eye, up) {
    const dt = Math.min(0.1, Math.max(0, t - this.t)); this.t = t; this.U.uT.value = t;
    // the sky turns with the one who walks, softly and without spinning. The stars and the far worlds stay where they are
    if (up) { if (this.first) { this.up.copy(up); this.frame.setFromUnitVectors(Yup, this.up); this.first = false; } else { v0.copy(this.up).lerp(up, 1 - Math.exp(-dt * 3)); if (v0.lengthSq() < 0.01) v0.x += 0.1; v0.normalize(); this.turn.setFromUnitVectors(this.up, v0); this.frame.premultiply(this.turn).normalize(); this.up.copy(v0); } }
    this.out.setFromMatrix4(this.mat.makeRotationFromQuaternion(this.frame)); this.turn.copy(this.frame).invert(); this.U.uIn.value.setFromMatrix4(this.mat.makeRotationFromQuaternion(this.turn)); this.sun.copy(this.local).applyQuaternion(this.frame); for (const c of this.near) c.U.uT.value = t;
  }
  // soft clouds that drift around a point. low, high: how far from it
  clouds(center, radius, { n = 14, low = 1.15, high = 1.7, size = 1, seed = 5 } = {}) { const c = puffs(this, center, radius, n, low, high, size, seed); this.near.push(c); this.scene.add(c.mesh); return c.mesh; }
  dispose() { this.banks.stop(); for (const c of this.near) c.stop(); for (const m of [this.dome, this.worlds, this.banks, ...this.near.map(c => c.mesh)]) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); m.dispose?.(); } this.near = []; }
}
const Yup = new THREE.Vector3(0, 1, 0), v0 = new THREE.Vector3(), near = new THREE.Sphere();

// ---------- THE FAR WORLDS: a cube, a ribbon, a ring, a ringed ball, moons, a torn shell. All one mesh; each turns slowly by itself
function distant(U) {
  const all = new Form(), at = [], axis = [], big = []; const add = (f, dir, dist, size, ax) => { const n = f.size, m = new THREE.Matrix4().makeScale(size, size, size), d = new THREE.Vector3(...dir).normalize().multiplyScalar(dist); all.join(f, m); for (let i = 0; i < n; i++) { at.push(d.x, d.y, d.z); axis.push(...ax); big.push(size); } };
  const land = (base, dark, tops) => (c, x, y, z, nx, ny, nz, l) => { const v = Math.sin(x * 5 + Math.sin(z * 4)) + Math.sin(z * 6 + y * 3) + Math.sin(y * 5 + x * 2); let q = v > 0.35 ? tops : v > -0.2 ? base : dark; return ink(q); }, one = (draw, paint, cell) => new Form().clay((m => (draw(m), m))(new Clay()), cell, { floor: -99, foot: 0, top: 0, shade: 0.7, reach: 0.3, paint });
  const cube = one(m => m.block([0, 0, 0], [0.8, 0.8, 0.8], 0.16, '#7fc05f').ball([0.8, 0.3, 0.5], 0.4, '#8a6a5a', { cut: true, k: 0.1 }).stone([1.35, 0.5, 0.75], 0.2, random(4), '#7fc05f'), land('#74ba5c', '#4f9ad0', '#b4dc70'), 0.17);
  const ring = one(m => { m.own((x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z) - 1; return (Math.hypot(r, y) - 0.27 - Math.sin(a * 5) * 0.03) * 0.9; }, [-1.4, -0.4, -1.4, 1.4, 0.4, 1.4], '#e08a5a'); m.ball([1, 0.1, 0.35], 0.36, '#6a3a4a', { cut: true, k: 0.08 }); }, land('#e39a5f', '#b85a50', '#ffd08a'), 0.15);
  const ball = one(m => { m.ball([0, 0, 0], 0.72, '#8f7fe0'); m.own((x, y, z) => { const r = Math.hypot(x, z); return Math.max(Math.abs(y) - 0.03, Math.abs(r - 1.25) - 0.2 , 0.05 - Math.abs(r - 1.27)) - 0.015; }, [-1.5, -0.08, -1.5, 1.5, 0.08, 1.5], '#ffdf9a', { k: 0.01 }); }, (c, x, y, z) => Math.hypot(x, z) > 0.85 && Math.abs(y) < 0.1 ? blendRing(Math.hypot(x, z)) : ink(Math.sin(y * 13 + Math.sin(x * 3) * 0.8) > 0 ? '#a795ee' : '#c9b0f5'), 0.11);
  const shell = one(m => m.ball([0, 0, 0], 1, '#6fd0c0').ball([0.45, 0.35, 0.65], 0.72, '#3a2f7a', { cut: true, k: 0.06 }).ball([0.05, 0, 0.05], 0.72, '#8a5ad0', { cut: true, k: 0.05 }).ball([0, 0, 0], 0.26, '#ffd98a'), (c, x, y, z, nx, ny, nz) => { const r = Math.hypot(x, y, z); return r < 0.4 ? ink('#ffe6a0') : nx * x + ny * y + nz * z < 0 ? ink('#7a5fd8') : land('#58b8a0', '#3f8fc0', '#a8e6b0')(c, x, y, z); }, 0.15);
  const moon = c => one(m => { m.ball([0, 0, 0], 0.6, c); for (let i = 0; i < 6; i++) { const a = i * 2.4, y = 0.8 - i * 0.3, q = Math.sqrt(1 - y * y); m.ball([Math.cos(a) * q * 0.66, y * 0.66, Math.sin(a) * q * 0.66], 0.18, c, { cut: true, k: 0.08 }); } }, (q, x, y, z, nx, ny, nz, l) => mixed(c, '#8a7ab8', 1 - clamp(l)), 0.15);
  const ribbon = new Form(); { const n = 72, w = 0.42, put = (i, s) => { const a = i / n * Math.PI * 2, h = a / 2 + 0.4, r = 1.05, wob = Math.sin(a * 2) * 0.22, x = Math.cos(a) * (r + Math.cos(h) * s * w), z = Math.sin(a) * (r + Math.cos(h) * s * w), y = Math.sin(h) * s * w + wob, nx = -Math.cos(a) * Math.sin(h), nz = -Math.sin(a) * Math.sin(h), ny = Math.cos(h), k = Math.sin(a * 6) + s * 0.4; ribbon.dot(x, y, z, nx, ny, nz, ink(Math.abs(s) > 0.9 ? '#ffe9a8' : k > 0.4 ? '#ff9ec0' : k > -0.5 ? '#8fd07a' : '#5fb0a8')); }; for (let i = 0; i <= n; i++) for (const s of [-1, -0.8, 0, 0.8, 1]) put(i, s); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; ribbon.I.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } }
  add(cube, [0.75, 0.42, -1], 62, 4.4, [0.3, 1, 0.2]); add(ring, [-1, 0.3, -0.75], 70, 5, [0.5, 1, 0.3]); add(ball, [-0.45, 0.75, -1], 80, 4.2, [0.15, 1, 0.3]); add(shell, [1, 0.25, 0.55], 66, 5, [0, 1, 0.2]); add(ribbon, [-0.65, 0.42, 1], 60, 5.4, [0.2, 1, 0.1]); add(moon('#ffe9c0'), [0.2, 0.3, -1], 95, 3.6, [0, 1, 0]); add(moon('#ffb8d0'), [0.33, 0.42, -1], 97, 1.7, [0, 1, 0]);
  add(cube, [-1, -0.35, 0.3], 85, 4, [1, 0.4, 0.2]); add(ring, [0.6, -0.5, 0.9], 72, 5, [0.2, 1, 0.8]); add(ribbon, [0.55, -0.45, -1], 78, 5, [1, 0.5, 0.1]); add(ball, [0.4, 0.8, 1], 75, 4.6, [0.4, 1, 0]); add(shell, [-0.3, -0.9, -0.5], 70, 5, [1, 0, 0.3]); add(moon('#c8f0e0'), [-0.9, 0.05, 1], 88, 3, [0, 1, 0]); add(moon('#d8c8ff'), [0.2, -0.8, 1], 85, 3.4, [0, 1, 0]);
  const g = all.geometry(); g.setAttribute('aAt', new THREE.BufferAttribute(new Float32Array(at), 3)); g.setAttribute('aAx', new THREE.BufferAttribute(new Float32Array(axis), 3));
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uSunW: { value: new THREE.Vector3(0.3, 0.8, 0.4).normalize() } }, vertexShader: `attribute vec4 aTone; attribute vec3 aAt, aAx; uniform float uT; varying vec3 vN, vC, vV; varying float vY; uniform vec3 uUp;
      vec3 rot(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
      void main() { vec3 k = normalize(aAx); float a = uT * 0.07 + aAt.x; vec3 q = rot(position, k, a), p = aAt + q + uUp * sin(uT * 0.3 + aAt.z) * 0.8; vN = rot(normal, k, a); vC = aTone.rgb * aTone.rgb; vV = normalize(p); vY = dot(vV, uUp); ${pin} gl_Position.z = gl_Position.w * (0.99985 - 0.0004 * (1.0 - length(p) / 130.0)); }`,
    fragmentShader: `varying vec3 vN, vC, vV; varying float vY; uniform vec3 uSunW, sun, low, mid, dim; uniform float star; void main() { vec3 n = normalize(vN); if (dot(n, vV) > 0.0) n = -n; float l = smoothstep(-0.3, 0.9, dot(n, uSunW)), f = pow(max(1.0 + dot(n, vV), 0.0), 2.5); vec3 c = vC * mix(dim * 0.75 + 0.1, vec3(1.15, 1.08, 0.98), l); vec3 air = mix(low, mid, smoothstep(0.0, 0.4, abs(vY))); c = mix(c, air, 0.24 - star * 0.06) + mix(low, vec3(1.0), 0.4) * f * 0.22; c *= 0.92; gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }` })); mesh.frustumCulled = false; mesh.renderOrder = 900; return mesh;
}
const blendRing = r => mixed('#ffd58a', r > 1.27 ? '#ff9f9a' : '#fff0c0', 0.5);

// ---------- CLOUD BANKS: heaped clouds far away, modelled, so that they have clear round shapes. They turn with the sky around the one who walks
function heap(rnd, wide, high, n) {
  const m = new Clay(), put = (x, y, z, r) => m.ball([x, y, z], [r * 1.08, r * 0.96, r], '#fff', { k: 0.05 }); // rows of round heads: the back row is the highest, smaller ones lie before it
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * 2 - 1 + (rnd() - 0.5) * 0.2, w = 1 - t * t, r = high * (0.24 + 0.2 * w + rnd() * 0.08); put(t * wide, high * (0.12 + 0.62 * w * (0.7 + rnd() * 0.45)), 0, r); if (w > 0.4) put(t * wide * 0.9, high * 0.2, 0, r * 1.25); }
  for (let i = 0; i < n + 2; i++) { const t = (i + 0.5) / (n + 2) * 2 - 1, w = 1 - t * t * 0.8; for (const s of [-1, 1]) put(t * wide * 1.12, high * (0.02 + 0.16 * w * rnd()), s * high * (0.28 + rnd() * 0.12), high * (0.17 + 0.13 * w + rnd() * 0.05)); }
  const f = new Form().clay(m, high * 0.1, { floor: -9, foot: 0, top: 0, shade: 1, reach: high * 0.45 }); for (let i = 0; i < f.size; i++) f.A[i * 4] = clamp((f.P[i * 3 + 1] + high * 0.26) / (high * 0.42)); return f;
}
function banks(U, sky) {
  const all = new Form(), rnd = random(21), kinds = [heap(rnd, 1.3, 1.1, 6), heap(rnd, 0.95, 1.25, 5), heap(rnd, 1.7, 0.95, 8), heap(rnd, 0.8, 0.7, 4)], at = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1);
  const heaps = [], N = 22; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + (rnd() - 0.5) * 0.2, low = i % 3 !== 1, e = low ? -0.06 + rnd() * 0.1 : 0.24 + rnd() * 0.3, f = kinds[low ? [0, 1, 2][i % 3] : 3 - (i % 2)], k = (low ? 13 : 8) * (0.75 + rnd() * 0.7), n = f.size; p.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(low ? 84 + (i % 3) * 7 : 70 + (i % 2) * 6); q.setFromUnitVectors(z, s.set(-p.x, 0, -p.z).normalize()); M.compose(p, q, s.set(k * (rnd() < 0.5 ? -1 : 1), k, k)); const flip = s.x < 0, i0 = all.I.length, v0_ = all.size; all.join(f, M); if (flip) for (let j = i0; j < all.I.length; j += 3) { const t = all.I[j + 1]; all.I[j + 1] = all.I[j + 2]; all.I[j + 2] = t; } for (let j = 0; j < n; j++) at.push(e, rnd()); const c = new THREE.Vector3(), o = v0_ * 3; for (let j = o; j < all.P.length; j += 3) c.add(v0.set(all.P[j], all.P[j + 1], all.P[j + 2])); c.multiplyScalar(1 / n); let r = 0; for (let j = o; j < all.P.length; j += 3) r = Math.max(r, v0.set(all.P[j], all.P[j + 1], all.P[j + 2]).distanceTo(c)); heaps.push({ from: i0, n: all.I.length - i0, c, r }); }
  const g = all.geometry(), m = new THREE.Group(), paint = new THREE.ShaderMaterial({ transparent: true, uniforms: { ...U, uSunW: { value: sky.sun }, uOut: { value: sky.out = new THREE.Matrix3() } }, vertexShader: `attribute vec4 aTone, aAux; uniform float uT; uniform mat3 uOut; varying vec3 vN, vV; varying float vO, vY, vH;
      void main() { float a = uT * 0.0035, c = cos(a), s = sin(a); mat3 r = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c); vec3 l = r * position; vY = normalize(l).y; vec3 p = uOut * l; vN = uOut * (r * normal); vV = normalize(-p); vO = aTone.r; vH = aAux.x; ${pin} gl_Position.z = gl_Position.w * (0.99995 - 0.0002 * (1.0 - length(p) / 130.0)); }`,
    fragmentShader: `varying vec3 vN, vV; varying float vO, vY, vH; uniform vec3 uSunW, uUp, lit, dim, sun, low, mid; void main() { vec3 n = normalize(vN); float v = max(dot(n, vV), 0.0), l = smoothstep(-0.55, 0.95, dot(n, uSunW) * 0.5 + dot(n, uUp) * 0.75); vec3 c = mix(dim, lit, l * (0.3 + 0.7 * vO * vO)); c += sun * pow(max(dot(-vV, uSunW), 0.0), 6.0) * (1.0 - v) * 0.35; c = mix(mix(low, dim, 0.35), c, 0.25 + 0.7 * vH); gl_FragColor = vec4(c, smoothstep(0.03, 0.3, v) * smoothstep(0.0, 0.55, vH));
      #include <colorspace_fragment>
    }` });
  // each heap by itself, in the same order as ever. Those that are not in the picture are left out
  heaps.forEach((h, i) => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); q.setDrawRange(h.from, h.n); q.boundingSphere = new THREE.Sphere(h.c, h.r); const x = new THREE.Mesh(q, paint); x.frustumCulled = false; x.renderOrder = -98 + i * 0.01; x.h = h; m.add(x); });
  const Q = new THREE.Vector3(), R = new THREE.Vector3(0, 1, 0), ball = new THREE.Sphere(); m.geometry = g; m.material = paint; m.stop = each((eye, F, e) => { if (!m.parent) return; const a = U.uT.value * 0.0035; for (const x of m.children) { ball.center.copy(Q.copy(x.h.c).applyAxisAngle(R, -a).applyMatrix3(sky.out)).add(e); ball.radius = x.h.r + 0.5; x.visible = F.intersectsSphere(ball); } }); return m;
}

// ---------- SOFT CLOUDS NEAR A WORLD
let cloudGeo = null;
function puffs(sky, center, radius, n, low, high, size, seed) {
  if (!cloudGeo) { const m = new Clay(), r = random(11); m.ball([0, 0, 0], [1, 0.72, 0.8], '#fff'); for (const [x, y, z, q] of [[0.9, -0.12, 0.1, 0.62], [-0.95, -0.1, 0, 0.66], [0.4, 0.42, 0.1, 0.62], [-0.42, 0.36, -0.1, 0.58], [1.55, -0.26, 0, 0.36], [-1.6, -0.25, 0.1, 0.38], [0.2, -0.1, 0.62, 0.52], [-0.2, -0.12, -0.6, 0.5]]) m.ball([x, y, z], [q, q * 0.86, q], '#fff', { k: 0.22 }); m.skin(0.035, 2.6); const f = new Form().clay(m, 0.17, { floor: -9, foot: 0, top: 0, shade: 0.6, reach: 0.6 }); cloudGeo = f.geometry(); }
  const rnd = random(seed), g = cloudGeo.clone(), U = { ...sky.U, uSunW: { value: sky.sun }, uC: { value: center.clone() } }, mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, uniforms: U, vertexShader: `attribute vec4 aTone, aSpin; varying vec3 vN, vV; varying float vO, vR; uniform vec3 uC; uniform float uT;
      vec3 rot(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
      void main() { float a = uT * aSpin.w; vec4 w = instanceMatrix * vec4(position, 1.0); vec3 p = uC + rot(w.xyz, aSpin.xyz, a); vN = rot(normalize(mat3(instanceMatrix) * normal), aSpin.xyz, a); vO = aTone.r; vec3 e = cameraPosition - p; vR = length(e); vV = e / vR; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec3 vN, vV; varying float vO, vR; uniform vec3 uSunW, uUp, lit, dim, sun, low; void main() { vec3 n = normalize(vN); float v = max(dot(n, vV), 0.0), l = smoothstep(-0.55, 0.75, dot(n, uSunW) * 0.65 + dot(n, uUp) * 0.45); vec3 c = mix(mix(dim, low, 0.25), lit, l * (0.55 + 0.45 * vO)); c += sun * (1.0 - v) * (1.0 - v) * 0.12; float a = smoothstep(0.02, 0.5, v) * smoothstep(1.5, 6.0, vR); gl_FragColor = vec4(c, a * 0.96);
      #include <colorspace_fragment>
    }` }), n), spin = new Float32Array(n * 4), m = new THREE.Matrix4(), q = new THREE.Quaternion(), d = new THREE.Vector3(), s = new THREE.Vector3(), ax = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.4 + rnd(); d.set(Math.cos(a) * r, y, Math.sin(a) * r).normalize(); q.setFromUnitVectors(Yup, d); q.multiply(new THREE.Quaternion().setFromAxisAngle(Yup, rnd() * 6.28)); const k = size * (0.6 + rnd() * 0.9); s.set(k, k * 0.8, k); ax.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(d).normalize(); m.compose(d.clone().multiplyScalar(radius * (low + rnd() * (high - low))), q, s); mesh.setMatrixAt(i, m); spin.set([ax.x, ax.y, ax.z, (0.008 + rnd() * 0.012) * (rnd() < 0.5 ? -1 : 1)], i * 4); }
  g.setAttribute('aSpin', new THREE.InstancedBufferAttribute(spin, 4)); mesh.frustumCulled = false; mesh.renderOrder = 5;
  // around a world that is far away or behind one: not at all. Else only those in the picture, in the same order
  const all = mesh.instanceMatrix.array.slice(), ball = new THREE.Sphere(center.clone(), radius * high + 4 * size), c = new THREE.Vector3(), k3 = new THREE.Vector3(), sp = g.attributes.aSpin, S4 = spin.slice(); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); sp.setUsage(THREE.DynamicDrawUsage);
  const stop = each((eye, F) => { if (!mesh.parent) return; mesh.count = 0; if (!F.intersectsSphere(ball)) return; let k = 0; const t = sky.U.uT.value, D = mesh.instanceMatrix.array, E = sp.array; for (let i = 0; i < n; i++) { const o = i * 16, a = t * S4[i * 4 + 3]; c.set(all[o + 12], all[o + 13], all[o + 14]).applyAxisAngle(k3.set(S4[i * 4], S4[i * 4 + 1], S4[i * 4 + 2]), a).add(center); if (!F.intersectsSphere(near.set(c, 2.6 * Math.hypot(all[o], all[o + 1], all[o + 2])))) continue; for (let j = 0; j < 16; j++) D[k * 16 + j] = all[o + j]; for (let j = 0; j < 4; j++) E[k * 4 + j] = S4[i * 4 + j]; k++; } mesh.count = k; if (!k) return; mesh.instanceMatrix.needsUpdate = true; sp.needsUpdate = true; });
  return { mesh, U, stop };
}
