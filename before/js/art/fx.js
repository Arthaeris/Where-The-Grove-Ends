// SMALL LIVELY THINGS: dust, sparkles, leaves, hearts, rings, beams, trails. All in one draw call; every spark flies by itself on the graphics chip.
// new Fx(scene); burst(kind, p, up, { color, n, size, dir }); ring(p, up, { color, size, life }); beam(a, b, { color, wide, life }); trail(object, { color }) -> stop()
// motes(center, radius, { color, n, kind }) -> { stop() }; portal(p, up, face, { w, h, color }); shaft(p, up, { long, wide, color }); update(dt, eye); clear(); dispose()
import * as THREE from 'three';
import { haze } from './haze.js';
import { portal } from './portal.js';
import { shaft } from './shaft.js';

// shapes, drawn in the shader
const SH = { puff: 0, glow: 1, twinkle: 2, leaf: 3, petal: 4, heart: 5, flake: 6, ring: 7, drop: 8, streak: 9, star: 10, shard: 11, bubble: 12, note: 13, wave: 14, bolt: 15, flame: 16 }, FACE = 0, FLAT = 1, LONG = 2, BEAM = 3;
// n: how many. v: speed out, up: speed up, g: how it falls, drag, life, s: size from -> to, spin, r: how far around p they start
const KINDS = {
  dust: [{ sh: 'puff', n: 7, v: 1.5, up: 0.9, g: -0.2, drag: 3, life: 0.65, s: [0.2, 0.55], c: ['#fff4dc', '#e8d3ae'], a: 0.75 }],
  step: [{ sh: 'puff', n: 2, v: 0.4, up: 0.5, g: -0.1, drag: 3, life: 0.45, s: [0.1, 0.3], c: ['#fff4dc'], a: 0.55, r: 0.06 }],
  land: [{ sh: 'puff', n: 11, v: 3, up: 0.35, g: -0.1, drag: 4, life: 0.6, s: [0.2, 0.55], c: ['#fff6e2', '#efdcb8'], a: 0.75, disc: 1 }, { sh: 'wave', n: 1, v: 0, up: 0, life: 0.42, s: [0.4, 2.3], c: ['#ffffff'], a: 0.65, face: FLAT, lift: 0.07 }],
  sparkle: [{ sh: 'twinkle', n: 9, v: 1.5, up: 1.2, g: 0.4, drag: 2, life: 0.75, s: [0.38, 0.06], c: ['#ffe884', '#ffcf4a'], r: 0.2 }],
  leaf: [{ sh: 'leaf', n: 10, v: 1.9, up: 2.6, g: 3, drag: 1.6, life: 1.3, s: [0.22, 0.16], c: ['#8fd45a', '#5fb84a', '#c9e86a'], spin: 6, r: 0.25 }],
  petal: [{ sh: 'petal', n: 10, v: 1.6, up: 2.2, g: 2.2, drag: 1.6, life: 1.5, s: [0.18, 0.13], c: ['#ffb3d2', '#ff8fb8', '#fff0f6'], spin: 5, r: 0.25 }],
  ember: [{ sh: 'glow', n: 14, v: 1.6, up: 2.4, g: -0.8, drag: 1.4, life: 1, s: [0.2, 0.02], c: ['#ffb04a', '#ff6a2a', '#ffe08a'], r: 0.2 }, { sh: 'flame', n: 5, v: 0.8, up: 1.4, g: -1, drag: 2, life: 0.5, s: [0.55, 0.15], c: ['#ff8a2f', '#ffc24a'], r: 0.2 }],
  frost: [{ sh: 'flake', n: 9, v: 1.7, up: 1.4, g: 0.9, drag: 1.8, life: 1.1, s: [0.3, 0.12], c: ['#e6f8ff', '#a8e0ff'], spin: 2, r: 0.2 }, { sh: 'puff', n: 5, v: 1.1, up: 0.4, drag: 3, life: 0.7, s: [0.3, 0.7], c: ['#dff3ff'], a: 0.4 }],
  star: [{ sh: 'star', n: 7, v: 2.4, up: 2.6, g: 5, drag: 0.8, life: 0.9, s: [0.3, 0.16], c: ['#ffe066', '#ffd23a', '#fff3b0'], spin: 5 }, { sh: 'twinkle', n: 6, v: 1.8, up: 1.2, drag: 2, life: 0.6, s: [0.4, 0.05], c: ['#ffe884'] }],
  heart: [{ sh: 'heart', n: 6, v: 0.8, up: 1.4, g: -0.5, drag: 1.4, life: 1.2, s: [0.16, 0.34], c: ['#ff6f9a', '#ff9dbd'], r: 0.3 }],
  hit: [{ sh: 'twinkle', n: 1, v: 0, up: 0, life: 0.22, s: [1.7, 0.9], c: ['#fff4d0'] }, { sh: 'streak', n: 9, v: 6, up: 1.5, drag: 5, life: 0.32, s: [0.5, 0.2], c: ['#fff3c0', '#ffc24a'], face: LONG }, { sh: 'star', n: 4, v: 3, up: 2, g: 6, drag: 1, life: 0.55, s: [0.24, 0.12], c: ['#ffe066'], spin: 8 }],
  splash: [{ sh: 'drop', n: 14, v: 1.9, up: 3.6, g: 9, drag: 0.4, life: 0.75, s: [0.24, 0.12], c: ['#dff8ff', '#8fdcf5'], face: LONG, r: 0.15 }, { sh: 'wave', n: 2, v: 0, up: 0, life: 0.8, s: [0.3, 2.2], c: ['#eaffff'], a: 0.7, face: FLAT, lift: 0.05, late: 0.16 }],
  bubble: [{ sh: 'bubble', n: 8, v: 0.7, up: 1.3, g: -0.4, drag: 1.2, life: 1.4, s: [0.14, 0.3], c: ['#c8f4ff'], r: 0.3 }],
  spark: [{ sh: 'bolt', n: 5, v: 1.6, up: 0.8, drag: 4, life: 0.28, s: [0.8, 0.6], c: ['#fff6a0', '#ffe03a'], spin: 9, r: 0.2 }, { sh: 'streak', n: 8, v: 5, up: 1.5, g: 6, drag: 2, life: 0.4, s: [0.3, 0.1], c: ['#fff8b0'], face: LONG }],
  smoke: [{ sh: 'puff', n: 8, v: 0.8, up: 1.4, g: -0.4, drag: 1.4, life: 1.2, s: [0.35, 0.95], c: ['#8a7f9a', '#5f5570'], a: 0.6, r: 0.2 }],
  spore: [{ sh: 'glow', n: 14, v: 0.9, up: 1, g: -0.1, drag: 1.4, life: 1.4, s: [0.16, 0.04], c: ['#d6f08a', '#9fe0a0', '#ffd0a0'], r: 0.4 }, { sh: 'puff', n: 5, v: 0.7, up: 0.6, drag: 2, life: 0.9, s: [0.3, 0.8], c: ['#c9dc8a'], a: 0.4 }],
  note: [{ sh: 'note', n: 5, v: 0.9, up: 1.5, g: -0.2, drag: 1.2, life: 1.2, s: [0.22, 0.34], c: ['#8fe8c8', '#ffe27a', '#ffffff'], r: 0.3 }],
  shard: [{ sh: 'shard', n: 9, v: 2.8, up: 2.4, g: 6, drag: 0.8, life: 0.85, s: [0.28, 0.14], c: ['#e0b4ff', '#9ad8ff', '#ffb0e4'], spin: 7 }, { sh: 'twinkle', n: 5, v: 1.4, up: 1, drag: 2, life: 0.6, s: [0.4, 0.05], c: ['#f6e4ff'] }],
  stone: [{ sh: 'shard', n: 8, v: 2.4, up: 3, g: 9, drag: 0.5, life: 0.8, s: [0.24, 0.18], c: ['#c89a6a', '#9a7350', '#e6c08f'], spin: 6, solid: 1 }, { sh: 'puff', n: 7, v: 1.6, up: 0.7, drag: 3, life: 0.75, s: [0.3, 0.7], c: ['#e8cfa4'], a: 0.7 }],
  wind: [{ sh: 'streak', n: 10, v: 4, up: 0.8, drag: 2.4, life: 0.55, s: [0.9, 0.3], c: ['#ffffff', '#d4f0ff'], face: LONG, a: 0.6, r: 0.3 }, { sh: 'puff', n: 4, v: 1.6, up: 0.4, drag: 3, life: 0.6, s: [0.3, 0.8], c: ['#f2fbff'], a: 0.45 }],
  dark: [{ sh: 'puff', n: 9, v: 1.2, up: 0.7, drag: 2, life: 0.9, s: [0.5, 0.15], c: ['#4a3a9a', '#2a1f66'], a: 0.85, r: 0.3 }, { sh: 'twinkle', n: 6, v: 1.5, up: 0.8, drag: 2, life: 0.8, s: [0.3, 0.05], c: ['#c9b0ff'] }],
  light: [{ sh: 'twinkle', n: 12, v: 2, up: 1.4, drag: 2, life: 0.8, s: [0.45, 0.05], c: ['#ffe27a', '#fff2c0'] }, { sh: 'glow', n: 1, v: 0, up: 0, life: 0.45, s: [1, 2.4], c: ['#ffe08a'], a: 0.55 }],
  dream: [{ sh: 'bubble', n: 5, v: 0.7, up: 1, drag: 1.2, life: 1.3, s: [0.18, 0.36], c: ['#e6d0ff', '#c8e4ff'], r: 0.3 }, { sh: 'star', n: 6, v: 1.1, up: 1.4, g: 0.4, drag: 1.3, life: 1.2, s: [0.2, 0.1], c: ['#ffd0f0', '#fff0b0', '#d0c8ff'], spin: 2, r: 0.3 }],
  wonder: [{ sh: 'star', n: 6, v: 2, up: 2, g: 1.4, drag: 1.4, life: 1.1, s: [0.24, 0.12], c: ['#ff8fb8', '#ffe066', '#8fe0a0', '#8fc8ff', '#c8a0ff'], spin: 4 }, { sh: 'twinkle', n: 8, v: 1.8, up: 1.2, drag: 2, life: 0.8, s: [0.4, 0.05], c: ['#ffd0e8', '#fff6c0', '#d0f0ff'] }],
  heal: [{ sh: 'twinkle', n: 9, v: 0.35, up: 1.6, g: -0.3, drag: 1, life: 1.1, s: [0.34, 0.06], c: ['#7ff08a', '#d8ff8a'], r: 0.55, late: 0.4 }, { sh: 'wave', n: 2, v: 0, up: 0.8, life: 0.9, s: [1.5, 1.1], c: ['#a8ffb0'], a: 0.8, face: FLAT, late: 0.25 }],
  collect: [{ sh: 'twinkle', n: 1, v: 0, up: 0, life: 0.32, s: [1.1, 0.3], c: ['#fffbe0'] }, { sh: 'star', n: 5, v: 1.8, up: 1.8, g: 3, drag: 1.5, life: 0.6, s: [0.17, 0.05], c: ['#ffe066', '#fff2b0'], spin: 6 }, { sh: 'ring', n: 1, v: 0, up: 0, life: 0.35, s: [0.25, 1.2], c: ['#fff0b0'], a: 0.8 }],
  level: [{ sh: 'star', n: 14, v: 1.7, up: 4.2, g: 5, drag: 0.7, life: 1.3, s: [0.3, 0.14], c: ['#ffe066', '#ff9fc0', '#9fe0ff', '#b8f090'], spin: 5 }, { sh: 'wave', n: 3, v: 0, up: 1.2, life: 0.9, s: [0.6, 2.4], c: ['#fff0a0'], a: 0.9, face: FLAT, late: 0.3 }, { sh: 'twinkle', n: 12, v: 0.7, up: 2.6, drag: 1, life: 1.2, s: [0.4, 0.05], c: ['#ffffff', '#fff3b0'], r: 0.5, late: 0.4 }],
  charge: [{ sh: 'glow', n: 16, v: -1.8, up: 0, drag: 0.6, life: 0.6, s: [0.06, 0.2], c: ['#fff6c0'], r: 1.2, late: 0.3 }],
};
const ADD = new Set(['glow', 'twinkle', 'ring', 'streak', 'wave', 'bolt', 'flame', 'bubble']);
export const FX_KINDS = Object.keys(KINDS);

