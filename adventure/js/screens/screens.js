// THE PAGES OVER THE WORLD: team, creature, camp, bag, and the question who goes to the camp.
//   await openScreen('team' | 'camp' | 'bag' | 'creature', ctx)   ctx: { m } or { i } for the creature page. Resolves with { changed } once all is closed
//   await welcome(m)   the team is full: who goes to the camp? Gives { to, sent }
import { save, store, swap, toCamp, toTeam, feed, hold, teach, knows, has, thing, isGear, values, maxHp, xpNeed, isFull, meet, join, TEAM, TALES, ready } from '../save.js';
import { el, icon, button, css, hue, badge } from '../battle/hud.js';
import { TONE } from '../battle/show-moves.js';
import { portrait } from './portrait.js';
import { notesOf } from './notes.js';
import { stage } from '../view.js';
let root = null, stack = [], done = null, before = '', hint = null;
const big1 = (s) => s[0].toUpperCase() + s.slice(1), tint = (e, k = 26) => 'color-mix(in srgb, ' + TONE[e].c + ' ' + k + '%, #fff)', state = () => JSON.stringify([save.team, save.camp, save.bag]);
const TABS = [['team', 'paw-print', 'Team'], ['camp', 'mountains', 'Valley'], ['bag', 'backpack', 'Bag']], PAGES = { team: teamPage, camp: campPage, bag: bagPage, creature: creaturePage };

