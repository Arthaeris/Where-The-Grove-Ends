/* creatures/rig.js — JOINTS FOR EVERYBODY.
   The forms were drawn with one bone for a leg, one for a tail, one for the whole trunk. That is why they walked like wooden toys.
   Here every sculpture gets the joints that are missing, worked out from its own shape: knees and ankles, elbows and wrists, a chest and a
   rump, tails and ears and capes that can bend. No form has to be drawn anew. Knows nothing of three.js: runs in the sculpting worker.
   enrich({ pos, si, sw, layout }) changes the weights and the layout in place and leaves its notes in layout[0].rig */
const ss = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), num = (a, b) => a - b;
// what may bend, and how: [name, how soft (0 stiff, 1 a ribbon), how much it swings after the body]
const SOFT = [[/^tail/, 0.5, 'tail'], [/^ear/, 0.55, 'ear'], [/^leaf/, 0.45, 'ear'], [/^ant[LR]/, 0.6, 'ant'], [/^frill/, 0.5, 'ear'], [/^tuft/, 0.6, 'tuft'], [/^(cape|veil|silk|scarf|sc[AB]|ve[ABC]|rag|hem|sway|stream|beard|sash|train|robe|gown|collar2|fall|bowb|tas|work|wire)/, 0.9, 'cloth'], [/^(q\d|plume)/, 0.65, 'cloth'],
  [/^t\d$/, 0.8, 'tent'], [/^(h\d|a\d[LR]?)$/, 0.35, 'body'], [/^(seg|fluke)/, 0.35, 'body'], [/^(fin[LR]|finF|finB)/, 0.35, 'fin'], [/^(wL|wR|vL|vR|swL|swR|gill|flut)/, 0.6, 'cloth'], [/^(snout|chain|throat|tongue)/, 0.7, 'trunk'], [/^(sprout|crown|tip|crest|stalk|antler)/, 0.25, 'tuft'], [/^fz/, 0.6, 'tuft'], [/^r[ABC][LR]/, 0.9, 'cloth']];
export const kindOf = (n) => SOFT.find((s) => s[0].test(n));
export const LEG = /^leg(FL|FR|BL|BR|ML|MR|L|R|2L|2R|3L|3R)$/;

