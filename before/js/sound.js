// THE SOUND: everything is worked out by the phone itself, once, and then played from memory.
// new Sound(); wake() on the first touch; play(name, { rate, gain, pan, on }) with on: the ground under 'step' and 'land'; music(name) fades over; music(null) fades out;
// mute(on): all silent; pause(on): the music rests; duck(on): the music goes softer; ready(name): works out a tune before it is needed
import { NOISES, SAME, GROUND } from './art/noises.js';
import { band, room } from './art/voices.js';
import { TUNES, score, notes } from './art/tunes.js';

export const SOUNDS = Object.keys(NOISES), MUSIC = Object.keys(TUNES);
const Offline = globalThis.OfflineAudioContext ?? globalThis.webkitOfflineAudioContext, SR = 44100, MR = 28000;
const finish = ctx => new Promise((ok, no) => { ctx.oncomplete = e => ok(e.renderedBuffer); const p = ctx.startRendering(); p?.then?.(ok, no); });

// several at a time, not all at once
async function some(list, n, f) { let i = 0; await Promise.all([...Array(n)].map(async () => { while (i < list.length) { const k = i++; await f(list[k], k); } })); }
// a small stage: an offline context with its instruments and a room
function stage(ch, sec, rate, [size, dark, wetness], loud = 1) { const ctx = new Offline(ch, Math.ceil(sec * rate), rate), out = ctx.createGain(), wet = ctx.createGain(), r = room(ctx, size, dark); out.gain.value = loud; wet.gain.value = wetness; out.connect(ctx.destination); wet.connect(r); r.connect(out); return { ctx, V: band(ctx, out, wet) }; }

// one effect -> a buffer. It is brought to full height; how loud it should be is in the table. The end fades to nothing
// many sounds are worked out in one go, one after the other on the same tape, and then cut apart. (An iPhone is slow to give back the memory of each such workshop)
export async function noises(names) {
  let at = 0; const cuts = names.map(n => { const long = NOISES[n][0], c = [n, at, long]; at += long + 0.12; return c; }), { ctx, V } = stage(1, at, SR, [1.1, 0.5, 0.5]); for (const [n, t] of cuts) NOISES[n][2](V, t + 0.001); const tape = (await finish(ctx)).getChannelData(0), e = Math.round(0.03 * SR);
  return cuts.map(([n, t, long]) => { const o = Math.round(t * SR), l = Math.ceil(long * SR), d = tape.slice(o, o + l), b = new AudioBuffer({ numberOfChannels: 1, length: l, sampleRate: SR }); let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); const k = 0.95 / (m || 1); for (let i = 0; i < d.length; i++) d[i] *= k * Math.min(1, (d.length - 1 - i) / e); b.copyToChannel(d, 0); return [n, b]; });
}
// a tune as one buffer that repeats without a seam: what still sounds at the end is laid over the beginning.
// It is played in short pieces that are laid over each other, which is many times quicker than in one go
export async function tune(name) {
  const { S, from, long } = score(name), all = notes(name), A = Math.round(from * MR), Z = Math.round(long * MR), piece = 7.5, L = new Float32Array(Z), R = new Float32Array(Z), parts = [...Array(Math.ceil(long / piece))].map((_, i) => i * piece);
  await some(parts, 2, async t0 => { const mine = all.filter(n => n[0] >= t0 && n[0] < t0 + piece); if (!mine.length) return; let end = 1; for (const [t, v, a] of mine) end = Math.max(end, t - t0 + (HELD.has(v) ? a[1] : 0) + (v === 'air' ? a[0].d : 1.6)); const { ctx, V } = stage(2, end + S.room[0] * 0.75, MR, S.room, 0.7); for (const [t, v, a] of mine) V[v](t - t0, ...a);
    const b = await finish(ctx), o = Math.round(t0 * MR); [L, R].forEach((to, c) => { const d = b.getChannelData(c); for (let i = 0, k = o; i < d.length; i++, k++) { if (k >= Z) k = A; to[k] += d[i]; } }); });
  // even loudness, soft peaks
  let peak = 0, sum = 0; for (let i = 0; i < Z; i++) sum += L[i] * L[i] + R[i] * R[i]; const k = S.loud / Math.sqrt(sum / Z / 2), buffer = new AudioBuffer({ numberOfChannels: 2, length: Z, sampleRate: MR }); for (const [c, d] of [[0, L], [1, R]]) { for (let i = 0; i < Z; i++) { const x = d[i] * k, a = Math.abs(x); if (a > peak) peak = a; d[i] = a < 0.7 ? x : Math.sign(x) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28)); } buffer.getChannelData(c).set(d); } return { buffer, from: A / MR, to: Z / MR, peak, name };
}
const HELD = new Set(['flute', 'pad', 'choir', 'brass', 'lead', 'bow', 'bass']);

