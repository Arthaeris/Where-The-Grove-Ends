// THE PICTURE: the scene, a soft glow around what shines, gentle colours, and lighter or finer drawing depending on how fast the phone is
import * as THREE from 'three';
import { SHADE } from '../../../game/creatures/src/engine/thrift.js';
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
// what stories change: how much glows, a tint, how dark, and a round opening. js/world/light.js adds how it is painted
export const LOOK = { glow: 0.55, tint: new THREE.Color('#ffffff'), dark: 0, ring: new THREE.Vector4(0.5, 0.5, 9, 0) };
const pass = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.clear(true, false, false); gl.render(qs, qc); };
export const kit = { gl, shader, pass, down, upper, WHOLE };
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
export function rest() { LOOK.rest(); gl.setRenderTarget(null); gl.setSize(2, 2, false); }
// how a picture is made, and in what light: js/world/light.js
export const draw = (scene, eye, cw, ch, t) => LOOK.paint(scene, eye, cw, ch, t);
export { THREE };
