// WATER: round ponds that follow the ground, and shells of water around a small world.
// new Water(scene, { p, up, radius, color, deep, sphere, bend, depth }); update(t); dispose()
// sphere: a whole shell around p. bend: the radius of the world a pond lies on (then it is curved like the ground; negative inside a hollow world)
// depth(p) -> how deep the water is there (units): with it, foam follows every shore and shallow water is clear
import * as THREE from 'three';
import { haze } from './haze.js';

const FS = `uniform sampler2D uH; uniform float uT, uR, uShell, uDeepK; uniform vec3 uCol, uDeep, uFoam, uSunC, uSunW, uO; varying vec3 vP, vN, vL; varying float vD;
  vec4 tri(vec3 p, vec3 w, vec2 o) { return texture2D(uH, p.yz + o) * w.x + texture2D(uH, p.zx + o) * w.y + texture2D(uH, p.xy + o) * w.z; }
  void main() {
    vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float back = 1.0; if (dot(n, v) < 0.0) { n = -n; back = 0.0; }
    vec4 a, b; if (uShell > 0.5) { vec3 w = pow(abs(normalize(vL)), vec3(4.0)); w /= w.x + w.y + w.z; a = tri(vL * 0.085, w, vec2(uT * 0.011, uT * 0.007)); b = tri(vL * 0.125, w, vec2(-uT * 0.009, uT * 0.013) + (a.rg - 0.5) * 0.16); } else { a = texture2D(uH, vL.xz * 0.105 + vec2(uT * 0.012, uT * 0.008)); b = texture2D(uH, vL.xz * 0.15 + vec2(-uT * 0.01, uT * 0.014) + (a.rg - 0.5) * 0.17); }
    // d: how far from the shore, in units
    float d = vD, wob = (a.r - 0.5) * 0.7 + (b.g - 0.5) * 0.35, deep = smoothstep(0.0, uDeepK, d + wob * 0.4);
    float line = smoothstep(0.1, 0.02, b.b) * (0.45 + 0.55 * a.g), line2 = smoothstep(0.075, 0.02, a.b);
    vec3 c = mix(uCol, uDeep, deep * 0.85); c *= 0.9 + 0.22 * a.r; c += uFoam * line * mix(0.34, 0.13, deep) + uFoam * line2 * 0.05;
    // foam: a solid edge, and rings that run to the shore and fade
    float e = d + wob * 0.24, edge = 1.0 - smoothstep(0.07, 0.1, e), wave = fract(e * 1.6 + uT * 0.22), ring = smoothstep(0.0, 0.04, wave) * (1.0 - smoothstep(0.06, 0.16, wave)) * (1.0 - smoothstep(0.25, 1.0, e)) * smoothstep(0.35, 0.55, a.g + 0.12);
    float foam = clamp(edge + ring * 0.75, 0.0, 1.0);
    vec3 m = normalize(n + (vec3(a.r, b.g, a.g) - 0.5) * 0.42); float f = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0), spec = pow(max(dot(reflect(-uSunW, m), v), 0.0), 70.0); vec3 q = floor(vL * 5.0); float tw = fract(sin(dot(q, vec3(12.9, 78.2, 37.7))) * 43758.5), spark = step(0.965, tw) * pow(max(0.0, sin(uT * 2.2 + tw * 900.0)), 12.0); vec3 fl = fract(vL * 5.0) - 0.5; if (uShell < 0.5) fl.y = 0.0; spark *= smoothstep(0.24, 0.0, abs(fl.x) + abs(fl.y) + abs(fl.z)) ;
    c = mix(c, uFoam, f * 0.5); c += uSunC * (spec * 0.9 + spark * 1.3) * back; c = mix(c, uFoam, foam);
    float al = mix(0.6, 0.9, deep); al = max(al, foam * 0.96); al = mix(al, 1.0, f * 0.4); al *= smoothstep(-0.02, 0.03, d + 0.02 + (1.0 - uShell) * 0.0);
    gl_FragColor = vec4(c, al);
    #include <colorspace_fragment>
  }`;
export class Water {
  constructor(scene, { p, up = new THREE.Vector3(0, 1, 0), radius = 3, color = '#4fc6e8', deep = null, foam = '#dff2f6', sphere = false, bend = 0, depth = null, sun = null, uneven = 0.07, lift = 0.04, fine = 1 } = {}) {
    this.scene = scene; const c = new THREE.Color(color), d = deep ? new THREE.Color(deep) : c.clone().offsetHSL(0.035, 0.05, -0.17);
    const U = this.U = { uH: { value: haze() }, uT: { value: 0 }, uR: { value: radius }, uShell: { value: sphere ? 1 : 0 }, uDeepK: { value: sphere || depth ? 1.3 : Math.min(1.8, radius * 0.6) }, uCol: { value: c }, uDeep: { value: d }, uFoam: { value: new THREE.Color(foam) }, uSunC: { value: new THREE.Color('#fff6d8') }, uSunW: { value: sun ?? new THREE.Vector3(0.4, 0.8, 0.3).normalize() }, uO: { value: p.clone() } };
    let g; const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up.clone().normalize());
    if (sphere) { g = new THREE.IcosahedronGeometry(radius, Math.round((depth ? 28 : 16) * fine)); const n = g.attributes.position.count, D = new Float32Array(n), v = new THREE.Vector3(); for (let i = 0; i < n; i++) D[i] = depth ? depth(v.fromBufferAttribute(g.attributes.position, i).add(p)) : 9; g.setAttribute('aD', new THREE.BufferAttribute(D, 1)); }
    else { // rings of points; the shore is a little uneven
      const R = Math.round(10 * fine), S = Math.round(56 * fine), P = [], N = [], D = [], I = [], v = new THREE.Vector3(), rim = a => radius * (1 + uneven * (Math.sin(a * 3 + p.x) * 0.6 + Math.sin(a * 5 + p.z * 2) * 0.4)); for (let i = 0; i <= R; i++) for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2, e = rim(a), r = i / R * e, x = Math.cos(a) * r, z = Math.sin(a) * r; let y = lift, nx = 0, ny = 1, nz = 0; if (bend) { const b = Math.abs(bend), h = Math.sqrt(Math.max(0, b * b - r * r)) - b; y += Math.sign(bend) * h; nx = x / bend; nz = z / bend; ny = Math.sqrt(Math.max(0.01, 1 - nx * nx - nz * nz)); } P.push(x, y, z); N.push(nx, ny, nz); D.push(depth ? depth(v.set(x, y, z).applyQuaternion(q).add(p)) : e - r); if (i < R) { const k = i * S + j, l = i * S + (j + 1) % S; I.push(k, l, k + S, l, l + S, k + S); } }
      g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(D, 1)); g.setIndex(I); }
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: sphere ? THREE.DoubleSide : THREE.DoubleSide, depthWrite: false, uniforms: U, vertexShader: `attribute float aD; varying vec3 vP, vN, vL; varying float vD; uniform float uT, uShell; void main() { vD = aD; float w = sin(uT * 1.3 + position.x * 1.7 + position.z * 1.3) * cos(uT * 0.9 + position.y * 1.5 - position.z * 0.8) * 0.035 * smoothstep(0.1, 0.8, aD); vec3 q = position + normal * w; vL = position; vP = (modelMatrix * vec4(q, 1.0)).xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`, fragmentShader: FS }));
    this.mesh.position.copy(p); if (!sphere) this.mesh.quaternion.copy(q); this.mesh.renderOrder = 2; scene.add(this.mesh);
  }
  update(t, sun) { this.U.uT.value = t; if (sun) this.U.uSunW.value.copy(sun); }
  dispose() { this.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
