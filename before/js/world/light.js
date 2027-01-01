// THE LIGHT OF THE GAME: a clear day, and every thing drawn with a fine line in a deeper tone of its own colour. Chosen from eleven (the others, and how the game looked before, are in the branch special/old-light).
// The realms and stories set their light as they always did. For the moment of drawing it is turned into this one, and then everything is put back
import * as THREE from 'three';
import { kit, LOOK, scale } from './picture.js';
import { film } from '../art/sky.js';
import { haze } from '../art/haze.js';
import { tune } from '../../../game/creatures/src/engine/thrift.js';
import { CREATURE_UNIFORMS as CU } from '../../../game/creatures/src/creatures/sculpt.js';
const { gl, shader, pass, down, upper } = kit, C = (x) => new THREE.Color(x);
// [colour, how much of it, how strong]. in: how strong it is inside a planet
const SUN = { colour: C('#ffe6b4'), k: 0.8, out: 1.5, in: 2.3, low: 0.72 }, AIR = { sky: C('#8fb8ff'), ground: C('#8a80a8'), k: 0.8, out: 0.62, in: 0.55 }, FAR = { colour: C('#6fb0ec'), k: 0.8, from: 22, to: 120, usual: 34 };
const SKY = Object.fromEntries(Object.entries({ top: '#0d48b8', mid: '#2f90ec', low: '#bfe4ff', deep: '#2f86dc', lit: '#ffffff', dim: '#7f9fe4' }).map(([k, v]) => [k, film(C(v))]));
// realms that live from their own sky keep (most of) it
const KEEPS = { ember: 0.15, antinight: 0.3, night: 0.45, anti: 0.6 }, gives = (n) => KEEPS[n] ?? 1;
// ---------- how light falls on things: shade gets a little deeper. Has to be said before the first material is made
for (const k of ['lights_lambert_pars_fragment', 'lights_physical_pars_fragment']) THREE.ShaderChunk[k] = THREE.ShaderChunk[k].replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = dotNL * (0.82 + 0.18 * dotNL) * directLight.color;');
// the edge of a shadow is soft in the same way everywhere, not thrown by dice for every point: in low light that falls apart into dots
{ const C_ = THREE.ShaderChunk, a = 'interleavedGradientNoise( gl_FragCoord.xy ) * PI2'; C_.shadowmap_pars_fragment = C_.shadowmap_pars_fragment.replace(a, '0.6'); }
// what is drawn with a line says so in the picture's fourth value: things and creatures 0.5, sky and clouds 1. Only out in the worlds (they have a haze), not in the little portraits
THREE.ShaderChunk.opaque_fragment += '\n#if defined(OPAQUE) && defined(USE_FOG)\ngl_FragColor.a = 0.5;\n#endif\n';
// ---------- the steps of the picture
// Distances are kept per drawn point. Always ask for the middle of such a point (mid): between two of them it depends on the size of the picture which one answers, and that draws stripes over the ground. A point of a picture half as large lies exactly between four of them (half_): it takes a clear step to one side first, as every graphics chip rounds differently
const EYE = `varying vec2 u; uniform sampler2D z; uniform vec2 one, clip, lens; vec2 mid(vec2 q) { return (floor(q / one) + 0.5) * one; } vec2 half_(vec2 q) { return mid(q + one * 0.25); } float deep(vec2 q) { float d = texture2D(z, q).r; return clip.x * clip.y / (clip.y - d * (clip.y - clip.x)); } vec3 spot(vec2 q) { return vec3((q * 2.0 - 1.0) * lens, -1.0) * deep(q); } float dice(vec2 q) { return fract(52.9829189 * fract(dot(floor(q), vec2(0.06711056, 0.00583715)))); } `;
const base = () => ({ z: { value: null }, one: { value: new THREE.Vector2() }, clip: { value: new THREE.Vector2() }, lens: { value: new THREE.Vector2() } });
// darker where things stand close together
const corners = shader(EYE + `uniform float high; void main() { vec2 m = half_(u); vec3 p = spot(m); float D = -p.z; if (D > 90.0) { gl_FragColor = vec4(1.0); return; }
  vec3 a = spot(m + vec2(one.x, 0.0)) - p, a2 = p - spot(m - vec2(one.x, 0.0)), b = spot(m + vec2(0.0, one.y)) - p, b2 = p - spot(m - vec2(0.0, one.y)); if (abs(a2.z) < abs(a.z)) a = a2; if (abs(b2.z) < abs(b.z)) b = b2; vec3 n = normalize(cross(a, b)); float s = 0.0, r0 = dice(gl_FragCoord.xy) * 6.283;
  for (int i = 0; i < 11; i++) { float k = (float(i) + 0.5) / 11.0, w = r0 + float(i) * 2.4, R = mix(0.25, 1.0, k) * 0.95 * (1.0 + D * 0.03); vec2 o = vec2(cos(w), sin(w)) * k * min(R * high / D, 0.16); o.x *= one.x / one.y; vec2 to = mid(m + o); if (to.x < 0.0 || to.x > 1.0 || to.y < 0.0 || to.y > 1.0) continue; /* outside the picture nothing is known */ vec3 v = spot(to) - p; float q = dot(v, v); s += max(0.0, dot(v, n) - 0.02 - D * 0.0025) / (q + 0.06) * smoothstep(R * R * 5.0, R * R, q); }
  gl_FragColor = vec4(vec3(mix(clamp(1.0 - s / 11.0 * 1.25, 0.0, 1.0), 1.0, smoothstep(50.0, 90.0, D))), 1.0); }`, { ...base(), high: { value: 1 } });
