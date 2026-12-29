// THE SCREEN IS ALWAYS WIDE. Held upright (or with the turning locked), the whole stage is turned by a quarter, so one only has to tilt the phone.
// Everything that needs a size or a finger's place asks here and never window
const root = document.documentElement, sideways = matchMedia('(pointer: coarse)');
export const view = { w: innerWidth, h: innerHeight, turned: false };
// Started from the home screen, the page lies under the status bar. An iPhone then counts the height without that bar, and draws nothing beyond it, unless
// the page itself is as tall as the glass (css: .home). gap: how much the phone left out. No button may lie in there, in case it is not drawn after all
const home = navigator.standalone === true && 'ontouchstart' in window;
let seen = '', seenW = 0;
export function check() {
  if (scrollX || scrollY) scrollTo(0, 0); let a = innerWidth, b = innerHeight, gap = 0; if (home) { const s = Math.min(screen.width, screen.height), l = Math.max(screen.width, screen.height), up = b > a; gap = up ? Math.min(120, Math.max(0, l - b)) : 0; a = up ? s : l; b = up ? l : s; }
  const now = [a, b, gap].join(); if (now === seen) return false; seen = now; seenW = a; view.turned = b > a && sideways.matches; view.w = view.turned ? b : a; view.h = view.turned ? a : b;
  root.classList.toggle('home', home); root.classList.toggle('turned', view.turned); for (const [k, v] of [['--w', view.w], ['--h', view.h], ['--page', b], ['--gap', gap]]) root.style.setProperty(k, v + 'px'); return true;
}
// a place on the glass, as a place on the stage
export const spot = e => view.turned ? [e.clientY, seenW - e.clientX] : [e.clientX, e.clientY];
export const box = el => { const r = el.getBoundingClientRect(); return view.turned ? { left: r.top, right: r.bottom, top: seenW - r.right, bottom: seenW - r.left, width: r.height, height: r.width } : r; };
export const stage = () => document.getElementById('game') ?? document.body;
check(); addEventListener('resize', check); addEventListener('pageshow', check); addEventListener('orientationchange', () => { check(); setTimeout(check, 350); }); globalThis.visualViewport?.addEventListener('resize', check);