export class Sound {
  constructor() { this.ctx = null; this.where = new Map(); this.tunes = new Map(); this.now = null; this.want = null; this.off = false; this.rest = false; this.soft = 1; this.last = new Map(); this.chain = 0; this.chainAt = 0; this.busy = null; this.next = []; this.volume = { music: 0.55, sound: 0.9 }; }
  // must be called from a touch, the first time. Calling it again does no harm
  wake() {
    if (!this.ctx) { const C = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!C || !Offline) return; try { this.ctx = new C({ latencyHint: 'interactive' }); } catch { return; }
      const x = this.ctx, c = x.createDynamicsCompressor(); this.master = x.createGain(); this.master.gain.value = this.off ? 0 : 1; c.threshold.value = -9; c.knee.value = 8; c.ratio.value = 5; c.attack.value = 0.004; c.release.value = 0.16; this.master.connect(c); c.connect(x.destination); this.fx = x.createGain(); this.fx.gain.value = this.volume.sound; this.fx.connect(this.master); this.low = x.createGain(); this.low.gain.value = this.level(); this.low.connect(this.master); this.load();
      document.addEventListener('visibilitychange', this.seen = () => { if (document.hidden) this.ctx?.suspend?.(); else this.ctx?.resume?.()?.catch?.(() => {}); }); }
    if (this.ctx.state !== 'running') this.ctx.resume?.()?.catch?.(() => {});
  }
  level() { return this.rest ? 0 : this.volume.music * this.soft; }
  async load() { const t = Date.now(); const packs = []; for (let i = 0; i < SOUNDS.length; i += 14) packs.push(SOUNDS.slice(i, i + 14)); for (const [i, l] of packs.entries()) { try { for (const [n, b] of await noises(l)) this.where.set(n, b); } catch (e) { console.warn('Sound', l, e); } if (i === 1) { this.set = true; this.turn(); } } this.took = Date.now() - t; }
  play(name, { rate = 1, gain = 1, pan = 0, on } = {}) {
    if (name === 'step') name = GROUND[on] ?? 'grass'; else if (name === 'land' && on && on !== 'grass') this.play('step', { on, gain: gain * 1.5 }); name = SAME[name] ?? name; const s = this.where.get(name), x = this.ctx; if (!s || !x || this.off || x.state !== 'running') return; const t = x.currentTime; if (t - (this.last.get(name) ?? -1) < 0.035) return; this.last.set(name, t);
    // things collected one after the other climb the scale
    if (name === 'collect' && rate === 1) { this.chain = t - this.chainAt < 1.4 ? Math.min(14, this.chain + 1) : 0; this.chainAt = t; rate = 2 ** (CLIMB[this.chain] / 12); } else if (VARY.has(name)) rate *= 0.93 + Math.random() * 0.14;
    const n = x.createBufferSource(), g = x.createGain(); n.buffer = s; n.playbackRate.value = rate; g.gain.value = NOISES[name][1] * gain * 1.5; n.connect(g); if (pan && x.createStereoPanner) { const p = x.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(this.fx); } else g.connect(this.fx); n.start(t);
  }
  // from: where in the tune to begin, in seconds, asked at the very moment it starts (the film goes on while its music is still being worked out)
  music(name, fade = 1.4, from = null) { if (name && !TUNES[name]) return; this.want = name ?? null; this.fade = fade; this.from = from; this.turn(); }
  // how far the tune that plays now has come
  time(name) { return this.now?.name === name && this.ctx.state === 'running' ? this.ctx.currentTime - this.now.at : null; }
  // how loud. x: { music, sound }, 0 to 1
  loud(x) { Object.assign(this.volume, x); if (!this.ctx) return; this.fx.gain.setTargetAtTime(this.volume.sound, this.ctx.currentTime, 0.04); this.low.gain.setTargetAtTime(this.level(), this.ctx.currentTime, 0.04); }
  // the tune that is wanted: work it out if need be, then fade over
  async turn() {
    if (!this.ctx || this.busy || !this.set) return; const name = this.want; if ((this.now?.name ?? null) === name) return; if (!name) return this.stop(this.fade);
    let T = this.tunes.get(name); if (!T) { T = await this.make(name); if (!this.ctx) return; if (!T) { this.want = null; return this.turn(); } if (this.want !== name) return this.turn(); }
    this.stop(this.fade); const x = this.ctx, n = x.createBufferSource(), g = x.createGain(), t = x.currentTime + 0.03; n.buffer = T.buffer; n.loop = !TUNES[name].once; n.loopStart = T.from; n.loopEnd = T.to; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (name === 'win' ? 0.02 : this.fade * 0.8)); n.connect(g); g.connect(this.low); const o = Math.max(0, this.from?.() ?? 0); this.from = null; if (n.loop || o < T.to) n.start(t, n.loop ? o % T.to : o); this.now = { name, n, g, at: t - o }; this.ahead();
  }
  async make(name) { this.busy = name; let T = null; try { T = await tune(name); this.tunes.set(name, T); if (this.tunes.size > 4) for (const k of this.tunes.keys()) if (k !== name && k !== this.want) { this.tunes.delete(k); break; } } catch (e) { console.warn('Music', e); } this.busy = null; return T; }
  // only the tune that plays stays in memory
  spare() { for (const k of [...this.tunes.keys()]) if (k !== this.now?.name) this.tunes.delete(k); }
  ready(name) { if (TUNES[name] && !this.tunes.has(name) && !this.next.includes(name)) this.next.push(name); this.ahead(); }
  // works before the first touch, too: working out a tune needs no permission, only playing it does
  async ahead() { if (this.busy || this.ctx && !this.set) return; const n = this.next.shift(); if (!n) return; if (!this.tunes.has(n)) await this.make(n); if (this.ctx) await this.turn(); this.ahead(); }
  stop(fade = 1) { const o = this.now; this.now = null; if (!o) return; const t = this.ctx.currentTime, p = o.g.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + fade); try { o.n.stop(t + fade + 0.05); } catch { /* it never began */ } }
  duck(on = true, to = 0.35) { this.soft = on ? to : 1; this.low?.gain.setTargetAtTime(this.level(), this.ctx.currentTime, 0.2); }
  pause(on = true) { this.rest = on; this.low?.gain.setTargetAtTime(this.level(), this.ctx.currentTime, 0.12); }
  mute(on = true) { this.off = on; this.master?.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, 0.05); }
  forget(name) { if (this.now?.name !== name) this.tunes.delete(name); }
  dispose() { if (this.seen) document.removeEventListener('visibilitychange', this.seen); this.ctx?.close?.(); this.ctx = null; this.tunes.clear(); this.where.clear(); }
}
const CLIMB = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24], VARY = new Set(['grass', 'stone', 'glass', 'sand', 'snow', 'wade', 'hit', 'heavy', 'blip', 'land', 'jump', 'miss', 'whoosh']);
// for checks: how loud an effect comes out
export const LOUD = n => NOISES[n][1] * 1.5 * 0.9;