export function enrich({ pos, si, sw, layout }) {
  const nv = pos.length / 3, at = (n) => layout.findIndex((b) => b.name === n), get = (n) => layout[at(n)], kids = (n) => layout.filter((b) => b.parent === n), H0 = (() => { let h = 0; for (let i = 0; i < nv; i++) h = Math.max(h, pos[i * 3 + 1]); return h; })();
  const rig = { h: H0, legs: [], feet: [], chains: [], arms: [], wings: [] };
  // all the points that hang on a bone: [vertex, weight]
  const cloud = (n, least = 0.35) => { const b = at(n), l = []; for (let v = 0; v < nv; v++) for (let k = 0; k < 4; k++) if (si[v * 4 + k] === b && sw[v * 4 + k] > least) { l.push(v); break; } return l; };
  const P = (v) => [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], mean = (l) => { const m = [0, 0, 0]; for (const v of l) { m[0] += pos[v * 3]; m[1] += pos[v * 3 + 1]; m[2] += pos[v * 3 + 2]; } return m.map((x) => x / (l.length || 1)); };
  const addBone = (name, p, parent, from) => { layout.push({ name, p, parent, soft: true, of: from }); return layout.length - 1; };
  // hands the weight of one bone to several: share(p) gives [[bone, share], ...]
  const hand = (n, share) => {
    const b = at(n), acc = new Map(); for (let v = 0; v < nv; v++) { let has = 0; for (let k = 0; k < 4; k++) if (si[v * 4 + k] === b && sw[v * 4 + k] > 0) has += sw[v * 4 + k]; if (!has) continue;
      acc.clear(); for (let k = 0; k < 4; k++) { const i = si[v * 4 + k], w = sw[v * 4 + k]; if (w > 0 && i !== b) acc.set(i, (acc.get(i) ?? 0) + w); } for (const [i, w] of share(P(v))) if (w > 0.002) acc.set(i, (acc.get(i) ?? 0) + w * has);
      const l = [...acc].sort((x, y) => y[1] - x[1]).slice(0, 4), s = l.reduce((a, x) => a + x[1], 0); for (let k = 0; k < 4; k++) { si[v * 4 + k] = l[k]?.[0] ?? 0; sw[v * 4 + k] = l[k] ? l[k][1] / s : 0; } } };
  // cuts one bone into pieces at the places `cuts` (0..1 along s), soft over ± half
  const split = (n, s, cuts, half, points, names) => {
    const ids = [at(n)]; cuts.forEach((c, i) => ids.push(addBone(names[i], points[i], i ? names[i - 1] : n, n)));
    hand(n, (p) => { const x = s(p), out = []; let left = 1; for (let i = cuts.length - 1; i >= 0; i--) { const h = Array.isArray(half) ? half[i] : half, w = ss((x - cuts[i] + h) / (2 * h)) * left; out.push([ids[i + 1], w]); left -= w; } out.push([ids[0], left]); return out; });
    // what hung on the old bone now hangs on the piece it stands on
    for (const b of layout) if (b.parent === n && !names.includes(b.name)) { const x = s(b.p); let k = -1; cuts.forEach((c, i) => { if (x > c) k = i; }); if (k >= 0) b.parent = names[k]; }
  };

  // ---------- LEGS: hip, knee, ankle. s runs down the leg
  for (const b of [...layout]) if (LEG.test(b.name)) {
    const n = b.name, l = cloud(n, 0.5); if (l.length < 20) continue; const ys = l.map((v) => pos[v * 3 + 1]).sort(num), low = ys[Math.floor(ys.length * 0.005)], top = b.p[1], len = top - low; if (len < 0.03) continue;
    const s = (p) => (top - p[1]) / len, band = (a, c) => l.filter((v) => { const x = s(P(v)); return x > a && x < c; }), foot = band(0.86, 1.2), mid = (a) => { const q = band(a - 0.09, a + 0.09), m = q.length > 4 ? mean(q) : [b.p[0], top - len * a, b.p[2]]; m[1] = top - len * a; return m; };
    const spider = Math.hypot(mean(foot)[0] - b.p[0], mean(foot)[2] - b.p[2]) > len * 0.75; let knee, ank, cuts, half, S = s;
    if (spider) { // legs that go out sideways first, like those of beetles and spiders: s runs along the leg, the knee is where it is highest
      const f = mean(foot), D = [f[0] - b.p[0], f[2] - b.p[2]], L2 = D[0] ** 2 + D[1] ** 2; S = (p) => ((p[0] - b.p[0]) * D[0] + (p[2] - b.p[2]) * D[1]) / L2; let best = 0.4, hi = -9; for (let a = 0.2; a < 0.75; a += 0.05) { const q = l.filter((v) => Math.abs(S(P(v)) - a) < 0.05); if (q.length > 3) { const y = mean(q)[1]; if (y > hi) { hi = y; best = a; } } } const mq = (a) => { const q = l.filter((v) => Math.abs(S(P(v)) - a) < 0.07); return q.length > 3 ? mean(q) : [b.p[0] + D[0] * a, top, b.p[2] + D[1] * a]; };
      cuts = [best, Math.min(0.92, best + 0.42)]; knee = mq(cuts[0]); ank = mq(cuts[1]); half = [0.1, 0.07]; }
    else { cuts = [0.47, 0.8]; knee = mid(0.47); ank = mid(0.8); half = [0.16, 0.09]; }
    const toe = foot.length ? foot.reduce((m, v) => Math.max(m, pos[v * 3 + 2]), -9) : ank[2] + 0.05, heel = foot.reduce((m, v) => Math.min(m, pos[v * 3 + 2]), 9), fm = foot.length ? mean(foot) : [ank[0], low, ank[2]];
    split(n, S, cuts, half, [knee, ank], [n + '_k', n + '_a']); const side = /L$/.test(n) ? -1 : 1, kind = /FL|FR/.test(n) ? 'F' : /BL|BR/.test(n) ? 'B' : /ML|MR/.test(n) ? 'M' : /2/.test(n) ? '2' : /3/.test(n) ? '3' : 'T';
    rig.legs.push({ n, side, kind, hip: b.p, knee, ank, len, low, toe: toe - ank[2], heel: heel - ank[2], foot: [fm[0], low, fm[2]], spider });
  }
  // little feet without legs
  for (const b of layout) if (/^foot[LR]$/.test(b.name)) { const l = cloud(b.name, 0.5), m = l.length ? mean(l) : b.p; rig.feet.push({ n: b.name, side: /L$/.test(b.name) ? -1 : 1, p: b.p, c: m }); }

  // ---------- THE TRUNK: a chest and a rump of its own, so that a back can bend
  const body = get('body'), legsF = rig.legs.filter((l) => l.kind === 'F'), legsB = rig.legs.filter((l) => l.kind === 'B');
  if (body) {
    const l = cloud('body', 0.4), sortBy = (k) => l.map((v) => pos[v * 3 + k]).sort(num), zs = sortBy(2), ys = sortBy(1), q = (a, t) => a[Math.max(0, Math.min(a.length - 1, Math.floor(a.length * t)))], z0 = q(zs, 0.03), z1 = q(zs, 0.97), y0 = q(ys, 0.03), y1 = q(ys, 0.97), eyes = layout.filter((b) => /^eye/.test(b.name) && b.parent === 'body'), has = l.length > 30;
    const lying = legsF.length && legsB.length || (z1 - z0 > (y1 - y0) * 1.35 && !rig.legs.length && !rig.feet.length); rig.lying = !!lying;
    if (get('chest')) rig.own = 1; else if (has && lying) {
      const f = legsF.length ? legsF[0].hip[2] : z0 + (z1 - z0) * 0.8, r = legsB.length ? legsB[0].hip[2] : z0 + (z1 - z0) * 0.2, d = Math.max(0.02, f - r), cz = r + d * 0.62, rz = r + d * 0.36, h = d * 0.3, my = (z) => { const b2 = l.filter((v) => Math.abs(pos[v * 3 + 2] - z) < d * 0.12); return b2.length > 5 ? mean(b2)[1] : body.p[1]; };
      const C = addBone('chest', [0, my(cz), cz], 'body', 'body'), R = addBone('rump', [0, my(rz), rz], 'body', 'body'), B = at('body');
      hand('body', (p) => { const c = ss((p[2] - cz + h) / (2 * h)), k = ss((rz + h - p[2]) / (2 * h)) * (1 - c); return [[C, c], [R, k], [B, 1 - c - k]]; });
      for (const b of layout) if (b.parent === 'body' && !/^(chest|rump)$/.test(b.name)) { if (b.p[2] > cz + d * 0.04 || /^(neck|head)$/.test(b.name)) b.parent = 'chest'; else if (b.p[2] < rz - d * 0.04 || /^tail/.test(b.name)) b.parent = 'rump'; }
    } else if (has && y1 - y0 > H0 * 0.16) {
      const R = y1 - y0, faceLow = eyes.length ? Math.min(...eyes.map((e) => e.p[1])) - H0 * 0.07 : 9e9, cy = eyes.length ? Math.min(y0 + R * 0.38, faceLow - R * 0.1) : y0 + R * 0.46, h = Math.max(R * 0.08, Math.min(R * 0.34, faceLow - cy)), m = l.filter((v) => Math.abs(pos[v * 3 + 1] - cy) < R * 0.1), mz = m.length > 5 ? mean(m)[2] : body.p[2];
      const C = addBone('chest', [0, cy, mz], 'body', 'body'), B = at('body'); hand('body', (p) => { const c = ss((p[1] - cy + h) / (2 * h)); return [[C, c], [B, 1 - c]]; });
      for (const b of layout) if (b.parent === 'body' && b.name !== 'chest' && !LEG.test(b.name) && !/^(foot|tail|hem|train|t\d|seg|robe|gown|legs)/.test(b.name) && (b.p[1] > cy - R * 0.02 || /^(arm|neck|head|wing)/.test(b.name))) b.parent = 'chest';
    }
    { const xs = l.map((v) => Math.abs(pos[v * 3])).sort(num); rig.box = [y0, y1, z0, z1, q(xs, 0.96)]; }
  }

  // ---------- ARMS: elbow and wrist. s runs away from the shoulder
  const far = (n, least) => { const b = get(n), l = cloud(n, least), d = l.map((v) => Math.hypot(pos[v * 3] - b.p[0], pos[v * 3 + 1] - b.p[1], pos[v * 3 + 2] - b.p[2])).sort(num), len = d.length ? d[Math.floor(d.length * 0.97)] : 0; return { b, l, len, s: (p) => Math.hypot(p[0] - b.p[0], p[1] - b.p[1], p[2] - b.p[2]) / (len || 1) }; };
  const joints = (F, cuts, w = 0.08) => cuts.map((c) => { const q = F.l.filter((v) => Math.abs(F.s(P(v)) - c) < w); if (q.length > 3) return mean(q); const m = mean(F.l); return F.b.p.map((x, i) => x + (m[i] - x) * c * 1.6); });
  // does it stick out from where it is fixed? A cap around a head does not
  const sticks = (F) => { const m = mean(F.l); return Math.hypot(m[0] - F.b.p[0], m[1] - F.b.p[1], m[2] - F.b.p[2]) / (F.len || 1); }, tipOf = (F) => { const q = F.l.filter((v) => F.s(P(v)) > 0.82); return q.length ? mean(q) : mean(F.l); };
  for (const b of [...layout]) if (/^arm(\d?)[LR]$/.test(b.name) && !kids(b.name).some((k) => /^arm/.test(k.name))) {
    const F = far(b.name, 0.5); if (F.l.length < 16 || F.len < H0 * 0.05) continue; const tip = tipOf(F), n = b.name; if (F.len > H0 * 0.13 && sticks(F) > 0.3) { split(n, F.s, [0.48, 0.8], [0.14, 0.09], joints(F, [0.48, 0.8]), [n + '_k', n + '_a']); rig.arms.push({ n, side: /L$/.test(n) ? -1 : 1, len: F.len, tip, from: b.p, joints: 3 }); } else rig.arms.push({ n, side: /L$/.test(n) ? -1 : 1, len: F.len, tip, from: b.p, joints: 1 });
  }
  // ---------- WINGS: a hand of feathers that lags behind
  for (const b of [...layout]) if (/^wing[LR]\d?$/.test(b.name)) {
    const F = far(b.name, 0.5); if (F.l.length < 16) continue; const n = b.name, last = !kids(n).some((k) => /^wing/.test(k.name)), first = /^wing[LR]$/.test(n), own = F.len > H0 * 0.2 && sticks(F) > 0.3; let parts = [n]; const tip = tipOf(F);
    if (own && last && first) { split(n, F.s, [0.4, 0.7], 0.2, joints(F, [0.4, 0.7]), [n + '_1', n + '_2']); parts = [n, n + '_1', n + '_2']; } else if (own && last) { split(n, F.s, [0.5], 0.25, joints(F, [0.5]), [n + '_1']); parts = [n, n + '_1']; }
    rig.wings.push({ n, side: /^wingL/.test(n) ? -1 : 1, parts, len: F.len, tip, from: b.p });
  }
  // ---------- A LONG NECK bends in more than one place
  { const b = get('neck'); if (b && !get('neck2')) { const F = far('neck', 0.5), h = kids('neck').find((k) => k.name === 'head'); if (h && F.l.length > 20) { const L = Math.hypot(...h.p.map((x, i) => x - b.p[i])); if (L > H0 * 0.17) { const s = (p) => p.reduce((a, x, i) => a + (x - b.p[i]) * (h.p[i] - b.p[i]), 0) / (L * L); split('neck', s, [0.5], 0.3, [b.p.map((x, i) => (x + h.p[i]) / 2)], ['neck_1']); h.parent = 'neck_1'; } } } }
  // ---------- ALL THAT HANGS AND SWINGS
  for (const b of [...layout]) {
    const k = kindOf(b.name); if (!k || b.soft && !/^(chest|rump)$/.test(b.of ?? '') || /_/.test(b.name)) continue; const F = far(b.name, 0.5); if (F.l.length < 12 || F.len < H0 * 0.04) continue; if (sticks(F) < (k[2] === 'cloth' ? 0.22 : 0.3)) continue;
    const tip = tipOf(F), deep = (() => { let c = 0, x = b.name; for (;;) { const q = kids(x).find((y) => kindOf(y.name)?.[2] === k[2]); if (!q || c > 8) return c; c++; x = q.name; } })(), up = (() => { let c = 0, x = b; while ((x = get(x.parent)) && kindOf(x.name)?.[2] === k[2] && c < 8) c++; return c; })(), long = F.len / H0, chain = deep + up + 1;
    let n = chain > 3 ? 1 : chain > 1 ? (long > 0.22 ? 2 : 1) : long > 0.4 ? 4 : long > 0.2 ? 3 : long > 0.1 ? 2 : 1; if (k[1] < 0.3) n = Math.min(n, long > 0.3 ? 2 : 1); if (k[2] === 'body') n = 1; if (deep && kids(b.name).some((q) => kindOf(q.name))) { const q = kids(b.name).find((q2) => kindOf(q2.name)); if (F.s(q.p) < 0.35) n = 1; }
    const parts = [b.name]; if (n > 1) { const cuts = Array.from({ length: n - 1 }, (_, i) => (i + 1) / n), names = cuts.map((_, i) => b.name + '_' + (i + 1)); split(b.name, F.s, cuts, 0.5 / n, joints(F, cuts), names); parts.push(...names); }
    rig.chains.push({ n: b.name, kind: k[2], soft: k[1], parts, tip, len: F.len, side: /L\d?$/.test(b.name) ? -1 : /R\d?$/.test(b.name) ? 1 : 0, deep, up });
  }
  // parents always before their children
  layout[0].rig = rig;
}
