// THE LOOK OF THE GROVE: soft, clean colours like a toy one wants to touch. Quieter than the creatures, so that they stand out. mat = [way, sand, petals (below 0), dark]
import * as THREE from 'three';
export const COLORS = { g1: '#63bd4b', g2: '#98dc5c', g3: '#3f9f56', tip: '#d3f27c', way1: '#f6e0b0', way2: '#e3bd84', stone1: '#fff3d8', stone2: '#e9d3b4', sand1: '#fbe6b4', sand2: '#eccb8c', pet1: '#ffc4dc', pet2: '#ff9cc4', rock1: '#ffd3a0', rock2: '#e2936a', rock3: '#9c5257', dark1: '#5a4aa8', dark2: '#8a6fd0', dark3: '#3f9aa8', drock1: '#6a5ea8', drock2: '#3c3270' };
const GLSL = `
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float h1(float x) { return fract(sin(x * 91.7) * 4375.85); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec3 cell(vec3 x) { vec3 i = floor(x), f = fract(x); float a = 9.0, b = 9.0, id = 0.0; for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int l = -1; l <= 1; l++) { vec3 g = vec3(l, j, k), o = vec3(h3(i + g), h3(i + g + 7.3), h3(i + g + 13.1)) * 0.7 + 0.15, r = g + o - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = h3(i + g + 3.7); } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), id); }
// grass: two broad tones that flow into each other, and small soft strokes
vec3 lawn(vec3 p, float big, float mid) { vec3 c = mix(g1, g2, smoothstep(0.34, 0.68, big * 0.7 + mid * 0.3)); c = mix(c, g3, smoothstep(0.6, 0.85, 1.0 - big) * 0.45); float s = n3(p * vec3(7.0, 7.0, 7.0) + mid * 2.0), k = n3(p * 13.0 + 4.0); c *= 0.95 + 0.1 * smoothstep(0.35, 0.65, s); c = mix(c, tip, 0.2 * smoothstep(0.66, 0.78, k) * smoothstep(0.35, 0.6, big)); return c; }`;
export function meadow(o = {}) {
  const U = { t: { value: 0 }, feet: { value: new THREE.Vector3() } }; for (const k in COLORS) U[k] = { value: new THREE.Color(o[k] ?? COLORS[k]) };
  const names = Object.keys(COLORS).join(', '), soft = `{ float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0); totalEmissiveRadiance += diffuseColor.rgb * fr * 0.24; }`;
  const m = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }); m.userData.u = U; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 up; attribute vec4 mat; attribute float aO; varying vec3 vP, vUp, vN; varying vec4 vMat; varying float vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vUp = up; vN = normal; vMat = mat; vO = aO;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP, vUp, vN; varying vec4 vMat; varying float vO; uniform float t; uniform vec3 ${names};${GLSL} float glow_;`)
      .replace('#include <color_fragment>', `
      vec3 up = normalize(vUp), N = normalize(vN); float flat_ = dot(up, N), big = n3(vP * 0.23 + 2.0), mid = n3(vP * 0.95 + 5.0), fine = n3(vP * 4.6), tiny = n3(vP * 13.0);
      vec3 col = lawn(vP, big, mid); float petal = smoothstep(0.3, 0.75, -vMat.z + (mid - 0.5) * 0.5); if (petal > 0.0) { float leaf = smoothstep(0.46, 0.56, n3(vP * 4.4) * 0.6 + n3(vP * 10.0) * 0.4 + petal * 0.14); col = mix(col, mix(pet2, pet1, smoothstep(0.35, 0.65, fine)), petal * leaf * 0.9); }
      // sand at the water: wet and darker below
      float sd = vMat.y + (mid - 0.5) * 0.3 + (fine - 0.5) * 0.12, sand = smoothstep(0.46, 0.52, sd); col *= 1.0 - 0.14 * smoothstep(0.34, 0.46, sd) * (1.0 - sand); if (sand > 0.0) { vec3 c = mix(sand1, sand2, smoothstep(0.4, 0.75, mid)); c *= 0.97 + 0.06 * tiny; col = mix(col, c, sand); }
      // the dark in the hill
      float dk = smoothstep(0.4, 0.6, vMat.w + (mid - 0.5) * 0.25); if (dk > 0.0) { vec3 c = mix(dark1, dark2, smoothstep(0.35, 0.7, mid)); c = mix(c, dark3, smoothstep(0.5, 0.72, n3(vP * 0.5 + 20.0) * 0.7 + fine * 0.3) * 0.8); col = mix(col, c * (0.92 + 0.14 * fine), dk); }
      // the way: trodden earth with a soft worn middle, and here and there a round flat stone
      float w = vMat.x + (mid - 0.5) * 0.2 + (fine - 0.5) * 0.13 + (tiny - 0.5) * 0.05, on = smoothstep(0.5, 0.525, w), rim = smoothstep(0.4, 0.5, w); if (rim > 0.0) { vec3 e = mix(way2, way1, smoothstep(0.52, 0.86, w)); e *= 0.97 + 0.06 * fine; vec3 c = cell(vP * 1.18); float gap = c.y - c.x, there = step(0.5, c.z) * smoothstep(0.6, 0.72, w), st = smoothstep(0.2, 0.235, gap - 0.55 * max(0.0, c.x - 0.42)) * there, sh = smoothstep(0.12, 0.2, gap - 0.55 * max(0.0, c.x - 0.42)) * there; e *= 1.0 - 0.2 * sh * (1.0 - st); e = mix(e, mix(stone1, stone2, fract(c.z * 7.0)) * (0.98 + 0.05 * fine), st); e = mix(e, e * mix(vec3(1.0), dark2, 0.75), dk); col = mix(col * (1.0 - 0.16 * rim), e, on); }
      // steep: plain rock. What one sees of a cliff is its skin
      glow_ = 0.0; float steep = smoothstep(0.74, 0.66, flat_ + (fine - 0.5) * 0.06); if (steep > 0.0) { float lay = sin(dot(vP, up) * 3.4 + mid * 2.4) * 0.5 + 0.5; vec3 r = mix(rock2, rock1, 0.3 + 0.4 * lay); r = mix(r, mix(drock2, drock1, 0.35 + 0.5 * lay) , dk); col = mix(col, r * (0.94 + 0.1 * fine), steep); if (dk > 0.5) { vec3 g = vP * 1.5, i = floor(g), o = vec3(h3(i + 2.0), h3(i + 5.0), h3(i + 9.0)) * 0.5 + 0.25; float e = h3(i + 11.0), l = length(fract(g) - o); glow_ = steep * smoothstep(0.5, 0.95, dk) * step(0.5, e) * (smoothstep(0.075, 0.03, l) * 2.2 + 0.32 * smoothstep(0.42, 0.0, l)) * (0.55 + 0.45 * sin(t * (0.7 + e) + e * 60.0)); } }
      col *= mix(vec3(0.52, 0.5, 0.66), vec3(1.0), smoothstep(0.0, 1.0, vO)); diffuseColor.rgb = max(col, 0.0);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + soft + ' totalEmissiveRadiance += mix(vec3(0.35, 0.95, 0.9), vec3(0.75, 0.6, 1.0), n3(vP * 0.8)) * glow_;');
  };
  const k = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, side: THREE.DoubleSide }); k.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS, aC; varying vec3 vP, vUp; varying vec4 vS, vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vUp = normalize(position); vS = aS; vC = aC;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP, vUp; varying vec4 vS, vC; uniform float t; uniform vec3 ${names};${GLSL}`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal), nonPerturbedNormal = normal; float faceDirection = 1.0;')
      .replace('#include <color_fragment>', `
      float big = n3(vP * 0.23 + 2.0), mid = n3(vP * 0.95 + 5.0), fine = n3(vP * 4.6); vec3 col;
      if (vS.z < 0.5) { // grass that hangs over: two rows of blades
        float a = vS.x / 0.2, i = floor(a), f = fract(a) - 0.5, b = a * 0.77 + 0.37, j = floor(b), g = fract(b) - 0.5, y = vS.y, l1 = 0.2 + 0.24 * h1(i), l2 = 0.13 + 0.17 * h1(j + 50.0), e1 = l1 * (1.0 - pow(abs(f) * 2.0, 1.7)) + 0.07, e2 = l2 * (1.0 - pow(abs(g) * 2.0, 1.8)) + 0.1; if (y > max(e1, e2) || vS.w < 0.06 || vC.y < -0.03) discard;
        col = lawn(vP, big, mid); float hang = smoothstep(-0.04, 0.2, y), front = step(y, e2); vec3 blade = mix(g1, g2, 0.35 + 0.5 * h1(i + 9.0)); blade = mix(blade, tip, 0.5 * smoothstep(0.4, 1.0, y / max(e1, 0.05))); if (front > 0.5) blade = mix(g2, tip, 0.25 + 0.3 * h1(j) + 0.3 * smoothstep(0.3, 1.0, y / e2)); else blade *= 0.86; col = mix(col, blade, hang * vS.w); col = mix(col, tip, 0.3 * smoothstep(-0.075, -0.03, -abs(y + 0.03)) * 0.6);
      } else { // rock: rounded pieces side by side, warm above, deeper below
        if (vS.w < 0.06 || vS.x < 0.0) discard; float y = vS.y, k = clamp(y / max(vC.w, 1.2), 0.0, 1.0), lay = sin(y * 6.6 + mid * 2.2 + vC.x * 5.0) * 0.5 + 0.5; col = mix(rock1, rock2, smoothstep(0.1, 1.0, k * 0.85 + (vC.x - 0.5) * 0.35)); col = mix(col, rock1 * 1.05, 0.22 * smoothstep(0.55, 0.9, lay)); col = mix(col, rock2 * 0.93, 0.25 * smoothstep(0.4, 0.05, lay)); col *= 0.95 + 0.09 * fine;
        float crease = smoothstep(0.42, 0.0, vC.y); col = mix(col, rock3, crease * 0.72); col *= 1.0 - 0.42 * smoothstep(0.62, 0.12, y); float moss = smoothstep(0.5, 0.0, vC.w - y + (fine - 0.5) * 0.5 + (mid - 0.5) * 0.6); col = mix(col, mix(g3, g1, fine), moss * 0.7); col *= 1.0 - 0.3 * smoothstep(0.35, 0.0, vS.x); col *= 0.72 + 0.28 * smoothstep(-0.1, 0.8, vC.w - y);
      } diffuseColor.rgb = max(col, 0.0);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + soft);
  };
  k.customProgramCacheKey = () => 'grove-skin'; m.customProgramCacheKey = () => 'grove-meadow'; return { ground: m, skin: k };
}
// how open the sky is over each point: soft shade at the foot of walls and under roofs
export function shade(g, far) { const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.up.array, n = P.length / 3, O = new Float32Array(n); for (let i = 0; i < n; i++) { const a = i * 3; let o = 0; for (const [s, w] of [[0.35, 0.22], [0.9, 0.36], [2, 0.42]]) { const x = P[a] + (N[a] * 0.45 + U[a] * 0.55) * s, y = P[a + 1] + (N[a + 1] * 0.45 + U[a + 1] * 0.55) * s, z = P[a + 2] + (N[a + 2] * 0.45 + U[a + 2] * 0.55) * s; o += w * Math.min(1, Math.max(0, far(x, y, z) / (s * 0.82))); } O[i] = o; } g.setAttribute('aO', new THREE.BufferAttribute(O, 1)); return g; }
