import { THREE, V, UP, HUE, cap, basis, ease } from './core.js?v=3';
import { PATH } from './giant-path.js?v=3';
const { sin, cos, PI, atan2, hypot, abs, min, max, sign, floor } = Math;
export const LEVELS = {};
export const GREENS = ['#4f9f52', '#6cbf5e'];
const BARK = ['#8a5a3c', '#7a4d33', '#96654a', '#6e452e'];
export const DAWN = { sky: ['#6fb6d9', '#ffe2b0'], low: '#e8b878', fog: [20, 60], fogColor: '#ffe6bd', light: '#fff2dc', bounce: '#d8a878', sun: '#ffdca0' };
export const DAY = { sky: ['#4fa9ee', '#d9f3ff'], low: '#7cc3ee', fog: [20, 60], fogColor: '#d9f3ff', bounce: '#a9cbe8' };
const crown = (k, x, y, z, r, c = ['#5cae56', '#4a9a4e', '#77c866', '#8fd673']) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? r * 0.72 : 0; k.add('ball', c[i % 4], x + cos(a) * q, y + sin(i * 1.7) * r * 0.22, z + sin(a) * q * 0.7, r * (0.62 - i * 0.022), r * 0.44, r * 0.55); } };
const lantern = (k, x, y, z) => { k.add('tube', '#5a3a26', x, y, z, 0.012, 0.35, 0.012); k.add('ball', '#ffd98a', x, y - 0.06, z, 0.11, 0.14, 0.11, 0, 0, 0, 1.35); };
export const prize = (L, n, thing, s = 0.42) => { const g = L.build(k => k.on(V(), UP, 0, s, () => (thing === 'berry' ? [[0, 0.3, 0], [0.26, 0.2, 0.1], [-0.2, 0.22, 0.16]].forEach(([x, y, z]) => k.add('ball', '#e2415a', x, y, z, 0.2)) : k.thing(thing)))); g.position.copy(n.p); g.quaternion.copy(basis(n.up, V(...(n.face ?? [0.3, 0, 1])))); n.prize = g; };
export const looseEnds = L => { for (const n of L.nodes.values()) { if (n.end) prize(L, n, /berr/.test(n.end) ? 'berry' : 'chest', /berr/.test(n.end) ? 0.9 : 0.4); else if (n.room?.kind === 'chest') prize(L, n, 'chest', 0.46); else if (n.room?.kind === 'shop') prize(L, n, 'shop', 0.55); } };

