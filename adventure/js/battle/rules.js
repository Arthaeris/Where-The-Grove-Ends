// BETWEEN THE RULES OF THE FIRST GAME AND THIS ONE. The rules (../../../game/js/rules) want a "run" of the old game. Here a stand-in is made that has
// only what a single fight needs, and what a win brings is told in notes that battle.js can show
import { save, alone, values, meet, has } from '../save.js';
import { nextForm } from '../evolve.js';
import { petals } from '../confidence.js';
const side = (m, run) => ({ n: m.n, v: m.v, hp: m.hp, max: stats(m, run).hp, st: m.st, g: { ...m.g }, lv: m.lv, xp: m.xp });
globalThis.sideOf ??= side;   // the rules ask for it. In the first game it stood in show.js
export const sideOfFoe = (m) => side(m, null), sideOfMine = (m) => side(m, alone(m));
// how hard wild ones hit grows gently with their level: the later numbers of the old game were made for a bag full of charms
const depth = (lv) => (lv < 14 ? 1 : lv < 22 ? 2 : 3);
export const GRANDS = { wonder: 'World Unwoven', nature: 'Green Embrace', fire: 'Heart of the Mountain', water: 'The Great Wave', earth: 'Falling Hill', air: 'Eye of the Storm', spark: 'Thousand Volts', frost: 'Endless Winter', light: 'Second Sun', dusk: 'Last Light', crystal: 'Diamond Forest', spore: 'The Big One', dream: 'Falling Moon', echo: 'The Loudest Note', none: 'Everything It Has' };

export function makeRun(foe, { boss = null, el = null } = {}) {
  const run = { rooms: [{ c: 0, k: boss ? 'legend' : 'wild', m: foe, q: [] }], pos: 0, team: save.team.filter((m) => m.hp > 0), charms: [], twist: null, up: {}, bag: save.bag, coins: 0, turn: 0, realm: depth(foe.lv), hard: 1, calm: 0, q: [], rests: 0, el: el ?? elOf(foe) };
  if (!run.team.length) { const m = save.team[0]; m.hp = 1; run.team = [m]; }
  if (boss) { const id = 'big_' + elOf(foe); MOVES[id] ??= { p: 85, h: 1, u: 1, charge: 1, el: elOf(foe), name: GRANDS[elOf(foe)] ?? GRANDS.none, text: 'It gathers for a turn', grand: 1, brings: '' }; if (!foe.mv.includes(id)) foe.mv = [...foe.mv, id]; foe.u = foe.mv.map((x) => (x === id ? 0 : 99)); foe.x ??= 1.1 - 0.08 * (boss.wins ?? 0); foe.hp = stats(foe).hp; }
  if (!boss && foe.x === undefined) { const k = foe.hp / stats(foe).hp; foe.x = foe.lv < 6 ? 1.05 : 1.2; foe.hp = Math.ceil(stats(foe).hp * Math.min(1, k)); }
  refillKeep(foe); arm(run); return run;
}
const refillKeep = (m) => { m.st = m.st ?? ''; if (!m.u) m.u = m.mv.map((id) => moveOf(id).u); };
// only the one that fights brings its own thing along
export const arm = (run) => { const it = run.team[0].it; run.charms = it && CHARMS[it] ? [it] : []; };
const names = new Map(); const idOf = (mv) => { if (!names.size || !names.has(mv)) for (const id in MOVES) names.set(MOVES[id], id); return names.get(mv); };
// the notes of what just happened, with what the show wants to know about them
export function notes() { const l = moments; moments = []; return l.map((e) => { const id = e.mv?.name ? idOf(e.mv) : null; return { ...e, id, grand: !!e.mv?.grand && !!e.lines, charging: !!e.mv?.charge && !e.lines && !e.n && !e.miss, asleep: /asleep/.test(e.open ?? '') && e.idle }; }); }
export const clean = (m) => { for (const k of ['g', 'ch', 'tired', 'sh']) delete m[k]; };

// ---------- BEFRIEND. The weaker the foe, the better. Honey helps a lot, and it remembers each kindness
export const odds = (run, treat) => { const foe = foeOf(run); return Math.min(0.96, befriendOdds(run) + (treat === 'honey' ? 0.35 : 0.08) - Math.max(0, foe.lv - run.team[0].lv) * 0.03); };
export const mood = (run) => { const x = odds(run, has('berry') ? 'berry' : 'honey'); return x > 0.68 ? 3 : x > 0.42 ? 2 : 1; };

// a new form, one at a time. at (js/evolve.js): where and when that is. Whimlet goes on knowing what it knew
function become(m, own, n) { if (!n) return; const old = known(m); if (m.n === 'Whimlet') m.kn = [...new Set([...(m.kn ?? []), ...old])]; m.n = n; known(m).filter((id) => !old.includes(id)).slice(0, Math.max(0, 4 - m.mv.length)).forEach((id) => m.mv.push(id)); if (m.hp > 0) m.hp = stats(m, own).hp; }
// with a thing to grow with (save.js: GEMS), outside of a fight
export function growInto(m, to) { const was = m.n, share = m.hp / values(m).hp; become(m, alone(m), to); m.u = m.mv.map((id, i) => m.u?.[i] ?? moveOf(id).u); m.hp = Math.max(1, Math.round(share * values(m).hp)); meet(m.n); return was; }
// ---------- WHAT A FIGHT TEACHES. In the order of the team: {m, was, now, got, lines, learns, wants}
export function grow(run, foe, { boss = false, friend = false, el = null, at = {} } = {}) {
  const out = []; for (const m of save.team) {
    const own = alone(m); own.el = el && el !== 'wonder' ? el : elOf(foe) !== 'wonder' ? elOf(foe) : 'nature'; const fought = run.used?.has(m) || m === run.team[0], B = RULE, hurt = m.hp <= 0; if (hurt) m.hp = 0;
    const got = (foe.lv + Math.max(0, foe.lv - m.lv) * B.catchUp) * (boss ? 2 : 1) * (friend ? 0.8 : 1) * (1 + boon(m, own, 'xp')) * (fought ? 1 : B.benchXp) * (hurt ? B.faintXp : 1), was = side(m, own), old = known(m), had = [...m.mv];
    const lv = m.lv; gainXp(save, own, m, got); news = []; if (m.lv > lv) become(m, own, nextForm(m.n, m.lv, { ...at, others: petals(m, 'others') })); const now = side(m, own); if (now.n !== was.n) meet(now.n); const fresh = known(m).filter((id) => !old.includes(id)); m.u = m.mv.map((id, i) => m.u[i] ?? moveOf(id).u);
    out.push({ m, was, now, got: Math.round(got), learns: m.mv.filter((id) => !had.includes(id)), wants: fresh.filter((id) => !m.mv.includes(id)) });
  } return out;
}
// after a fight everybody catches their breath. The worn out get up again
export function rest() { for (const m of save.team) { const max = values(m).hp; refill(m); m.hp = m.hp <= 0 ? Math.ceil(max * 0.4) : Math.min(max, m.hp + Math.ceil(max * 0.3)); } }
