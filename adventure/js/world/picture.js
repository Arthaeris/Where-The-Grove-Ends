// THE PICTURE: the scene, a soft glow around what shines, gentle colours, and lighter or finer drawing depending on how fast the phone is
import * as THREE from 'three';
import { tune, SHADE } from '../../../game/creatures/src/engine/thrift.js';
import { CREATURE_UNIFORMS } from '../../../game/creatures/src/creatures/sculpt.js';
export const canvas = document.createElement('canvas'), gl = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: /film/.test(location.search) });
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false; gl.setPixelRatio(1);
const castAll = gl.shadowMap.render; gl.shadowMap.render = function (lights, scene, camera) { camera.layers.enable(SHADE); castAll.call(this, lights, scene, camera); camera.layers.disable(SHADE); };
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
const shader = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
// A pixel without a value (0/0, or the root of something below zero) is black, and the glow would spread it into a large black box. The test looks at the
// bits: a graphics chip may assume that such numbers do not exist and leave out any other test
const WHOLE = 'bool whole(vec3 c) { uvec3 b = floatBitsToUint(c) & 0x7f800000u; return b.x != 0x7f800000u && b.y != 0x7f800000u && b.z != 0x7f800000u; } ';
const down = shader(WHOLE + 'varying vec2 u; uniform sampler2D t; uniform vec2 d; uniform float first; void main() { vec3 c = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i & 1) * 2.0 - 1.0, float(i >> 1) * 2.0 - 1.0) * d; vec3 s = texture2D(t, u + o).rgb; if (!whole(s)) continue; if (first > 0.5) { float l = max(s.r, max(s.g, s.b)); s = min(s, vec3(6.0)) * smoothstep(0.85, 1.5, l); } c += s; } gl_FragColor = vec4(c * 0.25, 1.0); }', { t: { value: null }, d: { value: new THREE.Vector2() }, first: { value: 0 } });
const upper = shader('varying vec2 u; uniform sampler2D t, s; uniform vec2 d; void main() { vec3 c = texture2D(t, u).rgb * 4.0; for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i & 1) * 2.0 - 1.0, float(i >> 1) * 2.0 - 1.0) * d; c += texture2D(t, u + o).rgb * 2.0; } gl_FragColor = vec4(c / 12.0 + texture2D(s, u).rgb, 1.0); }', { t: { value: null }, s: { value: null }, d: { value: new THREE.Vector2() } });
export const LOOK = { glow: 0.55, tint: new THREE.Color('#ffffff'), dark: 0, ring: new THREE.Vector4(0.5, 0.5, 9, 0) };
const last = shader(WHOLE + `varying vec2 u; uniform vec2 one; uniform sampler2D t, b; uniform float glow, wide, dark; uniform vec3 tint; uniform vec4 ring;
  vec3 film(vec3 x) { x *= 1.02; return (x * (2.3 * x + 0.12)) / (x * (2.05 * x + 0.62) + 0.13); }
  void main() { vec3 c = texture2D(t, u).rgb; if (!whole(c)) { c = vec3(0.0); float n = 0.0; for (int i = 0; i < 9; i++) { vec3 s = texture2D(t, u + (vec2(float(i % 3), float(i / 3)) - 1.0) * one * 1.5).rgb; if (whole(s)) { c += s; n += 1.0; } } c /= max(n, 1.0); } c += texture2D(b, u).rgb * glow; c *= tint; c = film(max(c, 0.0)); float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, 1.14); vec2 q = u - 0.5; q.x *= wide; c *= 1.0 - 0.16 * smoothstep(0.45, 1.15, length(q)); c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
    vec2 r = (u - ring.xy) * vec2(wide, 1.0); c *= smoothstep(ring.z, ring.z - 0.012, length(r)); c *= 1.0 - dark; float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5) - 0.5; gl_FragColor = vec4(c + g / 255.0, 1.0); }`, { t: { value: null }, b: { value: null }, glow: { value: 0.5 }, wide: { value: 1 }, tint: { value: LOOK.tint }, dark: { value: 0 }, ring: { value: LOOK.ring }, one: { value: new THREE.Vector2() } });