// ---------- 1. THE MAZE TREE
LEVELS.tree = {
  name: 'Maze tree', el: 'nature', look: DAWN, wide: 9, start: 's', fov: 46, ahead: [1, 0, 0],
  make(L) {
    const R = 2.75, T = (a, h, r = R) => [sin(a) * r, h, cos(a) * r], pos = {}, N = (id, a, h, o = {}) => { pos[id] = [a, h, o.r ?? R]; L.node(id, T(a, h, o.r ?? R), o); };
    N('s', 0.15, 0.35); N('a', 0.95, 1.5); N('w', 1.95, 0.55, { room: { who: 'puddlepip', lv: 27, el: 'water' } }); N('b', 1.75, 2.9); N('d1', 2.85, 1.75, { end: 'two berries' });
    N('f', 0.65, 4.1, { room: { who: 'emberkit', lv: 28, el: 'fire' } }); N('c', -0.6, 3.3); N('d2', -1.55, 1.9, { end: 'a small chest' }); N('i', -1.5, 4.75); N('o', 1.65, 4.75); N('u', 2.65, 6.4, { room: { who: 'hoolet', lv: 29, el: 'dusk' } });
    N('j', 0.6, 6.5); N('n', 0.75, 6.75, { r: 5.4, end: 'a small chest' }); N('k', -0.75, 7.9); N('d3', -2.0, 6.7, { room: { kind: 'shop', el: 'light' } }); N('x', 0.1, 9.9, { room: { who: 'solaryx', lv: 32, kind: 'legend', el: 'fire' } });
    const go = (a, b, o = {}) => { const [a0, h0, r0] = pos[a], [a1, h1, r1] = pos[b]; return L.way(a, b, { f: t => [V(...T(a0 + (a1 - a0) * t, h0 + (h1 - h0) * ease(t) , r0 + (r1 - r0) * t)), UP.clone()], ...o }); };
    const W = [['s', 'a'], ['a', 'w'], ['a', 'b'], ['b', 'd1'], ['b', 'f'], ['f', 'c'], ['c', 'd2'], ['c', 'i'], ['o', 'u'], ['o', 'j'], ['j', 'n'], ['j', 'k'], ['k', 'd3'], ['k', 'x']].map(([a, b]) => go(a, b)); const hole = L.way('i', 'o', { inside: true });
    L.build(k => {
      const r = y => 1.95 - max(0, y) * 0.045; for (let j = 0; j < 14; j++) { const y = -1 + j; k.add('tube', BARK[1], 0, y, 0, r(y), 1.02, r(y)); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + j * 0.05; k.add('ball', k.of(BARK), cos(a) * r(y) * 0.95, y + 0.5, sin(a) * r(y) * 0.95, 0.24, 0.95, 0.17, 0, -a + PI / 2, (k.rnd() - 0.5) * 0.14); } }
      k.add('disc', '#8ac468', 0, 0, 0, 60); k.add('disc', '#a3d67c', 0, 0.01, 0, 4.8, 1, 4.8); for (let i = 0; i < 11; i++) { const a = i * 0.571; k.add('ball', k.of(BARK), sin(a) * 2.3, 0.02, cos(a) * 2.3, 0.4, 0.34, 1.3, 0, a); } for (let i = 0; i < 40; i++) { const a = i * 2.4, q = 3.6 + (i % 9) * 0.45; k.on(V(sin(a) * q, 0, cos(a) * q), UP, a, 1.1, () => k.make('flower')); } for (let i = 0; i < 26; i++) { const a = i * 0.7, q = 9 + k.rnd() * 9; k.on(V(sin(a) * q, 0, cos(a) * q), UP, a, 1.5, () => k.make('tree')); }
      for (const w of W) L.pave(k, w, { colors: ['#d9a468', '#c08c52'], wide: 0.72, step: 0.3 });
      for (const [id, [a, h, q]] of Object.entries(pos)) { const n = L.nodes.get(id), big = n.room?.kind === 'legend' ? 1.5 : n.room || n.end ? 0.95 : 0.62; k.add('tube', '#c8945c', ...V(...T(a, h, q)).add(V(0, -0.1, 0)).toArray(), big, 0.09, big); k.add('tube', '#a87444', ...V(...T(a, h, q)).add(V(0, -0.2, 0)).toArray(), big * 0.93, 0.1, big * 0.93); if (h > 0.6 && q < 4) k.add('tube', BARK[1], ...T(a, h - 0.95, q - 0.45), 0.08, 0.95, 0.08, cos(a) * 0.6, 0, -sin(a) * 0.6); if (h > 1) lantern(k, ...T(a + 0.26, h + 1.15, q + 0.1)); }
      // the hole through the trunk, and the long branch with a nest
      for (const id of ['i', 'o']) { const [a, h] = pos[id], p = T(a, h - 0.1, r(h) + 0.02); k.add('ball', '#2a1a12', ...V(...p).add(V(0, 0.75, 0)).toArray(), 0.62, 0.85, 0.12, 0, a); k.add('half', '#c8945c', ...V(...p).add(V(0, 0.95, 0)).toArray(), 0.62, 0.7, 1, 0, a); }
      { const a = 0.75; k.add('tube', BARK[0], ...T(a, 6.2, 1.2), 0.3, 5.2, 0.3, cos(a) * 1.46, 0, -sin(a) * 1.46); crown(k, ...T(a + 0.1, 7.3, 6.8), 1.5); crown(k, ...T(a - 0.35, 5.7, 6.0), 1.1); }
      crown(k, ...T(-2.6, 3.4, 4.2), 1.5); crown(k, ...T(2.3, 8.4, 3.9), 1.6); crown(k, ...T(-1.4, 9.6, 4.0), 1.7); crown(k, 0, 13.4, -0.4, 3.4); crown(k, 2.2, 12.9, 1.0, 2.0); crown(k, -2.4, 12.8, 0.6, 2.1); });
    looseEnds(L); L.orbit = 0.15;
  },
  camera(L, dt) { const p = L.pos.p, a = atan2(p.x, p.z), d = atan2(sin(a - L.orbit), cos(a - L.orbit)); if (hypot(p.x, p.z) > 0.6) L.orbit += d * (1 - Math.exp(-dt * 3.2)); const R = 9.2; return { p: V(sin(L.orbit) * R, p.y + 2.6, cos(L.orbit) * R), at: V(p.x * 0.35, p.y + 0.75, p.z * 0.35), up: UP }; },
  over: { p: [3.2, 7.2, 17.5], at: [0.3, 5.3, 0] },
  demo: [{ to: 'b' }, { to: 'd1' }, { wait: 0.6 }, { to: 'f' }, { win: 'f' }, { to: 'i' }, { to: 'o' }, { to: 'j' }],
};

