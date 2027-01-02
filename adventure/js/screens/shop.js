// TWO WHO LIVE BY THE SPRING. Fungastropod has things to give away for hums: shop(). Crabernacle collects the song of the world: choir(). It gives nothing back, but the valley gets its music
// Light on air, like the other pages, but one sees the keeper all the while: the world goes on behind it
import { save, store, give, has, thing, CHARMS_ALL, GEMS, teach, knows } from '../save.js';
import { el, icon, button, css, badge } from '../battle/hud.js';
import { stage } from '../view.js';
import { song } from '../art/tunes.js';
import { humsIcon } from '../hud.js';
const G = () => globalThis.game;
export const DECO = { d_lights: { name: 'Lights over the spring', icon: 'sparkle', color: '#ffd98a', price: 40, text: 'A string of little lanterns, from shore to shore.' }, d_flowers: { name: 'A ring of flowers', icon: 'plant', color: '#ff9ccb', price: 60, text: 'They open wherever somebody is at home.' }, d_swing: { name: 'A swing', icon: 'heart', color: '#ffb36a', price: 90, text: 'For two. Or for one big one.' }, d_boat: { name: 'A boat of moonlight', icon: 'moon', color: '#b8c8ff', price: 120, text: 'It goes round and round on the warm water.' } };
const TEACH = { name: 'A new move', icon: 'music-notes', color: '#7fe0c8', text: 'One friend remembers a move it has forgotten, or learns one early.' };
// what the shelves hold today: the same all day, and new ones tomorrow
const day = () => { const d = new Date(); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); };
function today() { let s = day() * 2654435761 % 4294967296; const r = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296), free = (save.realm.anti?.free?.length ?? 1) + (save.boss.umbrarch?.wins ?? 0) / 3, all = CHARMS_ALL().filter((c) => c.rare <= (free < 1.5 ? 0 : free < 3 ? 1 : 2)), out = []; while (out.length < 3 && all.length) out.push(all.splice(Math.floor(r() * all.length), 1)[0]); return out.map((c) => ({ id: c.id, price: [60, 110, 180][c.rare] + Math.round(r() * 2) * 10 })); }
const gem = () => { const l = Object.keys(GEMS).filter((id) => save.dex.includes(GEMS[id].who)); const l2 = l.length ? l : Object.keys(GEMS); return l2[day() % l2.length]; };
export function wares() {
  const sold = save.shop?.day === day() ? save.shop.sold : [], deco = Object.keys(DECO).find((k) => !save.realm.valley.deco?.includes(k));
  return [{ id: 'berry', price: 8 }, { id: 'honey', price: 12 }, { id: 'wake', price: 30 }, { id: 'move', price: 90, one: TEACH }, ...today().map((x) => ({ ...x, once: true, gone: sold.includes(x.id) })), deco ? { id: deco, price: DECO[deco].price, one: DECO[deco], deco: true } : { id: gem(), price: 150 }, ...(deco ? [{ id: gem(), price: 150 }] : [])].slice(0, 10);
}
// every move that one of this kind can ever know, and does not use right now
const could = (m) => [...new Set([...learnset(m.n), ...knows(m)])].filter((id) => !m.mv.includes(id));
const pane = (root, title, ...kids) => { root.querySelector('.s-sheet')?.remove(); const s = el('div', 's-sheet', el('div', 's-pane', el('h3', '', title), ...kids)); s.addEventListener('click', (e) => { if (e.target === s) s.remove(); }); root.append(s); return s; };
const line = (left, name, text, right, f) => button('s-line', name, f, left, el('span', 's-words', el('strong', '', name), text ? el('small', '', text) : null), right ? el('span', 's-right', right) : null);
const spr = (n) => { const B = globalThis.__book, i = B.indexOf(n), s = el('i', 'spr'); s.style.backgroundPosition = `${((i % 16) / 15) * 100}% ${(((i / 16) | 0) / 10) * 100}%`; return s; };
// the frame of both: what lies over the picture, how one leaves
async function open(cls, draw) {
  css('battle.css'); css('screens.css'); globalThis.__book ??= (await import('./order.js')).BOOK; const root = el('div', 'scr ' + cls + ' in'); root.setAttribute('role', 'dialog'); for (const n of ['pointerdown', 'pointermove', 'touchstart', 'touchmove']) root.addEventListener(n, (e) => e.stopPropagation(), { passive: true }); stage().append(root);
  return new Promise((done) => { const shut = () => { removeEventListener('keydown', keys); store(); root.classList.add('gone'); setTimeout(() => root.remove(), 260); done(); }, keys = (e) => { if (e.key === 'Escape') shut(); }; addEventListener('keydown', keys); const again = () => { const keep = root.querySelector('.s-hint'); root.replaceChildren(el('div', 'k-shade'), el('header', 'k-head', button('s-icon', 'Close', shut, icon('x', 24, true)), el('span', 'k-coins', el('b', '', String(save.coins ?? 0)), humsIcon())), ...draw(root, again, shut), ...(keep ? [keep] : [])); }; again(); });
}
const tell = (root, text) => { root.querySelector('.s-hint')?.remove(); const h = el('div', 's-hint', text); root.append(h); setTimeout(() => h.remove(), 2200); };
const pay = (n) => { save.coins -= n; store(); G().sound?.play('collect', { rate: 0.7 }); globalThis.world?.hud.coins(save.coins); };
// ---------- THE SHOP
export function shop() {
  let pick = 'berry'; return open('shop', (root, again) => {
    const l = wares(); if (!l.some((x) => x.id === pick)) pick = 'berry'; const look = (x) => x.one ?? thing(x.id), now = l.find((x) => x.id === pick), t = look(now), poor = (save.coins ?? 0) < now.price, own = now.one ? 0 : has(now.id);
    const take = () => {
      if (now.gone) return; if (poor) return tell(root, `That takes ${now.price - save.coins} more ${now.price - save.coins === 1 ? 'hum' : 'hums'}.`); if (now.id === 'move') return lesson(root, now.price, again);
      pay(now.price); if (now.deco) { (save.realm.valley.deco ??= []).push(now.id); G().val.decorate?.(); } else give(now.id, 1); if (now.once) { if (save.shop?.day !== day()) save.shop = { day: day(), sold: [] }; save.shop.sold.push(now.id); } store(); again(); tell(root, now.deco ? 'Look outside!' : t.name + ' is in your bag.'); G().sound?.play('solved', { gain: 0.5 }); };
    return [el('div', 'k-shelf', ...l.map((x) => { const q = look(x), o = el('span', 's-orb lg', icon(q.icon, 26)); o.style.setProperty('--c', q.color); return button('k-ware' + (x.id === pick ? ' on' : '') + (x.gone ? ' gone' : (save.coins ?? 0) < x.price ? ' dear' : ''), q.name + ', ' + x.price + ' hums', () => { pick = x.id; G().sound?.play('blip'); again(); }, o, el('span', 'k-price', x.gone ? 'Taken' : String(x.price), x.gone ? null : humsIcon())); })),
      el('div', 'k-foot', el('div', 'k-what', el('strong', '', t.name), el('p', '', t.text.replace(/([^.])$/, '$1.') + (own ? ` You have ${own}.` : ''))), now.gone ? el('small', '', 'Back another day') : button('s-big' + (poor ? ' plain' : ' gold'), 'Take it', take, 'Take it'))]; });
}
function lesson(root, price, again) { const l = save.team; pane(root, 'Who shall learn something?', ...l.map((m) => { const c = could(m); return line(spr(m.n), m.n, c.length ? c.length + (c.length === 1 ? ' move' : ' moves') + ' to choose from' : 'It knows everything it can know', 'Lv ' + m.lv, () => { if (!c.length) return; pane(root, m.n + ': which move?', ...c.map((id) => { const mv = moveOf(id); return line(badge(mv.el, 40), mv.name, mv.text, mv.p > 1 ? String(mv.p) : '', () => { const fin = (i) => { pay(price); teach(m, id, i); G().sound?.play('learn'); again(); tell(root, m.n + ' knows ' + mv.name + ' now.'); }; if (m.mv.length < 4) return fin(m.mv.length); pane(root, 'Instead of which one?', ...m.mv.map((x, i) => line(badge(moveOf(x).el, 40), moveOf(x).name, moveOf(x).text, '', () => fin(i)))); }); })); }); })); }
// ---------- THE SONG OF THE WORLD
export const STEPS = [[100, 'The river gets its voice'], [250, 'The ground joins in, deep down'], [500, 'The wind has found its tune'], [1000, 'Everybody hums along'], [2000, 'And now it is whole']];
export const voices = () => STEPS.filter(([n]) => (save.song ?? 0) >= n).length; export const tuned = () => { song.n = voices(); };
export function choir() {
  return open('choir', (root, again) => {
    const s = save.song ?? 0, k = voices(), next = STEPS[k], from = k ? STEPS[k - 1][0] : 0, c = save.coins ?? 0;
    const bring = (n) => { n = Math.min(n, save.coins); if (!n) return tell(root, 'You have no hums with you.'); pay(n); save.song = s + n; store(); const v = voices(); globalThis.world?.choir?.(n); if (v > k) { tuned(); const S = G().sound; S.forget('camp'); S.music(null, 0.8); setTimeout(() => { S.forget('camp'); S.music('camp', 2.5); S.play('solved'); }, 1000); tell(root, STEPS[k][1] + '.'); if (v === STEPS.length) setTimeout(() => globalThis.world.quests.finish('v-song'), 600); else globalThis.world.quests.hear('v-song'); } again(); };
    return [el('div', 'c-steps', ...STEPS.map(([n, t], i) => el('div', 'c-step' + (i < k ? ' on' : i === k ? ' now' : ''), el('i', '', icon(i < k ? 'music-notes' : 'circle-dashed', 20)), el('span', '', el('b', '', i <= k ? t : 'Another voice'), el('small', '', String(n)))))),
      el('div', 'k-foot', el('div', 'k-what', el('strong', '', next ? `${s} of ${next[0]} hums` : `${s} hums. The song is whole`), next ? (() => { const b = el('span', 's-bar'), i = el('i'); i.style.width = ((s - from) / (next[0] - from)) * 100 + '%'; i.style.background = 'linear-gradient(90deg,#ffb3cb,#ffe27a)'; b.append(i); return b; })() : null), ...(c > 20 && next ? [button('s-big plain', 'Give 10 hums', () => bring(10), 'Give 10')] : []), next ? button('s-big gold', 'Give hums', () => bring(Math.min(c, next[0] - s)), c ? 'Give ' + Math.min(c, next[0] - s) : 'Nothing to give') : null)]; });
}
