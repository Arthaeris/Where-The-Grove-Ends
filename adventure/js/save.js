// THE SAVE: the team, the camp, the bag, and what was found. The rules of the first game (../game/js/rules) are classic scripts that share
// globals (use, stats, newFoe, KIND, RULE ...). ready() loads whatever of them the page has not loaded yet, and the data
// THREE JOURNEYS. The first one keeps the place that the only save had before
const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }, drop(k) { try { localStorage.removeItem(k); } catch { /* nothing to do */ } } };
export let slot = Math.min(3, Math.max(1, +keep.get('grove-slot') || 1));
export const SLOTS = 3, keyOf = n => 'grove.adventure' + (n > 1 ? '.' + n : ''), lifeOf = n => 'grove-life' + (n > 1 ? '.' + n : ''), choose = n => { slot = n; keep.set('grove-slot', String(n)); };
const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
// what one sees of a journey before it is loaded, or null where none has begun
export function journey(n) { const x = json(keep.get(keyOf(n))), l = json(keep.get(lifeOf(n))); if (x?.v !== 1 || !x.team?.length) return null; return { n, lead: x.team[0].n, lv: x.team[0].lv, friends: (x.team?.length ?? 0) + (x.camp?.length ?? 0) - 1, place: l?.place ?? 'The grove', time: l?.time ?? 0, at: l?.at ?? 0 }; }
// the one that was played last, or null where nobody has played yet
export const latest = () => journey(slot) ?? [1, 2, 3].map(journey).filter(Boolean).sort((a, b) => b.at - a.at)[0] ?? null;
// what was noted about the place where one stopped
export const life = (n = slot) => json(keep.get(lifeOf(n)));
// HOW ONE LIKES TO PLAY (how loud, which hand jumps) belongs to the phone, not to a journey
const HOW = 'grove-set', keepHow = () => { const t = JSON.stringify(save.set); if (t !== keepHow.was) keep.set(HOW, keepHow.was = t); };
// A JOURNEY AS A TEXT, to keep somewhere safe or to take to another phone
const flow = async (b, way) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(way)).arrayBuffer()), text64 = b => { let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export async function pack(n = waiting.on ? latest()?.n ?? slot : slot) { const b = new TextEncoder().encode(JSON.stringify({ s: json(keep.get(keyOf(n))), l: json(keep.get(lifeOf(n))) })); try { return 'GROVE1.' + text64(await flow(b, new CompressionStream('deflate-raw'))); } catch { return 'GROVE0.' + text64(b); } }
export async function unpack(t) { const m = /GROVE([01])\.([A-Za-z0-9_-]+)/.exec(String(t).replace(/\s+/g, '')); if (!m) return null; try { let b = bytes(m[2]); if (m[1] === '1') b = await flow(b, new DecompressionStream('deflate-raw')); const x = json(new TextDecoder().decode(b)); return x?.s?.v === 1 && x.s.team?.length && x.s.team.every(q => KIND[q.n] && q.lv > 0) ? x : null; } catch { return null; } }
export const insert = (n, x) => { const ok = keep.set(keyOf(n), JSON.stringify(x.s)); if (x.l) keep.set(lifeOf(n), JSON.stringify({ ...x.l, open: false })); else keep.drop(lifeOf(n)); return ok; };
const at = (p) => new URL(p, import.meta.url).href;
export const TEAM = 4;   // the leader and three others
export let TALES = {};
const SCRIPTS = [['icons.js', () => typeof ICONS], ['rules/data.js', () => typeof use], ['rules/battle.js', () => typeof strike], ['rules/realms.js', () => typeof gainXp], ['rules/save.js', () => typeof bondOf]];
let loading = null;
export const ready = () => (loading ??= (async () => {
  for (const [file, has] of SCRIPTS) if (has() === 'undefined') await new Promise((done, no) => { const e = document.createElement('script'); e.src = at('../../game/js/' + file); e.async = false; e.onload = done; e.onerror = () => no(new Error('could not load ' + file)); document.head.append(e); });
  const json = (f) => fetch(at('../../game/data/' + f)).then((r) => r.json());
  const [d, t] = await Promise.all([D ? null : json('game-data.json'), json('creature-texts.json').catch(() => ({}))]); if (d) use(d); TALES = t;
  RULE.evolveAt = [Infinity, Infinity]; // the adventure has its own way to grow up: js/evolve.js, called by battle/rules.js
  return true;
})());

// ---------- WHAT CAN BE HELD: one thing each. They are the charms of the first game that make sense for one creature
export const HOLDABLE = ['tooth', 'sting', 'nap', 'eye', 'heart', 'fern', 'coat', 'crown', 'iron', 'whet', 'shoes', 'scope', 'band', 'book', 'fang', 'ring', 'moon', 'fuse', 'echo', 'boots', 'dew', 'stand', 'open', 'horn', 'warm', 'mud', 'breath', 'prism', 'wild'];
export const FOOD = {
  berry: { name: 'Berry', many: 'Berries', icon: 'cherries', color: '#E2564A', text: 'Gives back half the health. Wild creatures love them.' },
  honey: { name: 'Honey', many: 'Honey', icon: 'drop', color: '#E09A1E', text: 'A wild creature trusts you much more after a taste.' },
  wake: { name: 'Wake Root', many: 'Wake Roots', icon: 'carrot', color: '#5C9A3A', text: 'Wakes a worn out creature, with half its health.' },
};
// things to grow with: a friend of this kind takes its new form with them, whatever its level
export const GEMS = {
  x_ember: { name: 'Ember Heart', icon: 'fire', color: '#ff9a4a', text: 'A Lavalamb grows with it.', who: 'Lavalamb', to: 'Magmaram' },
  x_lily: { name: 'Lily Crown', icon: 'plant', color: '#9be36a', text: 'A Tadpool grows with it.', who: 'Tadpool', to: 'Monsoad' },
  x_garnet: { name: 'Red Garnet', icon: 'diamond', color: '#ff6a78', text: 'A Chipmica grows with it.', who: 'Chipmica', to: 'Garnetail' },
  x_sapphire: { name: 'Sapphire', icon: 'diamond', color: '#6fb2ff', text: 'A Chipmica grows with it.', who: 'Chipmica', to: 'Sapphirrel' },
};
const HUES = { tooth: '#ff8a5a', sting: '#ffd24a', nap: '#9b8cff', eye: '#a68cff', heart: '#ff7da6', fern: '#6fd07a', coat: '#6fb2ff', crown: '#ffd24a', iron: '#b9c6da', whet: '#cfd8e6', shoes: '#5fd6c4', scope: '#e6a860', band: '#ff9f86', book: '#d9a878', fang: '#ff7d68', ring: '#c792ff', moon: '#8f7dff', fuse: '#ff9a4a', echo: '#4fd6b8', boots: '#7fd0ff', dew: '#6fd8ff', horn: '#e6b860', warm: '#ff8a5a', mud: '#c99a6a', breath: '#a8e0ff', prism: '#dd8cff', wild: '#7fd06a' };
export const isGear = (id) => HOLDABLE.includes(id) || id.startsWith('g_');
export function gearOf(id) { const c = CHARMS[id]; if (!c) return null; let i = 0; const l = Object.values(c.e); return { id, name: c.name, icon: c.icon, color: HUES[id] ?? '#a68cff', text: c.text.replace(/\{\}/g, () => { const v = l[i++] ?? 0; return Math.round(v * 100); }) }; }
export const CHARMS_ALL = () => Object.keys(CHARMS).filter(isGear).map((id) => ({ id, rare: CHARMS[id].rare ?? 0 }));
export const thing = (id) => (GEMS[id] ? { id, ...GEMS[id] } : FOOD[id] ? { id, ...FOOD[id] } : gearOf(id));

// ---------- NUMBERS OF ONE CREATURE, with what it holds
export const alone = (m) => ({ team: [m], charms: m.it && CHARMS[m.it] ? [m.it] : [], up: {}, twist: null, bag: {}, coins: 0, turn: 0, realm: 1, rooms: [], q: [], el: elOf(m) });
export const values = (m) => stats(m, alone(m));
export const maxHp = (m) => values(m).hp;
export const xpNeed = (m) => need(m);
export const starter = (n, lv = 5) => { const m = newStarter(n, lv); m.id = tag(); return m; };
export const wild = (n, lv, o) => { const m = newFoe(n, lv, o); m.id = tag(); return m; };
const tag = () => Math.random().toString(36).slice(2, 9);

const FRESH = () => ({ v: 1, team: [], camp: [], dex: [], seen: [], bag: { berry: 3, honey: 1, wake: 0 }, coins: 0, boss: {}, realm: {}, set: { sound: true, stick: 'left' } });
export const save = FRESH();
export let isNew = false;   // nobody has played here yet
// fills the save: with the journey n, or as a new one (n: 0). Always the same object, and the same one for each realm, so that everybody may hold on to them while another journey moves in.
// lead: who one is in a new game
export async function load(n = 0, lead = 'Whimlet') {
  await ready(); const x = n ? json(keep.get(keyOf(n))) : null, f = FRESH(), how = { ...f.set, ...(json(keep.get(HOW)) ?? json(keep.get(keyOf(slot)))?.set) }, realms = save.realm ?? {};
  for (const k in save) delete save[k]; Object.assign(save, f, x?.v === 1 ? x : {}); save.bag = { ...f.bag, ...save.bag }; save.set = how; { const now = save.realm ?? {}; for (const k in realms) { for (const q in realms[k]) delete realms[k][q]; Object.assign(realms[k], now[k]); } for (const k in now) realms[k] ??= now[k]; save.realm = realms; }
  const fine = (m) => m && KIND[m.n] && m.lv > 0; for (const k of ['team', 'camp']) save[k] = (Array.isArray(save[k]) ? save[k] : []).filter(fine).map(mend); for (const k of ['dex', 'seen']) save[k] = [...new Set(Array.isArray(save[k]) ? save[k] : [])].filter((n) => KIND[n]);
  isNew = !save.team.length && !save.camp.length; if (!save.team.length) save.team.push(save.camp.shift() ?? starter(lead, 5)); while (save.team.length > TEAM) save.camp.push(save.team.pop());
  for (const m of [...save.team, ...save.camp]) meet(m.n); if (!trying.on) keepHow(); return save;
}
function mend(m) { m.id ??= tag(); m.b ??= [0, 0, 0]; m.v ??= 8; m.xp ??= 0; m.mv = (m.mv ?? []).filter((id) => MOVES[id]).slice(0, 4); if (!m.mv.length) m.mv = known(m).slice(-4); refill(m); if (m.it && !CHARMS[m.it]) delete m.it; m.hp = Math.max(0, Math.min(maxHp(m), m.hp ?? 1)); return m; }
// while something is only tried out, nothing is written
export const trying = { on: false };
// and nothing is written before a new journey has really begun, or an empty place would look like a journey
export const waiting = { on: false };
export function store() { if (trying.on) return true; keepHow(); if (waiting.on) return true; try { localStorage.setItem(keyOf(slot), JSON.stringify(save)); return true; } catch (e) { console.warn('The save could not be stored', e); return false; } }
// a new journey has begun here: where the one before had stopped is forgotten
export const begin = () => keep.drop(lifeOf(slot));
export function wipe() { try { localStorage.removeItem(keyOf(slot)); } catch { /* nothing to do */ } }
// seen: whoever one has met in a fight, friend or not. first: where that was
export const spot = (n, where) => { if (!save.seen.includes(n)) save.seen.push(n); (save.first ??= {})[n] ??= where; };
export const meet = (n) => { if (!save.dex.includes(n)) { save.dex.push(n); return true; } return false; };

// ---------- TEAM AND CAMP
export const isFull = () => save.team.length >= TEAM;
// a new friend. Goes into the team, or to the camp if the team is full. Gives back 'team' or 'camp'. (Who should make room is asked by screens.js: welcome())
export function join(m) { m.id ??= tag(); delete m.x; delete m.tw; refill(m); m.hp = Math.max(1, Math.min(m.hp, maxHp(m))); meet(m.n); const to = isFull() ? 'camp' : 'team'; if (to === 'camp') m.hp = maxHp(m); save[to].push(m); store(); return to; }
// changes the places of two in the team (i, j numbers), or of one in the team with one in the camp: swap(i, { camp: j })
export function swap(i, j) {
  const T = save.team, C = save.camp;
  if (typeof j === 'object') { const c = C[j.camp]; if (!c || !T[i]) return false; C[j.camp] = T[i]; T[i] = c; rest(C[j.camp]); } else { if (!T[i] || !T[j]) return false; [T[i], T[j]] = [T[j], T[i]]; }
  store(); return true;
}
export function toCamp(i) { if (save.team.length < 2 || !save.team[i]) return false; const [m] = save.team.splice(i, 1); rest(m); save.camp.push(m); store(); return true; }
export function toTeam(j) { if (isFull() || !save.camp[j]) return false; save.team.push(...save.camp.splice(j, 1)); store(); return true; }
const rest = (m) => { m.hp = maxHp(m); m.st = ''; };   // whoever is at the camp sleeps well
// heals: heal() everybody fully, heal(m) one fully, heal(m, 0.5) by half of its health
export function heal(m, share = 1) { for (const x of m ? [m] : save.team) { const max = maxHp(x); x.hp = Math.min(max, x.hp + Math.ceil(max * share)); if (share >= 1) refill(x); } store(); }
// into the bag
export function give(id, n = 1) { save.bag[id] = Math.max(0, (save.bag[id] ?? 0) + n); store(); return save.bag[id]; }
export const has = (id) => save.bag[id] ?? 0;
// feeds one. False if it would do nothing
export function feed(m, id = 'berry') { const max = maxHp(m); if (!has(id) || (id === 'berry' ? m.hp <= 0 || m.hp >= max : m.hp > 0)) return false; m.hp = Math.min(max, m.hp + Math.ceil(max * 0.5)); give(id, -1); return true; }
// gives it something to hold (id), or takes it away (null). What it held goes back to the bag
export function hold(m, id) { if (id && !has(id)) return false; const share = m.hp / maxHp(m); if (m.it) save.bag[m.it] = has(m.it) + 1; delete m.it; if (id) { m.it = id; save.bag[id]--; } if (m.hp > 0) m.hp = Math.max(1, Math.min(maxHp(m), Math.round(share * maxHp(m)))); store(); return true; }
// takes move `id` in the place of number i
export function teach(m, id, i = m.mv.length) { if (m.mv.includes(id)) return false; if (m.mv[i]) m.kn = [...new Set([...(m.kn ?? []), m.mv[i]])]; m.mv[i] = id; m.kn = [...new Set([...(m.kn ?? []), id])]; m.u = m.mv.map((x) => moveOf(x).u); store(); return true; }
export const knows = (m) => known(m);