let rt = null, chain = [], W = 0, H = 0; const pass = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.clear(true, false, false); gl.render(qs, qc); };
export const kit = { gl, shader, pass, down, upper };
export let scale = 1; let slow = 0, quick = 0;
// drops the resolution when frames take too long, and raises it again when there is room
// If it does not help (a phone that saves power shows 30 pictures a second, whatever one does), the fine picture comes back and stays for a while
let mean = 16, test = null, leave = 0, calm = 30000;
const filming = /[?&]film/.test(location.search);
export function pace(ms) { if (filming) return; // pictures for looking at are always fine
  mean += (ms - mean) * 0.06; if (leave > 0) { leave -= ms; return; }
  if (test && scale < 0.56 && ++test.n > 60) { if (mean > test.ms * 0.93) { scale = test.from; leave = calm; calm = Math.min(6e5, calm * 4); slow = quick = 0; } test = null; if (leave) return; }
  if (ms > 21) { slow++; quick = 0; } else if (ms < 14.5) { quick++; slow = Math.max(0, slow - 1); } else { quick = 0; slow = Math.max(0, slow - 0.5); } if (slow > 24 && scale > 0.55) { test ??= { ms: mean, from: scale, n: 0 }; scale = Math.max(0.55, scale - 0.12); slow = 0; } if (quick > 500 && scale < 1) { test = null; scale = Math.min(1, scale + 0.08); quick = 0; }
}
// lets go of all large pictures while nobody looks. The next draw makes them again
export function rest() { LOOK.rest?.(); rt?.dispose(); chain.forEach(x => x.dispose()); rt = null; chain = []; W = H = 0; gl.setRenderTarget(null); gl.setSize(2, 2, false); }
export function draw(scene, eye, cw, ch, t) { if (LOOK.paint) return LOOK.paint(scene, eye, cw, ch, t); // another look (js/world/looks.js)
  if (canvas.width !== cw || canvas.height !== ch) gl.setSize(cw, ch, false); const w = Math.round(cw * scale), h = Math.round(ch * scale);
  if (w !== W || h !== H) { W = w; H = h; rt?.dispose(); chain.forEach(x => x.dispose()); rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, resolveDepthBuffer: false }); chain = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); chain.push(new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false }), ...(i < 4 ? [new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false })] : [])); } }
  if (Math.abs(eye.aspect - cw / ch) > 1e-4 || eye.told !== eye.fov) { eye.aspect = cw / ch; eye.told = eye.fov; eye.updateProjectionMatrix(); }
  CREATURE_UNIFORMS.uGlow.value = 0.8; CREATURE_UNIFORMS.uCT.value = t; tune(eye, h); gl.setRenderTarget(rt); gl.setClearColor(0x000000, 1); gl.clear(); gl.render(scene, eye);
  const D = [0, 2, 4, 6, 8].map(i => chain[i]); let from = rt; D.forEach((to, i) => { down.uniforms.t.value = from.texture; down.uniforms.d.value.set(0.5 / from.width, 0.5 / from.height); down.uniforms.first.value = i ? 0 : 1; pass(down, to); from = to; });
  for (let i = 3; i >= 0; i--) { const to = chain[i * 2 + 1]; upper.uniforms.t.value = from.texture; upper.uniforms.s.value = D[i].texture; upper.uniforms.d.value.set(1 / from.width, 1 / from.height); pass(upper, to); from = to; }
  const v = last.uniforms; v.t.value = rt.texture; v.b.value = from.texture; v.glow.value = LOOK.glow; v.wide.value = cw / ch; v.dark.value = LOOK.dark; v.one.value.set(1 / w, 1 / h); pass(last, null);
}
export { THREE };
