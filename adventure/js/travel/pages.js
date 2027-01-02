// THE MAP, a page among the others: the Anti-Grove from above with the realms below it, home at its side. Tap a place, and go (go.js)
import { el, icon, button } from '../battle/hud.js';
import { HOLES, AT } from '../realms/anti.js';
import { V } from '../world/field.js';
import { WORLDS, known, of, open, pic, isFree, hereIn } from './places.js';
import { far } from './stage.js';
import { view } from '../view.js';
const G = () => globalThis.game, w = () => globalThis.world, anti = () => !!globalThis.save.realm.anti?.seen, LANDS = ['hollow', 'ribbon', 'ring'], low = s => s.replace(/^The/, 'the').replace(/^Hollow/, 'the hollow');
const model = (k, cls = '') => { const i = el('img', 'tv-model ' + cls); i.src = new URL(`../../img/travel/c-${k}.webp`, import.meta.url).href; i.alt = ''; i.draggable = false; return i; };
const heart = (text, f, cls = '') => button('tv-go ' + cls, text, f, icon('heart', 18, true), el('span', '', text));
const pin = (name, sub, f, cls = '') => { const b = button(cls, name + (sub ? ', ' + sub : ''), f, el('i'), el('span', '', el('b', '', name), sub ? el('small', '', sub) : null)); return b; };
const seg = (list, now, f, cls = '') => { const s = el('div', 'tv-seg ' + cls, ...list.map(([v, i, t]) => { const b = button(v === now ? 'on' : '', t, () => { for (const x of s.children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } f(v); }, i ? icon(i, 16) : null, el('span', '', t)); b.setAttribute('aria-pressed', v === now); return b; })); return s; };
const more = world => { const n = of(world, q => !q.side && !known(q)).length; return n ? `${n} more ${n === 1 ? 'place' : 'places'} to find` : ''; }, many = n => n + (n === 1 ? ' place' : ' places');
const order = world => of(world, known);
const holeAt = (i, s) => V(HOLES[i].x, s * 2, HOLES[i].z).add(AT);

