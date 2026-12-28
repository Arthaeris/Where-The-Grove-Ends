// THE BUILDING KIT: the shapes of ../game/js/places.js, opened up so that a level can be put together freely. Made from that file
// THE PLACES: one for each element. Everything is put together from simple shapes with one color each.
// sky: color above and at the horizon. ground, stand, edge: colors. props: what stands around, as [name, how many, from how near, how far, size]
import * as THREE from 'three';

export const PLACES = {
  wonder: { sky: ['#6fb7ff', '#ffd6ee'], ground: '#f3a9d4', stand: '#fff4fb', edge: '#c86ad0', bounce: '#e0a0d8', props: [['rainbow', 1, 9, 9, 1], ['lolly', 7, 4.5, 11, 1], ['star', 7, 5, 11, 1], ['bush', 6, 4, 9, 0.8, ['#ff9ccb', '#b9a0ff']]] },
  nature: { sky: ['#6cc4f0', '#e2f6cf'], ground: '#79bf5f', stand: '#d6a86c', edge: '#7a5233', bounce: '#9cc07a', props: [['tree', 11, 4.6, 12, 1], ['bush', 9, 3.8, 9, 0.8, ['#4f9f52', '#6cbf5e']], ['flower', 16, 2.4, 6, 1]] },
  fire: { sky: ['#33101f', '#ff8a45'], ground: '#5a3236', stand: '#6d4c4c', edge: '#2d1a20', light: '#ffd9c0', bounce: '#c2543a', sun: '#ffc890', dim: 1.15, props: [['volcano', 3, 9, 13, 1], ['lava', 6, 3.2, 8, 1], ['rock', 10, 3.6, 10, 1, ['#4a3036', '#6a4648']]] },
  water: { sky: ['#3fa4e6', '#d8f5fb'], ground: '#4db4de', stand: '#f3dca4', edge: '#c79d5c', bounce: '#7cc8e8', props: [['isle', 6, 5, 11, 1], ['rock', 6, 3.6, 9, 0.8, ['#7d98a8', '#a4bcc6']], ['ripple', 9, 2.6, 8, 1]] },
  earth: { sky: ['#f2b06c', '#fdeccb'], ground: '#d8a066', stand: '#b98256', edge: '#7a4c2e', bounce: '#c99a66', props: [['mesa', 6, 8, 13, 1], ['cactus', 7, 4, 10, 1], ['rock', 9, 3.4, 9, 1, ['#a8744a', '#c08a5a']]] },
  air: { sky: ['#4aa2ee', '#eefaff'], ground: '#f2faff', stand: '#ffffff', edge: '#a9cdea', bounce: '#a8c8e4', dim: 0.98, props: [['cloud', 13, 3.8, 11, 1], ['float', 4, 6.5, 11, 1]] },
  spark: { sky: ['#332c66', '#f9cf5c'], ground: '#75639a', stand: '#574d85', edge: '#2e2755', light: '#ffefc8', bounce: '#8a70b8', props: [['pylon', 8, 4.6, 11, 1], ['rock', 8, 3.4, 9, 0.9, ['#4d4378', '#635793']]] },
  frost: { sky: ['#69a8e6', '#f1f9ff'], ground: '#e9f4fc', stand: '#cbe6f7', edge: '#7fb0d4', bounce: '#a4c4e2', dim: 1.02, props: [['pine', 10, 4.8, 12, 1], ['spike', 9, 3.6, 9, 1, ['#a8d8f6', '#d8f0ff']]] },
  light: { sky: ['#ffc95e', '#fff7da'], ground: '#efd384', stand: '#fff5d6', edge: '#c69a44', bounce: '#eccb80', props: [['column', 8, 4.6, 10, 1], ['bush', 8, 3.8, 9, 0.7, ['#f7c85a', '#ffe08c']], ['flower', 12, 2.4, 6, 1]] },
  dusk: { sky: ['#140f3c', '#8a68cf'], ground: '#463a80', stand: '#6a5ca8', edge: '#241c52', light: '#d8ccff', bounce: '#6a58b0', sun: '#e6dcff', dim: 1.1, props: [['moon', 1, 14, 14, 1], ['lantern', 8, 4.4, 10, 1], ['rock', 6, 3.6, 9, 0.8, ['#3a3070', '#54488e']], ['sparkle', 22, 8, 16, 1]] },
  crystal: { sky: ['#4a2d8c', '#f2ccff'], ground: '#a27cd8', stand: '#d9c0f6', edge: '#6b45a8', bounce: '#b48ae6', props: [['spike', 17, 3.8, 11, 1.25, ['#d49cff', '#9ad8ff', '#ff9ed8']], ['rock', 5, 3.6, 8, 0.7, ['#7a58b4', '#8d6ac8']]] },
  spore: { sky: ['#173f42', '#bfe0a4'], ground: '#477a66', stand: '#e2614a', edge: '#8a2f2a', bounce: '#6aa088', props: [['mushroom', 11, 4, 11, 1], ['bush', 6, 3.8, 9, 0.7, ['#5f9a78', '#87b886']], ['sparkle', 14, 3, 9, 0.6]] },
  dream: { sky: ['#5b50bc', '#ffd4ec'], ground: '#bba8f0', stand: '#f3e9ff', edge: '#8f78d6', bounce: '#c0a8ee', props: [['moon', 1, 14, 14, 1], ['cloud', 9, 4, 11, 0.9], ['star', 8, 5, 11, 1], ['sparkle', 14, 6, 13, 1]] },
  echo: { sky: ['#17696a', '#cdf3dd'], ground: '#54b39a', stand: '#f0dfb4', edge: '#a8783c', bounce: '#7cc8b0', props: [['pipes', 6, 5.2, 11, 1], ['note', 7, 4, 9, 1], ['bush', 6, 3.8, 9, 0.7, ['#3f9a84', '#6cc4a4']]] },
};