const VS = `attribute vec4 aP, aV, aC, aU, aS, aZ; uniform float uT; varying vec2 vQ; varying vec4 vC; varying vec2 vK; varying float vA;
  void main() {
    float age = uT - aP.w; vec3 at = aP.xyz, up = aU.xyz;
    #ifdef LOOP
      age = mod(uT + aP.w, aV.w); at += vec3(sin(uT * 0.7 + aP.w * 3.1), sin(uT * 0.53 + aP.w * 5.3), sin(uT * 0.61 + aP.w * 4.7)) * aZ.w;
    #endif
    float k = age / aV.w; if (k < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    float mode = aS.w, size = mix(aS.x, aS.y, k), drag = max(aZ.x, 0.001), m = (1.0 - exp(-drag * age)) / drag; vec3 v = aV.xyz * exp(-drag * age) - up * aU.w * age;
    if (mode < 2.5) at += aV.xyz * m - up * aU.w * age * age * 0.5;
    float a = aZ.y + aS.z * age, c = cos(a), s = sin(a); vec2 q = position.xy; vQ = q; vC = vec4(aC.rgb, aZ.z); vK = vec2(aC.w, k); vA = aP.x * 3.7 + aP.y * 2.3 + aP.w; vec4 mv;
    if (mode < 0.5) { mv = viewMatrix * vec4(at, 1.0); mv.xy += mat2(c, s, -s, c) * q * size; }
    else if (mode < 1.5) { vec3 x = normalize(abs(up.y) > 0.9 ? cross(up, vec3(1.0, 0.0, 0.0)) : cross(up, vec3(0.0, 1.0, 0.0))), z = cross(x, up); vec2 r = mat2(c, s, -s, c) * q; mv = viewMatrix * vec4(at + (x * r.x + z * r.y) * size, 1.0); }
    else if (mode < 2.5) { vec4 o = viewMatrix * vec4(at, 1.0); vec2 d = (viewMatrix * vec4(v, 0.0)).xy; float l = length(d); d = l > 0.001 ? d / l : vec2(0.0, 1.0); mv = o; mv.xy += (d * q.y * (1.0 + l * 0.12) + vec2(d.y, -d.x) * q.x * 0.42) * size; }
    else { vec4 A = viewMatrix * vec4(at, 1.0), B = viewMatrix * vec4(at + aV.xyz, 1.0); vec2 d = normalize(B.xy - A.xy + 1e-5); mv = mix(A, B, q.y * 0.5 + 0.5); mv.xy += vec2(d.y, -d.x) * q.x * size; }
    gl_Position = projectionMatrix * mv;
  }`;
