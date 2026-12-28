// THE PORTALS: a round window into another place, with a swirling edge. The same edge is drawn in two places:
//   here, small and many, on the 2D map (its own light canvas, class "portals"): Portals.map(...)
//   in stage.js, large and one, around the living 3D room
import * as THREE from 'three';

// d: distance to the edge in points, below 0 inside. T: how thick the edge is. The edge has three tones, like the rest of the game: hot inside, then mid, then deep
export const EDGE = `
  float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float fog(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  float round_(vec2 p, float size, float z) { return fog(vec3(cos(p.x), sin(p.x), 0.0) * size + vec3(0.0, 0.0, p.y + z)); }
  // where the room is looked at: near the edge the view is wound up and drawn in
  vec2 bent(vec2 q, vec2 R, float T) { float d = (length(q / R) - 1.0) * min(R.x, R.y), k = exp(min(d + T * 0.4, 0.0) / (T * 0.75)), a = k * 0.6, c = cos(a), s = sin(a); return mat2(c, s, -s, c) * q * (1.0 - 0.16 * k); }
  // room: what is seen inside, in full. The result has its alpha multiplied in
  vec4 edge(vec2 q, vec2 R, float T, float t, float aa, vec3 hot, vec3 mid, vec3 deep, vec3 room) {
    float d = (length(q / R) - 1.0) * min(R.x, R.y); if (d > T * 3.4) return vec4(0.0); if (d < -T * 6.0) return vec4(room, 1.0);
    float a = atan(q.y / R.y, q.x / R.x), x = d / T, n = round_(vec2(a - x * 0.42 + t * 0.9, x * 0.25), 2.4, t * 0.35), m = round_(vec2(a - x * 0.6 + t * 1.7, x * 0.5), 6.5, -t * 0.5);
    float arm = 0.5 + 0.5 * sin(a * 7.0 - x * 2.1 + t * 4.2 + n * 5.0), thin = 0.5 + 0.5 * sin(a * 13.0 - x * 3.4 + t * 7.0 + m * 6.0);
    float o = T * (0.25 + 0.75 * n + 0.55 * arm * arm), i = -T * (0.5 + 0.55 * m), inside = 1.0 - smoothstep(i - aa, i + aa, d), body = 1.0 - smoothstep(o - aa, o + aa, d);
    float v = (d - i) / (o - i) + (thin - 0.5) * 0.42 + (m - 0.5) * 0.35, w = 0.05 + aa / T * 0.6;
    vec3 c = mix(hot, mid, smoothstep(0.3 - w, 0.3 + w, v)); c = mix(c, deep, smoothstep(0.72 - w, 0.72 + w, v)); c = mix(c, hot, smoothstep(0.86, 0.94, thin) * smoothstep(0.35, 0.5, v) * 0.7);
    float light = exp(-max(i - d, 0.0) / (T * 0.55)); vec3 lit = room * (1.0 - 0.4 * light) + mix(mid, hot, 0.25) * light * 0.6;
    // wisps that leave the edge, and its light on the map
    float wisp = smoothstep(0.6, 0.74, round_(vec2(a - x * 0.75 + t * 1.2, x * 0.9), 4.2, t * 0.2)) * (1.0 - smoothstep(1.0, 2.9, x)) * step(0.0, x), g = exp(-max(d - o * 0.6, 0.0) / (T * 0.75)) * (1.0 - smoothstep(2.4, 3.4, x));
    float al = max(body, max(wisp * 0.85, 0.0)); vec3 col = mix(mix(mid, deep, 0.4), c, body); col = mix(col, lit, inside);
    float sum = al + (1.0 - al) * g * 0.6; return vec4(col * al + mid * g * 0.6 * (1.0 - al), sum); }`;
export function tones(hex) {
  const c = new THREE.Color(hex), h = {}; c.getHSL(h, THREE.SRGBColorSpace); const s = h.s < 0.08 ? h.s : Math.max(0.72, h.s), of = (s, l, turn = 0) => new THREE.Color().setHSL((h.h + turn + 1) % 1, s, l, THREE.SRGBColorSpace).getRGB({}, THREE.SRGBColorSpace);
  return { hot: of(s, 0.9), mid: of(s, 0.6), deep: of(s, 0.31, 0.045) };
}

// ---------- ON THE MAP
const canvas = document.createElement('canvas'); canvas.className = 'portals';
const VS = 'attribute vec2 p; uniform vec2 at, page, half_; varying vec2 q; void main() { q = p * half_; vec2 v = (at + q) / page * 2.0 - 1.0; gl_Position = vec4(v.x, v.y, 0.0, 1.0); }';
const FS = `precision highp float; varying vec2 q; uniform vec2 R; uniform float T, t, aa, view, all, dim; uniform vec2 shift; uniform vec3 hot, mid, deep; uniform sampler2D room;` + EDGE + `
  void main() { vec2 b = bent(q, R, T); float r = length(b / R), a = atan(b.y, b.x), n = fog(vec3(b / R * 2.2, t * 0.4));
    float s = 0.5 + 0.5 * sin(a * 3.0 + log(r + 0.08) * 5.5 + t * 2.2 + n * 2.5); vec3 deepest = deep * 0.55, eddy = mix(deepest, mid, smoothstep(0.45, 0.62, s) * 0.8); eddy = mix(eddy, hot, smoothstep(0.35, 0.0, r) * 0.8);
    vec3 seen = texture2D(room, vec2(0.5, 0.52) + b / max(R.x, R.y) * 0.3 + shift).rgb;
    vec4 c = edge(q, R, T, t, aa, hot, mid, deep, mix(eddy, seen, view)); float g = dot(c.rgb, vec3(0.33)); c.rgb = mix(vec3(g) * vec3(0.92, 0.95, 1.05), c.rgb, 1.0 - dim); gl_FragColor = c * all; }`;
