// THE PAGES OVER THE WORLD, light on air: team, valley, bag, book, one creature, and the question who goes to live in the valley.
//   await openScreen('team' | 'camp' | 'bag' | 'book' | 'creature' | 'kind', ctx)   ctx: { m } or { i } for the creature page, { n } for a kind. Resolves with { changed } once all is closed
//   await welcome(m)   the team is full: who goes to the valley? Gives { to, sent }
// Behind the pages lies a blurred picture of the world, which rests meanwhile. Only the valley is shown as it is (map.js)
import { save, store, give, swap, toCamp, toTeam, feed, hold, teach, knows, has, thing, isGear, GEMS, values, maxHp, xpNeed, isFull, meet, join, TEAM, TALES, ready } from '../save.js';
import { el, icon, button, css, hue, badge } from '../battle/hud.js';
import { TONE } from '../battle/show-moves.js';
import { ring } from '../hud.js';
import { whenGrows } from '../evolve.js';
import { portrait } from './portrait.js';
import { notesOf } from './notes.js';
import { flower, petals, words, sure } from '../confidence.js';
import { QUESTS, NAMES } from '../quests.js';
import { TONE as KEY, WHAT } from '../powers.js';
import { growInto } from '../battle/rules.js';
import { BOOK, ELEMENTS, numberOf } from './order.js';
import { valleyMap } from './map.js';
import { LANDS } from '../realms/valley.js';
import { mapPage } from '../travel/pages.js';
import { stage, box, view } from '../view.js';
import { options, codePage } from '../start/options.js';
let root = null, stack = [], done = null, before = '', hint = null, map = null, photo = null, pick = 'berry', only = '';
const big1 = (s) => s[0].toUpperCase() + s.slice(1), state = () => JSON.stringify([save.team, save.camp, save.bag]), G = () => globalThis.game;
const TABS = [['team', 'paw-print', 'Team'], ['map', 'map-trifold', 'Map'], ['camp', 'mountains', 'Valley'], ['quests', 'music-notes', 'Quests'], ['bag', 'backpack', 'Bag'], ['book', 'book-open', 'Book']], PAGES = { map: (ctx) => mapPage(ctx, { map, set: (x) => { map = x; }, draw, top: top_, tell, leave: () => closeScreen() }), team: teamPage, camp: campPage, bag: bagPage, quests: questPage, book: bookPage, creature: creaturePage, kind: kindPage };