const soft = shader(EYE + `uniform sampler2D t; uniform vec2 step2; void main() { float D = deep(half_(u)), s = 0.0, w = 0.0; if (D > 90.0) { gl_FragColor = vec4(1.0); return; } for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec2 q = u + (vec2(float(x), float(y)) + 0.5) * step2; float k = exp(-abs(deep(half_(q)) - D) * 6.0 / (1.0 + D * 0.12)) + 1e-4; s += texture2D(t, q).r * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.0); }`, { ...base(), t: { value: null }, step2: { value: new THREE.Vector2() } });
// the light that comes past the edges of things, from where the sun stands
const ray = shader(EYE + `uniform sampler2D t; uniform vec3 sun; void main() { vec2 q = u, s = (sun.xy - u) / 26.0 * 0.92; float g = 0.0, w = 1.0, W = 0.0; for (int i = 0; i < 26; i++) { if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { float open = step(0.99998, texture2D(z, q).r); vec3 c = texture2D(t, q).rgb; float near = exp(-length((q - sun.xy) * vec2(one.y / one.x, 1.0)) * 2.6); g += open * w * (0.12 + near) * min(1.4, max(c.r, c.g)); } W += w; w *= 0.965; q += s; } gl_FragColor = vec4(vec3(g / W * sun.z), 1.0); }`, { ...base(), t: { value: null }, sun: { value: new THREE.Vector3() } });
// the lines: where the distance jumps. One divided by the distance changes evenly over every flat thing, however low one looks along it, so only real edges stand out. In a picture of their own they stay smooth when the phone draws fewer points
const lines = shader(EYE + `uniform sampler2D t; uniform float wide;
  // the farther of two neighbours: what is thinned out dot by dot before the eye gets no line around each dot
  float near1(vec2 q) { return 1.0 / max(deep(q), deep(q + vec2(one.x, 0.0))); }
  void main() { vec2 m = mid(u); float D = deep(m), w = max(1.0, floor(wide * mix(1.25, 0.8, smoothstep(6.0, 40.0, D)) + 0.5)); vec2 o = one * w; float who = min(min(min(texture2D(t, m).a, texture2D(t, m + o).a), min(texture2D(t, m - o).a, texture2D(t, m + vec2(o.x, -o.y)).a)), texture2D(t, m + vec2(-o.x, o.y)).a); if (who > 0.85) { gl_FragColor = vec4(0.0); return; }
    float M = near1(m), a = near1(m + vec2(o.x, 0.0)), b = near1(m - vec2(o.x, 0.0)), e = near1(m + vec2(0.0, o.y)), f = near1(m - vec2(0.0, o.y)), g = near1(m + o), h = near1(m - o), i = near1(m + vec2(o.x, -o.y)), j = near1(m + vec2(-o.x, o.y));
    float top = max(max(max(a, b), max(e, f)), max(max(g, h), max(max(i, j), M))), q = 1.0 / top, jump = max(max(abs(a + b - 2.0 * M), abs(e + f - 2.0 * M)), max(abs(g + h - 2.0 * M), abs(i + j - 2.0 * M))) * q * q;
    gl_FragColor = vec4(smoothstep(0.05, 0.12, jump / (q * (0.35 + q * 0.022) + 0.2)) * (1.0 - smoothstep(38.0, 90.0, q)) * (1.0 - smoothstep(0.6, 0.85, who))); }`, { ...base(), t: { value: null }, wide: { value: 1 } });
