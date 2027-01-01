// THE STUFF THAT ATTACKS ARE MADE OF: one cloud of little shapes (one draw call for all of them), and a store of larger pieces
// (rings, slashes, beams, domes, spikes ...). Everything is drawn by small shaders, nothing is loaded. dispose() gives all of it back
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a = 1, b = 0) => b + Math.random() * (a - b), Z = V(0, 0, 1), Y = V(0, 1, 0), q = new THREE.Quaternion(), v1 = V(), v2 = V();
const BLEND = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
const NOISE = `float h2(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float n2(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fb(vec2 x) { return n2(x) * 0.6 + n2(x * 2.1 + 5.0) * 0.28 + n2(x * 4.3 + 11.0) * 0.12; }`;

// ---------- THE CLOUD. Names of the shapes, in the order of the shader
export const SHAPES = ['glow', 'dot', 'spark', 'star', 'leaf', 'flame', 'flake', 'drop', 'heart', 'note', 'shard', 'petal', 'puff', 'ring', 'streak', 'feather', 'moon', 'bubble', 'pebble', 'zed'];
const ID = Object.fromEntries(SHAPES.map((n, i) => [n, i])), MANY = 460;
const CLOUD_V = `attribute vec3 iP; attribute vec4 iC; attribute vec4 iD; attribute vec4 iV; varying vec2 u; varying vec4 c; varying float s, g;
  void main() { u = position.xy * 2.0; c = iC; s = iD.z; g = iD.w; vec4 p = modelViewMatrix * vec4(iP, 1.0); vec2 d = position.xy * iD.x;
    if (iV.w > 0.0) { vec2 w = (modelViewMatrix * vec4(iV.xyz, 0.0)).xy; float l = length(w); w = l > 0.001 ? w / l : vec2(0.0, 1.0); d = vec2(d.x * w.y + d.y * w.x * (1.0 + iV.w * l), -d.x * w.x + d.y * w.y * (1.0 + iV.w * l)); }
    else { float a = sin(iD.y), b = cos(iD.y); d = vec2(d.x * b - d.y * a, d.x * a + d.y * b); }
    p.xy += d; gl_Position = projectionMatrix * p; vec4 near = projectionMatrix * (p + vec4(0.0, 0.0, min(iD.x * 0.7, -p.z * 0.3), 0.0)); gl_Position.z = near.z / near.w * gl_Position.w; }`;