// ---------- 2. ON THE BACK OF A GIANT
LEVELS.giant = {
  name: 'Back of a giant', el: 'dream', look: { sky: ['#6d63cf', '#ffd9e8'], low: '#8f78d6', fog: [40, 110], fogColor: '#f3cfe6', bounce: '#c0a8ee' }, wide: 9, start: 's', span: 0.74, ps: 0.82, fov: 44, view: [4.9, 5.0, 0.7], tilt: 4.5, ahead: [1, 0, 0],
  async prepare(L) {
    const g = await L.being('bakuverie', V(), UP, 0, 13); g.box.rotation.set(0, PI / 2, 0); g.box.position.set(0, 0, 0); g.c.st.t = 0; g.c.animate(); g.box.updateMatrixWorld(true); const eyes = g.c.st.eyes, rest = eyes.map(e => e.scale.y); let t = 0; g.tick = dt => { t += dt; const k = t % 5.3 < 0.25 ? 0.1 : 1; eyes.forEach((e, i) => { e.scale.y = rest[i] * k; }); };
  },
  make(L) {
    const O = { b1: { room: { who: 'emberkit', lv: 28, el: 'fire' } }, f2: { end: 'two berries' }, f3: { room: { who: 'dozling', lv: 28, el: 'dream' } }, g1: { room: { kind: 'shop', el: 'light' } }, h: { room: { who: 'solaryx', lv: 32, kind: 'legend', el: 'fire' } }, t2: { end: 'a small chest' } };
    for (const [id, q] of Object.entries(PATH.nodes)) L.node(id, q.slice(0, 3), { up: q.slice(3), ...O[id] });
    const W = PATH.ways.map(([a, b, l]) => { const c = new THREE.CatmullRomCurve3(l.map(q => V(...q)), false, 'centripetal'); return L.way(a, b, { f: t => { const x = t * (l.length - 1), i = min(l.length - 2, floor(x)); return [c.getPoint(t), V(...l[i].slice(3)).lerp(V(...l[i + 1].slice(3)), x - i).normalize()]; } }); });
    L.build(k => {
      k.add('disc', '#c9b2f4', 0, 0, 0, 90); for (let i = 0; i < 60; i++) k.add('disc', '#d9c8fa', (k.rnd() - 0.5) * 50, 0.01, (k.rnd() - 0.5) * 50, 1 + k.rnd() * 2, 1, 0.6 + k.rnd() * 1.4); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 11 + k.rnd() * 14, x = sin(a) * q, z = cos(a) * q, w = k.of(['cloud', 'star', 'tree']); if (abs(z) < 9 && abs(x) > 5) continue; k.on(V(x, 0, z), UP, a, 1.5, () => k.make(w)); } for (let i = 0; i < 9; i++) k.on(V((k.rnd() - 0.5) * 34, 9 + k.rnd() * 8, -10 - k.rnd() * 14), UP, 0, 1.6, () => k.make('cloud'));
      W.forEach((w, i) => L.pave(k, w, { colors: ['#ffe9b0', '#f7cf7a'], wide: 0.6, step: 0.27, gap: 0.62, thick: 0.07 })); for (const n of L.nodes.values()) k.on(n.p, n.up, 0, 1, () => { k.add('tube', '#a86ad0', 0, -0.06, 0, 0.62, 0.09, 0.62); k.add('tube', '#fff1cf', 0, -0.03, 0, 0.54, 0.08, 0.54); });
      PATH.trees.forEach((q, i) => k.on(V(...q), V(...q.slice(3)), i, 0.36, () => k.make(i % 2 ? 'bush' : 'tree', GREENS))); });
    looseEnds(L);
  },
  over: { p: [29, 17, 36], at: [-0.6, 5.4, 0] }, demo: [{ to: 'u2' }, { to: 'b1' }, { win: 'b1' }, { to: 'f1' }, { to: 'f3' }],
};