// between two steps of a ray there would be stripes: this goes the length of one step again, in small steps. Together they are as good as 156 steps
const ray2 = shader('varying vec2 u; uniform sampler2D t; uniform vec3 sun; void main() { vec2 s = (sun.xy - u) / 26.0 * 0.92; float g = 0.0; for (int i = 0; i < 6; i++) g += texture2D(t, u + s * (float(i) / 6.0)).r; gl_FragColor = vec4(vec3(g / 6.0), 1.0); }', { t: { value: null }, sun: ray.uniforms.sun });
const last = shader(EYE + kit.WHOLE + `uniform sampler2D t, b, aoT, rayT, lineT, uH; uniform mat4 world; uniform vec3 me, up, sunW, sunC, tint; uniform float glow, rays, wide, dark, time, night, thick, enlarge; uniform vec4 ring;
  // a picture with fewer points than the screen is enlarged along soft curves, which keeps edges clear (Catmull-Rom)
  vec3 clear(vec2 q) { vec2 p = q / one - 0.5, i = floor(p), f = p - i, a = f * (-0.5 + f * (1.0 - 0.5 * f)), b1 = 1.0 + f * f * (-2.5 + 1.5 * f), c1 = f * (0.5 + f * (2.0 - 1.5 * f)), d = f * f * (-0.5 + 0.5 * f), m = b1 + c1; vec2 A = (i - 0.5) * one, M = (i + 0.5 + c1 / m) * one, Z = (i + 2.5) * one; vec3 o = texture2D(t, M).rgb, s = o * m.x * m.y + texture2D(t, vec2(A.x, M.y)).rgb * a.x * m.y + texture2D(t, vec2(Z.x, M.y)).rgb * d.x * m.y + texture2D(t, vec2(M.x, A.y)).rgb * m.x * a.y + texture2D(t, vec2(M.x, Z.y)).rgb * m.x * d.y; s /= m.x * m.y + (a.x + d.x) * m.y + m.x * (a.y + d.y); return max(s, o * 0.5); }
  vec3 film(vec3 x) { x *= 1.02; return (x * (2.3 * x + 0.12)) / (x * (2.05 * x + 0.62) + 0.13); }
  void main() { vec4 T = texture2D(t, u); vec3 c = T.rgb; if (enlarge > 0.5) { c = clear(u); } if (!whole(c)) { c = vec3(0.0); float n = 0.0; for (int i = 0; i < 9; i++) { vec3 s = texture2D(t, u + (vec2(float(i % 3), float(i / 3)) - 1.0) * one * 1.5).rgb; if (whole(s)) { c += s; n += 1.0; } } c /= max(n, 1.0); }
    vec2 m = mid(u); float raw = texture2D(z, m).r, open = step(0.99998, raw), D = deep(m), thing = 1.0 - smoothstep(0.6, 0.95, T.a); vec3 P = (world * vec4(vec3((u * 2.0 - 1.0) * lens, -1.0) * D, 1.0)).xyz, R = normalize(P - world[3].xyz);
    // finer edges near by
    if (thing > 0.0 && D < 60.0) { vec3 n = texture2D(t, u + vec2(one.x, 0.0)).rgb + texture2D(t, u - vec2(one.x, 0.0)).rgb + texture2D(t, u + vec2(0.0, one.y)).rgb + texture2D(t, u - vec2(0.0, one.y)).rgb, e = clamp(c - n * 0.25, -0.12, 0.12); if (whole(e)) c = max(c + e * 0.5 * (1.0 - smoothstep(20.0, 60.0, D)) * thing, 0.0); }
    { float a = pow(texture2D(aoT, u).r, 1.2), l = max(c.r, max(c.g, c.b)); a = mix(1.0, a, thing * (1.0 - open) * (1.0 - smoothstep(0.9, 1.8, l))); c *= mix(vec3(0.24, 0.17, 0.34) + 0.18 * c, vec3(1.0), a); }
    // shadows of clouds drift over the land
    if (open < 0.5 && night < 1.0) { vec3 q = P - sunW * dot(P, sunW); vec2 w = vec2(dot(q, normalize(cross(sunW, vec3(0.31, 0.2, 0.93)))), dot(q, normalize(cross(sunW, vec3(0.93, 0.2, -0.31))))) * 0.011 + time * 0.0016; float s = smoothstep(0.47, 0.62, texture2D(uH, w, 2.0).r); c *= mix(vec3(1.0), vec3(0.55, 0.622, 0.753), s * (1.0 - night) * smoothstep(4.0, 12.0, distance(P, me))); }
    // the lines: a deeper tone of the thing's own colour
    c = mix(c, c * c * 0.45 + c * vec3(0.2, 0.17, 0.26), dot(vec4(texture2D(lineT, u + one * 0.5).r, texture2D(lineT, u - one * 0.5).r, texture2D(lineT, u + vec2(one.x, -one.y) * 0.5).r, texture2D(lineT, u + vec2(-one.x, one.y) * 0.5).r), vec4(0.25)) * 0.95);
    // blue haze over what is far, warm towards the sun, and the light past the edges
    float toSun = max(dot(R, sunW), 0.0); if (open < 0.5) { float m = (1.0 - exp(-min(D, 160.0) * 0.022)) * exp(-max(dot(P - me, up) + 1.0, 0.0) * 0.16) * 0.2 * (0.75 + 0.5 * texture2D(uH, P.xz * 0.02 + time * 0.004).r); vec3 mc = mix(${(() => { const m = C('#b4dcf8'); return `vec3(${[m.r, m.g, m.b].map((x) => x.toFixed(3))})`; })()}, sunC, 0.55 * pow(toSun, 6.0)) * mix(1.0, 0.55, night); c = mix(c, mc, thick * clamp(m * (1.0 + 0.9 * pow(toSun, 5.0)), 0.0, 0.85)); }
    if (rays > 0.0) c += sunC * texture2D(rayT, u).r * 0.55; c += texture2D(b, u).rgb * glow; c *= tint * 0.99 * mix(vec3(1.0), vec3(1.04, 1.1, 1.06), night);
    // the colours
    c = film(max(c, 0.0)); float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, 1.2); c *= mix(vec3(0.94, 0.99, 1.07), vec3(1.03, 1.01, 0.96), smoothstep(0.04, 0.6, l)); c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.51); vec2 q = u - 0.5; q.x *= wide; c *= 1.0 - 0.22 * smoothstep(0.4, 1.2, length(q));
    vec2 r = (u - ring.xy) * vec2(wide, 1.0); c *= smoothstep(ring.z, ring.z - 0.012, length(r)); c *= 1.0 - dark; float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5) - 0.5; gl_FragColor = vec4(c + n / 255.0, 1.0); }`,
{ ...base(), t: { value: null }, b: { value: null }, aoT: { value: null }, rayT: { value: null }, lineT: { value: null }, enlarge: { value: 0 }, uH: { value: haze() }, world: { value: new THREE.Matrix4() }, me: { value: new THREE.Vector3() }, up: { value: new THREE.Vector3(0, 1, 0) }, sunW: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: C('#fff') }, glow: { value: 0.45 }, rays: { value: 1 }, wide: { value: 1 }, dark: { value: 0 }, time: { value: 0 }, night: { value: 0 }, thick: { value: 1 }, tint: { value: LOOK.tint }, ring: { value: LOOK.ring } });
// ---------- drawing
const A = new THREE.Vector3(), B = new THREE.Vector3(), E = new THREE.Vector3(), S = new THREE.Vector3(), HALF = { type: THREE.HalfFloatType, depthBuffer: false };
let rt = null, all = [], W = 0, H = 0, D, UP, half, half2, rays, rays2, inked, shone = false;
const make = (a, b) => { const x = new THREE.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), HALF); all.push(x); return x; };
// lets go of all large pictures. The next draw makes them again
LOOK.rest = () => { rt?.depthTexture?.dispose(); rt?.dispose(); rt = null; all.forEach((x) => x.dispose()); all = []; W = H = 0; };
// turns the light of the realm into this one. Gives back what puts it right again
function shine(w, night) {
  const sun = w.sun, hemi = w.hemi, fog = w.scene.fog, U = w.sky.U, undo = [], keep = (o, k) => { const v = o[k]; if (v?.clone) { const c = v.clone(); undo.push(() => v.copy(c)); } else undo.push(() => { o[k] = v; }); };
  for (const [o, k] of [[sun, 'color'], [sun, 'intensity'], [sun, 'position'], [sun.shadow, 'radius'], [hemi, 'color'], [hemi, 'groundColor'], [hemi, 'intensity'], [fog, 'color'], [fog, 'near'], [fog, 'far'], [U.size, 'value']]) keep(o, k); for (const c in SKY) keep(U[c], 'value');
  const own = gives(w.sky.a) + (gives(w.sky.b) - gives(w.sky.a)) * w.sky.k, k = 1 - night * 0.45, usual = fog.near === FAR.usual; for (const c in SKY) U[c].value.lerp(SKY[c], 0.92 * own); U.size.value *= 1.3;
  sun.color.lerp(SUN.colour, SUN.k * k); sun.intensity *= night > 0.5 ? SUN.in : SUN.out; sun.shadow.radius *= 0.6; hemi.color.lerp(AIR.sky, AIR.k * k); hemi.groundColor.lerp(AIR.ground, AIR.k * k); hemi.intensity *= night > 0.5 ? AIR.in : AIR.out;
  last.uniforms.thick.value = usual ? 1 : 0; /* pictures from far away have no haze */ fog.color.lerp(FAR.colour, FAR.k * (1 - night * 0.8) * own); if (usual) { fog.near = FAR.from; fog.far = FAR.to; }
  // light comes from where one sees the sun, but never from too low
  const up = w.m.up; A.copy(sun.position).sub(sun.target.position); const far = A.length(); B.copy(w.sky.local).applyQuaternion(w.sky.frame); B.addScaledVector(up, -B.dot(up)); if (B.lengthSq() > 1e-4) { B.normalize().addScaledVector(up, SUN.low).normalize().multiplyScalar(far).lerp(A, night * 0.85).setLength(far); sun.position.copy(sun.target.position).add(B); }
  S.copy(sun.position).sub(sun.target.position).normalize(); B.copy(U.uSun.value).applyQuaternion(w.sky.frame); last.uniforms.up.value.copy(up); last.uniforms.me.value.copy(w.focus && w.eyeBy ? w.focus : w.m.p); return undo;
}
LOOK.paint = (scene, eye, cw, ch, t) => {
  const w = window.world, here = w && scene === w.scene, night = here ? w.inside ?? 0 : 0; if (gl.domElement.width !== cw || gl.domElement.height !== ch) gl.setSize(cw, ch, false); const a = Math.round(cw * scale), b = Math.round(ch * scale);
  if (a !== W || b !== H || !rt) { LOOK.rest(); W = a; H = b; rt = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(a, b, THREE.UnsignedIntType) }); D = []; UP = []; let p = a, q = b; for (let i = 0; i < 5; i++) { p >>= 1; q >>= 1; D.push(make(p, q)); if (i < 4) UP.push(make(p, q)); } half = make(a >> 1, b >> 1); half2 = make(a >> 1, b >> 1); rays = make(a >> 2, b >> 2); rays2 = make(a >> 2, b >> 2); inked = new THREE.WebGLRenderTarget(a, b, { depthBuffer: false }); all.push(inked); }
  if (Math.abs(eye.aspect - cw / ch) > 1e-4 || eye.told !== eye.fov) { eye.aspect = cw / ch; eye.told = eye.fov; eye.updateProjectionMatrix(); }
  S.set(0.3, 0.8, 0.4).normalize(); const undo = here ? shine(w, night) : [], v = last.uniforms;
  try {
    CU.uGlow.value = 0.85; CU.uCT.value = t; tune(eye, ch * 1.6); /* creatures are always as fine as the screen can show, also when fewer points are drawn */ gl.setRenderTarget(rt); gl.setClearColor(0x000000, 1); gl.clear(); gl.render(scene, eye); if (here) v.sunC.value.copy(w.sun.color); else v.sunC.value.copy(SUN.colour); v.sunW.value.copy(night < 0.5 && here ? B : S);
  } finally { for (const f of undo.reverse()) f(); }
  const say = (m) => { const u = m.uniforms; u.z.value = rt.depthTexture; u.lens.value.set(1 / eye.projectionMatrix.elements[0], 1 / eye.projectionMatrix.elements[5]); u.clip.value.set(eye.near, eye.far); u.one.value.set(1 / a, 1 / b); return u; };
  say(corners).high.value = 0.5 * eye.projectionMatrix.elements[5]; pass(corners, half); say(soft).t.value = half.texture; soft.uniforms.step2.value.set(1 / half.width, 1 / half.height); pass(soft, half2);
  { const u = say(lines); u.t.value = rt.texture; u.wide.value = Math.min(2.2, Math.max(0.75, b / 500)) * 1.35; pass(lines, inked); }
  // with the sun behind one there are no such rays (but the first time they are drawn anyway, so that the phone has them ready)
  let bright = 0; if (here) { E.copy(B).transformDirection(eye.matrixWorldInverse); const front = Math.max(0, -E.z); E.applyMatrix4(eye.projectionMatrix); bright = Math.min(1, front * 1.8) * (1 - night * 0.5) * Math.max(0, 1 - Math.max(0, Math.hypot(E.x, E.y) - 1.3) * 0.7); } if (bright > 0.01 || !shone) { shone = true; const u = say(ray); u.sun.value.set(E.x * 0.5 + 0.5, E.y * 0.5 + 0.5, bright); u.t.value = rt.texture; pass(ray, rays); ray2.uniforms.t.value = rays.texture; pass(ray2, rays2); }
  let from = rt; D.forEach((to, i) => { down.uniforms.t.value = from.texture; down.uniforms.d.value.set(0.5 / from.width, 0.5 / from.height); down.uniforms.first.value = i ? 0 : 1; pass(down, to); from = to; }); for (let i = 3; i >= 0; i--) { const to = UP[i]; upper.uniforms.t.value = from.texture; upper.uniforms.s.value = D[i].texture; upper.uniforms.d.value.set(1 / from.width, 1 / from.height); pass(upper, to); from = to; }
  say(last); v.lineT.value = inked.texture; v.enlarge.value = a < cw ? 1 : 0; v.t.value = rt.texture; v.b.value = from.texture; v.aoT.value = half2.texture; v.rayT.value = rays2.texture; v.rays.value = bright > 0.01 ? 1 : 0; v.world.value.copy(eye.matrixWorld); v.glow.value = 0.45 * (LOOK.glow / 0.55); v.wide.value = cw / ch; v.dark.value = LOOK.dark; v.time.value = t; v.night.value = night; pass(last, null);
};