export function mapPage(ctx, api) { if (!api.map) chart(api); return { cls: 'map', kids: [] }; }
const go = (q, api) => { G().trip = q; api.leave(); };
const valley = api => { const to = G().way?.(); if (to === 'there') { G().leap = true; api.leave(); } else api.tell(to === 'back' ? 'You are in the Long Valley.' : 'A friend will show you the way there.'); };
// the places of one world, one under the other. o.pick: what a tap on the row does, before one goes
const pane = (world, now, api, pick, o = {}) => el('div', 'tv-pane', el('h2', '', WORLDS[world].name), el('p', '', o.text ?? WORLDS[world].sub), el('div', 'tv-rows', ...order(world).map(q => { const r = el('div', 'tv-row' + (q === now ? ' on' : ''), button('tv-tap', q.name, () => pick(q), el('i', 'tv-thumb'), el('span', '', el('b', '', q.name), q.sub ? el('small', '', q.sub) : null)), heart('Go', () => go(q, api), 'small')); r.querySelector('.tv-thumb').style.backgroundImage = `url(${pic(q.id)})`; r.q = q; return r; }), more(world) ? el('p', 'tv-more', more(world)) : null));
const mark = (root, q) => { for (const r of root.querySelectorAll('.tv-row')) { r.classList.toggle('on', r.q === q); if (r.q === q) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
// the pins on a world that is seen from outside or inside
const places = (S, world, inner, now, pick) => { const l = of(world, q => !q.side && !!q.inner === !!inner).map(q => { const k = known(q), p = q.pin(), e = pin(k ? q.name : '?', '', () => (k ? pick(q) : null), (k ? '' : 'off ') + (q.over ? 'over' : '')); e.q = q; return { at: p, el: e }; }); const you = S.home === world && (world !== 'hollow' || (S.you.length() < 34.5) === !!inner); if (you) l.push({ at: S.you.clone(), el: Object.assign(pin('You', '', () => {}, 'me')) }); S.pins(l); paint(l, now); return l; };
const paint = (l, now) => { for (const x of l) x.el.classList.toggle('on', !!x.el.q && x.el.q === now); };

// how much of the picture is left beside the list, and how far the world moves over so that it stands in the middle of that (root: between home and the list)
const edge = () => { const p = document.querySelector('.tv-pane'); return p?.offsetLeft ? (p.offsetLeft - 10) / view.w : 0.6; }, aside = root => (edge() + (root ? 138 * view.h / 393 / view.w : 0)) / 2 - 0.5;
function chart(api) {
  const layer = el('div', 'tv o1'), side0 = w().m.up.y < 0 && hereIn() === 'anti' ? -1 : 1, S = far(w(), G(), layer, {}); let side = side0;
  const home = el('nav', 'tv-home', el('h3', '', 'Home'), ...[['grove', 'The grove', many(order('grove').length)], ['valley', 'Long Valley', 'your friends'], ...(anti() || !open('hollow') ? [] : [['hollow', 'Hollow world', many(order('hollow').length)]])].map(([k, n, s]) => button('tv-world w-' + k, n, () => (k === 'valley' ? valley(api) : world(k)), model(k), el('b', '', n), el('small', '', s)))), line = el('i', 'tv-line'), sides = seg([[1, 'sun', 'Light side'], [-1, 'moon', 'Dark side']], side, s => { side = s; all(); }, 'rgt'), room = el('div', 'tv-room');
  layer.append(home, line, sides, room); const M = { kind: 'travel', layer, deep: false, stop: () => S.stop(), up: () => { if (!M.deep) return false; all(); return true; } }; api.set(M);
  const deep = on => { M.deep = on; S.edge = on ? edge : null; layer.classList.toggle('deep', on); layer.classList.remove('root'); if (!on) room.replaceChildren(); api.top(); };
  const lands = (now = -1) => S.pins([...HOLES.map((h, i) => { const ok = isFree(i); return { at: holeAt(i, side), el: pin(h.short ?? h.name, ok ? many(order(LANDS[i]).length) : '', () => (ok ? land(i) : api.tell(`${h.short ?? h.name} is still torn. ${h.realm ? 'A blossom by its hole leads up.' : 'Its keeper sits by the hole.'}`)), (ok ? '' : 'off ') + (i === now ? 'on' : '')) }; }), ...(S.home === 'anti' ? [{ at: S.you.clone().setY(AT.y + side * 3), el: pin('You', '', () => {}, 'me') }] : [])]);
  const all = async () => { if (!anti()) { sides.hidden = true; return world(S.home === 'hollow' ? 'hollow' : 'grove', true); } deep(false); if (await S.show('anti', { side, shift: 0.07 })) lands(); };
  const land = async i => { deep(true); let now = order(LANDS[i])[0]; const pick = q => { now = q; mark(room, q); if (q.side && q.side !== side) { side = q.side; for (const [j, b] of [...sides.children].entries()) b.classList.toggle('on', (j ? -1 : 1) === side); S.show('anti', { side, hole: i, shift: aside() }).then(ok => ok && lands(i)); } }; room.replaceChildren(pane(LANDS[i], now, api, pick, { text: `Free. Wild ones from level ${Math.round(HOLES[i].base * (side > 0 ? 1 : 1.5))}` })); if (await S.show('anti', { side, hole: i, shift: aside() })) lands(i); };
  const world = async (k, root = false) => { deep(!root); S.edge = edge; layer.classList.toggle('root', root); let l = [], now = order(k)[0]; const pick = async q => { now = q; mark(room, q); if (k === 'hollow' && !!q.inner !== (S.key === 'inside')) { if (!await S.show(q.inner ? 'inside' : 'hollow', { shift: aside(root) })) return; l = places(S, k, q.inner, q, pick); } paint(l, q); S.face(q.pin()); }; room.replaceChildren(pane(k, now, api, pick)); if (root) await new Promise(ok => setTimeout(ok)); if (!await S.show(k, { shift: aside(root) })) return; l = places(S, k, false, now, pick); };
  all();
}