const CLOUD_F = `varying vec2 u; varying vec4 c; varying float s, g; ${NOISE}
  float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, r = b - a; return length(q - r * clamp(dot(q, r) / dot(r, r), 0.0, 1.0)); }
  void main() { vec2 p = u; float r = length(p), d = 1.0, soft = 0.09, lit = 0.0; int k = int(s + 0.5);
    if (k == 0) { float a = max(0.0, 1.0 - r); d = -1.0; a *= a; gl_FragColor = vec4(c.rgb * a * c.a, a * c.a * (1.0 - g)); return; }
    else if (k == 1) d = r - 0.8;
    else if (k == 2) { vec2 a = abs(p); d = (a.x * a.y * 9.0 + r * 0.55) - 0.5; soft = 0.2; lit = 0.5; }
    else if (k == 3) { vec2 a = vec2(abs(p.x), p.y); const vec2 k1 = vec2(0.809017, -0.587785); vec2 k2 = vec2(-k1.x, k1.y); a -= 2.0 * max(dot(k1, a), 0.0) * k1; a -= 2.0 * max(dot(k2, a), 0.0) * k2; a.x = abs(a.x); a.y -= 0.74; vec2 b = 0.52 * vec2(-k1.y, k1.x) - vec2(0.0, 1.0); float h = clamp(dot(a, b) / dot(b, b), 0.0, 0.74); d = length(a - b * h) * sign(a.y * b.x - a.x * b.y) - 0.15; lit = smoothstep(0.0, -0.4, d) * 0.4; }
    else if (k == 4) { vec2 a = vec2(abs(p.x), p.y); d = length(a + vec2(0.62, 0.0)) - 1.12; lit = -0.35 * smoothstep(0.09, 0.03, abs(p.x)); }
    else if (k == 5) { vec2 a = p; a.x += sin(p.y * 5.0 + g * 9.0) * 0.12 * (p.y + 1.0); float w = 0.66 * sqrt(max(0.0, 1.0 - p.y * p.y)) * (0.62 - p.y * 0.55); d = abs(a.x) - w; lit = smoothstep(0.1, -0.35, d + (p.y + 0.4) * 0.35) * 0.9; }
    else if (k == 6) { float a = mod(atan(p.y, p.x) + 0.5236, 1.0472) - 0.5236; vec2 e = r * vec2(cos(a), abs(sin(a))); d = min(abs(e.y) - 0.09, max(seg(e, vec2(0.5, 0.0), vec2(0.74, 0.26)) - 0.08, r - 0.95)); d = max(d, r - 0.95); }
    else if (k == 7) { vec2 a = vec2(abs(p.x), p.y + 0.22); d = a.y < 0.0 ? length(a) - 0.6 : a.x - 0.6 * pow(max(0.0, 1.0 - a.y / 1.15), 1.35); lit = smoothstep(0.25, 0.1, length(p - vec2(-0.2, -0.1))) * 0.7; }
    else if (k == 8) { vec2 a = vec2(abs(p.x), p.y + 0.15); a.y -= a.x * 0.72 * (1.0 - a.x * 0.35); d = length(a * vec2(1.0, 1.12)) - 0.68; lit = smoothstep(0.24, 0.1, length(p - vec2(-0.32, 0.28))) * 0.7; }
    else if (k == 9) { d = min(length((p - vec2(-0.25, -0.55)) * vec2(0.85, 1.15)) - 0.32, min(seg(p, vec2(0.04, -0.5), vec2(0.04, 0.72)) - 0.09, seg(p, vec2(0.04, 0.72), vec2(0.5, 0.32)) - 0.13)); }
    else if (k == 10) { d = abs(p.x) * 1.9 + abs(p.y) - 0.92; lit = p.x > 0.0 ? 0.25 : -0.1; }
    else if (k == 11) { vec2 a = vec2(p.x, p.y); d = length(vec2(abs(a.x) + 0.3, a.y * 0.8)) - 0.78; lit = p.y * 0.25; }
    else if (k == 12) { float a = atan(p.y, p.x); d = r - 0.8 - 0.045 * sin(a * 4.0 + g * 20.0) - 0.035 * sin(a * 7.0 - g * 9.0); lit = smoothstep(-0.8, 0.8, p.y - p.x * 0.4) * 0.5 - 0.24; soft = 0.16; }
    else if (k == 13) { d = abs(r - 0.78) - 0.12; }
    else if (k == 14) { float a = max(0.0, 1.0 - abs(p.x)) * max(0.0, 1.0 - abs(p.y)); a = smoothstep(0.0, 0.5, a); gl_FragColor = vec4(c.rgb * a * c.a, a * c.a * (1.0 - g)); return; }
    else if (k == 15) { float w = 0.34 * sqrt(max(0.0, 1.0 - p.y * p.y)); d = abs(p.x - 0.12 * p.y * p.y) - w; lit = -0.3 * smoothstep(0.07, 0.02, abs(p.x - 0.12 * p.y * p.y)) + 0.12 * sin(p.y * 26.0 + abs(p.x) * 14.0); }
    else if (k == 16) { d = max(r - 0.85, 0.62 - length(p - vec2(0.42, 0.2))); }
    else if (k == 17) { d = r - 0.85; float e = smoothstep(0.45, 0.85, r); float a = (e * 0.75 + 0.12 + smoothstep(0.2, 0.12, length(p - vec2(-0.35, 0.38)))) * smoothstep(0.05, -0.05, d) * c.a; gl_FragColor = vec4(mix(c.rgb, vec3(1.0), 0.35) * a, a); return; }
    else if (k == 18) { float a = atan(p.y, p.x), m = 0.72 + 0.1 * sin(a * 3.0 + g * 30.0) + 0.05 * sin(a * 7.0); d = r - m; lit = (p.y - p.x * 0.5) * 0.35; }
    else { d = min(seg(p, vec2(-0.45, 0.55), vec2(0.45, 0.55)), min(seg(p, vec2(0.45, 0.55), vec2(-0.45, -0.55)), seg(p, vec2(-0.45, -0.55), vec2(0.45, -0.55)))) - 0.13; }
    float w = max(soft, fwidth(d)), a = smoothstep(w, 0.0, d) * c.a; if (a < 0.01) discard; vec3 o = k == 5 ? mix(c.rgb, min(c.rgb * vec3(1.1, 1.5, 1.0) + vec3(0.12, 0.34, 0.03), vec3(1.2)), max(lit, 0.0)) : lit > 0.0 ? mix(c.rgb, min(c.rgb * 1.25 + 0.2, vec3(1.25)), lit) : c.rgb * (1.0 + lit); gl_FragColor = vec4(o * a, a * (k == 2 ? 0.75 : 1.0)); }`;
