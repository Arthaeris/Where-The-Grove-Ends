// THE SETTINGS, the same rows in the start menu and in the bag: how loud, how big, which hand jumps, and the journey as a code
import { spot, box } from '../view.js';
import * as Save from '../save.js';
import { offline, app, apple } from '../offline.js';
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k !== null && k !== undefined)); return e; };
export const button = (cls, name, f, ...kids) => { const b = el('button', cls, ...(kids.length ? kids : [name])); b.type = 'button'; b.setAttribute('aria-label', name); b.addEventListener('click', e => { e.stopPropagation(); f(e); }); return b; };
// a line to pull along. It asks the stage where the finger is, so it also works while the picture is turned
export function slider(name, at, set, done) {
  const b = el('button', 'o-slide', el('i', '')), show = () => { b.style.setProperty('--at', at); b.setAttribute('aria-valuenow', Math.round(at * 100)); }; b.type = 'button'; b.dataset.press = ''; b.setAttribute('role', 'slider'); b.setAttribute('aria-label', name); b.setAttribute('aria-valuemin', 0); b.setAttribute('aria-valuemax', 100); show(); let id = null; const put = v => { at = Math.max(0, Math.min(1, v)); if (at < 0.03) at = 0; show(); set(at); }, move = e => { if (e.pointerId !== id) return; const r = box(b); put((spot(e)[0] - r.left - 14) / (r.width - 28)); }, up = e => { if (e.pointerId !== id) return; id = null; removeEventListener('pointermove', move); done?.(); for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, up); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (id !== null) return; id = e.pointerId; move(e); addEventListener('pointermove', move); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, up); }); b.addEventListener('keydown', e => { const d = { ArrowRight: 0.05, ArrowLeft: -0.05 }[e.key]; if (d) { put(at + d); done?.(); } }); return b;
}
// loudness as stored: 0 to 1. 0.75 is how loud it always was
export const LOUD = 0.75, volume = v => ({ music: 0.55 * ((v?.music ?? LOUD) / LOUD) ** 1.6, sound: 0.9 * ((v?.noise ?? LOUD) / LOUD) ** 1.6 });
export function options({ game, sound, again, watch, code }) {
  const set = (Save.save.set ??= {}), row = (name, right, text) => el('div', 'o-row', el('b', '', name, text ? el('small', '', text) : null), right), loud = () => sound.loud(volume(set)), on = () => { if (set.sound === false) game.mute(false); }, pick = (list, now, f) => el('span', 'o-pick', ...list.map(([v, t]) => { const b = button(v === now ? 'on' : '', t, () => { f(v); again(); }); b.setAttribute('aria-pressed', v === now); return b; })), off = set.sound === false;
  return el('div', 'o-rows',
    row('Music', slider('Music', off ? 0 : set.music ?? LOUD, v => { on(); set.music = v; loud(); }, () => Save.store())),
    row('Noises', slider('Noises', off ? 0 : set.noise ?? LOUD, v => { on(); set.noise = v; loud(); }, () => { Save.store(); sound.play('collect', { rate: 1.01 }); })),
    row('Big creatures', pick([[false, 'Smaller'], [true, 'Real size']], !!set.real, v => { if (game.realSize(v) === false) game.sorry?.('Not enough room above you here.'); })),
    row('Jump button', pick([['left', 'Left'], ['right', 'Right']], set.jump ?? 'right', v => { set.jump = v; game.side(v); Save.store(); })),
    watch ? row('Opening film', button('o-do', 'Watch', watch)) : null,
    row('Save code', button('o-do', 'Open', code)), phone());
}
// the game on one's own phone: a new version, how to put it on the home screen, and whether it plays without internet
const VERSION = /v=(\d+)/.exec(document.querySelector('script[src*="js/main.js"]')?.src ?? '')?.[1];
function phone() {
  const p = el('div', 'o-row o-app'), show = () => { if (p.was && !p.isConnected) { off(); return; } p.was = p.isConnected; const now = offline.ready() ? 'Plays without internet.' : offline.can ? 'Getting ready to play without internet.' : '', fresh = offline.fresh();
    const text = fresh ? 'A new version is here.' : app ? now : offline.install.able() ? 'As an app, with an icon of its own.' : apple ? 'As an app: in Safari tap Share, then Add to Home Screen.' : now, b = fresh ? button('o-do', 'Update', () => offline.update()) : !app && offline.install.able() ? button('o-do', 'Install', () => offline.install()) : null;
    p.replaceChildren(...[el('b', '', 'On your phone', el('small', '', `${text}${VERSION ? ` Version ${VERSION}` : ''}`)), b].filter(Boolean)); }, off = offline.on(show); show(); return p;
}
// the page with the code. fresh: may a code be put in here? That is only so in the start menu
export function codePage({ put, back, note, has = true }) {
  const area = el('textarea', 'o-code'), say = el('p', 'o-say', has ? 'This text is your whole journey. Keep it somewhere safe.' : 'Put a save code in here, and the journey goes on.'), p = el('div', 'o-codes'); area.spellcheck = false; area.setAttribute('aria-label', 'Save code'); area.placeholder = 'GROVE1. ...'; let mine = ''; if (has) { Save.store(); Save.pack().then(t => { mine = t; area.value = t; }); }
  const copy = has ? button('o-big', 'Copy the code', async () => { let ok = false; try { await navigator.clipboard.writeText(mine); ok = true; } catch { area.focus(); area.select(); try { ok = document.execCommand('copy'); } catch { /* then by hand */ } } say.textContent = ok ? 'Copied. Paste it into your notes, for example.' : 'Hold the text and copy it by hand.'; }) : null;
  const paste = put ? button('o-big plain', 'Put in a code', async () => { if (area.value === mine) { area.value = ''; try { area.value = await navigator.clipboard.readText(); } catch { /* by hand */ } } const x = await Save.unpack(area.value); if (!x) { say.textContent = area.value ? 'That is not a whole save code.' : 'Paste the code into the box, then tap again.'; area.focus(); return; } say.textContent = put(x) ?? ''; }) : null;
  p.append(say, area, el('div', 'o-two', copy, paste, back ? button('o-big plain', 'Back', back) : null)); return p;
}
