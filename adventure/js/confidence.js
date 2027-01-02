// CONFIDENCE: how sure a creature is of itself, and of the others. Five petals each (m.cs, m.co: 0 to 100). It grows with what one does together and sinks slowly when somebody is left lying.
// What it does: five petals in itself: it holds on with 1 health, once in a fight. Five in others: burnt, numb and asleep pass sooner. And some grow up differently (evolve.js)
import { save, store } from './save.js';
const { min, max, floor } = Math, K = { self: 'cs', others: 'co' };
export const petals = (m, k) => min(5, floor((m?.[K[k]] ?? 20) / 20 + 0.001));
// gives back how many petals it has won or lost
export function sure(m, k, n) { if (!m) return 0; const was = petals(m, k); m[K[k]] = max(0, min(100, (m[K[k]] ?? 20) + n * 2)); store(); return petals(m, k) - was; }
export const all = (k, n) => { for (const m of save.team) sure(m, k, n); };
const SAY = [
  // others: 0-1, 2-3, 4-5 petals; self: the same
  ['It keeps to itself and trusts nobody much.', 'It hides behind you, but it stays close.', 'It hides behind you, and feels safe there.'],
  ['It would rather do things alone.', 'It knows what it can do. Most of the time.', 'It leans on you when it is tired.'],
  ['It walks in front and never looks back.', 'It walks in front now, and likes to be seen.', 'It walks tall, and it is glad that you are there.'],
], band = n => (n < 2 ? 0 : n < 4 ? 1 : 2);
export const words = m => SAY[band(petals(m, 'self'))][band(petals(m, 'others'))];
// two flowers for the page of a creature
const PET = 'M0-9C-19-20-15-45 0-45C15-45 19-20 0-9Z';
export const flower = (n, color) => `<svg viewBox="-50 -50 100 100" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<path transform="rotate(${i * 72})" d="${PET}" fill="${i < n ? color : '#ffffff26'}"/>`).join('')}<circle r="6.5" fill="${n ? '#fff3c4' : '#ffffff40'}"/></svg>`;