class Cloud {
  constructor() {
    const g = this.geo = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]).map((x) => x / 2), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [n, s] of [['iP', 3], ['iC', 4], ['iD', 4], ['iV', 4]]) { const a = this[n] = new THREE.InstancedBufferAttribute(new Float32Array(MANY * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); }
    g.instanceCount = 0; this.mat = new THREE.ShaderMaterial({ vertexShader: CLOUD_V, fragmentShader: CLOUD_F, ...BLEND }); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 20; this.list = []; this.tint = new THREE.Color();
  }
  add(d) { if (this.list.length >= MANY) this.list.shift(); this.list.push(d); return d; }
  update(dt) {
    const L = this.list; let n = 0;
    for (let i = 0; i < L.length; i++) {
      const d = L[i]; d.t += dt; if (d.t < 0) { L[n++] = d; continue; } if (d.t >= d.life) { d.end?.(d); continue; } L[n++] = d; const k = d.t / d.life;
      if (d.path) { d.path(k, d.p, d); } else { d.v.addScaledVector(d.g, dt); if (d.drag) d.v.multiplyScalar(Math.exp(-d.drag * dt)); d.p.addScaledVector(d.v, dt); }
      d.rot += d.spin * dt;
    }
    L.length = n; let m = 0; const { iP, iC, iD, iV } = this;
    for (const d of L) { if (d.t < 0) continue; const k = d.t / d.life, grow = d.grow ? 1 + d.grow * k : 1, a = Math.min(1, d.t / (d.in || 0.001)) * (1 - Math.max(0, (k - d.hold) / (1 - d.hold))), s = d.size * grow * (d.shrink ? Math.min(1, a * 1.3) : 1);
      iP.array[m * 3] = d.p.x; iP.array[m * 3 + 1] = d.p.y; iP.array[m * 3 + 2] = d.p.z; iC.array[m * 4] = d.r; iC.array[m * 4 + 1] = d.gr; iC.array[m * 4 + 2] = d.b; iC.array[m * 4 + 3] = (d.shrink ? Math.min(1, a * 3) : a) * d.alpha;
      iD.array[m * 4] = s; iD.array[m * 4 + 1] = d.rot; iD.array[m * 4 + 2] = d.shape; iD.array[m * 4 + 3] = d.glow; const st = d.stretch; iV.array[m * 4] = st ? d.v.x : 0; iV.array[m * 4 + 1] = st ? d.v.y : 0; iV.array[m * 4 + 2] = st ? d.v.z : 0; iV.array[m * 4 + 3] = st; m++; }
    this.geo.instanceCount = m; this.mesh.visible = m > 0; for (const a of [iP, iC, iD, iV]) { a.clearUpdateRanges(); a.addUpdateRange(0, m * a.itemSize); a.needsUpdate = true; }
  }
}

