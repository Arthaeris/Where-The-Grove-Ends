// THE PICTURE: the scene, a soft glow around what shines, gentle colours, and lighter or finer drawing depending on how fast the phone is
import * as THREE from 'three';
import { shadows } from './shadow.js';
// asking after every shader whether it is well makes a phone wait for it. Only while testing
const filming_ = () => /[?&]film/.test(location.search);
export const canvas = document.createElement('canvas'), gl = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: /film/.test(location.search) });
gl.debug.checkShaderErrors = filming_(); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false; gl.setPixelRatio(1);
// first what is solid, then what has holes or fringes (most of it lies behind something by then), the sky last. Within each, as ever: by paint, and from near to far
gl.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (a.material.userData.loose ? 1 : 0) - (b.material.userData.loose ? 1 : 0) || a.material.id - b.material.id || a.z - b.z || a.id - b.id);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
const shader = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
// A pixel without a value (0/0, or the root of something below zero) is black, and the glow would spread it into a large black box. The test looks at the
// bits: a graphics chip may assume that such numbers do not exist and leave out any other test
const WHOLE = 'bool whole(vec3 c) { uvec3 b = floatBitsToUint(c) & 0x7f800000u; return b.x != 0x7f800000u && b.y != 0x7f800000u && b.z != 0x7f800000u; } ';
const down = shader(WHOLE + 'varying vec2 u; uniform sampler2D t; uniform vec2 d; uniform float first; void main() { vec3 c = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i & 1) * 2.0 - 1.0, float(i >> 1) * 2.0 - 1.0) * d; vec3 s = texture2D(t, u + o).rgb; if (!whole(s)) continue; if (first > 0.5) { float l = max(s.r, max(s.g, s.b)); s = min(s, vec3(6.0)) * smoothstep(0.85, 1.5, l); } c += s; } gl_FragColor = vec4(c * 0.25, 1.0); }', { t: { value: null }, d: { value: new THREE.Vector2() }, first: { value: 0 } });
const upper = shader('varying vec2 u; uniform sampler2D t, s; uniform vec2 d; void main() { vec3 c = texture2D(t, u).rgb * 4.0; for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i & 1) * 2.0 - 1.0, float(i >> 1) * 2.0 - 1.0) * d; c += texture2D(t, u + o).rgb * 2.0; } gl_FragColor = vec4(c / 12.0 + texture2D(s, u).rgb, 1.0); }', { t: { value: null }, s: { value: null }, d: { value: new THREE.Vector2() } });
// what stories change: how much glows, a tint, how dark, and a round opening. js/world/light.js adds how it is painted
// off: only for the speed test (/speed), which leaves out one step after the other to see what each of them costs
export const LOOK = { off: {}, glow: 0.55, tint: new THREE.Color('#ffffff'), dark: 0, ring: new THREE.Vector4(0.5, 0.5, 9, 0) };
shadows(gl, LOOK);
const pass = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.clear(true, false, false); gl.render(qs, qc); };
export const kit = { gl, shader, pass, down, upper, WHOLE };
// Draws fewer points when the phone is too slow, but never so few that one sees it, and only if it really helps: after each step down it looks whether pictures come faster.
// If they do not (a phone that saves power shows 30 pictures a second, whatever one does, and sometimes the thinking takes the time and not the drawing), the sharp picture comes back and stays for a long while
const STEP = [1, 0.86, 0.74], filming = /[?&]film/.test(location.search); export let scale = +(filming && /[?&]scale=([\d.]+)/.exec(location.search)?.[1]) || 1;
let at = 0, mean = 16, slow = 0, quick = 0, test = null, leave = 0, calm = 120000;
export function pace(ms) { if (filming) return; // pictures for looking at are always fine
  mean += (ms - mean) * 0.06; if (leave > 0) { leave -= ms; return; }
  if (test) { if (++test.n < 50) return; const helped = mean < test.ms * 0.92; if (!helped) { at = test.from; scale = STEP[at]; leave = calm; calm = Math.min(18e5, calm * 3); } test = null; slow = quick = 0; return; }
  if (ms > 21) { slow++; quick = 0; } else { slow = Math.max(0, slow - (ms < 14.5 ? 1 : 0.5)); quick = ms < 17.5 ? quick + 1 : 0; }
  if (slow > 40 && at < STEP.length - 1) { test = { ms: mean, from: at, n: 0 }; scale = STEP[++at]; slow = quick = 0; } else if (quick > 900 && at > 0) { scale = STEP[--at]; slow = quick = 0; }
}
// lets go of all large pictures while nobody looks. The next draw makes them again
export function rest() { LOOK.rest(); gl.setRenderTarget(null); gl.setSize(2, 2, false); }
// how a picture is made, and in what light: js/world/light.js
export const draw = (scene, eye, cw, ch, t) => LOOK.paint(scene, eye, cw, ch, t);
export { THREE };