const FS = `uniform sampler2D uH; uniform float uT; varying vec2 vQ; varying vec4 vC; varying vec2 vK; varying float vA;
  float seg(vec2 p, vec2 a, vec2 b) { p -= a; b -= a; return length(p - b * clamp(dot(p, b) / dot(b, b), 0.0, 1.0)); }
  float star5(vec2 p) { float a = atan(p.x, p.y), s = 1.2566; a = mod(a + s * 0.5, s) - s * 0.5; vec2 q = vec2(cos(a), abs(sin(a))) * length(p); vec2 A = vec2(0.82, 0.0), B = vec2(0.36, 0.262); vec2 e = B - A; return (e.x * (q.y - A.y) - e.y * (q.x - A.x)) / length(e) * -1.0; }
  void main() {
    vec2 q = vQ; float r = length(q), k = vK.y, sh = floor(vK.x * 0.5 + 0.01), add = mod(vK.x, 2.0), a = 0.0, w = fwidth(r) * 1.2 + 0.001; vec3 c = vC.rgb; float out_ = 1.0 - smoothstep(0.55, 1.0, k), in_ = smoothstep(0.0, 0.12, k);
    if (sh < 0.5) { float n = texture2D(uH, q * 0.16 + vA).r, e = 0.92 - k * 0.35 - (1.0 - n) * (0.25 + k * 0.75); a = smoothstep(0.0, 0.22, e - r); c *= 0.8 + 0.32 * smoothstep(-0.5, 0.7, q.y * 0.8 + n * 0.5); c = mix(c, vec3(1.0), 0.15); a *= out_; }
    else if (sh < 1.5) { a = pow(max(0.0, 1.0 - r), 2.2) + smoothstep(0.3, 0.12, r); c = mix(c, vec3(1.35), smoothstep(0.3, 0.0, r) * 0.7); a *= in_ * out_; }
    else if (sh < 2.5) { vec2 p = abs(q); float x = pow(max(0.0, 1.0 - p.x), 3.0) * smoothstep(0.11, 0.0, p.y / (1.05 - p.x) ) + pow(max(0.0, 1.0 - p.y), 3.0) * smoothstep(0.11, 0.0, p.x / (1.05 - p.y)); a = min(1.0, x * 1.3 + pow(max(0.0, 1.0 - r), 4.0) * 1.1); c = mix(c, vec3(1.45), smoothstep(0.32, 0.0, r)); a *= in_ * (1.0 - smoothstep(0.7, 1.0, k)); }
    else if (sh < 3.5) { float e = 0.42 * (1.0 - q.y * q.y) * (1.0 + q.y * 0.35) - abs(q.x + q.y * q.y * 0.14 - 0.07); a = smoothstep(-w, w, e); c *= 0.75 + 0.45 * smoothstep(-0.3, 0.3, q.x) ; c = mix(c, vec3(1.0, 1.0, 0.8), smoothstep(0.06, 0.02, abs(q.x + q.y * q.y * 0.14 - 0.07)) * 0.45); a *= out_; }
    else if (sh < 4.5) { float e = 0.55 * sqrt(max(0.0, 1.0 - q.y * q.y)) * (0.75 + q.y * 0.4) - abs(q.x) - smoothstep(0.7, 1.0, q.y) * smoothstep(0.25, 0.0, abs(q.x)) * 0.35; a = smoothstep(-w, w, e); c = mix(c, vec3(1.0), 0.45 * smoothstep(-0.6, 0.9, q.y)); a *= out_; }
    else if (sh < 5.5) { vec2 p = vec2(abs(q.x), q.y * 1.02 + 0.12); float b = p.x * 1.05; float e = 0.62 - length(vec2(p.x, p.y - sqrt(max(b, 0.0)) * 0.62) * vec2(0.9, 1.0)); a = smoothstep(-w, w, e); c = mix(c, vec3(1.0), smoothstep(0.17, 0.05, length(q - vec2(-0.3, 0.36))) * 0.85); c *= 0.85 + 0.2 * smoothstep(-0.6, 0.5, q.y); a *= in_ * out_; }
    else if (sh < 6.5) { float g = atan(q.y, q.x); g = abs(mod(g + 0.5236, 1.0472) - 0.5236); vec2 p = vec2(cos(g), sin(g)) * r; float d = min(seg(p, vec2(0.0), vec2(0.85, 0.0)), min(seg(p, vec2(0.45, 0.0), vec2(0.64, 0.2)), seg(p, vec2(0.65, 0.0), vec2(0.8, 0.14)))); a = smoothstep(0.075 + w, 0.075 - w, d); c = mix(c, vec3(1.0), 0.4); a *= out_; }
    else if (sh < 7.5) { float t = 0.16 * (1.0 - k) + 0.02; a = smoothstep(t, 0.0, abs(r - 0.82)) * (1.0 - k); }
    else if (sh < 8.5) { float y = q.y * 0.9, e = 0.46 * sqrt(max(0.0, 1.0 - y * y)) * (0.62 - y * 0.5) - abs(q.x) * 0.55; a = smoothstep(-w, w, e); c = mix(c, vec3(1.0), smoothstep(0.24, 0.1, length(q - vec2(-0.1, -0.35))) ); a *= out_ * 0.92; }
    else if (sh < 9.5) { a = smoothstep(1.0, 0.0, abs(q.x) / max(0.02, 0.6 * (1.0 - q.y * q.y) * (0.6 + q.y * 0.4))) * (1.0 - smoothstep(0.4, 1.0, k)); c = mix(c, vec3(1.0), smoothstep(0.3, 0.0, abs(q.x)) * 0.6); }
    else if (sh < 10.5) { float e = -star5(q) + 0.02; a = smoothstep(-w - 0.03, w - 0.03, e); c *= 0.82 + 0.3 * smoothstep(-0.5, 0.6, q.y - q.x * 0.4); c = mix(c, vec3(1.0, 1.0, 0.9), smoothstep(0.05, 0.28, e) * 0.35); a *= 1.0 - smoothstep(0.75, 1.0, k); }
    else if (sh < 11.5) { float e = min(0.42 - abs(q.x) - q.y * 0.25, min(0.9 - q.y - abs(q.x) * 0.6, q.y + 0.85 - abs(q.x) * 1.2)); a = smoothstep(-w, w, e); c *= q.x > q.y * 0.15 ? 0.78 : 1.18; a *= out_; }
    else if (sh < 12.5) { a = smoothstep(0.92, 0.8, r) * (0.12 + 0.75 * pow(r / 0.9, 5.0)); a += smoothstep(0.16, 0.08, length(q - vec2(-0.35, 0.4))) * 0.9; a *= in_ * (1.0 - smoothstep(0.9, 1.0, k)); }
    else if (sh < 13.5) { vec2 p = q - vec2(-0.25, -0.55); p = mat2(0.9, -0.42, 0.42, 0.9) * p; float d = length(p * vec2(0.8, 1.15)) - 0.24; d = min(d, seg(q, vec2(0.0, -0.5), vec2(0.0, 0.7)) - 0.06); d = min(d, seg(q, vec2(0.0, 0.7), vec2(0.45, 0.35)) - 0.1); a = smoothstep(w, -w, d) * in_ * out_; }
    else if (sh < 14.5) { float n = texture2D(uH, normalize(q + 1e-4) * 0.13 + vA).r, t = 0.26 * (1.0 - k) + 0.03, d = 0.88 - r - (n - 0.5) * 0.12; a = smoothstep(0.0, 0.04, d) * smoothstep(t, 0.0, d) * (1.0 - k * k); }
    else if (sh < 15.5) { float y = q.y * 3.0 + vA + floor(uT * 24.0) * 1.7, x = q.x - (abs(fract(y * 0.5) - 0.5) * 2.0 - 0.5) * 0.5 * (1.0 - q.y * q.y); a = (smoothstep(0.13, 0.03, abs(x)) + 0.35 * smoothstep(0.42, 0.0, abs(x))) * smoothstep(1.0, 0.7, abs(q.y)); c = mix(c, vec3(1.0), smoothstep(0.08, 0.02, abs(x))); a *= 1.0 - smoothstep(0.6, 1.0, k); }
    else { float n = texture2D(uH, q * vec2(0.2, 0.12) + vec2(vA, -uT * 0.5)).r, e = 0.7 * sqrt(max(0.0, 1.0 - q.y * q.y)) * (0.75 - q.y * 0.5) - abs(q.x) - (n - 0.4) * 0.6 * (q.y + 0.6); a = smoothstep(0.0, 0.2, e); c = mix(c, vec3(1.0, 0.95, 0.65), smoothstep(0.15, 0.5, e)); a *= out_; }
    a = clamp(a * vC.a, 0.0, 1.0); if (a < 0.004) discard; c *= mix(0.8, 0.92, add); gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - add * 0.3));
  }`;