export async function openScreen(name, ctx = {}) {
  await ready(); css('battle.css'); css('screens.css'); if (root) { go(name, ctx); return new Promise((r) => { const was = done; done = (x) => { was?.(x); r(x); }; }); }
  before = state(); only = ''; photo = G()?.photo?.() ?? null; root = el('div', 'scr'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); for (const n of ['pointerdown', 'pointermove', 'touchstart', 'touchmove']) root.addEventListener(n, (e) => e.stopPropagation(), { passive: true }); stage().append(root); root.keys = (e) => { if (e.key === 'Escape') back(); }; addEventListener('keydown', root.keys); stack = [[name, ctx]]; draw('in'); return new Promise((r) => { done = r; });
}
export function closeScreen() { if (!root) return; const r = root, f = done; endMap(); root = null; done = null; stack = []; removeEventListener('keydown', r.keys); store(); r.classList.add('gone'); setTimeout(() => r.remove(), 260); f?.({ changed: before !== state() }); }
export const isOpen = () => !!root;
const endMap = () => { map?.stop(); map = null; };
function go(name, ctx = {}, how = 'push') { const top = root.querySelector('.s-main'); if (top && stack.length) stack.at(-1)[2] = top.scrollTop; if (map && stack.length) stack.at(-1)[1] = map.kind === 'travel' ? {} : map.mode === 'land' ? { i: map.i } : map.mode === 'near' ? { z: map.z } : {}; if (how === 'tab') stack = [[name, ctx]]; else stack.push([name, ctx]); draw(how); }
function back() { if (root?.querySelector('.s-sheet')) return shut(); if (map?.mode === 'land') return map.near(); if (map?.up?.()) return; if (stack.length > 1) { stack.pop(); draw('back'); } else closeScreen(); }
function draw(how = '') {
  const [name, ctx, at] = stack.at(-1), was = root.querySelector('.s-main')?.scrollTop ?? 0, live = name === 'camp' || name === 'map', w = globalThis.world; if (!live || (map && (map.kind === 'travel') !== (name === 'map'))) endMap();
  const main = el('main', 's-main ' + how), { kids, cls } = PAGES[name](ctx, main); root.className = 'scr ' + (cls ?? '') + (how === 'in' ? ' in' : ''); main.append(...kids.flat().filter(Boolean));
  if (w) w.still = !live; const bg = live ? null : el('div', 's-bg', photo); root.replaceChildren(...(bg ? [bg] : []), ...(map ? [map.layer] : []), main, bar_(name), ...(hint?.isConnected ? [hint] : [])); main.scrollTop = how ? at ?? 0 : was;
}
// the bar on top: the way to the valley (or one step back), the four pages, settings, and out
function bar_(name) {
  const deep = stack.length > 1 || map?.mode === 'land' || !!map?.deep, tab = { creature: 'team', kind: 'book' }[name] ?? name, here = stack.length > 1 ? { creature: 'team', kind: 'book' }[stack[0][0]] ?? stack[0][0] : tab;
  return el('header', 's-top', el('div', 's-side', deep ? button('s-back1', 'Back', back, icon('caret-left', 20, true), el('span', '', 'Back')) : wayTo()), el('nav', 's-tabs', ...TABS.map(([id, i, t]) => { const b = button(id === here ? 'on' : '', t, () => { if (id !== name || deep) { if (map?.mode === 'land' && id === 'camp') return map.near(); if (map?.deep && id === 'map') return map.up(); go(id, {}, 'tab'); } }, icon(i, 19), el('span', '', t)); if (id === here) b.setAttribute('aria-current', 'page'); return b; })), el('div', 's-side end', button('s-icon', 'Settings', settings, icon('gear-six', 22)), button('s-icon', 'Close', closeScreen, icon('x', 21, true))));
}
const top_ = () => { const o = root?.querySelector('.s-top'); if (o) o.replaceWith(bar_(stack.at(-1)[0])); };
// the Heartstep: to the friends in the valley, or back to where one was
const wayTo = () => { const to = G()?.way?.(); if (!to) return null; return button('s-way', to === 'back' ? 'Go back to where you were' : 'Go to your friends in the Long Valley', () => { G().leap = true; closeScreen(); }, icon('heart', 17), el('span', '', to === 'back' ? 'Go back' : 'To the valley')); };
const again = () => { store(); if (root && stack.length) draw(); };
// ---------- pieces
const bar = (k, c, cls = '') => { const i = el('i'); i.style.width = Math.max(0, Math.min(1, k)) * 100 + '%'; i.style.background = c; return el('span', 's-bar ' + cls, i); };
const lifeBar = (m) => { const k = m.hp / maxHp(m); return bar(k, hue(k)); };
const orb = (t, cls = '') => { const d = el('span', 's-orb ' + cls, icon(t.icon, 24)); d.style.setProperty('--c', t.color); return d; };
const sign = (e, s = 16) => { const c = el('span', 's-sign', icon(EL[e].icon, s)); c.style.color = TONE[e].dark; return c; };
const chip = (e) => el('span', 's-chip', sign(e, 15), big1(e));
const card = (title, ...kids) => el('section', 's-card', title ? el('h3', '', title) : null, ...kids);
const shut = () => root?.querySelectorAll('.s-sheet').forEach((x) => x.remove());
function sheet(title, ...kids) { shut(); const s = el('div', 's-sheet', el('div', 's-pane', el('h3', '', title), ...kids)); s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', title); s.addEventListener('click', (e) => { if ((e.target === s || e.target === s.firstChild) && !s.dataset.must) shut(); }); root.append(s); return s; }
const line = (left, name, text, right, f) => button('s-line', name, f ?? (() => {}), left, el('span', 's-words', el('strong', '', name), text ? el('small', '', text) : null), right ? el('span', 's-right', right) : null);
// a small still picture out of the one big sheet. on: known, half: met but not a friend, off: a shadow
const spr = (n, cls = '') => { const i = BOOK.indexOf(n), s = el('i', 'spr ' + cls); s.style.backgroundPosition = `${(i % 16) / 15 * 100}% ${(i / 16 | 0) / 10 * 100}%`; return s; };
const small = (m) => el('span', 's-pic', spr(m.n));
const tell = (text) => { hint?.remove(); const h = (hint = el('div', 's-hint', text)); h.setAttribute('role', 'status'); root?.append(h); setTimeout(() => h.remove(), 2200); };
const bye = (text) => button('s-big plain', text, shut, text);
const some = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many), of = (e) => BOOK.filter((n) => KIND[n]?.el === e), mine = (n) => save.dex.includes(n), full = (e) => { const l = of(e); return l.length ? l.filter(mine).length / l.length : 0; }, landOf = (e) => LANDS[e]?.name.replace('The ', 'the ') ?? 'the warm spring';
const wheel = (k, c, size, cls = '') => { const s = el('span', 's-wheel ' + cls); s.innerHTML = ring(k, c); if (!(k > 0)) s.querySelector('circle + circle').remove(); s.style.width = s.style.height = `calc(${size}*var(--u))`; return s; };
const eat = (m) => { if (feed(m)) { sure(m, 'others', 2); again(); tell(m.n + ' enjoyed that.'); } else tell(!has('berry') ? 'There are no berries left.' : m.hp <= 0 ? 'It needs a Wake Root, or the warm spring.' : m.n + ' is not hungry.'); };
// only there when it is of use: a berry for whoever is hurt, a root for whoever is worn out
const care = (m) => (m.hp <= 0 ? (has('wake') ? button('s-care', 'Wake ' + m.n, () => { feed(m, 'wake'); sure(m, 'others', 3); again(); tell(m.n + ' is awake.'); }, icon('carrot', 17), 'Wake') : null) : m.hp < maxHp(m) && has('berry') ? button('s-care', 'Give ' + m.n + ' a berry', () => eat(m), icon('cherries', 17), 'Feed') : null);