const ramp = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 172, 226, 255]), 4, 1, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
const solid = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }), shine = new THREE.MeshBasicMaterial({ vertexColors: true });
const G = { ball: new THREE.IcosahedronGeometry(1, 2), stone: new THREE.IcosahedronGeometry(1, 0), cone: new THREE.ConeGeometry(1, 1, 14).translate(0, 0.5, 0), tube: new THREE.CylinderGeometry(1, 1, 1, 14).translate(0, 0.5, 0), gem: new THREE.CylinderGeometry(0.72, 1, 1, 6).translate(0, 0.5, 0), tip: new THREE.ConeGeometry(0.72, 0.5, 6).translate(0, 0.25, 0), disc: new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), ring: new THREE.RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2), arc: new THREE.TorusGeometry(1, 0.035, 6, 40, Math.PI), box: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0) };
const starGeo = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.45 : 1, a = i * Math.PI / 5 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: false }).translate(0, 0, -0.12); })(); G.star = starGeo;

export function buildPlace(name, me, foe, room = 0, custom = null) {
  const P = PLACES[name], out = new THREE.Group(), lists = { solid: [], shine: [] }, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), base = new THREE.Matrix4(), col = new THREE.Color();
  // the same place looks the same each time
  let seed = [...name].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7 + room * 7919); const rnd = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, of = l => l[Math.floor(rnd() * l.length)];
  const add = (g, color, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, glow = 0) => { m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)); lists[glow ? 'shine' : 'solid'].push([G[g], base.clone().multiply(m), col.set(color).multiplyScalar(glow || 1).toArray()]); };
  const MAKE = {
    tree: () => { const h = 1.1 + rnd() * 0.8, c = of(['#4a9a4e', '#5cae56', '#3d8a4c']); add('tube', '#7a5233', 0, 0, 0, 0.13, h, 0.13); add('ball', c, 0, h + 0.35, 0, 0.75, 0.7, 0.75); add('ball', c, 0.42, h + 0.05, 0.1, 0.48); add('ball', '#77c866', -0.3, h + 0.62, 0.2, 0.42); },
    pine: () => { const h = 1 + rnd() * 0.5; add('tube', '#6b5044', 0, 0, 0, 0.11, 0.5, 0.11); [0, 1, 2].forEach(i => { add('cone', '#4f8f92', 0, 0.35 + i * 0.5 * h, 0, 0.78 - i * 0.2, 0.85, 0.78 - i * 0.2); add('cone', '#ffffff', 0, 0.62 + i * 0.5 * h, 0, 0.5 - i * 0.13, 0.6, 0.5 - i * 0.13); }); },
    bush: c => { const a = of(c); add('ball', a, 0, 0.24, 0, 0.42, 0.34, 0.42); add('ball', of(c), 0.36, 0.16, 0.1, 0.28, 0.24, 0.28); add('ball', a, -0.34, 0.15, 0.06, 0.26, 0.22, 0.26); },
    flower: () => { const c = of(['#ffffff', '#ff9ccb', '#ffd95a', '#b9a0ff']); add('tube', '#4f9f52', 0, 0, 0, 0.018, 0.2, 0.018); for (let i = 0; i < 5; i++) add('ball', c, Math.cos(i * 1.256) * 0.06, 0.22, Math.sin(i * 1.256) * 0.06, 0.045, 0.03, 0.045); add('ball', '#ffc23a', 0, 0.235, 0, 0.04); },
    rock: c => { const r = 0.25 + rnd() * 0.4; add('stone', of(c), 0, r * 0.4, 0, r, r * 0.8, r, rnd(), rnd() * 6); add('stone', of(c), r * 1.05, r * 0.2, 0.1, r * 0.5, r * 0.45, r * 0.5, rnd(), rnd() * 6); },
    volcano: () => { const h = 3 + rnd() * 2; add('cone', '#4a2a34', 0, 0, 0, h * 0.95, h, h * 0.95); add('tube', '#ff8a3a', 0, h * 0.74, 0, h * 0.25, h * 0.03, h * 0.25, 0, 0, 0, 1.6); add('cone', '#ff6a2a', 0, h * 0.42, h * 0.52, h * 0.05, h * 0.36, h * 0.03, -0.72, 0, 0, 1.4); },
    lava: () => { const r = 0.35 + rnd() * 0.5; add('disc', '#2c161c', 0, 0.012, 0, r * 1.22, 1, r); add('disc', '#ff7a2a', 0, 0.02, 0, r, 1, r * 0.8, 0, 0, 0, 1.5); add('disc', '#ffd05a', r * 0.15, 0.026, 0, r * 0.5, 1, r * 0.35, 0, 0, 0, 1.4); },
    isle: () => { add('ball', '#f3dca4', 0, -0.12, 0, 1.1, 0.34, 0.9); const b = rnd() * 0.5 - 0.25; for (let i = 0; i < 5; i++) add('tube', '#a87646', b * i * i * 0.08, 0.15 + i * 0.32, 0, 0.09, 0.36, 0.09, 0, 0, -b * i * 0.25); const x = b * 1.6; for (let i = 0; i < 6; i++) { const a = i * 1.047; add('ball', i % 2 ? '#3f9f58' : '#58b866', x + Math.cos(a) * 0.42, 1.72, Math.sin(a) * 0.42, 0.5, 0.06, 0.16, 0, -a, -0.35); } },
    ripple: () => { const r = 0.3 + rnd() * 0.4; add('ring', '#d8f4fc', 0, 0.015, 0, r, 1, r * 0.55); },
    mesa: () => { const h = 1.6 + rnd() * 1.8, r = 1 + rnd() * 0.9; add('tube', '#b8713f', 0, 0, 0, r, h, r * 0.8); add('tube', '#d98e52', 0, h * 0.35, 0, r * 1.02, h * 0.16, r * 0.82); add('tube', '#e6a564', 0, h, 0, r * 0.98, 0.16, r * 0.78); },
    cactus: () => { const h = 0.8 + rnd() * 0.5; add('tube', '#5a9a5a', 0, 0, 0, 0.17, h, 0.17); add('ball', '#5a9a5a', 0, h, 0, 0.17); for (const s of [-1, 1]) { add('tube', '#5a9a5a', s * 0.3, h * 0.42, 0, 0.1, 0.36, 0.1); add('ball', '#5a9a5a', s * 0.3, h * 0.42 + 0.36, 0, 0.1); add('ball', '#5a9a5a', s * 0.2, h * 0.42, 0, 0.18, 0.1, 0.1); } add('ball', '#ff8fb0', 0, h + 0.17, 0, 0.08); },
    cloud: () => { const y = rnd() * 0.3; [[0, 0.3, 0.62], [0.6, 0.2, 0.42], [-0.58, 0.18, 0.44], [0.25, 0.55, 0.4], [-0.3, 0.5, 0.36]].forEach(([x, v, r]) => add('ball', '#ffffff', x, v + y, 0, r, r * 0.82, r)); },
    float: () => { const y = 2 + rnd() * 1.6; add('cone', '#b08a66', 0, y, 0, 0.9, -1.1, 0.9); add('tube', '#86c96a', 0, y, 0, 0.94, 0.12, 0.94); add('ball', '#4f9f52', 0.1, y + 0.55, 0, 0.42); add('tube', '#7a5233', 0.1, y, 0, 0.06, 0.4, 0.06); },
    pylon: () => { const h = 1.4 + rnd() * 1.1; add('gem', '#4a4170', 0, 0, 0, 0.3, h, 0.3); [0.45, 0.7].forEach(k => add('tube', '#ffce3a', 0, h * k, 0, 0.36, 0.07, 0.36)); add('ball', '#ffe680', 0, h + 0.24, 0, 0.22, 0.22, 0.22, 0, 0, 0, 1.6); },
    spike: c => { for (let i = 0; i < 4; i++) { const h = (0.6 + rnd() * 1.1) * (i ? 0.6 : 1), r = 0.17 * (i ? 0.8 : 1.1), x = i ? (rnd() - 0.5) * 0.8 : 0, z = i ? (rnd() - 0.5) * 0.5 : 0, k = i ? (rnd() - 0.5) * 0.7 : 0, a = of(c); add('gem', a, x, 0, z, r, h, r, 0, 0, k); add('tip', a, x - Math.sin(k) * h, Math.cos(k) * h, z, r, h * 0.42, r, 0, 0, k); } },
    column: () => { const h = rnd() < 0.35 ? 0.7 + rnd() * 0.4 : 1.7 + rnd() * 0.5; add('box', '#f6e3b0', 0, 0, 0, 0.72, 0.14, 0.72); add('tube', '#fff7de', 0, 0.14, 0, 0.24, h, 0.24); if (h > 1.4) { add('box', '#f6e3b0', 0, 0.14 + h, 0, 0.66, 0.16, 0.66); add('ball', '#ffe27a', 0, h + 0.55, 0, 0.2, 0.2, 0.2, 0, 0, 0, 1.5); } },
    lantern: () => { const h = 1.3 + rnd() * 0.5; add('tube', '#241c4c', 0, 0, 0, 0.09, h, 0.09); for (const s of [-1, 1]) { add('tube', '#241c4c', 0, h * 0.8, 0, 0.05, 0.62, 0.05, 0, 0, -s * 0.9); add('tube', '#241c4c', 0, h, 0, 0.04, 0.5, 0.04, 0, 0, s * 0.4); add('ball', '#ffc766', s * 0.48, h * 0.8 + 0.12, 0, 0.13, 0.17, 0.13, 0, 0, 0, 1.6); } },
    moon: () => { add('ball', '#fff2c4', 1.5, 7.4, 0, 1.15, 1.15, 0.2, 0, 0, 0, 1.15); },
    sparkle: () => { add('ball', '#ffffff', 0, 1.6 + rnd() * 6, 0, 0.035, 0.035, 0.035, 0, 0, 0, 1.4); },
    mushroom: () => { const h = 0.7 + rnd() * 1.1, r = 0.55 + rnd() * 0.45, c = of(['#d9523f', '#e88a3f', '#8f6ac0']); add('tube', '#f4e8d2', 0, 0, 0, r * 0.26, h, r * 0.26); add('ball', c, 0, h, 0, r, r * 0.58, r); add('ball', '#f4e8d2', 0, h - r * 0.06, 0, r * 0.93, r * 0.2, r * 0.93); for (let i = 0; i < 5; i++) { const a = i * 1.256 + 0.5; add('ball', '#fff6e4', Math.cos(a) * r * 0.62, h + r * 0.42, Math.sin(a) * r * 0.62, r * 0.13, r * 0.09, r * 0.13); } add('ball', '#fff6e4', 0, h + r * 0.55, 0, r * 0.16, r * 0.08, r * 0.16); },
    star: () => { const y = 0.9 + rnd() * 2.6; add('star', of(['#ffe27a', '#fff3b8', '#ffb6dc']), 0, y, 0, 0.28, 0.28, 0.28, 0, -0.2, rnd() * 0.6 - 0.3, 1.15); },
    lolly: () => { const h = 1 + rnd() * 0.7, c = of(['#ff7fb4', '#8fd0ff', '#ffd35a', '#a98bff']); add('tube', '#ffffff', 0, 0, 0, 0.07, h, 0.07); add('ball', c, 0, h + 0.4, 0, 0.55, 0.55, 0.3); add('ball', '#ffffff', 0, h + 0.4, 0.12, 0.36, 0.36, 0.24); add('ball', c, 0, h + 0.4, 0.2, 0.2, 0.2, 0.2); },
    rainbow: () => { ['#ff7f8e', '#ffb35a', '#ffe46a', '#86d98a', '#7fbcff', '#b698ff'].forEach((c, i) => add('arc', c, 0.6, -0.4, 0, 6.2 - i * 0.42, 6.2 - i * 0.42, 6)); },
    pipes: () => { const n = 4; for (let i = 0; i < n; i++) { const h = 1 + i * 0.36 + rnd() * 0.15; add('tube', i % 2 ? '#e0b45a' : '#f2cf7e', (i - 1.5) * 0.33, 0, 0, 0.15, h, 0.15); add('tube', '#8a5a2a', (i - 1.5) * 0.33, h, 0, 0.11, 0.02, 0.11); add('box', '#8a5a2a', (i - 1.5) * 0.33, 0.35, 0.13, 0.14, 0.1, 0.06); } },
    note: () => { const y = 0.8 + rnd() * 1.6, c = of(['#ffffff', '#ffe27a', '#1f6f6c']); add('ball', c, 0, y, 0, 0.17, 0.13, 0.1, 0, 0, 0.4); add('tube', c, 0.14, y + 0.03, 0, 0.025, 0.55, 0.025); add('box', c, 0.25, y + 0.45, 0, 0.24, 0.1, 0.05, 0, 0, -0.5); },
  };
  if (custom) {
    const Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), q2 = new THREE.Quaternion(), m2 = new THREE.Matrix4();
    // on(p, up, turn, size, draw): everything that draw() adds stands at p, with its feet away from up
    const on = (p, up, turn, k, draw) => { q2.setFromUnitVectors(Y, up).multiply(new THREE.Quaternion().setFromAxisAngle(Y, turn)); base.compose(p, q2, one.clone().multiplyScalar(k)); draw(); base.identity(); };
    // plank(p, along, up, w, h, l, color): a board that follows a path
    const plank = (p, along, up, w, h, l, c, glow) => { const x = new THREE.Vector3().crossVectors(up, along).normalize(), z = new THREE.Vector3().crossVectors(x, up).normalize(); m2.makeBasis(x, up, z).setPosition(p); base.copy(m2); add('box', c, 0, -h, 0, w, h, l, 0, 0, 0, glow); base.identity(); };
    custom({ add, on, plank, rnd, of, base, make: (what, c) => MAKE[what](c), thing: n => THINGS[n](add) }); meshes(lists, out, true); return out;
  }
  // the ground
  add('disc', P.ground, 0, 0, 0, 60); add('disc', '#' + new THREE.Color(P.ground).lerp(new THREE.Color('#ffffff'), 0.14).getHexString(), 0, 0.006, -0.2, 4.4, 1, 3.8);
  for (const [at, r] of [[me, 1.12], [foe, 1.2]]) { base.makeTranslation(at.x, 0, at.z); add('disc', '#' + new THREE.Color(P.ground).lerp(new THREE.Color(P.edge), 0.35).getHexString(), 0.1, 0.012, 0.08, r * 1.2, 1, r * 1.2); add('tube', P.edge, 0, 0, 0, r * 1.05, at.y - 0.05, r * 1.05); add('tube', P.stand, 0, 0, 0, r, at.y, r); add('ring', P.edge, 0, at.y + 0.004, 0, r * 0.84, 1, r * 0.84); }
  // around: never between the eye and the creatures
  const taken = [[me.x, me.z, 1.7], [foe.x, foe.z, 1.75]];
  for (const [what, n, near, far, size, c] of P.props) for (let i = 0; i < n; i++) for (let k = 0; k < 30; k++) {
    const one = n === 1 && near > 8, a = one ? -Math.PI / 2 + 0.16 : -Math.PI * (0.02 + rnd() * 0.98) + 0.12, d = near + rnd() * (far - near), x = Math.cos(a) * d * (one ? 1 : 1.05) + 0.4, z = Math.sin(a) * d + (one ? 0 : 1.1), low = ['flower', 'ripple', 'lava', 'sparkle'].includes(what);
    if (!one && (z > (low ? 2.2 : 0.4) || taken.some(([u, v, r]) => Math.hypot(u - x, v - z) < r + (low ? -0.2 : 0.45)))) continue;
    if (!low) taken.push([x, z, what === 'mesa' || what === 'volcano' ? 1.6 : 0.5]); const s = size * (0.85 + rnd() * 0.4) * (one ? 1 / 1.05 : 1);
    base.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, one ? 0.36 : rnd() * 0.8 - 0.4, 0)), new THREE.Vector3(s, s, s)); MAKE[what](c); break;
  }
  meshes(lists, out);
  out.add(dome(P.sky)); return out;
}
function meshes(lists, out, casts = false) { for (const k in lists) { const g = merge(lists[k]); if (!g) continue; const mesh = new THREE.Mesh(g, k === 'solid' ? solid : shine); mesh.receiveShadow = k === 'solid'; mesh.castShadow = casts && k === 'solid'; out.add(mesh); } }

