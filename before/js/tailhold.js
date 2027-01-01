// ANNUROBOROS NEVER LETS GO OF ITS TAIL. In the sculpture the ring hangs on the body and only the head turns, so a turned head would bite into nothing.
// Here the last stretch of the ring is given to the head, more and more the nearer it comes to the mouth: the body bends, the tip stays between the teeth. The game's own file is left as it is
const done = new WeakMap(), { atan2, hypot, max, min, PI } = Math, TAU = PI * 2, step = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function holdTail(name, kit) {
  if (name !== 'annuroboros' || !kit?.geo) return kit; const L = kit.layout, head = L.findIndex(l => l.name === 'head'), own = L.map(l => /^(head|beard|beam|eye|lid|jaw)/i.test(l.name) || /^(head|beard|beam)/.test(l.parent ?? ''));
  const patch = g => { const P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight; if (!I || g.userData.loose) return; let r = done.get(I); if (!r) {
      const i2 = I.clone(), w2 = W.clone(), slot = [0, 1, 2, 3]; for (let i = 0; i < P.count; i++) { const big = slot.reduce((a, j) => (W.getComponent(i, j) > W.getComponent(i, a) ? j : a), 0); if (own[I.getComponent(i, big)]) continue; const x = P.getX(i), y = P.getY(i) - 2.42, z = P.getZ(i); let a = atan2(x, y); if (a < 0) a += TAU; if (a < 0.5 && z > 0.5 && hypot(x, y - 1.75) < 0.5) a += TAU;
        const k = step(5.0, 6.15, a); if (k <= 0) continue; const l = slot.map(j => [I.getComponent(i, j), W.getComponent(i, j) * (1 - k)]), h = l.find(q => q[0] === head); if (h) h[1] += k; else { l.sort((p, q) => q[1] - p[1]); l[3] = [head, k]; } const all = l.reduce((s, q) => s + q[1], 0) || 1; l.forEach((q, j) => { i2.setComponent(i, j, q[0]); w2.setComponent(i, j, q[1] / all); }); }
      done.set(I, r = [i2, w2]); }
    g.userData.loose = [I, W]; g.setAttribute('skinIndex', r[0]); g.setAttribute('skinWeight', r[1]); };
  patch(kit.geo); for (const l of kit.geo.userData.levels ?? []) if (l.geo) patch(l.geo); return kit;
}
