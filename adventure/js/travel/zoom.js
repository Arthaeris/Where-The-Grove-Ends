// FAST TRAVEL WITHOUT A PAGE (?travel=4): the glass goes on out of the picture. Here, then the whole world one is in, then all of them. Tap a place, and go
import { el, icon, button } from '../battle/hud.js';
import { stage } from '../view.js';
import { HOLES, AT } from '../realms/anti.js';
import { V } from '../world/field.js';
import { WORLDS, PLACES, known, of, open, isFree } from './places.js';
import { far } from './stage.js';
import { pin, model, name } from './pages.js';
const LANDS = ['hollow', 'ribbon', 'ring'];
export function zoomOut(w, game, H) {
  if (w.busy || w.inFight || w.flying || !w.m.ground || game.stepping || document.querySelector('.scr:not(.gone)')) return false;
  const root = el('div', 'scr clear tv-zoom'), layer = el('div', 'tv o4'), S = far(w, game, layer, { from: true }), anti = !!globalThis.save.realm.anti?.seen, room = el('div', 'tv-room'), side0 = w.m.up.y < 0 && S.home === 'anti' ? -1 : 1; let side = side0, at = S.home, inner = at === 'hollow' && w.m.p.length() < 20.2, over = false;
  H.quiet(); w.hush(true); root.append(layer); layer.append(room); stage().append(root); for (const n of ['pointerdown', 'pointermove', 'touchstart', 'touchmove']) root.addEventListener(n, e => e.stopPropagation(), { passive: true });
  const tell = t => { root.querySelector('.s-hint')?.remove(); const h = el('div', 's-hint', t); root.append(h); setTimeout(() => h.remove(), 2200); };
  const close = async q => { if (over) return; over = true; removeEventListener('keydown', key); S.stop(!q); root.classList.add('gone'); setTimeout(() => root.remove(), 260); w.hush(false); w.cam.zoom = 13; if (q) await (q === 'valley' ? game.heartstep() : game.travel(q)); }, key = e => { if (e.key === 'Escape') close(); }; addEventListener('keydown', key);
  const steps = n => el('div', 'tv-steps', ...['Here', 'This world', 'All worlds'].map((t, i) => button(i === n ? 'on' : '', t, () => (i === 0 ? close() : i === 1 ? world(S.home === 'anti' || S.home === 'valley' ? 'hollow' : S.home) : all()), el('i'), el('span', '', t))).filter((b, i) => i !== 1 || S.home !== 'anti' && S.home !== 'valley' || n === 1).filter((b, i, l) => i < l.length - 1 || anti)), out = button('tv-x', 'Close', () => close(), icon('x', 24, true));
  const heart = (text, q) => button('tv-go main', text, () => close(q), icon('heart', 18, true), el('span', '', text)), paint = (l, e) => { for (const x of l) x.el.classList.toggle('on', x.el === e); }, me = p => ({ at: p, el: pin('You', '', () => {}, 'me') });
  const world = async (k, in_ = k === 'hollow' && S.home === 'hollow' && inner) => {
    at = k; const inside = k === 'hollow' && in_, l = [], to = el('div', 'tv-to'), pick = (e, q) => { paint(l, e); to.replaceChildren(heart('To ' + name(q), q)); if (!q.side) S.face(q.pin()); };
    const title = el('div', 'tv-name top', el('h2', '', WORLDS[k].name)), swap = k === 'hollow' && of(k, q => q.inner && known(q)).length ? button('tv-swap', inside ? 'Outside' : 'Inside', () => world(k, !in_), icon(inside ? 'sun-horizon' : 'moon', 17), el('span', '', inside ? 'Outside' : 'Inside')) : null; room.replaceChildren(title, ...(swap ? [swap] : []), steps(1), out, to);
    if (!await S.show(inside ? 'inside' : k)) return; for (const q of of(k, x => !x.side && !!x.inner === inside)) { const ok = known(q), e = pin(ok ? q.name : '?', '', () => ok && pick(e, q), (ok ? '' : 'off ') + (q.over ? 'over' : '')); l.push({ at: q.pin(), el: e }); } if (S.home === k && (k !== 'hollow' || inner === inside)) l.push(me(S.you.clone())); S.pins(l); if (inside) { const q = l.find(x => !x.el.classList.contains('off')); if (q) S.face(q.at); }
  };
  const all = async () => {
    at = 'all'; const l = [], to = el('div', 'tv-to'), home = el('nav', 'tv-home', button('tv-world w-grove', 'The grove', () => world('grove'), model('grove'), el('b', '', 'The grove'), S.home === 'grove' ? el('small', '', 'You are here') : null), open('valley') ? button('tv-world w-valley', 'Long Valley', () => { if (S.home === 'valley') return tell('You are in the Long Valley.'); to.replaceChildren(heart('To the valley', 'valley')); }, model('valley'), el('b', '', 'Long Valley'), S.home === 'valley' ? el('small', '', 'You are here') : null) : null);
    const flip = button('tv-swap', 'Turn over', () => { side = -side; all(); }, icon(side > 0 ? 'moon' : 'sun', 17), el('span', '', side > 0 ? 'Dark side' : 'Light side')); room.replaceChildren(home, flip, steps(2), out, to);
    if (!await S.show('anti', { side, low: true })) return; HOLES.forEach((h, i) => { const ok = isFree(i), q = PLACES.find(x => x.world === LANDS[i] && x.side === side), e = pin(h.short ?? h.name, '', () => { if (!ok) return tell(`${h.short ?? h.name} is still torn.`); paint(l, e); to.replaceChildren(button('tv-go plain', 'Look closer', () => world(LANDS[i], false), el('span', '', 'Look closer')), heart('Go below it', q)); }, ok ? '' : 'off'); l.push({ at: V(h.x, side * 2, h.z).add(AT), el: e }); }); if (S.home === 'anti') l.push(me(S.you.clone().setY(AT.y + side * 3))); S.pins(l);
  };
  if (S.home === 'anti' || S.home === 'valley') all(); else world(S.home); void at; return true;
}