// what stands in a room without a foe. Its foot is at 0, its front looks to +z
const THINGS = {
  chest: add => { add('box', '#8a4f2a', 0, 0, 0, 1.25, 0.62, 0.82); add('box', '#5a2f1a', 0, 0.56, 0.02, 1.1, 0.08, 0.66); add('box', '#ffd95a', 0, 0.6, 0.02, 1, 0.06, 0.56, 0, 0, 0, 1.25);
    for (const x of [-0.45, 0.45]) { add('box', '#f2c35a', x, 0, 0, 0.14, 0.65, 0.86); add('box', '#f2c35a', x, 0.98, -0.62, 0.14, 0.2, 0.88, -1.15); } add('box', '#a8622f', 0, 0.62, -0.46, 1.25, 0.24, 0.82, -1.15); add('box', '#f2c35a', 0, 0.3, 0.42, 0.24, 0.3, 0.06);
    [[-0.3, 0.1], [0.05, -0.1], [0.3, 0.12], [-0.05, 0.2], [-0.32, -0.12]].forEach(([x, z], i) => add('ball', '#ffe27a', x, 0.68, z, 0.13, 0.09, 0.13, 0, i, 0, 1.15)); add('ball', '#ff7f9e', 0.18, 0.74, 0.02, 0.1); add('ball', '#7fc8ff', -0.16, 0.76, 0.03, 0.09); },
  gift: add => { add('box', '#c8473a', 0, 0, 0, 1.05, 0.8, 1.05); add('box', '#dd6a56', 0, 0.76, 0, 1.18, 0.24, 1.18); add('box', '#ffd35a', 0, 0, 0, 0.24, 0.81, 1.08); add('box', '#ffd35a', 0, 0, 0, 1.08, 0.81, 0.24); add('box', '#ffd35a', 0, 0.77, 0, 0.26, 0.24, 1.21); add('box', '#ffd35a', 0, 0.77, 0, 1.21, 0.24, 0.26);
    for (const s of [-1, 1]) { add('ball', '#ffd35a', s * 0.25, 1.16, 0, 0.27, 0.16, 0.13, 0, 0, s * 0.5); add('ball', '#c8902a', s * 0.27, 1.17, 0.08, 0.14, 0.07, 0.08, 0, 0, s * 0.5); } add('ball', '#ffe48a', 0, 1.07, 0, 0.12); },
  shop: add => { add('box', '#c98a4e', 0, 0, 0.36, 1.7, 0.62, 0.4); add('box', '#f3dcae', 0, 0.62, 0.36, 1.82, 0.08, 0.54); add('box', '#7a4c2e', 0, 0, -0.48, 1.7, 1.5, 0.1); for (const x of [-0.82, 0.82]) for (const z of [-0.45, 0.5]) add('tube', '#8a5a34', x, 0, z, 0.055, 1.62, 0.055);
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.28, c = i % 2 ? '#fff6e4' : '#d6483c'; add('box', c, x, 1.66, 0.08, 0.28, 0.07, 1.36, 0.26); add('ball', c, x, 1.5, 0.74, 0.14, 0.12, 0.05); }
    [['#e2514a', -0.6], ['#ffb63a', -0.32], ['#86c95a', -0.02], ['#9a7be0', 0.28], ['#5fb8f0', 0.58]].forEach(([c, x], i) => { add(i % 2 ? 'tube' : 'ball', c, x, i % 2 ? 0.7 : 0.8, 0.4, 0.1, i % 2 ? 0.2 : 0.1, 0.1); if (i % 2) add('ball', '#fff6e4', x, 0.93, 0.4, 0.055); }); add('box', '#e8c48a', 0, 0.72, -0.4, 1.5, 0.05, 0.2); [-0.5, -0.1, 0.35].forEach((x, i) => add('ball', ['#ffd35a', '#ff9ccb', '#8fd0ff'][i], x, 0.9, -0.38, 0.12)); },
  grove: add => { for (let i = 0; i < 9; i++) { const a = i * 0.698; add('stone', i % 2 ? '#8f98a0' : '#a9b2b8', Math.cos(a) * 0.62, 0.08, Math.sin(a) * 0.62, 0.17, 0.14, 0.17, i, i * 2); } for (let i = 0; i < 4; i++) add('tube', i % 2 ? '#7a4c2e' : '#8f5c38', Math.cos(i * 1.57) * 0.36, 0.05, Math.sin(i * 1.57) * 0.36, 0.075, 0.68, 0.075, -Math.sin(i * 1.57) * 0.75, 0, Math.cos(i * 1.57) * 0.75);
    add('ball', '#ff7a2a', 0, 0.42, 0, 0.32, 0.36, 0.32, 0, 0, 0, 1.3); add('cone', '#ff8a34', 0, 0.45, 0, 0.29, 0.85, 0.29, 0, 0, 0, 1.3); add('cone', '#ffb63a', 0.14, 0.42, 0.1, 0.19, 0.6, 0.19, 0.1, 0, -0.15, 1.3); add('cone', '#ffb63a', -0.15, 0.42, 0.08, 0.16, 0.5, 0.16, 0.1, 0, 0.15, 1.3); add('ball', '#ffe68a', 0.02, 0.42, 0.2, 0.18, 0.24, 0.16, 0, 0, 0, 1.4);
    for (const x of [-1, 1]) { add('tube', '#8f5c38', x * 0.92, 0.12, -0.24, 0.13, 0.62, 0.13, 1.57); add('ball', '#e2c08a', x * 0.92, 0.12, 0.38, 0.115, 0.115, 0.02); } },
  event: add => { const c = '#ffd95a'; for (let i = 0; i <= 13; i++) { const a = Math.PI * 1.02 - i / 13 * Math.PI * 1.42; add('ball', c, Math.cos(a) * 0.33, 1.15 + Math.sin(a) * 0.33, 0, 0.115, 0.115, 0.1); } for (let i = 0; i < 5; i++) add('ball', c, 0.1 - i * 0.026, 0.84 - i * 0.075, 0, 0.11, 0.1, 0.1); add('ball', c, 0, 0.27, 0, 0.14, 0.14, 0.12); },
};
export function buildThing(name) {
  const lists = { solid: [], shine: [] }, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), out = new THREE.Group();
  THINGS[name]((g, color, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, glow = 0) => { m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)); lists[glow ? 'shine' : 'solid'].push([G[g], m.clone(), new THREE.Color(color).multiplyScalar(glow || 1).toArray()]); });
  meshes(lists, out, true); out.userData.floats = name === 'event'; return out;
}
function merge(list) {
  if (!list.length) return null; let n = 0; const flat = list.map(([g, m, c]) => { const q = (g.index ? (g.userData.flat ??= g.toNonIndexed()) : g); n += q.attributes.position.count; return [q, m, c]; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), v = new THREE.Vector3(), nm = new THREE.Matrix3(); let o = 0;
  for (const [g, m, c] of flat) { const p = g.attributes.position, q = g.attributes.normal, turn = m.determinant() < 0; nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { const j = turn ? i - i % 3 + (3 - i % 3) % 3 : i; v.fromBufferAttribute(p, j).applyMatrix4(m).toArray(P, o * 3); v.fromBufferAttribute(q, j).applyMatrix3(nm).normalize().toArray(N, o * 3); C.set(c, o * 3); o++; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}
G.hex = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0); G.slab = new THREE.CylinderGeometry(0.93, 1, 1, 6).translate(0, 0.5, 0); G.half = new THREE.TorusGeometry(1, 0.13, 8, 24, Math.PI); G.round = new THREE.IcosahedronGeometry(1, 4); G.sector = new THREE.CylinderGeometry(1, 1, 1, 48).translate(0, 0.5, 0);
export { G, solid };
const dome = ([a, b]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color(a) }, b: { value: new THREE.Color(b) } }, vertexShader: 'varying float y; void main() { y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float y; uniform vec3 a, b; void main() { gl_FragColor = vec4(mix(b, a, smoothstep(0.0, 0.42, y)), 1.0); }' })); m.renderOrder = -1; m.frustumCulled = false; return m; };