const NAMES = ['aP', 'aV', 'aC', 'aU', 'aS', 'aZ'], plane = new THREE.PlaneGeometry(2, 2);
const matter = (U, loop) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, defines: loop ? { LOOP: 1 } : {}, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
function pool(n, U, loop) { const g = new THREE.InstancedBufferGeometry(); g.index = plane.index; g.setAttribute('position', plane.attributes.position); const A = NAMES.map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }); g.instanceCount = n; const m = new THREE.Mesh(g, matter(U, loop)); m.frustumCulled = false; m.renderOrder = 20; return { m, A, g }; }

const cols = new Map(), colOf = hex => { if (hex.isColor) return hex; let c = cols.get(hex); if (!c) cols.set(hex, c = new THREE.Color(hex)); return c; }, a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), d1 = new THREE.Vector3(), Yup = new THREE.Vector3(0, 1, 0), R = Math.random;
export class Fx {
  constructor(scene, { max = 1200 } = {}) { this.scene = scene; this.max = max; this.t = 100; this.U = { uT: { value: 100 }, uH: { value: haze() } }; this.pool = pool(max, this.U, false); this.pool.A[0].array.fill(-1e6); this.scene.add(this.pool.m); this.next = 0; this.from = -1; this.count = 0; this.trails = []; this.kept = []; this.until = 0; this.pool.m.visible = false; }
  // one spark, written into the next free place
  one(px, py, pz, vx, vy, vz, up, c, sh, o, late = 0, size = 1) {
    const i = this.next, j = i * 4, [P, V, C, U, S, Z] = this.pool.A; this.next = (i + 1) % this.max; this.count++; const add = ADD.has(sh) && !o.solid ? 1 : 0, s = size * (o.even ? 1 : 0.75 + R() * 0.5);
    P.array[j] = px; P.array[j + 1] = py; P.array[j + 2] = pz; P.array[j + 3] = this.t + late; V.array[j] = vx; V.array[j + 1] = vy; V.array[j + 2] = vz; V.array[j + 3] = o.life; C.array[j] = c.r; C.array[j + 1] = c.g; C.array[j + 2] = c.b; C.array[j + 3] = SH[sh] * 2 + add; U.array[j] = up.x; U.array[j + 1] = up.y; U.array[j + 2] = up.z; U.array[j + 3] = o.g ?? 0; S.array[j] = o.s[0] * s; S.array[j + 1] = o.s[1] * s; S.array[j + 2] = o.spin ? (R() - 0.5) * 2 * o.spin : 0; S.array[j + 3] = o.face ?? FACE; Z.array[j] = o.drag ?? 0; Z.array[j + 1] = o.spin ? R() * 6.28 : 0; Z.array[j + 2] = o.a ?? 1; Z.array[j + 3] = 0; this.until = Math.max(this.until, this.t + late + o.life);
  }
  burst(kind, p, up = Yup, { color, n = 1, size = 1, dir = null, spread = 1 } = {}) {
    const K = KINDS[kind] ?? KINDS.sparkle; a1.set(1, 0, 0); if (Math.abs(up.x) > 0.8) a1.set(0, 0, 1); a1.cross(up).normalize(); a2.crossVectors(up, a1);
    // n: with a small number it multiplies (1 is normal); above 4 it is the number of the main sparks
    for (const o of K) { const m = o.face === FLAT || o.n === 1 ? o.n : Math.max(1, Math.round(n > 4 ? (o === K[0] ? n : o.n) : o.n * n)); for (let i = 0; i < m; i++) {
      const a = (i + R() * 0.8) / m * 6.283, w = o.disc ? 1 : Math.sqrt(R()) * 0.6 + 0.4, C = Math.cos(a) * w, S = Math.sin(a) * w, r = (o.r ?? 0.08) * size, h = o.disc ? 0.3 : 0.6 + R() * 0.7, y = o.r && o.v < 0 ? (R() - 0.3) * r : 0; d1.set(0, 0, 0).addScaledVector(a1, C).addScaledVector(a2, S);
      const v = o.v * spread * (0.7 + R() * 0.6) * Math.sqrt(size), u = o.up * h * Math.sqrt(size), late = o.late ? (m > 1 ? i / (m - 1) : 0) * o.late : 0, l = o.lift ?? 0, x = p.x + d1.x * r + up.x * (l + y), Y = p.y + d1.y * r + up.y * (l + y), z = p.z + d1.z * r + up.z * (l + y), f = dir ? 1 + R() : 0;
      this.one(x, Y, z, d1.x * v + up.x * u + (dir ? dir.x * f : 0), d1.y * v + up.y * u + (dir ? dir.y * f : 0), d1.z * v + up.z * u + (dir ? dir.z * f : 0), up, colOf(color && i % 3 !== 2 ? color : color ? tintOf(color) : o.c[i % o.c.length]), o.sh, o, late, size); } }
  }
  ring(p, up = Yup, { color = '#ffffff', size = 1.6, life = 0.5, lift = 0.06, a = 0.9 } = {}) { this.one(p.x + up.x * lift, p.y + up.y * lift, p.z + up.z * lift, 0, 0, 0, up, colOf(color), 'wave', { life, s: [size * 0.15, size], face: FLAT, a, even: 1 }); }
  beam(a, b, { color = '#fff3b0', wide = 0.35, life = 0.35, bolt = false } = {}) { d1.subVectors(b, a); const c = colOf(color); if (bolt) for (let i = 0; i < 3; i++) this.one(a.x, a.y, a.z, d1.x, d1.y, d1.z, Yup, c, 'bolt', { life: life * (0.6 + i * 0.2), s: [wide * 1.6, wide], face: BEAM }, i * 0.04); else { this.one(a.x, a.y, a.z, d1.x, d1.y, d1.z, Yup, c, 'ring_', { life, s: [wide, wide * 0.2], face: BEAM, even: 1 }); this.one(a.x, a.y, a.z, d1.x, d1.y, d1.z, Yup, WHITE, 'ring_', { life: life * 0.8, s: [wide * 0.4, 0.02], face: BEAM, even: 1 }); } }
  // a trail behind an object (a THREE.Object3D or a Vector3) until stop() is called
  trail(object, { color = '#fff3b0', size = 0.3, life = 0.6, kind = 'glow' } = {}) { const T = { object, c: colOf(color), last: new THREE.Vector3(), fresh: true, on: true, o: { life, s: [size, size * 0.1], a: 0.75, even: 0 }, tw: { life: life * 1.4, s: [size * 0.8, 0.02], g: 0.6, drag: 1 }, kind, size }; this.trails.push(T); return () => { T.on = false; this.trails = this.trails.filter(x => x !== T); }; }
  // what floats in the air around a point, always. kind: glow (fireflies), twinkle, petal, leaf, flake, puff, bubble. inner: from how near
  motes(center, radius, { color = '#fff2a8', n = 60, kind = 'glow', size = 0.12, inner = 0, life = 6, drift = null, wander = 0.5, a = 1 } = {}) {
    const { m, A: [P, V, C, U, S, Z], g } = pool(n, this.U, true), list = Array.isArray(color) ? color : [color], dr = drift ?? d1.set(0, 0, 0), flat = kind === 'leaf' || kind === 'petal' || kind === 'flake';
    for (let i = 0; i < n; i++) { const j = i * 4, y = 1 - (i + 0.5) / n * 2, q = Math.sqrt(1 - y * y), b = i * 2.39996, r = Math.cbrt(R() * (radius ** 3 - inner ** 3) + inner ** 3), L = life * (0.7 + R() * 0.6), c = colOf(list[i % list.length]), s = size * (0.6 + R() * 0.8); P.array.set([center.x + Math.cos(b) * q * r - dr.x * L / 2, center.y + y * r - dr.y * L / 2, center.z + Math.sin(b) * q * r - dr.z * L / 2, R() * 60], j); V.array.set([dr.x, dr.y, dr.z, L], j); C.array.set([c.r, c.g, c.b, SH[kind] * 2 + (ADD.has(kind) ? 1 : 0)], j); U.array.set([0, 1, 0, 0], j); S.array.set([s, s, flat ? (R() - 0.5) * 3 : 0, 0], j); Z.array.set([0, R() * 6.28, a, wander], j); }
    this.scene.add(m); const h = { mesh: m, stop: () => { this.scene.remove(m); g.dispose(); m.material.dispose(); this.kept = this.kept.filter(x => x !== h); } }; this.kept.push(h); return h;
  }
  petals(center, radius, o = {}) { return this.motes(center, radius, { kind: 'petal', color: ['#ffb3d2', '#ff9cc2', '#fff0f6'], size: 0.11, n: 50, life: 7, wander: 0.9, drift: new THREE.Vector3(0.5, -0.15, 0.35), ...o }); }
  portal(p, up, face, o) { const m = portal(p, up, face, { ...o, clock: this.U.uT }); this.keep(m); return m; }
  shaft(p, up, o) { const m = shaft(p, up, { ...o, clock: this.U.uT }); this.keep(m); return m; }
  keep(m) { this.scene.add(m); const h = { stop: () => { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); this.kept = this.kept.filter(x => x !== h); } }; m.stop = h.stop; this.kept.push(h); }
  update(dt) {
    this.t += dt; this.U.uT.value = this.t;
    for (const T of this.trails) { const o = T.object, p = o.isVector3 ? o : o.getWorldPosition(d1); if (T.fresh) { T.last.copy(p); T.fresh = false; } const l = p.distanceTo(T.last), step = T.size * 0.35; if (l < step) continue; const n = Math.min(12, Math.floor(l / step)); for (let i = 1; i <= n; i++) { const k = i / n, x = T.last.x + (p.x - T.last.x) * k, y = T.last.y + (p.y - T.last.y) * k, z = T.last.z + (p.z - T.last.z) * k; this.one(x, y, z, 0, 0, 0, Yup, T.c, T.kind, T.o); if (R() < 0.3) this.one(x, y, z, (R() - 0.5) * 1.2, (R() - 0.5) * 1.2, (R() - 0.5) * 1.2, Yup, T.c, 'twinkle', T.tw); } T.last.copy(p); }
    // only what is new goes to the graphics chip
    if (this.count) { const n = Math.min(this.count, this.max), start = (this.next - n + this.max) % this.max; for (const a of this.pool.A) { a.clearUpdateRanges(); if (start + n <= this.max) a.addUpdateRange(start * 4, n * 4); else { a.addUpdateRange(start * 4, (this.max - start) * 4); a.addUpdateRange(0, (start + n - this.max) * 4); } a.needsUpdate = true; } this.count = 0; }
    this.pool.m.visible = this.until > this.t;
  }
  clear() { this.pool.A[0].array.fill(-1e6); this.pool.A[0].clearUpdateRanges(); this.pool.A[0].needsUpdate = true; this.trails = []; for (const k of [...this.kept]) k.stop(); }
  dispose() { this.clear(); this.scene.remove(this.pool.m); this.pool.g.dispose(); this.pool.m.material.dispose(); }
}
SH.ring_ = SH.streak; ADD.add('ring_');
const WHITE = new THREE.Color('#ffffff'), light = new Map(); function tintOf(c) { const k = c.isColor ? c.getHex() : c; let r = light.get(k); if (!r) light.set(k, r = new THREE.Color(c).lerp(WHITE, 0.55)); return r; }