// ---------- TEAM: who leads stands large, with its moves and how often each can still be used
function teamPage() {
  const face = (m, px, cls) => { const out = m.hp <= 0; return el('span', 's-stand ' + cls, portrait(m.n, px, { yaw: 0.45, act: out ? 'down' : '', rest: out ? 'down' : '' })); }, held = (m) => { const g = m.it ? thing(m.it) : null; return el('span', 's-held', icon(g ? g.icon : 'circle-dashed', 15), g ? g.name : 'Nothing'); };
  const [a, ...rest] = save.team, first = el('div', 't-first', button('t-big', a.n + ', level ' + a.lv + '. Open its page', () => go('creature', { m: a }), face(a, 220, 'huge'), el('span', 't-lead', icon('crown', 15), 'Leads'), el('strong', '', a.n), el('small', '', 'Lv ' + a.lv + ' · ' + (a.hp <= 0 ? 'worn out' : a.hp + '/' + maxHp(a)) + (a.it ? ' · ' + thing(a.it).name : '')), lifeBar(a)), care(a));
  const others = rest.map((m) => el('div', 't-one', button('t-tap', m.n + ', level ' + m.lv + '. Open its page', () => go('creature', { m }), face(m, 128, ''), lifeBar(m), el('strong', '', m.n), el('small', '', 'Lv ' + m.lv + ' · ' + (m.hp <= 0 ? 'worn out' : m.hp + '/' + maxHp(m))), held(m)), care(m)));
  while (others.length < TEAM - 1) others.push(el('div', 't-one free', el('span', 't-gap', '+'), el('strong', '', 'A free place'), el('small', '', others.length ? '' : 'Befriend somebody, or ask in the valley')));
  const c = TONE[elOf(a)].c, moves = a.mv.map((id, i) => { const mv = moveOf(id), u = a.u?.[i] ?? mv.u, o = wheel(u / mv.u, mv.el === 'none' ? c : TONE[mv.el].c, 46); o.append(icon(EL[mv.el]?.icon ?? 'paw-print', 21)); return el('span', 't-move' + (u / mv.u < 0.25 ? ' low' : ''), o, el('span', '', el('b', '', mv.name), el('small', '', u + '/' + mv.u))); });
  return { cls: 'team', kids: [first, el('div', 't-rest', ...others), el('div', 't-moves', ...moves)] };
}
// ---------- THE VALLEY: first the whole island, then along the river, then one land
function campPage(ctx) {
  const V = G()?.val, who = save.camp, nobody = () => ({ cls: 'camp none', kids: [el('p', 's-empty', 'Nobody lives here yet. When your team is full, new friends move into the Long Valley. There is room for everyone.')] }); if (!V?.state.known) { endMap(); queueMicrotask(() => { if (root && globalThis.world) globalThis.world.still = true; }); return nobody(); }
  const inLand = (e) => who.filter((m) => (LANDS[elOf(m)] ? elOf(m) : '') === e), kinds = (l) => [...new Set(l.map((m) => m.n))];
  if (!map) {
    const layer = el('div', 'v-map'), note = el('div', 'v-note'); let strip = [];
    const label = (e, i) => { const l = inLand(e), b = button('v-land', LANDS[e].name + ', ' + some(l.length, 'friend'), () => { if (performance.now() - (map.slid ?? 0) < 250) return; if (map.mode === 'all') map.near(map.zOf(i)); else map.land(i); }, el('span', 'v-count', sign(e, 15), el('b', '', String(l.length))), el('span', 'v-heads', ...kinds(l).slice(0, 3).map((n) => spr(n)))); return b; };
    const tag = (m) => button('v-tag', m.n + ', level ' + m.lv, () => go('creature', { m }), el('b', '', m.n), el('small', '', 'Lv ' + m.lv));
    const moved = (M) => {
      map ??= M; if (M.told !== M.mode + M.i) { M.told = M.mode + M.i; layer.querySelector('.v-foot').replaceChildren(...foot(M)); if (root) top_(); } for (const [i, b] of strip.entries()) b.classList.toggle('on', M.sees(i));
    };
    const foot = (M) => {
      const e = V.lands[M.i], l = inLand(e); if (M.mode === 'land') { const k = kinds(l).sort((a, b) => l.filter((m) => m.n === b).length - l.filter((m) => m.n === a).length); note.replaceChildren(el('strong', '', LANDS[e].name), el('small', '', l.length ? some(l.length, 'friend') + (l.length === 1 ? ' lives here' : ' live here') : 'Nobody lives here yet')); return [el('div', 'v-who', ...k.map((n) => { const x = l.filter((m) => m.n === n); return button('v-kind', n + ', ' + x.length, () => (x.length === 1 ? go('creature', { m: x[0] }) : sheet(n, ...x.map((m) => line(small(m), m.n, 'Level ' + m.lv, '', () => { shut(); go('creature', { m }); })), bye('Back'))), spr(n), el('b', '', 'x' + x.length)); }))]; }
      note.replaceChildren(el('strong', '', who.length ? some(who.length, 'friend') : 'The Long Valley'), el('small', '', who.length ? (M.mode === 'all' ? '' : 'Tap a land to visit it') : 'Nobody has moved in yet'));
      strip = V.lands.map((e2, i) => { const b = button('v-stop', LANDS[e2].name, () => map.near(map.zOf(i)), icon(EL[e2].icon, 16)); b.style.setProperty('--c', TONE[e2].c); return b; }); return M.mode === 'all' ? [] : [button('v-all', 'See the whole valley', () => map.all(), icon('arrows-out', 18), 'All'), el('div', 'v-strip', ...strip)];
    };
    layer.append(note, el('div', 'v-foot'));
    const edge = () => ({ l: num('--sal') + 8, r: num('--sar') + 8, t: 48 * view.h / 393, b: num('--sab') + 8 }), num = (k) => parseFloat(getComputedStyle(probe).getPropertyValue({ '--sal': 'padding-left', '--sar': 'padding-right', '--sab': 'padding-bottom' }[k])) || 0, probe = el('i', 'v-probe'); layer.append(probe);
    const open = () => { map = null; const M = valleyMap(globalThis.world, V, layer, { label, tag, moved, edge, lives: (m, i) => elOf(m) === V.lands[i] }); M.layer = layer; map = M; globalThis.world.still = false; ctx.i >= 0 ? M.land(ctx.i) : ctx.z !== undefined ? M.near(ctx.z) : M.all(); };
    if (V.stale()) { const l = el('p', 's-empty', 'The river is finding its way'); setTimeout(() => { if (root && stack.at(-1)?.[0] === 'camp') { open(); draw(); } }, 90); return { cls: 'camp none', kids: [l] }; } open();
  }
  return { cls: 'camp', kids: [] };
}
function takeAlong(m) { const j = save.camp.indexOf(m); if (j < 0) return; const fin = (t) => { endMap(); if (stack.length > 1) stack.pop(); again(); tell(t); }; if (!isFull()) { toTeam(j); fin(m.n + ' comes along!'); return; } sheet('Who stays here instead?', ...save.team.map((x, i) => line(small(x), x.n, 'Level ' + x.lv, i ? '' : 'Leads', () => { swap(i, { camp: save.camp.indexOf(m) }); shut(); fin(m.n + ' comes along, ' + x.n + ' takes a rest.'); })), bye('Back')); }
// ---------- BAG: what one has picked stands large at the left
function bagPage() {
  const food = ['berry', 'honey', 'wake'], gear = Object.keys(save.bag).filter((id) => isGear(id) && has(id) > 0 && thing(id)), held = [...save.team, ...save.camp].filter((m) => m.it && thing(m.it)), h = typeof pick === 'object' && held.includes(pick) ? pick : null; if (!h && !food.includes(pick) && !gear.includes(pick) && !(GEMS[pick] && has(pick))) pick = 'berry'; const gems = Object.keys(GEMS).filter((id) => has(id)), grow = (id) => { const x = GEMS[id], l = [...save.team, ...save.camp].filter((m) => m.n === x.who); sheet('Who grows with the ' + x.name + '?', ...l.map((m) => line(small(m), m.n, 'Level ' + m.lv, '', () => { shut(); give(id, -1); const was = growInto(m, x.to); store(); G().grewUp = { m, was }; closeScreen(); })), l.length ? null : el('p', '', `There is no ${x.who} among your friends yet.`), bye('Back')); };
  const t = thing(h ? h.it : pick), n = h ? 0 : has(pick), pass = (id) => { const x = thing(id), e = id === 'berry' || id === 'wake'; sheet(e ? 'Who gets the ' + x.name + '?' : 'Who holds the ' + x.name + '?', ...save.team.map((m) => { const b = line(small(m), m.n, e ? (m.hp <= 0 ? 'Worn out' : m.hp + ' / ' + maxHp(m)) : m.it ? 'Holds the ' + thing(m.it).name : 'Holds nothing', '', () => { if (e ? feed(m, id) : hold(m, id)) { if (e) sure(m, 'others', 2); again(); tell(e ? m.n + ' enjoyed that.' : m.n + ' holds the ' + x.name + '.'); } }); if (e) { b.querySelector('.s-words').append(lifeBar(m)); b.disabled = id === 'berry' ? m.hp <= 0 || m.hp >= maxHp(m) : m.hp > 0; } return b; }), bye('Back')); };
  const one = (id, x, m) => { const on = m ? h === m : !h && pick === id, b = button('b-it' + (on ? ' on' : '') + (m || has(id) ? '' : ' none'), x.name + (m ? ', ' + m.n + ' holds it' : ', ' + has(id)), () => { pick = m ?? id; draw(); }, orb(x), el('span', '', el('b', '', x.name), m ? null : el('small', '', String(has(id))))); if (m) b.firstChild.append(spr(m.n, 'who')); return b; };
  const act = h ? button('s-big', 'Look at ' + h.n, () => go('creature', { m: h }), icon('paw-print', 19), h.n) : GEMS[pick] ? button('s-big', 'Use the ' + t.name, () => grow(pick), icon('arrow-fat-up', 19), 'Use') : pick === 'honey' ? el('small', 'b-tip', 'Offer it in a fight.') : n ? button('s-big', 'Give the ' + t.name, () => pass(pick), icon('paw-print', 19), 'Give') : null;
  return { cls: 'bag', kids: [el('div', 'b-big', orb(t, 'xl'), el('strong', '', h ? t.name : n === 1 || isGear(pick) ? t.name : n + ' ' + (t.many ?? t.name)), el('p', '', h ? h.n + ' holds it. ' + t.text : t.text), act), el('div', 'b-all', el('span', 'b-coin', el('b', '', String(save.coins ?? 0)), some(save.coins ?? 0, ' hum').replace(/^\d+ /, '')), el('h3', '', 'To eat'), el('div', 'b-row', ...food.map((id) => one(id, thing(id)))), ...(gems.length ? [el('h3', '', 'To grow with'), el('div', 'b-row', ...gems.map((id) => one(id, thing(id))))] : []), el('h3', '', 'To hold'), el('div', 'b-row', ...(gear.length + held.length ? [...gear.map((id) => one(id, thing(id))), ...held.map((m) => one(m.it, thing(m.it), m))] : [el('p', 's-empty', 'Nothing yet. Shiny things hide in odd corners.')])))] };
}
// ---------- THE QUESTS: every world has its verses. What one has not heard of yet is only counted
let world_ = '';
function questPage(ctx) {
  const S = save.quests ?? {}, been = (k) => k === 'grove' || (QUESTS[k] ?? []).some((q) => S[q.id]) || { hollow: save.realm.hollow?.grand, ribbon: save.realm.ribbon?.seen, ring: save.realm.ring?.seen, anti: save.realm.anti?.seen, valley: save.realm.valley?.seen }[k], list = Object.keys(QUESTS).filter(been); world_ = ctx.at ?? (list.includes(world_) ? world_ : list.find((k) => QUESTS[k].some((q) => S[q.id] === 1)) ?? list[0]); save.questNews = false; G()?.newsQuest?.();
  const n = (k) => QUESTS[k].filter((q) => S[q.id] === 2).length, all = QUESTS[world_], heard = all.filter((q) => S[q.id]).sort((a, b) => S[a.id] - S[b.id]), left = all.length - heard.length, goal = G()?.goalText?.(), mineE = new Set(save.team.map((m) => KIND[m.n].el)), ownE = new Set([...save.team, ...save.camp].map((m) => KIND[m.n].el));
  const note = (on) => { const i = el('i', 'q-note' + (on ? ' on' : '')); i.append(icon('music-notes', 22)); return i; }, needs = (q) => (q.need.length ? el('span', 'q-needs', ...q.need.map((e) => { const s = el('span', 'q-need' + (mineE.has(e) ? '' : ownE.has(e) ? ' home' : ' not'), sign(e, 15), el('small', '', big1(e))); s.title = WHAT[e]?.[1] ?? ''; s.style.setProperty('--c', KEY[e]); return s; })) : null);
  return { cls: 'quests', kids: [el('nav', 'q-worlds', ...list.map((k) => { const b = button('q-world' + (k === world_ ? ' on' : ''), NAMES[k] + ', ' + n(k) + ' of ' + QUESTS[k].length, () => { world_ = k; stack.at(-1)[1] = {}; stack.at(-1)[2] = 0; draw('tab'); }, el('b', '', NAMES[k]), el('span', 'q-dots', ...QUESTS[k].map((q) => el('i', S[q.id] === 2 ? 'on' : S[q.id] ? 'half' : '')))); return b; })),
    el('div', 'q-list', goal ? el('div', 'q-story', icon('star', 20, true), el('span', '', el('small', '', 'The story'), el('strong', '', goal))) : null, ...heard.map((q) => el('div', 'q-one' + (S[q.id] === 2 ? ' done' : ''), note(S[q.id] === 2), el('div', '', el('strong', '', q.name), el('p', '', S[q.id] === 2 ? q.end : q.text), S[q.id] === 2 ? null : needs(q)))), left ? el('p', 's-empty', heard.length ? `${left} more ${left === 1 ? 'verse waits' : 'verses wait'} somewhere here. Talk to everybody.` : 'You have not heard of anything here yet. Talk to everybody, and look behind things.') : el('p', 's-empty', 'You have found every verse of this place.'))] };
}
// ---------- THE BOOK: everybody has a number. A ring for each element shows how full it is, and picks only that element
function bookPage(ctx, main) {
  const n = BOOK.filter(mine).length, list = only ? of(only) : BOOK.filter((x) => KIND[x]);
  const rings = el('div', 'k-rings', ...ELEMENTS.map((e) => { const o = wheel(full(e), TONE[e].c, 40); o.append(icon(EL[e].icon, 17)); const b = button('k-ring' + (only === e ? ' on' : only ? ' off' : ''), big1(e) + ', ' + Math.round(full(e) * 100) + ' percent', () => { only = only === e ? '' : e; draw(); main.isConnected || (root.querySelector('.s-main').scrollTop = 0); }, o, el('small', '', Math.round(full(e) * 100) + '%')); return b; }));
  return { cls: 'book', kids: [el('div', 'k-count', el('b', '', n + ' / ' + BOOK.length), bar(n / BOOK.length, '#ffe27a'), only ? el('small', '', big1(only) + ': ' + of(only).filter(mine).length + ' of ' + of(only).length) : null), rings, el('div', 'k-all', ...list.map((x) => { const s = mine(x) ? '' : save.seen.includes(x) ? 'half' : 'off'; return button('k-one ' + s, numberOf(x) + (s === 'off' ? ', not met yet' : ', ' + x), () => go('kind', { n: x }), spr(x, s), el('small', '', numberOf(x))); }))] };
}
// ---------- WHAT IT IS MADE OF: its base values against the best there are, and in how many of all creatures it is better
const STAT = [['Health', 'heart', '#7df0b0', 'It has more health'], ['Attack', 'sword', '#ff9a7a', 'It hits harder'], ['Defence', 'shield', '#8fc4ff', 'It can take more'], ['Speed', 'sneaker-move', '#ffe27a', 'It is faster']];
function stats_(n, m) {
  const base = baseOf(n), v = m ? values(m) : null, now = v ? [v.hp, v.atk, v.def, v.spd] : base.map(Math.round), all = BOOK.filter((x) => KIND[x]).map(baseOf), rank = base.map((b, i) => all.filter((a) => a[i] < b - 1e-6).length / all.length), top = rank.indexOf(Math.max(...rank)), best = [0, 1, 2, 3].map((i) => Math.max(...all.map((a) => a[i])));
  return card(m ? 'Values' : 'Base values', el('div', 'o-stats', ...STAT.map(([name, ic, c], i) => { const o = wheel(base[i] / best[i], c, 58, 'wide'); o.append(el('b', '', String(now[i]))); const s = el('div', 'o-stat', o, el('span', '', icon(ic, 15), name)); s.setAttribute('role', 'img'); s.setAttribute('aria-label', name + ' ' + now[i]); s.style.setProperty('--c', c); return s; })), el('p', 'o-top', rank[top] > 0.5 ? STAT[top][3] + ' than ' + Math.round(rank[top] * 100) + ' of 100 creatures.' : 'Small, but full of heart.'), m ? el('small', '', 'A full ring is the best there is.') : null);
}
const hero = (n, off) => el('section', 'o-hero', off ? spr(n, 'off giant') : portrait(n, 250, { yaw: 0.42, turnable: true, open: true }));
const next_ = (n) => { const l = BOOK.filter((x) => KIND[x]), i = l.indexOf(n); return el('div', 'o-near', ...[-2, -1, 0, 1, 2].map((d) => { const x = l[(i + d + l.length) % l.length], s = mine(x) ? '' : save.seen.includes(x) ? 'half' : 'off'; return button(d ? '' : 'on', numberOf(x), () => { if (d) { stack.at(-1)[1] = { n: x }; stack.at(-1)[2] = 0; draw('tab'); } }, spr(x, s)); })); };
// ---------- ONE KIND, out of the book
function kindPage({ n }) {
  const e = KIND[n].el, k = KIND[n], own = [...save.team, ...save.camp].filter((m) => m.n === n), off = !mine(n) && !save.seen.includes(n), inTeam = own.filter((m) => save.team.includes(m)).length, home = own.length - inTeam, where = save.first?.[n], notes = notesOf(n, e), tale = TALES[n]?.about;
  return { cls: 'one', kids: [hero(n, off), el('div', 'o-text', el('span', 'o-no', numberOf(n)), el('div', 'o-name', el('h1', '', off ? 'Not met yet' : n), chip(e)), el('p', 'o-tale', off ? 'Somewhere out there. The shadow is all we have.' : tale ?? notes.lines[0]), off ? null : stats_(n),
    home ? el('p', 'o-line', icon('mountains', 18), some(home, 'lives', 'live') + ' at ' + landOf(e)) : null, inTeam ? el('p', 'o-line', icon('paw-print', 18), inTeam === 1 ? 'One is on your team' : inTeam + ' are on your team') : null, !off && !own.length ? el('p', 'o-line', icon('paw-print', 18), mine(n) ? 'None is with you right now' : 'You have met, but you are not friends yet') : null, where && !off ? el('p', 'o-line', icon('map-trifold', 18), 'First met ' + where) : null,
    off ? null : card('Good to know', el('ul', 's-notes', ...notes.lines.map((x) => el('li', '', x)), el('li', '', notes.weight), el('li', '', el('b', '', 'Loves '), notes.loves + '.'), el('li', '', el('b', '', 'Hates '), notes.hates + '.'), whenGrows(n) ? el('li', '', whenGrows(n) + '.') : null)),
    own.length ? card('Yours', ...own.map((m) => line(small(m), m.n, 'Level ' + m.lv + (save.team.includes(m) ? ', on your team' : ', in the valley'), '', () => go('creature', { m })))) : null), next_(n)] };
}
// ---------- ONE CREATURE OF YOURS
function creaturePage(ctx) {
  const m = ctx.m ?? save.team[ctx.i ?? 0], e = elOf(m), k = KIND[m.n], t = save.team.indexOf(m), camp = save.camp.indexOf(m), n = notesOf(m.n, e), all = xpNeed(m), next = whenGrows(m.n, m.lv), g = m.it ? thing(m.it) : null, fears = Object.keys(EL).filter((x) => EL[x].strong.includes(e)), others = knows(m).filter((id) => !m.mv.includes(id)), tale = TALES[m.n]?.about;
  const move = (id, i) => { const mv = moveOf(id), u = m.u?.[i] ?? mv.u; return button('s-line', mv.name + '. ' + mv.text, () => (others.length ? otherMove(m, i) : tell('It knows no other moves yet.')), badge(mv.el, 40), el('span', 's-words', el('strong', '', mv.name), el('small', '', mv.text)), el('span', 's-right', el('b', '', u + '/' + mv.u), mv.p > 1 ? el('small', '', mv.p + ' power') : null)); };
  return { cls: 'one', kids: [hero(m.n), el('div', 'o-text', el('span', 'o-no', numberOf(m.n)), el('h1', '', m.n), el('p', 'o-line', chip(e), el('span', '', 'Level ' + m.lv), t === 0 ? el('span', 't-lead', icon('crown', 15), 'Leads') : camp >= 0 ? el('span', '', icon('mountains', 16), 'Lives at ' + landOf(e)) : null),
    el('div', 'o-life', lifeBar(m), el('b', '', m.hp <= 0 ? 'Worn out' : m.hp + ' / ' + maxHp(m)), care(m)), el('div', 'o-life thin', bar(m.xp / all, '#8fc4ff'), el('small', '', all - m.xp + ' XP to level ' + (m.lv + 1))),
    t > 0 || camp >= 0 || (t >= 0 && save.team.length > 1) ? el('div', 's-foot', t > 0 ? button('s-big', 'Let it lead', () => { swap(0, t); again(); tell(m.n + ' leads now.'); }, icon('crown', 19), 'Let it lead') : null, t >= 0 && save.team.length > 1 ? button('s-big plain', 'Send to the valley', () => { toCamp(save.team.indexOf(m)); back(); tell(m.n + ' goes to the Long Valley.'); }, icon('mountains', 19), 'To the valley') : null, camp >= 0 ? button('s-big', 'Take it along', () => takeAlong(m), icon('paw-print', 19), 'Take along') : null) : null,
    card('Confidence', el('div', 'o-sure', ...[['In itself', 'self', '#ffcf5a'], ['In others', 'others', '#ff9ccb']].map(([t_, k_, c]) => { const s = el('span', ''); s.innerHTML = flower(petals(m, k_), c); s.append(el('b', '', t_)); s.setAttribute('role', 'img'); s.setAttribute('aria-label', t_ + ': ' + petals(m, k_) + ' of 5 petals'); return s; })), el('p', '', words(m)), petals(m, 'self') >= 5 ? el('small', '', 'So sure of itself that it holds on with its last strength, once in every fight.') : null, petals(m, 'others') >= 5 ? el('small', '', 'With you around, burns, numbness and sleep pass sooner.') : null),
    stats_(m.n, m), tale ? el('p', 'o-tale', tale) : null,
    card('Moves', ...m.mv.map(move), others.length ? el('small', '', 'Tap a move to change it. It knows ' + others.length + ' more.') : null),
    card('Holds', line(orb(g ?? { icon: 'circle-dashed', color: '#ffffff66' }, 'sm'), g ? g.name : 'Nothing', g ? g.text : 'Give it something from the bag', 'Change', () => pickGear(m))),
    card('Good to know', el('p', 'o-line', 'Strong against', ...EL[e].strong.map(chip)), el('p', 'o-line', 'Careful with', ...(fears.length ? fears.map(chip) : ['nobody'])), el('p', 'o-line', icon(next ? 'arrow-fat-up' : 'star', 17), el('span', 'o-grow', next ? next : k.legend ? 'A legend. There is only one' : k.first !== m.n ? 'Grew up from ' + k.first : 'Has always looked like this')), el('ul', 's-notes', ...n.lines.map((x) => el('li', '', x)), el('li', '', el('b', '', 'Loves '), n.loves + '.'), el('li', '', el('b', '', 'Hates '), n.hates + '.'))))] };
}
function otherMove(m, i) { const now = moveOf(m.mv[i]); sheet('Instead of ' + now.name, ...knows(m).filter((id) => !m.mv.includes(id)).map((id) => { const mv = moveOf(id); return line(badge(mv.el, 40), mv.name, mv.text, mv.p > 1 ? String(mv.p) : '', () => { teach(m, id, i); again(); tell(m.n + ' uses ' + mv.name + ' now.'); }); }), bye('Keep ' + now.name)); }
function pickGear(m) { const l = Object.keys(save.bag).filter((id) => isGear(id) && has(id) > 0 && thing(id)); sheet('What should ' + m.n + ' hold?', ...l.map((id) => { const t = thing(id); return line(orb(t, 'sm'), t.name, t.text, 'x' + has(id), () => { hold(m, id); again(); tell(m.n + ' holds the ' + t.name + '.'); }); }), l.length ? null : el('p', '', 'There is nothing to hold in your bag yet. Look out for shiny things.'), m.it ? button('s-big plain', 'Take it away', () => { hold(m, null); again(); }, 'Take the ' + thing(m.it).name + ' away') : null, bye('Back')); }
// ---------- SETTINGS
// the same rows as in the start menu (js/start/options.js)
function settings() { const g = G(); g.sorry = tell; sheet('Settings', options({ game: g, sound: g.sound, again: settings, code: () => sheet('Save code', codePage({ back: settings })) }), bye('Back')); }
// ---------- A NEW FRIEND, AND A FULL TEAM
export async function welcome(m) {
  await ready(); css('battle.css'); css('screens.css'); return new Promise((r) => {
    const own = !root; if (own) { root = el('div', 'scr clear'); stage().append(root); } const host = root, end = (x) => { store(); if (own) { root = null; host.classList.add('gone'); setTimeout(() => host.remove(), 260); } else shut(); r(x); };
    const s = sheet('Your team is full', el('div', 's-meet', small(m), el('p', '', m.n + ' wants to come along. Who goes to live in the Long Valley?')), ...save.team.map((x, i) => line(small(x), x.n, 'Level ' + x.lv, i ? '' : 'Leads', () => { replace(m, i); end({ to: 'team', sent: x }); })), button('s-big plain', m.n + ' goes to the valley', () => { join(m); end({ to: 'camp', sent: null }); }, icon('mountains', 20), m.n + ' goes to the valley')); s.dataset.must = 1;
  });
}
// the new one takes the place of number i. If that was the leader, the next one leads, and the new one comes last
function replace(m, i) { const x = save.team[i]; x.hp = maxHp(x); x.st = ''; delete m.x; m.hp = Math.max(1, Math.min(m.hp, maxHp(m))); save.camp.push(x); if (i === 0) { save.team.shift(); save.team.push(m); } else save.team[i] = m; meet(m.n); }
