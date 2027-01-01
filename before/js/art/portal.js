// A PORTAL: a tall round window with a swirling, painted rim. Its foot stands at p, it looks to face.
// portal(p, up, face, { w, h, color, view }) -> mesh with open (0 to 1), update(t), see(texture, width, height) to show another place inside (a picture of the whole screen)
import * as THREE from 'three';
import { haze } from './haze.js';
const FS = `varying vec2 q; uniform sampler2D uH, uView; uniform vec2 R, uPx; uniform float T, uT, uOpen, uSee, uOff; uniform vec3 hot, mid, deep;
  // noise around the rim: u turns, so it must close after one turn
  float n1(float a, float x, float k, float t) { return textureLod(uH, vec2(a * k / 6.28318, x * 0.11 + t), 0.0).r; }
  void main() {
    float t = uT + uOff, m = min(R.x, R.y), k = max(uOpen, 0.001); vec2 S = R * k; float d = (length(q / S) - 1.0) * m * k, x = d / T; if (x > 3.6) discard; float a = atan(q.y / S.y, q.x / S.x), aa = fwidth(x) + 0.02;
    float s = a - x * 0.42 + t * 0.9, n = n1(s, x * 0.6, 1.0, t * 0.05), f = n1(a - x * 0.6 + t * 1.6, x, 2.0, 0.37 - t * 0.04), arm = 0.5 + 0.5 * sin(a * 7.0 - x * 2.1 + t * 4.2 + n * 6.0), thin = 0.5 + 0.5 * sin(a * 13.0 - x * 3.4 + t * 7.0 + f * 7.0);
    float o = 0.1 + 0.95 * n + 0.6 * arm * arm, i = -(0.45 + 0.75 * f), inside = 1.0 - smoothstep(i - aa, i + aa, x), body = 1.0 - smoothstep(o - aa, o + aa, x), v = (x - i) / (o - i) + (thin - 0.5) * 0.42 + (f - 0.5) * 0.4, w = 0.05 + aa * 0.5;
    vec3 c = mix(hot * 0.95, mid, smoothstep(0.3 - w, 0.3 + w, v)); c = mix(c, deep, smoothstep(0.72 - w, 0.72 + w, v)); c = mix(c, hot, smoothstep(0.86, 0.94, thin) * smoothstep(0.35, 0.5, v) * 0.75);
    // inside: a slow eddy, or the other place, drawn in at the rim
    float r = length(q / S), pull = exp(min(x + 0.4, 0.0) / 0.9), g = a + pull * 0.6; float e1 = textureLod(uH, vec2(g / 6.28318 + r * 0.35 - t * 0.03, r * 0.5 - t * 0.06), 0.0).r, e2 = 0.5 + 0.5 * sin(g * 3.0 + log(r + 0.06) * 6.0 + t * 2.0 + e1 * 5.0); vec3 eddy = mix(deep * 0.45, mid, smoothstep(0.4, 0.62, e2) * 0.75); eddy = mix(eddy, hot, smoothstep(0.82, 0.92, e2) * 0.55 + smoothstep(0.4, 0.0, r) * 0.6);
    vec3 room = mix(eddy, texture2D(uView, gl_FragCoord.xy * uPx).rgb, uSee); float light = exp(-max(i - x, 0.0) / 0.6); room = room * (1.0 - 0.45 * light) + mix(mid, hot, 0.3) * light * 0.45;
    float wisp = smoothstep(0.62, 0.76, n1(a - x * 0.75 + t * 1.1, x * 1.2, 2.0, t * 0.03 + 0.6)) * (1.0 - smoothstep(1.0, 3.0, x)) * step(0.0, x), glow = exp(-max(x - o * 0.6, 0.0) / 0.8) * pow(1.0 - smoothstep(0.6, 3.5, x), 2.0), al = max(body, wisp * 0.85); vec3 col = mix(mix(mid, deep, 0.35), c, body); col = mix(col, room, inside);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    vec3 halo = mid; gl_FragColor = vec4(gl_FragColor.rgb * al + halo * glow * 0.45 * (1.0 - al), max(al, glow * 0.25 * (1.0 - al))); if (gl_FragColor.a < 0.004) discard;
  }`;
export function portal(p, up, face, { w = 1.7, h = 2.5, color = '#6fb8ff', thick = 0.13, view = null, clock = null, open = 1, lift = 0.12 } = {}) {
  const c = new THREE.Color(color), H = {}; c.getHSL(H, THREE.SRGBColorSpace); const s = H.s < 0.08 ? H.s : Math.max(0.72, H.s), of = (l, t = 0) => new THREE.Color().setHSL((H.h + t + 1) % 1, s, l, THREE.SRGBColorSpace), T = Math.min(w, h) * thick, m = 2 * T * 3.6;
  const U = { uH: { value: haze() }, uView: { value: view }, uPx: { value: new THREE.Vector2(1, 1) }, R: { value: new THREE.Vector2(w / 2, h / 2) }, T: { value: T }, uT: clock ?? { value: 0 }, uOff: { value: (p.x * 3.1 + p.z * 1.7) % 9 }, uOpen: { value: open }, uSee: { value: view ? 1 : 0 }, hot: { value: of(0.9) }, mid: { value: of(0.6) }, deep: { value: of(0.31, 0.045) } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w + m, h + m), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: FS }));
  const Y = up.clone().normalize(), Z = face.clone().addScaledVector(Y, -face.dot(Y)).normalize(), X = new THREE.Vector3().crossVectors(Y, Z); mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); mesh.position.copy(p).addScaledVector(Y, h / 2 + lift); mesh.renderOrder = 8;
  Object.defineProperty(mesh, 'open', { get: () => U.uOpen.value, set: v => { U.uOpen.value = v; } }); mesh.update = t => { if (!clock) U.uT.value = t; }; mesh.see = (tex, pw, ph) => { U.uView.value = tex; U.uSee.value = tex ? 1 : 0; if (pw) U.uPx.value.set(1 / pw, 1 / ph); }; return mesh;
}