// ---------- 3. THE OTHER SIDE
LEVELS.flip = {
  name: 'The other side', el: 'nature', look: { sky: ['#4fa9ee', '#d9f3ff'], low: '#2a2358', bounce: '#8f86d8' }, wide: 7, start: 's', view: [6.0, 7.4, 0.6], fov: 46, tilt: 6, fixedSun: true,
  make(L) {
    const X = [-3.7, -1.85, 0, 1.85, 3.7], Z = [-2.7, -0.9, 0.9, 2.7], H = 0.62, EX = 4.5, EZ = 3.5; L.H = H;
    const top = (id, i, j, o) => L.node(id, [X[i], H, Z[j]], o), low = (id, i, j, o) => L.node(id, [X[i], -H, Z[j]], { up: [0, -1, 0], ...o });
    top('s', 2, 3); top('a', 1, 3); top('b', 0, 3); top('c', 0, 2, { room: { who: 'mossling', lv: 27, el: 'nature' } }); top('d', 0, 1); top('e', 0, 0, { room: { kind: 'shop', el: 'light' } }); top('f', 1, 0); top('g', 3, 3, { room: { who: 'emberkit', lv: 28, el: 'fire' } }); top('h', 4, 3); top('i', 4, 2); top('m', 3, 0, { room: { who: 'solaryx', lv: 32, kind: 'legend', el: 'fire' } }); top('n', 4, 0);
    low('A', 0, 1); low('B', 1, 1, { room: { who: 'hoolet', lv: 28, el: 'dusk' } }); low('C', 2, 1); low('D', 2, 2, { end: 'a small chest' }); low('E', 3, 1); low('F', 4, 1); low('G', 4, 2); low('J', 3, 3, { end: 'two berries' }); low('K', 4, 3); low('N', 4, 0, { room: { who: 'noctregent', lv: 30, el: 'dusk' } });
    const W = [['s', 'a'], ['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['e', 'f'], ['s', 'g'], ['g', 'h'], ['h', 'i'], ['m', 'n'], ['A', 'B'], ['B', 'C'], ['C', 'D'], ['C', 'E'], ['E', 'F'], ['F', 'G'], ['G', 'K'], ['K', 'J'], ['F', 'N']].map(([a, b]) => L.way(a, b));
    // around the edge: straight to the rim, half around it, and back on the other side
    const around = (a, b, ax, sg) => { const A = L.nodes.get(a).p, B = L.nodes.get(b).p, E = (ax === 'x' ? EX : EZ), d1 = E - abs(A[ax]), arc = PI * H, all = d1 * 2 + arc, o = ax === 'x' ? 'z' : 'x'; return L.way(a, b, { f: t => { const s = t * all, p = V(), u = V(); p[o] = A[o]; if (s < d1) { p[ax] = sg * (abs(A[ax]) + s); p.y = H; u.y = 1; } else if (s > d1 + arc) { p[ax] = sg * (E - (s - d1 - arc)); p.y = -H; u.y = -1; } else { const q = (s - d1) / H; u.y = cos(q); u[ax] = sg * sin(q); p[ax] = sg * (E + sin(q) * H); p.y = cos(q) * H; } return [p, u]; } }); };
    W.push(around('d', 'A', 'x', -1), around('i', 'G', 'x', 1), around('n', 'N', 'x', 1)); L.rims = W.slice(-3);
    const D = V(0, -1, 0);
    L.build(k => {
      k.add('box', '#83c766', 0, 0, 0, EX * 2, H, EZ * 2); k.add('box', '#5b4a94', 0, -H, 0, EX * 2, H, EZ * 2); for (const s of [-1, 1]) { k.add('tube', '#9a7a5c', s * EX, 0, -EZ, H * 0.985, EZ * 2, H * 0.985, PI / 2); k.add('tube', '#9a7a5c', -EX, 0, s * EZ, H * 0.985, EX * 2, H * 0.985, 0, 0, -PI / 2); for (const q of [-1, 1]) k.add('round', '#9a7a5c', s * EX, 0, q * EZ, H * 0.985); }
      for (let i = 0; i < 34; i++) { const x = (k.rnd() - 0.5) * 8.4, z = (k.rnd() - 0.5) * 6.4; k.add('disc', '#93d576', x, H + 0.004, z, 0.3 + k.rnd() * 0.4, 1, 0.25 + k.rnd() * 0.25); k.on(V(x, -H - 0.004, z), D, 0, 1, () => k.add('disc', '#6a58a8', 0, 0, 0, 0.3 + k.rnd() * 0.4, 1, 0.25 + k.rnd() * 0.2)); }
      W.forEach(w => L.pave(k, w, w.a.up.y > 0 && w.b.up.y > 0 ? { colors: ['#f0d9a6', '#e6cb92'], wide: 0.7, step: 0.34, gap: 0.86, thick: 0.03 } : w.a.up.y < 0 && w.b.up.y < 0 ? { colors: ['#b9a8f0', '#a694e2'], wide: 0.7, step: 0.34, gap: 0.86, thick: 0.03 } : { colors: ['#ffe08a', '#f5cf6a'], wide: 0.62, step: 0.26, gap: 0.7, thick: 0.05 }));
      for (const n of L.nodes.values()) k.on(n.p, n.up, 0, 1, () => { const u = n.up.y > 0; k.add('tube', u ? '#8a5a34' : '#3f3270', 0, -0.05, 0, 0.66, 0.1, 0.66); k.add('tube', u ? '#ecca8c' : '#cbbcf7', 0, 0, 0, 0.58, 0.07, 0.58); });
      const free = (x, z, up) => [...L.nodes.values()].every(n => (n.up.y > 0) !== up || hypot(n.p.x - x, n.p.z - z) > 0.95) && L.ways.every(w => w.pts.every((p, i) => (w.ups[i].y > 0) !== up || abs(w.ups[i].y) < 0.5 || hypot(p.x - x, p.z - z) > 0.62)); let c = 0;
      for (let i = 0; i < 500 && c < 34; i++) { const x = (k.rnd() - 0.5) * 8.2, z = (k.rnd() - 0.5) * 6.2; if (free(x, z, true)) { c++; k.on(V(x, H, z), UP, i, 0.5 + k.rnd() * 0.25, () => k.make(k.of(['tree', 'tree', 'bush', 'flower']), GREENS)); } } c = 0;
      for (let i = 0; i < 500 && c < 30; i++) { const x = (k.rnd() - 0.5) * 8.2, z = (k.rnd() - 0.5) * 6.2; if (free(x, z, false)) { c++; k.on(V(x, -H, z), D, i, 0.34 + k.rnd() * 0.16, () => { const w = k.of(['spike', 'lantern', 'spike', 'mushroom']); k.make(w, w === 'spike' ? ['#d49cff', '#9ad8ff', '#ff9ed8'] : ['#3a3070', '#54488e']); }); } } });
    looseEnds(L); L.night = 0; const s = L.dome.material.uniforms; L.sky = [[s.a, '#4fa9ee', '#1c1748'], [s.b, '#d9f3ff', '#6a55c0'], [s.c, '#7cc3ee', '#2a2358']].map(([u, a, b]) => [u, new THREE.Color(a), new THREE.Color(b)]);
  },
  update(L, dt) { const t = (1 - L.pos.up.y) / 2; L.night += (t - L.night) * (1 - Math.exp(-dt * 4)); const n = L.night; L.sky.forEach(([u, a, b]) => u.value.copy(a).lerp(b, n)); const f = L.frame, r = new THREE.Vector3().crossVectors(f.ahead, f.up), { sun, sky, rim } = L.lights; sky.position.copy(f.up).multiplyScalar(10); sky.intensity = 1.25 - n * 0.1; sun.intensity = 2.1 - n * 0.7; sun.color.set('#fff0d6').lerp(new THREE.Color('#c9c2ff'), n); sun.position.copy(L.pos.p).addScaledVector(r, -7).addScaledVector(f.up, 13).addScaledVector(f.ahead, -8); sun.target.position.copy(L.pos.p); rim.position.copy(L.pos.p).addScaledVector(r, 6).addScaledVector(f.up, 5).addScaledVector(f.ahead, 8); rim.target.position.copy(L.pos.p); },
  over: { p: [5.5, 13, 15.5], at: [0.2, -0.3, 0.6] },
  demo: [{ to: 'c' }, { win: 'c' }, { to: 'd' }, { to: 'A' }, { to: 'C' }, { to: 'F' }, { to: 'G' }, { to: 'i' }, { to: 'h' }],
};

// ---------- 4. TILES FROM THE SEA
const LAND = { grass: ['#8ccf6a', '#b98a56'], sand: ['#f3d79a', '#d8a862'], snow: ['#f4fbff', '#a9c8dc'], lava: ['#6b4448', '#43282e'], stone: ['#b8bccb', '#8a8fa3'], wood: ['#5fae5a', '#8a6340'], violet: ['#c7a6ee', '#8a68b8'], gold: ['#ffe08a', '#d8a13c'] };
LEVELS.tiles = {
  name: 'Tiles from the sea', el: 'water', look: { sky: ['#4aa6e8', '#cdeef6'], low: '#2f9fcb', fog: [22, 60], fogColor: '#bfe8f2', bounce: '#7cc8e8' }, wide: 8, start: '0,4', view: [5.4, 6.4, 0.9], fov: 44,
  make(L) {
    const at6 = (q, r) => [1.0 * 1.732 * (q + r / 2), 1.5 * r], C = {
      '0,4': ['grass', 0.45], '0,3': ['grass', 0.6], '-1,4': ['sand', 0.3], '1,3': ['sand', 0.35], '-1,3': ['wood', 0.75], '1,2': ['lava', 0.6, { who: 'emberkit', lv: 28, el: 'fire' }], '2,2': ['stone', 0.4], '3,1': ['sand', 0.3, 0, 'two berries'], '-1,2': ['snow', 0.8], '-2,2': ['snow', 1.0], '-2,1': ['snow', 0.9, { who: 'flurribun', lv: 27, el: 'frost' }], '0,1': ['grass', 0.6], '1,1': ['wood', 0.8], '1,0': ['grass', 0.6], '2,0': ['gold', 0.7, { kind: 'chest', el: 'light' }], '-1,1': ['stone', 0.6], '-1,0': ['stone', 0.75], '-2,0': ['violet', 0.6, 0, 'a small chest'], '0,-1': ['violet', 0.8, { who: 'noctregent', lv: 30, el: 'dusk' }], '1,-1': ['wood', 0.8], '2,-2': ['stone', 0.95], '2,-3': ['stone', 1.25, { who: 'solaryx', lv: 32, kind: 'legend', el: 'fire' }] };
    L.C = {}; const key = (q, r) => q + ',' + r; for (const [id, [kind, h, room, end]] of Object.entries(C)) { const [q, r] = id.split(',').map(Number), [x, z] = at6(q, r); L.node(id, [x, h, z], { room: room || undefined, end }); L.C[id] = { q, r, h, kind, up: 0 }; }
    // not every neighbour is a way: hedges and drops make it a maze
    const shut = new Set(['0,3|1,2', '0,1|1,1', '-1,1|0,1', '-1,2|0,1', '1,3|1,2', '1,1|2,0', '1,0|1,-1', '-1,4|-1,3'].flatMap(x => { const [a, b] = x.split('|'); return [x, b + '|' + a]; }));
    for (const id in C) { const { q, r } = L.C[id]; for (const [a, b] of [[1, 0], [0, 1], [1, -1]]) { const to = key(q + a, r + b); if (C[to] && !shut.has(id + '|' + to)) { const A = L.nodes.get(id).p, B = L.nodes.get(to).p, m = A.clone().lerp(B, 0.5); L.way(id, to, { via: [[m.x + (A.x - B.x) * 0.06, A.y + 0.02, m.z + (A.z - B.z) * 0.06], [m.x + (B.x - A.x) * 0.06, B.y + 0.02, m.z + (B.z - A.z) * 0.06]] }); } } }
    L.sea = L.build(k => { k.add('sector', '#3fb0d8', 0, -0.4, 0, 60, 0.4, 60); for (let i = 0; i < 90; i++) k.add('ring', '#7fd3ea', (k.rnd() - 0.5) * 22, 0.01, (k.rnd() - 0.5) * 24, 0.2 + k.rnd() * 0.4, 1, 0.12 + k.rnd() * 0.2); });
    for (const id in C) { const c = L.C[id], n = L.nodes.get(id), [a, b] = LAND[c.kind]; c.box = L.build(k => { k.add('hex', b, 0, -2.2 - c.h + c.h, 0, 0.97, 2.1, 0.97); k.add('slab', a, 0, -0.12, 0, 0.97, 0.13, 0.97); if (!n.room && !n.end) { const w = { grass: ['tree', 'flower'], wood: ['tree', 'tree'], sand: ['isle', 'flower'], snow: ['pine', 'pine'], stone: ['column', 'rock'], violet: ['spike', 'spike'], lava: ['rock', 'lava'] }[c.kind] ?? ['flower', 'flower']; [[-0.6, -0.28, w[0], w[0] === 'isle' ? 0.24 : 0.36], [0.58, -0.38, w[1], w[1] === 'flower' ? 1 : 0.3], [0.62, 0.34, 'flower', 0.9]].forEach(([x, z, m, s]) => k.on(V(x, 0, z), UP, x * 9, s, () => k.make(m, m === 'spike' ? ['#d49cff', '#9ad8ff'] : m === 'rock' ? ['#8d86a8', '#7d7698'] : GREENS))); } }, c.q * 7 + c.r); c.box.position.copy(n.p); c.ring = L.build(k => { k.add('ring', '#dff6ff', 0, 0, 0, 1.15, 1, 1.05); k.add('ring', '#ffffff', 0, 0.004, 0, 1.3, 1, 1.2); }); c.ring.position.set(n.p.x, 0.03, n.p.z); }
    looseEnds(L); for (const n of L.nodes.values()) if (n.prize) { L.C[n.id].box.attach(n.prize); }
  },
  ready(L) { for (const id in L.C) L.C[id].up = 0; },
  update(L, dt) {
    const p = L.pos.p; for (const id in L.C) { const c = L.C[id], n = L.nodes.get(id), d = hypot(n.p.x - p.x, n.p.z - p.z); if (d < 2.15 || L.showAll) c.on = true; const was = c.up; c.up += ((c.on ? 1 : 0) - c.up) * (1 - Math.exp(-dt * (c.on ? 3.6 : 2))); const k = c.up, over = k > 0.02 && k < 0.995 ? sin(k * PI) * 0.14 : 0; c.box.position.y = n.p.y - (1 - k) * (n.p.y + 1.7) + over; const v = (k - was) / max(dt, 0.001); c.ring.visible = v > 0.15; c.ring.scale.setScalar(0.8 + k * 0.5); n.shut = k < 0.9; n.hush = k < 0.8; if (n.foe) n.foe.hush = k < 0.8; }
  },
  over: { p: [1.6, 15.5, 12.5], at: [1.6, 0, 0.6], ready: L => { L.showAll = true; } },
  demo: [{ to: '0,3' }, { to: '-1,3' }, { to: '-2,2' }, { to: '-2,1' }, { win: '-2,1' }, { to: '-1,1' }, { to: '-1,0' }, { to: '0,-1' }],
};

// ---------- 5. LITTLE PLANET
LEVELS.planet = {
  name: 'Little planet', el: 'nature', look: { sky: ['#2b2a6e', '#8f7fe0'], low: '#1c1a4e', bounce: '#8a86d8', fog: 0 }, wide: 6, start: 's', view: [5.3, 6.9, 0.5], fov: 46, tilt: 9, fixedSun: true, span: 0.82, ps: 0.88,
  make(L) {
    const R = L.R = 3.3, S = (la, lo, r = R) => V(cos(la) * sin(lo) * r, sin(la) * r, cos(la) * cos(lo) * r), N = (id, la, lo, o = {}) => { const p = S(la, lo); return L.node(id, p.toArray(), { up: p.toArray(), ...o }); };
    N('s', 0.75, 0); N('a', 0.95, 1.2); N('b', 0.35, 0.95, { room: { who: 'mossling', lv: 27, el: 'nature' } }); N('c', -0.15, 0.6); N('d', -0.35, -0.1, { room: { who: 'emberkit', lv: 28, el: 'fire' } }); N('e', 0.35, -0.75); N('f', 0.55, -1.7, { room: { kind: 'shop', el: 'light' } }); N('g', 0.3, 1.9); N('h', -0.35, 1.5, { end: 'two berries' }); N('i', 0.1, 2.8, { room: { who: 'flurribun', lv: 29, el: 'frost' } }); N('j', -0.6, 2.6); N('k', -1.1, 1.0, { end: 'a small chest' }); N('l', -0.3, -2.4); N('m', -0.75, -1.4, { room: { who: 'hoolet', lv: 29, el: 'dusk' } }); N('x', 0.75, -2.9, { room: { who: 'solaryx', lv: 32, kind: 'legend', el: 'fire' } }); N('w1', 1.35, -0.4); N('w2', -1.45, -2.2);
    const arc = (a, b) => { const A = L.nodes.get(a).up, B = L.nodes.get(b).up, w = A.angleTo(B); return L.way(a, b, { f: t => { const u = A.clone().multiplyScalar(sin((1 - t) * w)).addScaledVector(B, sin(t * w)).divideScalar(sin(w)).normalize(); return [u.clone().multiplyScalar(R + 0.03), u]; } }); };
    const W = [['s', 'a'], ['s', 'e'], ['s', 'w1'], ['a', 'b'], ['b', 'c'], ['c', 'd'], ['a', 'g'], ['g', 'h'], ['g', 'i'], ['i', 'j'], ['j', 'k'], ['j', 'l'], ['l', 'm'], ['e', 'f'], ['m', 'w2'], ['l', 'x']].map(q => arc(...q)); L.way('w1', 'w2', { inside: true, f: t => { const A = L.nodes.get('w1'), B = L.nodes.get('w2'); return [A.p.clone().lerp(B.p, t), t < 0.5 ? A.up : B.up]; } });
    L.build(k => {
      k.add('round', '#7cc862', 0, 0, 0, R); const cap_ = (la, lo, c, r, n = 26) => { for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt(i / n), u = S(la + sin(a) * q, lo + cos(a) * q / max(0.3, cos(la)), 1); k.on(u.clone().multiplyScalar(R - 0.26), u, 0, 1, () => k.add('ball', c, 0, 0, 0, 0.62, 0.3, 0.62)); } }; cap_(0.05, 2.75, '#f4fbff', 0.62); cap_(-0.4, 0.0, '#8a5a50', 0.42, 16); cap_(-0.75, -1.5, '#6a5ca8', 0.55, 22); cap_(-0.9, 1.4, '#e8c98a', 0.55, 22); cap_(0.85, -2.9, '#d8b86a', 0.4, 14);
      for (const w of W) L.pave(k, w, { colors: ['#f0d9a6', '#e2c68c'], wide: 0.56, step: 0.3, gap: 0.85, thick: 0.05 }); for (const n of L.nodes.values()) k.on(n.p, n.up, 0, 1, () => { k.add('tube', '#b98a56', 0, -0.08, 0, 0.56, 0.1, 0.56); k.add('tube', '#efd9a8', 0, -0.05, 0, 0.5, 0.09, 0.5); });
      for (const id of ['w1', 'w2']) { const n = L.nodes.get(id); k.on(n.p, n.up, 0, 1, () => { k.add('disc', '#241a3a', 0, 0.05, 0, 0.44); k.add('ring', '#ffe08a', 0, 0.055, 0, 0.52, 1, 0.52); for (let i = 0; i < 8; i++) k.add('stone', '#9a93b4', cos(i * 0.785) * 0.62, 0.05, sin(i * 0.785) * 0.62, 0.15); }); }
      let c = 0; for (let i = 0; i < 1500 && c < 120; i++) { const u = V(k.rnd() - 0.5, k.rnd() - 0.5, k.rnd() - 0.5).normalize(), p = u.clone().multiplyScalar(R); if ([...L.nodes.values()].some(n => n.p.distanceTo(p) < 0.85) || L.ways.some(w => !w.inside && w.pts.some(q => q.distanceTo(p) < 0.52))) continue; c++; const la = Math.asin(u.y), lo = atan2(u.x, u.z), near = (a, b, r) => u.angleTo(S(a, b, 1)) < r, [what, col] = near(0.05, 2.75, 0.75) ? ['pine'] : near(-0.4, 0, 0.5) ? ['rock', ['#6a4648', '#8a5a50']] : near(-0.75, -1.5, 0.65) ? ['spike', ['#d49cff', '#9ad8ff']] : near(-0.9, 1.4, 0.65) ? ['cactus'] : [k.of(['tree', 'tree', 'bush', 'flower']), GREENS]; k.on(p.clone().multiplyScalar(0.985), u, i, what === 'flower' ? 1 : 0.36 + k.rnd() * 0.16, () => k.make(what, col)); }
      for (let i = 0; i < 160; i++) { const u = V(k.rnd() - 0.5, k.rnd() - 0.5, k.rnd() - 0.5).normalize().multiplyScalar(40 + k.rnd() * 30); k.add('ball', '#ffffff', u.x, u.y, u.z, 0.09 + k.rnd() * 0.12, undefined, undefined, 0, 0, 0, 1.3); } });
    looseEnds(L);
  },
  update(L) { const f = L.frame, r = new THREE.Vector3().crossVectors(f.ahead, f.up), { sun, sky, rim } = L.lights, p = L.pos.p; sky.position.copy(f.up).multiplyScalar(10); sun.position.copy(p).addScaledVector(r, -7).addScaledVector(f.up, 12).addScaledVector(f.ahead, -8); sun.target.position.copy(p); rim.position.copy(p).addScaledVector(r, 6).addScaledVector(f.ahead, 8); rim.target.position.copy(p); },
  over: { p: [3.5, 6.5, 11], at: [0, 0, 0] },
  demo: [{ to: 'a' }, { to: 'b' }, { win: 'b' }, { to: 's' }, { to: 'w1' }, { to: 'w2' }, { to: 'm' }],
};
