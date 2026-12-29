// HOW THE GROUND LOOKS: painted in the shader, so that edges stay sharp up close. mat = [path, dry land, snow, night]
import * as THREE from 'three';
const NOISE = `
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
// distance to the nearest of many points, and to the border between them: pebbles and paving
vec3 cell(vec3 x) { vec3 i = floor(x), f = fract(x); float a = 9.0, b = 9.0, id = 0.0; for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int l = -1; l <= 1; l++) { vec3 g = vec3(l, j, k), o = vec3(h3(i + g), h3(i + g + 7.3), h3(i + g + 13.1)) * 0.8 + 0.1, r = g + o - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = h3(i + g + 3.7); } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), id); }`;
export function groundMaterial(colors = {}) {
  const c = (k, x) => ({ value: new THREE.Color(colors[k] ?? x) }), U = { t: { value: 0 }, feet: { value: new THREE.Vector3(0, 1e3, 0) }, g1: c('g1', '#5fb944'), g2: c('g2', '#8bd35a'), g3: c('g3', '#3f9a47'), dry1: c('dry1', '#ecc07a'), dry2: c('dry2', '#d99a58'), snow1: c('snow1', '#f4faff'), snow2: c('snow2', '#bcdcf4'), night1: c('night1', '#5b4aa6'), night2: c('night2', '#8f78cf'), night3: c('night3', '#3f94a0'), way1: c('way1', '#f2d9a4'), way2: c('way2', '#d8b276'), nway1: c('nway1', '#e2d3f6'), nway2: c('nway2', '#b39be0'), rock1: c('rock1', '#a08468'), rock2: c('rock2', '#6e5650'), nrock1: c('nrock1', '#6d6096'), bark1: c('bark1', '#9a6238'), bark2: c('bark2', '#5f3a24'), pet1: c('pet1', '#ffb9d3'), pet2: c('pet2', '#f58fb8'), nrock2: c('nrock2', '#40366a') };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0 }); m.userData.u = U;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 up; attribute vec4 mat; varying vec3 vP, vUp, vN; varying vec4 vMat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vUp = up; vN = normal; vMat = mat;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vUp, vN; varying vec4 vMat; uniform float t; uniform vec3 feet, ' + Object.keys(U).filter(k => U[k].value.isColor).join(', ') + ';' + NOISE + ' float shine, rough_;')
      .replace('#include <color_fragment>', `
      vec3 up = normalize(vUp), N = normalize(vN); float flat_ = dot(up, N), big = n3(vP * 0.35), mid = n3(vP * 1.3 + 5.0), fine = n3(vP * 5.5), tiny = n3(vP * 15.0); shine = 0.0; rough_ = 0.95;
      float dry = smoothstep(0.42, 0.58, vMat.y + (mid - 0.5) * 0.35), snow = smoothstep(0.42, 0.56, vMat.z + (mid - 0.5) * 0.3), night = smoothstep(0.35, 0.65, vMat.w + (mid - 0.5) * 0.2);
      // grass: broad soft patches, and strokes like blades seen from above
      vec3 grass = mix(g1, g2, smoothstep(0.35, 0.7, big * 0.65 + mid * 0.35)); grass = mix(grass, g3, smoothstep(0.62, 0.8, 1.0 - big) * 0.7); grass *= 0.9 + 0.2 * smoothstep(0.3, 0.7, fine); grass += g2 * 0.12 * smoothstep(0.7, 0.85, tiny);
      vec3 sand = mix(dry1, dry2, smoothstep(0.4, 0.75, big)); float rip = sin(dot(vP, vec3(2.1, 5.3, 3.7)) + mid * 7.0 + big * 9.0); sand = mix(sand, dry1 * 1.07, smoothstep(0.55, 1.0, rip) * 0.5); sand *= 0.95 + 0.1 * tiny;
      vec3 ice = mix(snow1, snow2, smoothstep(0.45, 0.8, big * 0.6 + mid * 0.4)); float glint = step(0.994, h3(floor(vP * 30.0))) * snow * 0.6;
      vec3 dusk = mix(night1, night2, smoothstep(0.35, 0.7, big * 0.6 + mid * 0.4)); dusk = mix(dusk, night3, smoothstep(0.36, 0.72, n3(vP * 0.34 + 20.0) * 0.7 + mid * 0.2 + fine * 0.1) * 0.85); dusk *= 0.88 + 0.24 * smoothstep(0.3, 0.75, fine);
      float fall = smoothstep(0.35, 0.75, -vMat.z + (mid - 0.5) * 0.6), leaf = smoothstep(0.42, 0.62, n3(vP * 4.2) * 0.55 + n3(vP * 9.0) * 0.45 + fall * 0.16); grass = mix(grass, mix(pet2, pet1, smoothstep(0.3, 0.7, fine)), fall * leaf * 0.85);
      vec3 col = mix(grass, sand, dry); col = mix(col, ice, snow); col = mix(col, dusk, night);
      // the way: paving stones with grass creeping in at the edge
      float way = vMat.x + (mid - 0.5) * 0.24 + (fine - 0.5) * 0.14; vec3 st = cell(vP * 1.55); float on = smoothstep(0.5, 0.54, way), gap = smoothstep(0.03, 0.14, st.y - st.x), edge = smoothstep(0.42, 0.52, way);
      vec3 w1 = mix(way1, nway1, night), w2 = mix(way2, nway2, night), slab = mix(w1, w2, st.z * 0.65) * (0.93 + 0.12 * fine); slab = mix(w2 * 0.72, slab, gap); slab *= 1.0 + 0.1 * smoothstep(0.5, 0.0, st.x); col = mix(col, col * 0.74, edge * (1.0 - on)); col = mix(col, slab, on);
      // the roots of the old tree: long grain, moss on their backs
      float bark = smoothstep(0.35, 0.55, -vMat.y + (fine - 0.5) * 0.25); vec3 along = normalize(cross(up, cross(up, vec3(0.0, 1.0, 0.001)))); float grain = n3(vP * 3.4 - along * dot(vP, along) * 3.05), hair = n3(vP * 11.0 - along * dot(vP, along) * 10.0); vec3 wood_ = mix(mix(bark1, bark2, 0.55), bark1 * 1.08, smoothstep(0.2, 0.8, grain * 0.65 + hair * 0.35)) * (0.93 + 0.12 * hair); wood_ = mix(wood_, g2 * 0.92, smoothstep(0.86, 0.97, flat_) * smoothstep(0.5, 0.66, mid) * 0.8); col = mix(col, wood_, bark);
      // steep: rock in layers
      float steep = smoothstep(0.84, 0.72, flat_ + (mid - 0.5) * 0.16) * (1.0 - bark), lay = dot(vP, up) * 2.6 + mid * 1.8; vec3 r1 = mix(mix(rock1, dry2, dry * 0.6), snow2 * 0.9, snow * 0.5), r2 = mix(rock2, dry2 * 0.6, dry * 0.6); r1 = mix(r1, nrock1, night); r2 = mix(r2, nrock2, night);
      vec3 rock = mix(r2, r1, smoothstep(0.25, 0.75, sin(lay) * 0.35 + 0.3 + mid * 0.5)); rock *= 0.86 + 0.25 * fine; float rim = smoothstep(0.62, 0.8, flat_) * steep; col = mix(col, rock, steep); col = mix(col, mix(g2, night2, night) * 1.05, rim * 0.35 * (1.0 - dry) * (1.0 - snow));
      // glowing veins on the night side
      vec3 q = vP * 0.55; float v = abs(n3(q + n3(q * 2.0) * 0.8) - 0.5), some = smoothstep(0.62, 0.78, n3(vP * 0.28 + 40.0)); shine = some * night * (1.0 - on) * (1.0 - steep * 0.6) * smoothstep(0.022, 0.0, v) * (0.55 + 0.45 * sin(t * 1.3 + big * 12.0)); 
      rough_ = mix(0.96, 0.6, snow * 0.6); diffuseColor.rgb = pow(max(col, 0.0), vec3(1.0)) + glint * 0.35;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough_;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix(vec3(0.25, 0.75, 1.0), vec3(0.8, 0.45, 1.0), big) * shine * 0.9; { float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0); totalEmissiveRadiance += diffuseColor.rgb * fr * 0.22; }');
  }; return m;
}
