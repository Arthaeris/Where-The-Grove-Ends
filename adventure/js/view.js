// THE SCREEN IS ALWAYS WIDE. Held upright (or with the turning locked), the whole stage is turned by a quarter, so one only has to tilt the phone.
// Everything that needs a size or a finger's place asks here and never window
const root = document.documentElement, sideways = matchMedia('(pointer: coarse)');
export const view = { w: innerWidth, h: innerHeight, turned: false };
// started from the home screen it has the whole glass, although an iPhone counts the height without the status bar
const home = navigator.standalone === true && 'ontouchstart' in window;
let seenW = 0, seenH = 0;
export function check() {
  let a = innerWidth, b = innerHeight; if (home) { const s = Math.min(screen.width, screen.height), l = Math.max(screen.width, screen.height), up = b > a; a = up ? s : l; b = up ? l : s; } if (a === seenW && b === seenH) return false; seenW = a; seenH = b; view.turned = b > a && sideways.matches; view.w = view.turned ? b : a; view.h = view.turned ? a : b;
  if (scrollX || scrollY) scrollTo(0, 0); root.classList.toggle('turned', view.turned); root.style.setProperty('--w', view.w + 'px'); root.style.setProperty('--h', view.h + 'px'); return true;
}
// a place on the glass, as a place on the stage
export const spot = e => view.turned ? [e.clientY, seenW - e.clientX] : [e.clientX, e.clientY];
export const box = el => { const r = el.getBoundingClientRect(); return view.turned ? { left: r.top, right: r.bottom, top: seenW - r.right, bottom: seenW - r.left, width: r.height, height: r.width } : r; };
export const stage = () => document.getElementById('game') ?? document.body;
check(); addEventListener('resize', check); addEventListener('orientationchange', () => { check(); setTimeout(check, 350); }); globalThis.visualViewport?.addEventListener('resize', check);
