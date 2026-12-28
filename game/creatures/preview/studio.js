/* Project Wonder — preview/studio.js
   A small photo studio for creatures: soft light, a backdrop in the colour of the element, ink outline, glow and shadow.
   Used by the creature sheets and by the turning 3D view. */
import * as THREE from 'three';
import { FORMS, animate } from '../src/creatures/species.js';
import { sculpt, instance, CREATURE_UNIFORMS } from '../src/creatures/sculpt.js';
import { ELEMENTS } from '../src/creatures/elements.js';

const VS = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export function createStudio(canvas, { shadow = 1024 } = {}) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, alpha: false });
  gl.setPixelRatio(1); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.05, 60);
  const hemi = new THREE.HemisphereLight('#ffffff', '#a898d0', 1.25), key = new THREE.DirectionalLight('#fff0d6', 2.15), back = new THREE.DirectionalLight('#cfe0ff', 0.9);
  key.castShadow = true; key.shadow.mapSize.set(shadow, shadow); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  scene.add(hemi, key, key.target, back, back.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.26, color: '#20123c' })); floor.receiveShadow = true; scene.add(floor);
  let W = 0, H = 0, rt, bl = [];
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  const mk = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  const bright = mk('varying vec2 u; uniform sampler2D t; void main() { vec4 c = texture2D(t, u); vec3 q = max(c.rgb - 0.985, 0.0) * c.a; gl_FragColor = vec4(min(q * 1.1, vec3(1.6)), 1.0); }', { t: { value: null } });
  const blur = mk('varying vec2 u; uniform sampler2D t; uniform vec2 d; void main() { vec3 s = vec3(0.0); float w = 0.0; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.0); s += texture2D(t, u + d * float(i)).rgb * k; w += k; } gl_FragColor = vec4(s / w, 1.0); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
  const comp = mk(`varying vec2 u; uniform sampler2D t, z, b1, b2; uniform vec2 px; uniform vec3 cA, cB; uniform float near, far, bare;
    float lin(float d) { return near * far / (far - d * (far - near)); }
    void main() { vec4 c = texture2D(t, u); vec2 q = u - vec2(0.5, 0.52); float r = length(q);
      vec3 bg = mix(cB, cA, smoothstep(0.05, 0.75, r)); bg = mix(bg, bg * vec3(0.8, 0.76, 0.9), smoothstep(0.36, 0.0, u.y));
      float d0 = lin(texture2D(z, u).x), e = 0.0; for (int i = 0; i < 4; i++) { vec2 o = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0); e = max(e, lin(texture2D(z, u + o * px).x) - d0); }
      vec3 cc = c.rgb / max(c.a, 0.001); cc = mix(cc, 0.7 + (1.0 - exp(-(cc - 0.7) * 1.9)) * 0.29, step(0.7, cc)); vec3 col = mix(bg, cc, c.a); float line = smoothstep(0.05, 0.14, e) * step(0.6, c.a) * 0.62; col = mix(col, col * vec3(0.24, 0.16, 0.32), line);
      col += texture2D(b1, u).rgb * 0.65 + texture2D(b2, u).rgb * 0.8; col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)); gl_FragColor = vec4(col, 1.0); }`,
    { t: { value: null }, z: { value: null }, b1: { value: null }, b2: { value: null }, px: { value: new THREE.Vector2() }, cA: { value: new THREE.Color() }, cB: { value: new THREE.Color() }, near: { value: 0.05 }, far: { value: 60 }, bare: { value: 0 } });
  const pass = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(qs, qc); };
  function size(w, h, ss = 2) {
    if (w * ss === W && h * ss === H) return; W = w * ss; H = h * ss; gl.setSize(w, h, false);
    rt && rt.dispose(); bl.forEach((b) => b.dispose());
    rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 0 }); rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    bl = [4, 4, 12, 12].map((k) => new THREE.WebGLRenderTarget(Math.ceil(W / k), Math.ceil(H / k), { type: THREE.HalfFloatType }));
    cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  let cur = null; const kits = new Map();
  function show(name, kit) {
    if (cur && cur.name === name) return cur;
    if (cur) scene.remove(cur.root);
    const form = FORMS[name], k = kit || kits.get(name) || sculpt(form.build({ ...form.colors }), 0); kits.set(name, k);
    const inst = instance(k), root = new THREE.Group(); root.add(inst.mesh); scene.add(root);
    k.geo.computeBoundingBox(); const bb = k.geo.boundingBox;
    cur = { name, form, kit: k, inst, root, bb, st: { t: 1.3, moving: 0, phase: 0, sleep: 0, happy: 0, lookYaw: 0, lookPitch: 0, blink: 0, eyes: inst.eyes } };
    const el = new THREE.Color((ELEMENTS[form.element] || { color: '#d8cfe8' }).color), hsl = {}; el.getHSL(hsl);
    comp.uniforms.cA.value.setHSL(hsl.h, Math.min(0.62, hsl.s * 0.75 + 0.08), 0.27); comp.uniforms.cB.value.setHSL(hsl.h, Math.min(0.8, hsl.s * 0.85 + 0.1), 0.74);
    return cur;
  }
  function draw(yaw = 0.55, pitch = 0.16, zoom = 1, t = null) {
    const { bb, st, form, inst, root } = cur; if (t !== null) st.t = t; CREATURE_UNIFORMS.uCT.value = st.t; CREATURE_UNIFORMS.uGlow.value = 0.75;
    animate(form, inst.bones, st);
    root.rotation.y = 0;
    const c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3()), dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    // frame the creature by its real outline from this side, not by its box
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), up = new THREE.Vector3().crossVectors(dir, right), P = cur.kit.geo.attributes.position, n = P.count, stepV = Math.max(1, Math.floor(n / 2500)), f = Math.tan(cam.fov * Math.PI / 360) * 0.86;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, dist = 0.2; const q = new THREE.Vector3();
    for (let i = 0; i < n; i += stepV) { q.fromBufferAttribute(P, i).sub(c); const a = q.dot(right), b = q.dot(up); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    c.addScaledVector(right, (x0 + x1) / 2).addScaledVector(up, (y0 + y1) / 2);
    for (let i = 0; i < n; i += stepV) { q.fromBufferAttribute(P, i).sub(c); const d = q.dot(dir); dist = Math.max(dist, d + Math.abs(q.dot(right)) / (f * cam.aspect), d + Math.abs(q.dot(up)) / f); }
    dist = dist / zoom + 0.05;
    cam.position.copy(c).addScaledVector(dir, dist); cam.lookAt(c); cam.near = Math.max(0.05, dist - 12); cam.far = dist + 30; cam.updateProjectionMatrix(); comp.uniforms.near.value = cam.near; comp.uniforms.far.value = cam.far;
    const R = Math.max(s.x, s.y, s.z) * 0.8 + 0.2;
    // the light stays by the camera's left shoulder, so every side is well lit
    key.target.position.copy(c); key.position.set(c.x + Math.sin(yaw - 0.75) * R * 3, c.y + R * 3.4, c.z + Math.cos(yaw - 0.75) * R * 3); back.target.position.copy(c); back.position.set(c.x - Math.sin(yaw - 0.4) * 4, c.y + 2.4, c.z - Math.cos(yaw - 0.4) * 4);
    const S = key.shadow.camera; S.left = S.bottom = -R * 1.5; S.right = S.top = R * 1.5; S.near = 0.1; S.far = R * 9; S.updateProjectionMatrix();
    floor.position.y = Math.min(0, bb.min.y);
    gl.setRenderTarget(rt); gl.setClearColor(0x000000, 0); gl.clear(); gl.render(scene, cam);
    bright.uniforms.t.value = rt.texture; pass(bright, bl[0]);
    const go = (a, b, src, k) => { blur.uniforms.t.value = src.texture; blur.uniforms.d.value.set(k / a.width, 0); pass(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.d.value.set(0, k / a.height); pass(blur, a); };
    go(bl[0], bl[1], bl[0], 1); go(bl[2], bl[3], bl[0], 1);
    const u = comp.uniforms; u.t.value = rt.texture; u.z.value = rt.depthTexture; u.b1.value = bl[0].texture; u.b2.value = bl[2].texture; u.px.value.set(1.6 / W, 1.6 / H); pass(comp, null);
  }
  return { gl, size, show, draw, get cur() { return cur; }, drop(n) { const k = kits.get(n); if (k) { k.geo.dispose(); kits.delete(n); } } };
}
