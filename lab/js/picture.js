// THE PICTURE: ink lines, glow and shadows, as in ../game/js/stage.js
import * as THREE from 'three';
import { tune, FIGURES, SHADE } from '../../game/creatures/src/engine/thrift.js';
export const canvas = document.createElement('canvas'), gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: /film/.test(location.search) });
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false; gl.setPixelRatio(1);
const castAll = gl.shadowMap.render; gl.shadowMap.render = function (lights, scene, camera) { camera.layers.enable(SHADE); castAll.call(this, lights, scene, camera); camera.layers.disable(SHADE); };
let scene = null; export const setScene = s => { scene = s; }; const flat = null;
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
function picture(cam) {
  if (cam === flat) for (const f of FIGURES) { if (f.at !== -1) { f.at = -1; f.mesh.geometry = f.base; } } else tune(cam, PH); gl.setRenderTarget(rt); gl.setClearColor(0x000000, 0); gl.clear(); gl.render(scene, cam);
  bright.uniforms.t.value = rt.texture; pass(bright, small[0]);
  const soft = (a, b, from) => { blur.uniforms.t.value = from.texture; blur.uniforms.d.value.set(1 / a.width, 0); pass(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.d.value.set(0, 1 / a.height); pass(blur, a); };
  soft(small[0], small[1], small[0]); soft(small[2], small[3], small[0]);
  const v = final.uniforms, line = Math.max(1, 1.6 * PW / 900); v.t.value = rt.texture; v.z.value = rt.depthTexture; v.b1.value = small[0].texture; v.b2.value = small[2].texture; v.px.value.set(line / PW, line / PH); v.near.value = cam.near; v.far.value = cam.far; v.ortho.value = cam === flat ? 1 : 0; v.ink.value = cam === flat ? 0.05 : 0.14; pass(final, null);
}

export { sized, picture };