let gl = null, U = null, shown = '', running = false, last = 0, time = 0, page = { w: 1, h: 1 }, hidden = -1; const all = new Map();
function start() {
  gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s)); return s; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P); U = {}; for (const k of ['at', 'page', 'half_', 'R', 'T', 't', 'aa', 'view', 'all', 'dim', 'shift', 'hot', 'mid', 'deep', 'room']) U[k] = gl.getUniformLocation(P, k);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const p = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); shown = '';
}
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); U = null; }); canvas.addEventListener('webglcontextrestored', () => { start(); wake(); });
// how large, how open and how pale a portal is in each state
export const FULL = { x: 17.5, y: 22 }, LOOK = { open: { k: 1, view: 1, dim: 0 }, veiled: { k: 1, view: 0, dim: 0 }, asleep: { k: 0.56, view: 0, dim: 0.72 }, again: { k: 0.62, view: 0.0, dim: 0.35 }, done: { k: 0, view: 0, dim: 1 } };
// realm: its name and number. el: its element. list: {c: cell, x, y: middle on the page, state, color}
function map(w, h, realm, el, list) {
  if (!gl) start(); page = { w, h }; const key = el; if (canvas.dataset.realm !== realm) { canvas.dataset.realm = realm; all.clear(); }
  for (const [c] of all) if (!list.some(o => o.c === c)) all.delete(c);
  list.forEach(o => { const p = all.get(o.c) ?? all.set(o.c, { k: 0, view: 0, dim: LOOK[o.state].dim, wait: 0.1 + o.x / w * 0.35 + o.y / h * 0.25, t: o.c * 3.7 }).get(o.c); if (p.state === 'asleep' && o.state !== 'asleep') p.wait = 0.25; Object.assign(p, o); if (p.color !== p.was) { p.was = p.color; Object.assign(p, tones(p.color)); } });
  if (gl && shown !== key && window.Stage) { shown = key; const { data, size } = Stage.glimpse(el); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); }
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; wake(); return canvas;
}
function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
function tick(now) {
  if (!canvas.isConnected || document.hidden) { running = false; return; } requestAnimationFrame(tick); if (!U) return;
  const dt = Math.min(0.05, (now - last) / 1000), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; last = now; time += dt * (calm ? 0.15 : 1);
  const f = Math.min(3, devicePixelRatio) * (canvas.getBoundingClientRect().width / page.w || 1), k = Math.min(f, 3), w = Math.round(page.w * k), h = Math.round(page.h * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.page, page.w, page.h); gl.uniform1f(U.aa, 0.8 / k);
  for (const p of all.values()) {
    const to = LOOK[p.state]; if ((p.wait -= dt) > 0) { if (p.k < 0.01) continue; } else { const go = calm ? 1 : 1 - Math.exp(-dt * 6); p.v = ((p.v ?? 0) + (to.k - p.k) * dt * 90) * Math.exp(-dt * 11); p.k = Math.max(0, calm ? to.k : p.k + p.v * dt); p.view += (to.view - p.view) * go; p.dim += (to.dim - p.dim) * go; }
    p.t += dt * (0.55 + p.k * 0.6); if (p.k < 0.02 || p.c === hidden) continue; const x = FULL.x * p.k, y = FULL.y * p.k, T = 1.6 + 2.9 * p.k;
    gl.uniform2f(U.at, p.x, page.h - p.y - (1 - p.k) * FULL.y * 0.72); gl.uniform2f(U.half_, x + T * 3.4, y + T * 3.4); gl.uniform2f(U.R, x, y); gl.uniform1f(U.T, T); gl.uniform1f(U.t, p.t); gl.uniform1f(U.view, p.view); gl.uniform1f(U.dim, p.dim); gl.uniform1f(U.all, Math.min(1, p.k * 2.5) * (1 - p.dim * 0.25));
    gl.uniform2f(U.shift, Math.sin(time * 0.5 + p.c) * 0.05 + (p.c * 0.37 % 1 - 0.5) * 0.2, Math.cos(time * 0.37 + p.c) * 0.02); for (const n of ['hot', 'mid', 'deep']) gl.uniform3f(U[n], p[n].r, p[n].g, p[n].b); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
// hide: the portal of a cell is drawn by the stage for now
if (document.createElement('canvas').getContext('webgl')) window.Portals = { map, hide(c) { hidden = c; }, canvas, all };
