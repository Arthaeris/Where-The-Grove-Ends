// Careful: atan(0, 0) has no answer. An iPhone makes the ground black then, other machines say 0. Where up is straight up (the valley) that is so everywhere
// HOW THE GROUND LOOKS: painted in the shader, so that edges stay sharp up close. mat = [path, dry land, snow, night]
import * as THREE from 'three';
const NOISE = `
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
// distance to the nearest of many points, and to the border between them: pebbles and paving
vec3 cell(vec3 x) { vec3 i = floor(x), f = fract(x); float a = 9.0, b = 9.0, id = 0.0; for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int l = -1; l <= 1; l++) { vec3 g = vec3(l, j, k), o = vec3(h3(i + g), h3(i + g + 7.3), h3(i + g + 13.1)) * 0.8 + 0.1, r = g + o - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = h3(i + g + 3.7); } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), id); }`;
export function groundMaterial(colors = {}) {
  const c = (k, x) => ({ value: new THREE.Color(colors[k] ?? x) }), U = { t: { value: 0 }, feet: { value: new THREE.Vector3(0, 1e3, 0) }, g1: c('g1', '#5fb944'), g2: c('g2', '#8bd35a'), g3: c('g3', '#3f9a47'), dry1: c('dry1', '#ecc07a'), dry2: c('dry2', '#d99a58'), snow1: c('snow1', '#f4faff'), snow2: c('snow2', '#bcdcf4'), night1: c('night1', '#5b4aa6'), night2: c('night2', '#8f78cf'), night3: c('night3', '#3f94a0'), way1: c('way1', '#f2d9a4'), way2: c('way2', '#d8b276'), nway1: c('nway1', '#c9b8cf'), nway2: c('nway2', '#9c87ad'), rock1: c('rock1', '#a08468'), rock2: c('rock2', '#6e5650'), nrock1: c('nrock1', '#6d6096'), bark1: c('bark1', '#a96f45'), bark2: c('bark2', '#6f442b'), pet1: c('pet1', '#ffb9d3'), pet2: c('pet2', '#f58fb8'), nrock2: c('nrock2', '#40366a') };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0 }); m.userData.u = U;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 up; attribute vec4 mat; varying vec3 vP, vUp, vN; varying vec4 vMat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vUp = up; vN = normal; vMat = mat;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vUp, vN; varying vec4 vMat; uniform float t; uniform vec3 feet, ' + Object.keys(U).filter(k => U[k].value.isColor).join(', ') + ';' + NOISE + ' float shine, rough_;')
      .replace('#include <color_fragment>', `
      vec3 up = normalize(vUp), N = normalize(vN); float flat_ = dot(up, N), big = n3(vP * 0.35), mid = n3(vP * 1.3 + 5.0), fine = n3(vP * 5.5), tiny = n3(vP * 15.0); shine = 0.0; rough_ = 0.95;
      float dry = smoothstep(0.47, 0.53, vMat.y + (mid - 0.5) * 0.35 + (fine - 0.5) * 0.14), snow = smoothstep(0.42, 0.56, vMat.z + (mid - 0.5) * 0.3), night = smoothstep(0.44, 0.56, vMat.w + (mid - 0.5) * 0.2 + (fine - 0.5) * 0.1);
      // grass: broad soft patches, and strokes like blades seen from above
      vec3 grass = mix(g1, g2, smoothstep(0.35, 0.7, big * 0.65 + mid * 0.35)); grass = mix(grass, g3, smoothstep(0.62, 0.8, 1.0 - big) * 0.7); grass *= 0.9 + 0.2 * smoothstep(0.3, 0.7, fine); grass += g2 * 0.12 * smoothstep(0.7, 0.85, tiny);
      vec3 sand = dry1; if (dry > 0.0) { sand = mix(dry1, dry2, smoothstep(0.4, 0.75, big)); float rip = sin(dot(vP, vec3(2.1, 5.3, 3.7)) + mid * 7.0 + big * 9.0); sand = mix(sand, dry1 * 1.07, smoothstep(0.55, 1.0, rip) * 0.5); sand *= 0.95 + 0.1 * tiny; }
      vec3 ice = mix(snow1, snow2, smoothstep(0.45, 0.8, big * 0.6 + mid * 0.4)); float glint = snow > 0.0 ? step(0.994, h3(floor(vP * 30.0))) * snow * 0.6 : 0.0;
      vec3 dusk = night1; if (night > 0.0) { dusk = mix(night1, night2, smoothstep(0.35, 0.7, big * 0.6 + mid * 0.4)); dusk = mix(dusk, night3, smoothstep(0.36, 0.72, n3(vP * 0.34 + 20.0) * 0.7 + mid * 0.2 + fine * 0.1) * 0.85); dusk *= 0.88 + 0.24 * smoothstep(0.3, 0.75, fine); }
      float fall = smoothstep(0.35, 0.75, -vMat.z + (mid - 0.5) * 0.6); if (fall > 0.0) { float leaf = smoothstep(0.42, 0.62, n3(vP * 4.2) * 0.55 + n3(vP * 9.0) * 0.45 + fall * 0.16); grass = mix(grass, mix(pet2, pet1, smoothstep(0.3, 0.7, fine)), fall * leaf * 0.85); }
      vec3 col = mix(grass, sand, dry); col *= 1.0 - 0.16 * smoothstep(0.36, 0.47, vMat.y + (mid - 0.5) * 0.35 + (fine - 0.5) * 0.14) * (1.0 - dry); col = mix(col, ice, snow); col = mix(col, dusk, night);
      // the way: paving stones with grass creeping in at the edge
      float way = vMat.x + (mid - 0.5) * 0.24 + (fine - 0.5) * 0.14; vec3 st = way > 0.5 ? cell(vP * 1.55) : vec3(0.0); float on = smoothstep(0.5, 0.54, way), gap = smoothstep(0.03, 0.14, st.y - st.x), edge = smoothstep(0.42, 0.52, way);
      vec3 w1 = mix(way1, nway1, night), w2 = mix(way2, nway2, night), slab = mix(w1, w2, st.z * 0.65) * (0.93 + 0.12 * fine); slab = mix(w2 * 0.72, slab, gap); slab *= 1.0 + 0.1 * smoothstep(0.5, 0.0, st.x); col = mix(col, col * 0.74, edge * (1.0 - on)); col = mix(col, slab, on);
      // the roots of the old tree: long grain, moss on their backs
      float barkAt = -vMat.y + (fine - 0.5) * 0.16 + (mid - 0.5) * 0.1, bark = smoothstep(0.47, 0.53, barkAt); if (barkAt > 0.3) { // long fibres that follow the root: across it they change fast, along it hardly
      float la = asin(clamp(up.y, -1.0, 1.0)), lo = dot(up.xz, up.xz) < 1e-6 ? 0.0 : atan(up.x, up.z), sw = n3(vP * 0.55) * 1.6; vec2 fb = vec2(lo * 15.0 + sw, la * 5.0); float ridge = n3(vec3(fb.x * 1.7, fb.y * 0.55, 3.0)), hair = n3(vec3(fb.x * 5.0, fb.y * 1.4, 9.0)); vec3 wood_ = bark1 * (0.9 + 0.2 * hair); wood_ = mix(wood_, bark2, smoothstep(0.42, 0.34, ridge) * 0.55); wood_ = mix(wood_, bark1 * 1.2, smoothstep(0.62, 0.7, ridge) * 0.5);
      float moss = smoothstep(0.5, 0.56, n3(vP * 0.8 + 9.0) * 0.75 + fine * 0.25 + (flat_ - 0.9) * 0.6) * smoothstep(0.7, 0.85, flat_); wood_ = mix(wood_, mix(g3, g1, fine), moss * 0.9); col *= 1.0 - 0.3 * smoothstep(0.3, 0.47, barkAt) * (1.0 - bark); col = mix(col, wood_, bark); }
      // steep: rock in layers
      float cliff = flat_ + (mid - 0.5) * 0.13 + (fine - 0.5) * 0.09, steep = smoothstep(0.79, 0.765, cliff) * (1.0 - bark), lay = dot(vP, up) * 2.2 + mid * 1.5; vec3 r1 = mix(mix(rock1, dry2, dry * 0.6), snow2 * 0.9, snow * 0.5), r2 = mix(rock2, dry2 * 0.6, dry * 0.6); r1 = mix(r1, nrock1, night); r2 = mix(r2, nrock2, night);
      if (steep > 0.0) { vec3 fc = cell(vP * 0.8 + up * dot(vP, up) * 0.55 + mid * 0.35); float crack = smoothstep(0.0, 0.07, fc.y - fc.x), band = smoothstep(0.35, 0.65, sin(lay) * 0.5 + 0.5); vec3 rock = mix(r2, r1, 0.42 + 0.34 * band + (fc.z - 0.5) * 0.5) * (0.92 + 0.14 * fine); rock *= mix(0.74, 1.0, crack); rock *= 1.0 - 0.3 * smoothstep(0.66, 0.765, cliff); col = mix(col, rock, steep); }
      else col *= 1.0 + 0.07 * smoothstep(0.86, 0.8, cliff) * (1.0 - on);
      // glowing veins on the night side
      shine = 0.0; if (night > 0.0 && vMat.w > 0.96) { vec3 q = vP * 0.55; float v = abs(n3(q + n3(q * 2.0) * 0.8) - 0.5), some = smoothstep(0.62, 0.78, n3(vP * 0.28 + 40.0)); shine = some * smoothstep(0.96, 1.0, vMat.w) * night * (1.0 - on) * (1.0 - steep * 0.6) * smoothstep(0.022, 0.0, v) * (0.55 + 0.45 * sin(t * 1.3 + big * 12.0)); }
      rough_ = mix(0.96, 0.6, snow * 0.6); diffuseColor.rgb = max(col, 0.0) + glint * 0.35;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough_;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix(vec3(0.25, 0.75, 1.0), vec3(0.8, 0.45, 1.0), big) * shine * 0.9; { float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0); totalEmissiveRadiance += diffuseColor.rgb * fr * 0.22; }');
  }; return m;
}