export async function openScreen(name, ctx = {}) {
  await ready(); css('battle.css'); css('screens.css'); if (root) { go(name, ctx); return new Promise((r) => { const was = done; done = (x) => { was?.(x); r(x); }; }); }
  before = state(); root = el('div', 'scr'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); for (const n of ['pointerdown', 'pointermove', 'touchstart', 'touchmove']) root.addEventListener(n, (e) => e.stopPropagation(), { passive: true }); stage().append(root); root.keys = (e) => { if (e.key === 'Escape') back(); }; addEventListener('keydown', root.keys); stack = [[name, ctx]]; draw('in'); return new Promise((r) => { done = r; });
}
export function closeScreen() { if (!root) return; const r = root, f = done; root = null; done = null; stack = []; removeEventListener('keydown', r.keys); store(); r.classList.add('gone'); setTimeout(() => r.remove(), 260); f?.({ changed: before !== state() }); }
export const isOpen = () => !!root;
function go(name, ctx = {}, how = 'push') { if (how === 'tab') stack = [[name, ctx]]; else stack.push([name, ctx]); draw(how); }
function back() { if (root?.querySelector('.s-sheet')) shut(); else if (stack.length > 1) { stack.pop(); draw('back'); } else closeScreen(); }
function draw(how = '') {
  const [name, ctx] = stack.at(-1), main = el('main', 's-main ' + how), top = root.querySelector('.s-main')?.scrollTop ?? 0, { title, note, kids, cls } = PAGES[name](ctx); root.className = 'scr ' + (cls ?? '') + (how === 'in' ? ' in' : '');
  const head = el('header', 's-head', stack.length > 1 ? button('s-round', 'Back', back, icon('caret-left', 22, true)) : wayTo(name) ?? el('span', 's-gap'), el('div', 's-title', el('h2', '', title), note ? el('p', '', note) : null), button('s-round', 'Close', closeScreen, icon('x', 20, true)));
  main.append(...kids.flat().filter(Boolean)); const nav = stack.length > 1 || name === 'creature' ? null : el('nav', 's-tabs', ...TABS.map(([id, i, t]) => { const b = button(id === name ? 'on' : '', t, () => { if (id !== name) go(id, {}, 'tab'); }, icon(i, 24), el('span', '', t)); if (id === name) b.setAttribute('aria-current', 'page'); return b; }));
  root.replaceChildren(head, main, ...(nav ? [nav] : []), ...(hint?.isConnected ? [hint] : [])); if (!how) main.scrollTop = top;
}
// the Heartstep: to the friends in the valley, or back to where one was
const wayTo = (name) => { const G = globalThis.game, to = name === 'creature' ? null : G?.way?.(); if (!to) return null; const t = to === 'back' ? 'Go back' : 'To the valley'; return button('s-way', to === 'back' ? 'Go back to where you were' : 'Go to your friends in the Long Valley', () => { G.leap = true; closeScreen(); }, icon('heart', 20), el('span', '', t)); };
const again = () => { store(); if (root && stack.length) draw(); };
// ---------- pieces
const bar = (k, c, cls = '') => { const i = el('i'); i.style.width = Math.max(0, Math.min(1, k)) * 100 + '%'; i.style.background = c; return el('span', 's-bar ' + cls, i); };
const life = (m) => { const max = maxHp(m); return el('span', 's-life', bar(m.hp / max, hue(m.hp / max)), el('b', '', m.hp <= 0 ? 'Worn out' : m.hp + ' / ' + max)); };
const dot = (t, s = 42) => { const d = el('span', 's-dot', icon(t.icon, s * 0.56)); d.style.cssText = 'width:' + s + 'px;height:' + s + 'px;background:' + t.color; return d; };
const chip = (e) => { const c = el('span', 's-chip', icon(EL[e].icon, 14), big1(e)); c.style.background = TONE[e].dark; return c; };
const card = (title, ...kids) => el('section', 's-card', title ? el('h3', '', title) : null, ...kids);
const shut = () => root?.querySelectorAll('.s-sheet').forEach((x) => x.remove());
function sheet(title, ...kids) { shut(); const s = el('div', 's-sheet', el('div', 's-pane', el('h3', '', title), ...kids)); s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', title); s.addEventListener('click', (e) => { if (e.target === s && !s.dataset.must) shut(); }); root.append(s); return s; }
const line = (left, name, text, right, f) => button('s-line', name, f ?? (() => {}), left, el('span', 's-words', el('strong', '', name), text ? el('small', '', text) : null), right ? el('span', 's-right', right) : null);
const small = (m, px = 54) => { const p = el('span', 's-pic', portrait(m.n, px)); p.style.background = tint(elOf(m), 34); return p; };
const tell = (text) => { hint?.remove(); const h = (hint = el('div', 's-hint', text)); h.setAttribute('role', 'status'); root?.append(h); setTimeout(() => h.remove(), 2200); };
const bye = (text) => button('s-back', text, shut, text);

// ---------- TEAM
function teamPage() {
  const cards = save.team.map((m, i) => {
    const e = elOf(m), max = maxHp(m), g = m.it ? thing(m.it) : null, out = m.hp <= 0, pic = portrait(m.n, 118, { yaw: 0.45, act: out ? 'down' : '', rest: out ? 'down' : '' });
    const open = button('s-open', m.n + ', level ' + m.lv + '. Open its page', () => go('creature', { m }), el('span', 's-stand', pic), el('span', 's-who', el('span', 's-name', badge(e, 24), el('strong', '', m.n), el('em', '', 'Lv ' + m.lv)), life(m), el('span', 's-held', icon(g ? g.icon : 'circle-dashed', 15), g ? g.name : 'Holds nothing')));
    const eat = () => { if (feed(m)) { again(); tell(m.n + ' enjoyed that.'); } else tell(!has('berry') ? 'There are no berries left.' : out ? 'It needs a Wake Root, or the warm spring.' : m.n + ' is not hungry.'); };
    const acts = el('div', 's-acts', i ? button('s-small', 'Let ' + m.n + ' lead', () => { swap(0, i); again(); tell(m.n + ' leads now.'); }, icon('crown', 17), 'Lead') : el('span', 's-lead', icon('crown', 17), 'Leads'), out && has('wake') ? button('s-small green', 'Wake ' + m.n, () => { feed(m, 'wake'); again(); }, icon('carrot', 17), 'Wake') : button('s-small' + (!out && m.hp < max && has('berry') ? ' green' : ''), 'Feed ' + m.n + ' a berry', eat, icon('cherries', 17), 'Feed'));
    const c = el('article', 's-mate', open, acts); c.style.setProperty('--t', tint(e, 30)); return c;
  }); while (cards.length < TEAM) cards.push(el('div', 's-free', icon('plus', 22, true), el('span', '', el('strong', '', 'A free place'), 'Befriend somebody, or ask in the valley')));
  return { title: 'Your team', note: save.team.length + ' of ' + TEAM + ', ' + has('berry') + (has('berry') === 1 ? ' berry' : ' berries') + ' left', kids: [el('div', 's-team', ...cards)] };
}
// ---------- ONE CREATURE
const STAT = [['Health', 'heart', '#2C8542'], ['Attack', 'sword', '#C2502A'], ['Defence', 'shield', '#3767A8'], ['Speed', 'sneaker-move', '#94690A']];
// a ring for each value. How far it goes: its talent against the best there is. The mark: the average of all that you have
function rings(m) {
  const base = baseOf(m.n), mine = [...save.team, ...save.camp], v = values(m), now = [v.hp, v.atk, v.def, v.spd]; if (!mine.includes(m)) mine.push(m); const some = mine.length > 1;
  return el('div', 's-rings', ...STAT.map(([name, ic, c], i) => {
    const best = NORM[i][0] * 1.04, k = Math.min(1, base[i] / best), avg = mine.reduce((a, x) => a + baseOf(x.n)[i], 0) / mine.length / best, C = 2 * Math.PI * 30, d = k - avg, word = !some ? '' : d > 0.05 ? ', above your average' : d < -0.05 ? ', below your average' : ', about average';
    const box = el('div', 's-ring'); box.innerHTML = '<svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="30" fill="none" stroke="#efe7dd" stroke-width="9"/><circle class="go" cx="38" cy="38" r="30" fill="none" stroke="' + c + '" stroke-width="9" stroke-linecap="round" transform="rotate(-90 38 38)" stroke-dasharray="' + C * k + ' ' + C + '"/>' + (some ? '<rect x="35.4" y="0.8" width="5.2" height="14.4" rx="2.6" fill="#3a2415" stroke="#fff" stroke-width="1.6" transform="rotate(' + avg * 360 + ' 38 38)"/>' : '') + '</svg>'; box.append(el('b', '', String(now[i])));
    const lab = el('span', 's-lab', icon(ic, 14), name); lab.style.color = c; const s = el('div', 's-stat', box, lab); s.setAttribute('role', 'img'); s.setAttribute('aria-label', name + ' ' + now[i] + word); return s; }));
}
function creaturePage(ctx) {
  const m = ctx.m ?? save.team[ctx.i ?? 0], e = elOf(m), k = KIND[m.n], t = save.team.indexOf(m), camp = save.camp.indexOf(m), n = notesOf(m.n, e), all = xpNeed(m), next = k.next.length ? RULE.evolveAt[k.stage - 1] : 0, g = m.it ? thing(m.it) : null, fears = Object.keys(EL).filter((x) => EL[x].strong.includes(e)), others = knows(m).filter((id) => !m.mv.includes(id)), tale = TALES[m.n]?.about;
  const hero = el('section', 's-hero', el('div', 's-stand', portrait(m.n, 268, { yaw: 0.42, turnable: true })), el('div', 's-heroname', el('h1', '', m.n), el('p', '', chip(e), el('span', 's-lv', 'Level ' + m.lv), t === 0 ? el('span', 's-lv gold', icon('crown', 14), 'Leads') : camp >= 0 ? el('span', 's-lv', icon('mountains', 14), 'In the valley') : null))); hero.style.setProperty('--a', tint(e, 62)); hero.style.setProperty('--b', tint(e, 16));
  const move = (id, i) => { const mv = moveOf(id); return button('s-line', mv.name + '. ' + mv.text, () => (others.length ? otherMove(m, i) : tell('It knows no other moves yet.')), badge(mv.el, 40), el('span', 's-words', el('strong', '', mv.name), el('small', '', mv.text)), mv.p > 1 ? el('span', 's-right', el('b', '', String(mv.p)), el('small', '', 'power')) : null); };
  return { title: '', cls: 'one', kids: [hero,
    card(null, life(m), el('div', 's-xp', bar(m.xp / all, '#3f8fe0', 'thin'), el('small', '', all - m.xp + ' XP to level ' + (m.lv + 1)))),
    card('Talents', rings(m), save.team.length + save.camp.length > 1 ? el('p', 's-key', el('i'), 'The dark mark is the average of all your creatures') : null),
    tale ? card(null, el('p', 's-tale', tale)) : null,
    card('Moves', ...m.mv.map(move), others.length ? el('p', 's-key', 'Tap a move to change it. It knows ' + others.length + ' more') : null),
    card('Holds', line(g ? dot(g) : dot({ icon: 'circle-dashed', color: '#a99a8c' }), g ? g.name : 'Nothing', g ? g.text : 'Give it something from the bag', 'Change', () => pickGear(m))),
    card('Good to know', el('div', 's-pairs', el('div', '', el('small', '', 'Strong against'), el('p', '', ...EL[e].strong.map(chip))), el('div', '', el('small', '', 'Careful with'), el('p', '', ...(fears.length ? fears.map(chip) : ['Nobody'])))), el('p', 's-grow', icon(next ? 'arrow-fat-up' : 'star', 18), next ? (next > m.lv ? 'Grows into a new form at level ' + next : 'Grows into a new form at its next level') : k.legend ? 'A legend. There is only one' : k.first !== m.n ? 'Grew up from ' + k.first : 'Has always looked like this')),
    card('Field notes', el('ul', 's-notes', ...n.lines.map((x) => el('li', '', x)), el('li', '', n.weight), el('li', '', el('b', '', 'Loves '), n.loves + '.'), el('li', '', el('b', '', 'Hates '), n.hates + '.'))),
    t >= 0 || camp >= 0 ? el('div', 's-foot', t > 0 ? button('s-big', 'Let it lead', () => { swap(0, t); again(); tell(m.n + ' leads now.'); }, icon('crown', 20), 'Let it lead') : null, t >= 0 && save.team.length > 1 ? button('s-big plain', 'Send to the valley', () => { toCamp(save.team.indexOf(m)); back(); tell(m.n + ' goes to the Long Valley.'); }, icon('mountains', 20), 'To the valley') : null, camp >= 0 ? button('s-big', 'Take it along', () => takeAlong(m), icon('paw-print', 20), 'Take along') : null) : null] };
}
function otherMove(m, i) { const now = moveOf(m.mv[i]); sheet('Instead of ' + now.name, ...knows(m).filter((id) => !m.mv.includes(id)).map((id) => { const mv = moveOf(id); return line(badge(mv.el, 40), mv.name, mv.text, mv.p > 1 ? String(mv.p) : '', () => { teach(m, id, i); again(); tell(m.n + ' uses ' + mv.name + ' now.'); }); }), bye('Keep ' + now.name)); }
function pickGear(m) { const l = Object.keys(save.bag).filter((id) => isGear(id) && has(id) > 0 && thing(id)); sheet('What should ' + m.n + ' hold?', ...l.map((id) => { const t = thing(id); return line(dot(t), t.name, t.text, 'x' + has(id), () => { hold(m, id); again(); tell(m.n + ' holds the ' + t.name + '.'); }); }), l.length ? null : el('p', '', 'There is nothing to hold in your bag yet. Look out for shiny things.'), m.it ? button('s-back', 'Take it away', () => { hold(m, null); again(); }, 'Take the ' + thing(m.it).name + ' away') : null, bye('Back')); }
// ---------- CAMP
function takeAlong(m) { const j = save.camp.indexOf(m); if (j < 0) return; if (!isFull()) { toTeam(j); again(); tell(m.n + ' comes along!'); return; } sheet('Who stays here instead?', ...save.team.map((x, i) => line(small(x), x.n, 'Level ' + x.lv, i ? '' : 'Leads', () => { swap(i, { camp: save.camp.indexOf(m) }); again(); tell(m.n + ' comes along, ' + x.n + ' takes a rest.'); })), bye('Back')); }
const FLAME = '<svg viewBox="0 0 120 110" aria-hidden="true"><ellipse cx="60" cy="96" rx="52" ry="11" fill="#2c1a3a" opacity=".35"/><g stroke-linecap="round" stroke-width="12"><path d="M26 94 94 80" stroke="#7a4a2c"/><path d="M94 94 26 80" stroke="#94603a"/></g><path class="f1" d="M60 10c6 20 28 28 28 50a28 26 0 0 1-56 0c0-14 9-18 13-29 5 4 7 8 8 13 5-9 9-20 7-34z" fill="#ff7a2a"/><path class="f2" d="M61 40c3 11 14 16 14 28a15 15 0 0 1-30 0c0-10 8-13 16-28z" fill="#ffd34d"/></svg>';
function campPage() {
  const who = save.camp, fire = el('div', 's-fire'); fire.innerHTML = FLAME; const sky = el('div', 's-sky', ...Array.from({ length: 22 }, (_, i) => { const s = el('i'); s.style.left = (i * 37) % 100 + '%'; s.style.top = (i * 53) % 74 + '%'; s.style.animationDelay = (i % 7) * 0.5 + 's'; return s; }), el('b'));
  const meet_ = (m, p) => { p.poke(); const e = elOf(m); sheet(m.n, el('div', 's-meet', small(m, 92), el('div', '', el('p', '', chip(e), el('span', 's-lv', 'Level ' + m.lv)), el('p', '', notesOf(m.n, e).lines[1]))), button('s-big', 'Take along', () => takeAlong(m), icon('paw-print', 20), 'Take along'), button('s-big plain', 'Look closer', () => { shut(); go('creature', { m }); }, icon('book-open', 20), 'Look closer'), bye('Back')); };
  const spots = who.map((m, i) => { const nap = i % 4 === 3 ? 'sing' : '', p = portrait(m.n, 104, { yaw: i % 2 ? -0.4 : 0.4, act: nap, rest: nap }); return button('s-spot', m.n + ', level ' + m.lv, () => meet_(m, p), p, el('strong', '', m.n), el('small', '', 'Level ' + m.lv)); });
  return { title: 'The Long Valley', note: who.length ? who.length + (who.length === 1 ? ' friend lives' : ' friends live') + ' here' : 'Nobody is here yet', cls: 'camp', kids: [el('div', 's-scene', sky), el('div', 's-meadow', ...(spots.length ? spots : [el('p', 's-empty', 'When your team is full, new friends move in here. There is room for everyone.')]))] };
}
// ---------- BAG
function bagPage() {
  const all = (l) => l.map((id) => ({ ...thing(id), n: has(id) })), gear = all(Object.keys(save.bag).filter((id) => isGear(id) && has(id) > 0 && thing(id))), held = [...save.team, ...save.camp].filter((m) => m.it);
  const pass = (id) => { const t = thing(id), eat = id === 'berry' || id === 'wake'; sheet(eat ? 'Who gets the ' + t.name + '?' : 'Who holds the ' + t.name + '?', ...save.team.map((m) => { const b = line(small(m), m.n, eat ? '' : m.it ? 'Holds the ' + thing(m.it).name : 'Holds nothing', '', () => { if (eat ? feed(m, id) : hold(m, id)) { again(); tell(eat ? m.n + ' enjoyed that.' : m.n + ' holds the ' + t.name + '.'); } }); if (eat) { b.querySelector('.s-words').append(life(m)); b.disabled = id === 'berry' ? m.hp <= 0 || m.hp >= maxHp(m) : m.hp > 0; } return b; }), bye('Back')); };
  return { title: 'Your bag', note: save.coins + (save.coins === 1 ? ' coin' : ' coins'), kids: [
    card('To eat', ...all(['berry', 'honey', 'wake']).map((t) => { const b = line(dot(t, 46), t.name, t.text, 'x' + t.n, () => (t.id === 'honey' ? tell('Offer it in a fight, to make a friend.') : pass(t.id))); b.disabled = !t.n; return b; })),
    card('To hold', ...(gear.length ? gear.map((t) => line(dot(t, 46), t.name, t.text, 'x' + t.n, () => pass(t.id))) : [el('p', 's-empty', 'Nothing yet. Shiny things hide in odd corners.')])),
    card('Settings', (() => { const on = !!save.set?.real, b = line(dot({ icon: 'arrows-out', color: '#4f86c6' }, 46), 'Real size', on ? 'Everyone is as big as in nature. Giants need a lot of room.' : 'Big creatures are a little smaller, so they are easier to play.', on ? 'On' : 'Off', () => { if (globalThis.game?.realSize?.(!on) === false) return tell('Not enough room above you here.'); again(); }); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on); return b; })()),
    held.length ? card('In good hands', ...held.map((m) => { const t = thing(m.it); return line(small(m), t.name, m.n + ' has it. ' + t.text, '', () => go('creature', { m })); })) : null] };
}
// ---------- A NEW FRIEND, AND A FULL TEAM
export async function welcome(m) {
  await ready(); css('battle.css'); css('screens.css'); return new Promise((r) => {
    const own = !root; if (own) { root = el('div', 'scr clear'); stage().append(root); } const host = root, end = (x) => { store(); if (own) { root = null; host.classList.add('gone'); setTimeout(() => host.remove(), 260); } else shut(); r(x); };
    const s = sheet('Your team is full', el('div', 's-meet', small(m, 100), el('p', '', m.n + ' wants to come along. Who goes to live in the Long Valley?')), ...save.team.map((x, i) => line(small(x), x.n, 'Level ' + x.lv, i ? '' : 'Leads', () => { replace(m, i); end({ to: 'team', sent: x }); })), button('s-big plain', m.n + ' goes to the valley', () => { join(m); end({ to: 'camp', sent: null }); }, icon('mountains', 20), m.n + ' goes to the valley')); s.dataset.must = 1;
  });
}
// the new one takes the place of number i. If that was the leader, the next one leads, and the new one comes last
function replace(m, i) { const x = save.team[i]; x.hp = maxHp(x); x.st = ''; delete m.x; m.hp = Math.max(1, Math.min(m.hp, maxHp(m))); save.camp.push(x); if (i === 0) { save.team.shift(); save.team.push(m); } else save.team[i] = m; meet(m.n); }