// ---------- LARGER PIECES. k: from 0 to 1, how far it is. t: seconds. a: how much one sees of it. c, c2: colours
const VS = 'varying vec2 u; varying vec3 n, w, l; void main() { u = uv; l = position; n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); w = -p.xyz; gl_Position = projectionMatrix * p; }';
const HEAD = `varying vec2 u; varying vec3 n, w, l; uniform float k, t, a, s; uniform vec3 c, c2; ${NOISE} void put(vec3 o, float x, float add) { x = clamp(x, 0.0, 1.0) * a; if (x < 0.004) discard; gl_FragColor = vec4(o * x, x * (1.0 - add)); }`;
const PIECES = {
  // a ring that spreads on the ground, or stands in the air
  ring: { geo: () => new THREE.PlaneGeometry(2, 2), f: 'void main() { vec2 p = u * 2.0 - 1.0; float r = length(p), R = mix(0.12, 0.92, 1.0 - pow(max(1.0 - k, 0.0), 2.5)), w0 = mix(0.3, 0.03, k), e = smoothstep(w0, 0.0, abs(r - R)) * step(r, 1.0); e = max(e * 0.6, smoothstep(w0 * 0.45, w0 * 0.2, abs(r - R))); put(mix(c, c2, e * 0.6), e * (1.0 - k * k), 0.35); }' },
  // a soft lit or dark spot on the ground
  spot: { geo: () => new THREE.PlaneGeometry(2, 2), f: 'void main() { vec2 p = u * 2.0 - 1.0; float r = length(p) + (fb(p * 3.0 + t) - 0.5) * 0.25; put(mix(c2, c, smoothstep(0.2, 0.8, r)), smoothstep(0.9, 0.55, r), s); }' },
  // cracks in the ground that glow from below
  crack: { geo: () => new THREE.PlaneGeometry(2, 2), f: 'void main() { vec2 p = u * 2.0 - 1.0; float r = length(p), g = atan(p.y, p.x), e = 9.0; for (int i = 0; i < 7; i++) { float x = float(i) * 0.8976 + h2(vec2(float(i), s)) * 0.6, d = abs(mod(g - x - (fb(vec2(r * 5.0, float(i) * 3.0)) - 0.5) * 1.3 + 3.14159, 6.28318) - 3.14159) * r; e = min(e, d / (0.05 * (1.0 - r) + 0.004)); } float x = smoothstep(1.0, 0.5, e) * step(r, k * 0.95), glow = exp(-e * 0.5) * smoothstep(1.0, 0.2, r) * step(r, k); put(mix(c, c2, x), max(x, glow * 0.55), glow * 0.5); }' },
  // the trace of a claw or a blade
  slash: { geo: () => new THREE.PlaneGeometry(2, 2), f: 'void main() { vec2 p = u * 2.0 - 1.0; float g = atan(p.y, p.x), r = length(p), x = (g + 2.2) / 4.4, w0 = 0.2 * sin(clamp(x, 0.0, 1.0) * 3.14159) * smoothstep(1.0, 0.55, k), head = k * 1.9, on = smoothstep(head, head - 0.12, x) * smoothstep(head - 1.15, head - 0.6, x); float d = abs(r - 0.76 + w0 * 0.35) - w0; float e = smoothstep(0.02, -0.03, d) * on; put(mix(c, c2, smoothstep(0.0, -0.09, d)), e, 0.15); }' },
  orb: { geo: () => new THREE.IcosahedronGeometry(1, 4), f: 'void main() { float f = dot(normalize(n), normalize(w)); float m = fb(vec2(atan(l.x, l.z) * 1.6, l.y * 2.0 - t * 1.4) * 1.6 + t * 0.7); vec3 o = mix(c, c2, smoothstep(0.35, 0.95, f + (m - 0.5) * 0.7)); put(o, 0.35 + smoothstep(0.0, 0.5, f), 0.1); }' },
  beam: { geo: () => { const g = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.5); return g; }, f: 'void main() { float f = abs(dot(normalize(n), normalize(w))); float m = fb(vec2(u.x * 6.0, u.y * s * 1.4 - t * 9.0)); float core = smoothstep(0.6, 0.95, f + (m - 0.5) * 0.7); put(mix(c, c2, core * 0.85), (smoothstep(0.0, 0.5, f) * 0.8 + core * 0.3) * smoothstep(k, k - 0.06, u.y), 0.1); }' },
  dome: { geo: () => new THREE.SphereGeometry(1, 36, 18), f: 'void main() { float f = max(0.0, 1.0 - abs(dot(normalize(n), normalize(w)))); vec2 g = vec2(u.x * 22.0, u.y * 11.0); g.x += mod(floor(g.y), 2.0) * 0.5; vec2 e = abs(fract(g) - 0.5); float hex = smoothstep(0.4, 0.49, max(e.x, e.y)); float band = smoothstep(0.12, 0.0, abs(u.y - fract(t * 0.6))); put(mix(c, c2, hex * 0.5 + band * 0.5), pow(f, 2.2) * 0.85 + hex * 0.22 + band * 0.25 + 0.07, 0.35); }' },
  bubble: { geo: () => new THREE.SphereGeometry(1, 32, 20), v: 'l += normal * (sin(l.y * 6.0 + t * 5.0) + sin(l.x * 5.0 - t * 4.0)) * 0.03;', f: 'void main() { float f = max(0.0, 1.0 - abs(dot(normalize(n), normalize(w)))); float m = fb(vec2(l.x * 2.0 + l.z, l.y * 2.0 - t)); float hi = smoothstep(0.93, 0.98, dot(normalize(n), normalize(vec3(-0.4, 0.7, 0.6)))); put(mix(c, c2, smoothstep(0.5, 0.75, m) * 0.5 + hi), 0.34 + pow(f, 2.0) * 0.6 + hi, 0.1); }' },
  tornado: { geo: () => { const pts = []; for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector2(0.22 + 0.78 * Math.pow(i / 10, 1.3), i / 10)); return new THREE.LatheGeometry(pts, 28); }, f: 'void main() { float m = fb(vec2(u.x * 7.0 + u.y * 5.0 - t * 3.6, u.y * 3.0 - t * 0.6)); float line = smoothstep(0.5, 0.62, m), f = abs(dot(normalize(n), normalize(w))); put(mix(c, c2, line), (0.24 + line * 0.75) * smoothstep(0.0, 0.12, u.y) * smoothstep(1.0, 0.75, u.y) * (0.5 + 0.5 * f), 0.15); }' },
  pillar: { geo: () => { const g = new THREE.CylinderGeometry(1, 1, 1, 28, 1, true); g.translate(0, 0.5, 0); return g; }, f: 'void main() { float f = abs(dot(normalize(n), normalize(w))), m = fb(vec2(u.x * 10.0, u.y * 2.0 - t * 2.2)); float e = smoothstep(0.35, 0.7, m); put(mix(c, c2, e * (0.4 + 0.6 * f)), (0.42 + 0.5 * e) * pow(max(1.0 - u.y, 0.0), 1.1) * smoothstep(0.0, 0.1, u.y) * smoothstep(0.0, 0.5, f), 0.2); }' },
  // flames of light that rise around somebody
  aura: { geo: () => { const g = new THREE.CylinderGeometry(0.82, 1, 1, 30, 6, true); g.translate(0, 0.5, 0); return g; }, f: 'void main() { float m = fb(vec2(u.x * 14.0, u.y * 2.4 - t * 2.8)), f = abs(dot(normalize(n), normalize(w))); float e = smoothstep(u.y * 0.95, u.y * 0.95 + 0.16, m * 1.08 + 0.05); put(mix(c, c2, smoothstep(0.3, 0.0, u.y - (m - 0.4))), e * (1.0 - u.y * 0.6) * (0.3 + 0.7 * f) * (0.25 + 0.65 * smoothstep(0.02, 0.3, u.y)), 0.35); }' },
  // a wave that breaks. It rolls towards +z
  wave: { geo: () => { const g = new THREE.PlaneGeometry(2, 1, 26, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) + 0.5, side = 1 - Math.pow(Math.abs(x), 2.4), b = v * 4.1, r = 0.42 - v * 0.08; p.setXYZ(i, x, (v < 0.3 ? v / 0.3 * 0.42 : 0.42 + Math.sin((v - 0.3) / 0.7 * 3.5) * 0.5 * (1 - v * 0.25)) * (0.25 + 0.75 * side), (v < 0.3 ? -0.75 + v * 1.6 : -0.27 + (1 - Math.cos((v - 0.3) / 0.7 * 3.5)) * 0.42) * side + (side - 1) * 0.5); } g.computeVertexNormals(); return g; }, f: 'void main() { float m = fb(vec2(u.x * 9.0, u.y * 4.0 - t * 2.6)), foam = smoothstep(0.62, 0.9, u.y + (m - 0.5) * 0.45), line = smoothstep(0.56, 0.62, m) * 0.5; float e = smoothstep(0.0, 0.08, u.x) * smoothstep(1.0, 0.92, u.x) * smoothstep(0.0, 0.12, u.y); float f = 0.75 + 0.35 * dot(normalize(n), vec3(0.0, 0.8, 0.6)); put(mix(c * f, c2, max(foam, line)), e * (0.82 + foam * 0.2), 0.0); }' },
  // a sign in the air that always looks at the eye: a dark sun with a burning edge, or a bright one
  sun: { geo: () => new THREE.PlaneGeometry(2, 2), f: 'void main() { vec2 p = u * 2.0 - 1.0; float r = length(p), g = atan(p.y, p.x), m = fb(vec2(g * 2.4, t * 1.2)) * fb(vec2(-g * 1.7, t * 0.9 + 4.0)); float disc = smoothstep(0.5, 0.48, r), cor = smoothstep(0.5 + 0.8 * m, 0.46, r) * (1.0 - disc); put(disc > 0.5 ? c : mix(c2 * 0.8, c2 * 1.6, cor), max(disc, cor), 0.4 * cor); }' },
  // sound made visible: rings that fly
  sound: { geo: () => new THREE.PlaneGeometry(2, 2), f: 'void main() { vec2 p = u * 2.0 - 1.0; float r = length(p), g = atan(p.y, p.x), R = 0.8 + 0.06 * sin(g * 9.0 + t * 12.0); float e = smoothstep(0.1, 0.05, abs(r - R)) + smoothstep(0.05, 0.02, abs(r - R + 0.2)) * 0.6; put(mix(c, c2, 0.3), e, 0.25); }' },
};
const ROCKS = { spike: () => { const g = new THREE.ConeGeometry(0.32, 1, 5, 1); g.translate(0, 0.5, 0); return g; }, rock: () => { const g = new THREE.IcosahedronGeometry(0.5, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { v1.fromBufferAttribute(p, i); const k = 0.86 + 0.28 * Math.abs(Math.sin(v1.x * 9.1 + v1.y * 5.7) * Math.cos(v1.z * 7.3)); p.setXYZ(i, v1.x * k, v1.y * k * 0.9, v1.z * k); } g.computeVertexNormals(); return g; }, crystal: () => { const g = new THREE.CylinderGeometry(0.02, 0.2, 0.42, 6, 1); g.translate(0, 0.79, 0); const h = new THREE.CylinderGeometry(0.2, 0.13, 0.58, 6, 1); h.translate(0, 0.29, 0); return glue([g, h]); }, ball: () => new THREE.SphereGeometry(0.5, 20, 14), seed: () => { const g = new THREE.SphereGeometry(0.5, 14, 10); g.scale(0.62, 1, 0.62); return g; }, cap: () => { const g = new THREE.SphereGeometry(0.6, 20, 8, 0, 6.3, 0, 1.55); g.scale(1, 0.8, 1); g.translate(0, 0.42, 0); const s = new THREE.CylinderGeometry(0.17, 0.24, 0.5, 10); s.translate(0, 0.22, 0); return glue([g, s]); }, moon: () => new THREE.SphereGeometry(0.5, 26, 18) };
function glue(list) { const L = list.map((g) => (g.index ? g.toNonIndexed() : g)), out = new THREE.BufferGeometry(); for (const n of ['position', 'normal']) { const all = L.map((g) => g.attributes[n].array), a = new Float32Array(all.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of all) { a.set(x, o); o += x.length; } out.setAttribute(n, new THREE.BufferAttribute(a, 3)); } return out; }

// one of each, for World.warm: the fights then find their shaders ready (they are kept as long as somebody uses them)
export function samples() {
  const f = new ShowFx(new THREE.Group()), at = V(); for (const n of Object.keys(PIECES)) f.take(n, { a: 0.02 }); f.bolt(V(), V(0.5, 0.5, 0), '#fff'); for (const [n, glow, clear] of [['rock', 0, 1], ['ball', 0, 1], ['rock', 0.5, 0.5], ['ball', 0.5, 0.5]]) if (ROCKS[n]) f.solid(n, '#fff', { at, glow, clear });
  for (const n of Object.keys(ROCKS)) f.geo('s_' + n, ROCKS[n]); f.cloud.geo.instanceCount = 1; return f.root;
}
export class ShowFx {
  constructor(scene) { this.root = new THREE.Group(); this.root.name = 'fight-fx'; scene.add(this.root); this.cloud = new Cloud(); this.root.add(this.cloud.mesh); this.store = {}; this.geos = new Map(); this.solids = new Map(); this.live = new Set(); this.t = 0; this.up = V(0, 1, 0); this.colors = new Map(); }
  color(x) { if (x?.isColor) return x; let c = this.colors.get(x); if (!c) this.colors.set(x, c = new THREE.Color(x)); return c; }
  geo(name, make) { let g = this.geos.get(name); if (!g) this.geos.set(name, g = make()); return g; }
  // ---------- little shapes. n of them from p. dir: a direction they share (with `wide`: how much they stray). fall: how much they are pulled down (minus: they rise)
  burst(p, shape, color, n, { speed = 2.4, up = 1, size = 0.2, life = 0.7, fall = 5, spread = 0.15, dir = null, wide = 0.5, stretch = 0, glow = 0, drag = 1.2, hold = 0.45, grow = 0, spin = 4, alpha = 1, delay = 0, flat = false, shrink = true } = {}) {
    const C = Array.isArray(color) ? color : [color], S = Array.isArray(shape) ? shape : [shape];
    for (let i = 0; i < n; i++) {
      const v = V(rnd(1, -1), rnd(1, -1), rnd(1, -1)); if (v.lengthSq() < 0.01) v.x = 1; v.normalize(); if (flat) v.addScaledVector(this.up, -v.dot(this.up)).normalize(); if (dir) v.multiplyScalar(wide).add(dir).normalize(); v.multiplyScalar(speed * rnd(1, 0.45)).addScaledVector(this.up, up * rnd(1.2, 0.8));
      const c = this.color(C[i % C.length]), w = rnd(1.15, 0.85);
      this.cloud.add({ p: V(rnd(1, -1), rnd(1, -1), rnd(1, -1)).multiplyScalar(spread).add(p), v, g: this.up.clone().multiplyScalar(-fall), drag, t: -delay * (n > 1 ? i / n : 1), life: life * rnd(1.1, 0.65), size: size * rnd(1.2, 0.75), rot: spin ? rnd(6.3) : 0, spin: spin * rnd(1, -1), shape: ID[S[i % S.length]] ?? 0, r: c.r * w, gr: c.g * w, b: c.b * w, alpha, glow: glow || (['flame', 'puff', 'pebble'].includes(S[i % S.length]) ? Math.random() : 0), stretch, hold, grow, shrink, in: 0 });
    }
  }
  // one shape that flies along a path: path(k, p) writes into p
  fly(shape, color, life, path, { size = 0.3, spin = 0, rot = 0, delay = 0, end = null, trail = null, glow = 0, hold = 0.9, stretch = 0, grow = 0 } = {}) {
    const c = this.color(color), last = V(); let lastT = 0;
    const d = this.cloud.add({ p: V(), v: V(), g: V(), t: -delay, life, size, rot, spin, shape: ID[shape], r: c.r, gr: c.g, b: c.b, alpha: 1, glow, stretch, hold, grow, shrink: true, in: 0.05, end, path: (k, p, me) => { last.copy(p); path(k, p); if (stretch) me.v.copy(p).sub(last).multiplyScalar(30); if (trail && me.t - lastT > 0.022 && k > 0.02) { lastT = me.t; this.burst(p, trail.shape ?? 'glow', trail.color ?? color, 1, { speed: 0.25, up: 0.1, fall: 0, size: size * 0.7, life: 0.32, spread: size * 0.12, spin: 2, glow: trail.glow ?? 0.7, ...trail }); } } }); return d;
  }
  // ---------- larger pieces: take(name) gives a mesh with u (its values). It is over with drop(m), or by itself after `life` seconds
  take(name, { color = '#fff', color2 = '#fff', a = 1, at = null, scale = 1, up = null, s = 0, life = 0, tick = null, front = false } = {}) {
    const m = this.store[name]?.pop() ?? this.make(name); m.visible = true; const u = m.u; u.c.value.copy(this.color(color)); u.c2.value.copy(this.color(color2)); u.a.value = a; u.k.value = 0; u.t.value = rnd(9); u.s.value = s; m.scale.setScalar(scale); if (at) m.position.copy(at); m.quaternion.identity(); if (up) m.quaternion.setFromUnitVectors(['ring', 'spot', 'crack', 'slash', 'sun', 'sound'].includes(name) ? Z : Y, up);
    m.life = life; m.age = 0; m.tick = tick; m.material.depthTest = !front; this.live.add(m); return m;
  }
  make(name) { const P = PIECES[name], u = { k: { value: 0 }, t: { value: 0 }, a: { value: 1 }, s: { value: 0 }, c: { value: new THREE.Color() }, c2: { value: new THREE.Color() } }, mat = new THREE.ShaderMaterial({ vertexShader: ['ring', 'spot', 'crack'].includes(name) ? VS.replace(/\}$/, 'vec4 near = projectionMatrix * (p + vec4(0.0, 0.0, min(0.5, -p.z * 0.2), 0.0)); gl_Position.z = near.z / near.w * gl_Position.w; }') : P.v ? VS.replace('void main()', 'uniform float t; void main()').replace('vec4 p = modelViewMatrix * vec4(position', P.v + ' vec4 p = modelViewMatrix * vec4(l') : VS, fragmentShader: HEAD + P.f, uniforms: u, side: THREE.DoubleSide, ...BLEND }); if (['ring', 'spot', 'crack'].includes(name)) { mat.polygonOffset = true; mat.polygonOffsetFactor = -3; mat.polygonOffsetUnits = -3; } const m = new THREE.Mesh(this.geo(name, P.geo), mat); m.name = name; m.u = u; m.frustumCulled = false; m.renderOrder = ['ring', 'spot', 'crack'].includes(name) ? 8 : 12; this.root.add(m); return m; }
  drop(m) { if (!this.live.delete(m)) return; m.visible = false; if (m.u) (this.store[m.name] ??= []).push(m); else { m.removeFromParent(); if (m.own) m.geometry.dispose(); m.mine?.dispose(); } }
  ring(at, up, color, size = 1.6, life = 0.5, color2 = '#fff') { return this.take('ring', { color, color2, at: v1.copy(at).addScaledVector(up, 0.06), up, scale: size, life, tick: (m, k) => { m.u.k.value = k; } }); }
  // a solid thing that takes the light of the world: rock, spike, crystal, ball, cap
  solid(name, color, { at = null, scale = 1, up = null, glow = 0, life = 0, tick = null, clear = 1 } = {}) { const key = color + '|' + glow + '|' + clear; let mat = this.solids.get(key); if (!mat) { mat = new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: glow, flatShading: !['ball', 'cap', 'moon', 'seed'].includes(name), transparent: clear < 1, opacity: clear }); this.solids.set(key, mat); } const m = new THREE.Mesh(this.geo('s_' + name, ROCKS[name]), mat); m.castShadow = true; m.scale.setScalar(scale); if (at) m.position.copy(at); if (up) m.quaternion.setFromUnitVectors(Y, up); m.life = life; m.age = 0; m.tick = tick; m.name = 's'; this.root.add(m); this.live.add(m); return m; }
  // a string of light from a to b that jumps about. eye: it lies flat before it
  bolt(a, b, color, { width = 0.09, life = 0.22, rough = 0.32, forks = 2, eye = null } = {}) {
    const N = 11, geo = new THREE.BufferGeometry(), rows = 1 + forks, P = new Float32Array(rows * N * 6), U = new Float32Array(rows * N * 4), I = []; geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3)); for (let r = 0; r < rows; r++) for (let i = 0; i < N - 1; i++) { const o = (r * N + i) * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } geo.setIndex(I);
    const u = { k: { value: 0 }, t: { value: 0 }, a: { value: 1 }, s: { value: 0 }, c: { value: this.color(color).clone() }, c2: { value: new THREE.Color(1.1, 1.1, 1.0) } }; this.boltMat ??= null; const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: HEAD + 'void main() { float x = abs(u.x * 2.0 - 1.0); put(mix(c2, c, smoothstep(0.1, 0.42, x)), smoothstep(1.0, 0.6, x), 0.05); }', uniforms: u, side: THREE.DoubleSide, ...BLEND });
    const m = new THREE.Mesh(geo, mat); m.own = true; m.mine = mat; m.frustumCulled = false; m.renderOrder = 14; m.name = 'bolt'; m.life = life; m.age = 0; const A = a.clone(), B = b.clone(), side = V(), dir = V(), pts = [];
    const shape = () => { dir.copy(B).sub(A); const len = dir.length(); dir.normalize(); side.crossVectors(dir, eye ? v2.copy(eye.position).sub(A) : this.up).normalize(); const deep = V().crossVectors(dir, side); for (let r = 0; r < rows; r++) { const from = r ? pts[2 + Math.floor(Math.random() * (N - 5))] : null; for (let i = 0; i < N; i++) { const k = i / (N - 1), p = V(); if (r) p.copy(from).addScaledVector(dir, k * len * 0.32).addScaledVector(side, (r % 2 ? 1 : -1) * k * len * 0.22 + rnd(0.1, -0.1)); else { p.copy(A).lerp(B, k); if (i && i < N - 1) p.addScaledVector(side, rnd(1, -1) * rough * len * 0.22).addScaledVector(deep, rnd(1, -1) * rough * len * 0.12); pts[i] = p; } const w0 = width * (r ? 0.5 : 1) * (r ? 1 - k * 0.8 : 1), o = (r * N + i) * 2; for (const [j, g] of [[0, -1], [1, 1]]) { P[(o + j) * 3] = p.x + side.x * w0 * g; P[(o + j) * 3 + 1] = p.y + side.y * w0 * g; P[(o + j) * 3 + 2] = p.z + side.z * w0 * g; U[(o + j) * 2] = j; U[(o + j) * 2 + 1] = k; } } } geo.attributes.position.needsUpdate = true; };
    shape(); let next = 0.045; m.tick = (x, k) => { u.a.value = 1 - Math.max(0, k - 0.6) * 2.5; if (x.age > next) { next += 0.045; shape(); } }; m.u = null; this.root.add(m); this.live.add(m); return m;
  }
  // a vine that grows along points
  vine(points, color, { thick = 0.07, life = 1.2, grow = 0.35 } = {}) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 40, thick, 6), p = g.attributes.position, R = 7, c = V(); for (let i = 0; i <= 40; i++) { const o = i * R; c.set(0, 0, 0); for (let j = 0; j < 6; j++) c.add(v1.fromBufferAttribute(p, o + j)); c.multiplyScalar(1 / 6); const k = 1 - (i / 40) * 0.85; for (let j = 0; j < R; j++) { v1.fromBufferAttribute(p, o + j).sub(c).multiplyScalar(k).add(c); p.setXYZ(o + j, v1.x, v1.y, v1.z); } } const m = this.solid('ball', color, {}); m.geometry = g; m.own = true; m.name = 'vine'; m.life = life; const n = g.index.count; m.tick = (x) => { const k = x.age < grow ? x.age / grow : x.age > life - 0.25 ? Math.max(0, (life - x.age) / 0.25) : 1; g.setDrawRange(0, Math.floor((n * k) / 36) * 36); }; g.setDrawRange(0, 0); return m; }
  update(dt, eye) {
    this.t += dt; this.cloud.update(dt);
    for (const m of [...this.live]) { m.age += dt; if (m.u) m.u.t.value += dt; if (m.life && m.age >= m.life) { this.drop(m); continue; } m.tick?.(m, m.life ? m.age / m.life : 0, dt); if (m.name === 'sun' || m.face) m.quaternion.copy(eye.quaternion); }
  }
  clear() { for (const m of [...this.live]) this.drop(m); this.cloud.list.length = 0; }
  dispose() { this.clear(); for (const l of Object.values(this.store)) for (const m of l) { m.material.dispose(); m.removeFromParent(); } for (const g of this.geos.values()) g.dispose(); for (const m of this.solids.values()) m.dispose(); this.cloud.geo.dispose(); this.cloud.mat.dispose(); this.root.removeFromParent(); }
}
