/* Project Wonder — creatures/elements.js
   The 13 elements. Each one is strong against two others and weak against two (every element appears
   exactly twice on each side, so nothing is left out). Light and Dusk counter each other by the clock:
   Light wins by day, Dusk wins at night.
   Every day of the 7-day cycle has elements "in season": they appear more often that day.
   Battles come later; this table is what they will use. */

export const ELEMENTS = {
  fire:    { color: '#f08840', strong: ['nature', 'frost'] },
  water:   { color: '#5fb8f0', strong: ['fire', 'earth'] },
  nature:  { color: '#6cc46a', strong: ['water', 'earth'] },
  earth:   { color: '#b5a47e', strong: ['fire', 'spark'] },
  air:     { color: '#9fd0ff', strong: ['nature', 'spore'] },
  spark:   { color: '#ffd84a', strong: ['water', 'air'] },
  frost:   { color: '#bfe8ff', strong: ['air', 'dream'] },
  light:   { color: '#ffe9a0', strong: ['dusk', 'spore'], time: 'day' },
  dusk:    { color: '#6a5ab0', strong: ['light', 'crystal'], time: 'night' },
  crystal: { color: '#d49cff', strong: ['light', 'spark'] },
  spore:   { color: '#e07a4f', strong: ['echo', 'crystal'] },
  dream:   { color: '#b8a4f0', strong: ['dusk', 'echo'] },
  echo:    { color: '#5cc2ae', strong: ['frost', 'dream'] },
};
export const ELEMENT_IDS = Object.keys(ELEMENTS);

// which elements are in season on each day of the cycle (clock.day 0..6)
export const SEASONS = [
  ['light', 'fire'],      // day 1: sun day
  ['water', 'frost'],
  ['nature', 'spore'],
  ['air', 'spark'],
  ['earth', 'crystal'],
  ['echo'],               // day 6: song day
  ['dusk', 'dream'],      // day 7: moon day
];
export const inSeason = (el, day) => (SEASONS[((day % 7) + 7) % 7] || []).includes(el);

// how well an attack of element a lands on element d: 2 strong, 0.5 weak, 1 neutral.
// night: 0..1. Light beats Dusk only by day, Dusk beats Light only at night; at the wrong time it's even.
export function matchup(a, d, night = 0) {
  const A = ELEMENTS[a], D = ELEMENTS[d];
  if (!A || !D) return 1;
  if ((a === 'light' && d === 'dusk') || (a === 'dusk' && d === 'light')) {
    const aWins = a === 'light' ? night < 0.5 : night >= 0.5;
    return aWins ? 2 : 1;
  }
  if (A.strong.includes(d)) return 2;
  if (D.strong.includes(a)) return 0.5;
  return 1;
}
