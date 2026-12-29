// WHICH BUTTON IS UNDER THE FINGER? The game finds that out by itself, from where the finger and the buttons are, and does not rely on the browser.
// (On a turned or wide stage some iPhones hand a tap to what lies behind. And a browser makes no click of a second finger, so buttons would be dead while one runs.)
import { spot, box, stage, view } from './view.js';
const downs = new Map(); let mine = null, dot = null;
const seen = b => { if (b.disabled) return false; const c = getComputedStyle(b); return c.pointerEvents !== 'none' && c.visibility !== 'hidden' && c.display !== 'none'; }, inside = (r, x, y, m = 0) => r.width > 0 && x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m;
// only what lies on top counts: a sheet over a page over a fight over the world
const layer = () => { const g = stage(), on = g.querySelector('.j-sheet') ?? [...g.querySelectorAll('.scr:not(.gone)')].pop() ?? g.querySelector('.fight:not(.gone)'); return on ? on.querySelector('.s-sheet, .f-sheet') ?? on : g; };
export function buttonAt(x, y) {
  const l = layer(); if (l === stage() && document.getElementById('load') && !document.getElementById('load').classList.contains('gone')) return null; let best = null, near = 1e9;
  for (const b of l.querySelectorAll('button')) { const r = box(b); if (!inside(r, x, y, 5) || !seen(b)) continue; const s = b.closest('.s-main, .s-pane, .f-card, .s-meadow'); if (s && !inside(box(s), x, y)) continue; const d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2) - (inside(r, x, y) ? 1000 : 0); if (d < near) { near = d; best = b; } }
  return best;
}
const press = b => b.dataset.press !== undefined, send = (b, type, e) => b.dispatchEvent(new PointerEvent(type, { pointerId: e.pointerId, pointerType: e.pointerType, clientX: e.clientX, clientY: e.clientY, bubbles: true, cancelable: true }));
function down(e) {
  if (!e.isTrusted || e.button > 0) return; const [x, y] = spot(e), b = buttonAt(x, y); show(e, b); if (!b) return; downs.set(e.pointerId, { b, x, y, far: 0 });
  // the browser means something else: this finger belongs to the button all the same
  if (!b.contains(e.target)) { e.stopImmediatePropagation(); if (press(b)) send(b, 'pointerdown', e); downs.get(e.pointerId).own = true; }
}
function move(e) { const d = downs.get(e.pointerId); if (!d) return; const [x, y] = spot(e); d.far = Math.max(d.far, Math.hypot(x - d.x, y - d.y)); }
function up(e) {
  const d = downs.get(e.pointerId); if (!d || !e.isTrusted) return; downs.delete(e.pointerId); if (press(d.b)) { if (d.own) send(d.b, 'pointerup', e); return; }
  if (e.type === 'pointercancel' || d.far > 14 || !d.b.isConnected) return; mine = { x: e.clientX, y: e.clientY, at: e.timeStamp }; d.b.click();
}
// the click that the browser makes of the same tap would count twice, or hit what has just opened
const click = e => { if (e.isTrusted && e.detail > 0 && mine && e.timeStamp - mine.at < 2500 && Math.hypot(e.clientX - mine.x, e.clientY - mine.y) < 4) { mine = null; e.stopImmediatePropagation(); e.preventDefault(); } };
// ?touch shows where a finger lands and what it hits
const probe = /[?&]touch/.test(location.search);
function show(e, b) { if (!probe) return; dot ??= Object.assign(document.createElement('div'), { style: 'position:absolute;left:0;top:0;z-index:99;pointer-events:none;color:#fff;background:#c22;padding:4px 8px;border-radius:0 12px 12px 12px;font:600 13px system-ui' }); stage().append(dot); const [x, y] = spot(e), t = e.target, n = q => (q?.className?.baseVal ?? q?.className ?? '') || q?.tagName || '-'; dot.style.transform = `translate(${x}px,${y}px)`; dot.textContent = `${Math.round(x)},${Math.round(y)} of ${view.w}x${view.h}${view.turned ? ' turned' : ''} | browser: ${n(t)} | game: ${b ? n(b) : 'none'} | scroll ${Math.round(scrollY)} ${Math.round(globalThis.visualViewport?.offsetTop ?? 0)}`; }
addEventListener('pointerdown', down, true); addEventListener('pointermove', move, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true); addEventListener('click', click, true);
