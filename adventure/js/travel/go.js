// THE JUMP to a place on the map. It is the Heartstep that leads to the valley, only with another goal. Where the valley leads back to stays as it was
import { V, step } from '../world/field.js';
import { WORLDS } from './places.js';
export async function travel(q, { w, game, H, sound, tune, store }) {
  if (w.busy || w.inFight || w.flying || !w.m.ground || game.stepping) return false; game.stepping = true; w.hush(true); H.quiet(); const a = '#ffb9d2', b = '#bdf0ff', { val, anti, rib, ring } = game;
  const wave = async (n, out) => { for (let i = 0; i < n; i++) { w.fx.ring?.(w.m.feet(), w.m.up, { color: i % 2 ? b : a, size: (out ? 1.2 : 2.6) + i * (out ? 0.9 : -0.5), life: 0.8 }); await w.wait(0.17); } };
  try {
    sound.play('crystal', { rate: 0.7, gain: 0.7 }); wave(4, true); w.fx.burst?.('sparkle', w.m.p, w.m.up, { color: a, n: 16, size: 1.2 });
    await w.over(0.85, k => { const c = w.me; c.blink = -0.05; c.squash = 1 + 0.1 * Math.sin(k * 6) - 0.12 * k + 1.5 * step(0.72, 1, k); c.shown = 1 - step(0.8, 1, k); c.act = ''; }, x => x); w.fx.burst?.('star', w.m.p, w.m.up, { color: a, n: 14 }); sound.play('whoosh', { rate: 1.3 }); H.veil(true); await w.wait(0.32); await new Promise(ok => setTimeout(ok, 40));
    const to = q.side ? anti : { ribbon: rib, ring }[q.world] ?? null; if (val.here) val.leave(); for (const r of [anti, rib, ring]) if (r !== to) r.leave(); to?.enter(); const s = q.at(); w.put(s.p, s.ahead); w.inside = q.inner || q.side < 0 ? 1 : 0; w.blended = -1; w.meSet = false; w.me.shown = 0; w.cam.fresh = true; if (w.rift) w.rift.cool = 4; for (const x of w.wilds ?? []) x.cool = Math.max(x.cool ?? 0, 6); sound.music(tune()); (globalThis.save.realm.travel ??= {})[q.id] = 1; store();
    await w.wait(0.12); H.veil(false); sound.play('spin', { rate: 0.9, gain: 0.6 }); wave(3, false); w.fx.burst?.('sparkle', w.m.p, w.m.up, { color: b, n: 18, size: 1.2 }); await w.over(0.45, k => { w.me.shown = step(0, 0.5, k); w.me.squash = 1 + 0.9 * (1 - k) * Math.cos(k * 7); });
  } finally { H.veil(false); w.me.shown = 1; w.me.squash = 1; game.stepping = false; w.hush(false); }
  H.card(q.side ? 'The Anti-Grove' : q.name, q.side ? `below ${WORLDS[q.world].name.replace(/^The/, 'the').replace(/^Hollow/, 'the hollow')}, ${q.side > 0 ? 'light' : 'dark'} side` : WORLDS[q.world].name); return true;
}
