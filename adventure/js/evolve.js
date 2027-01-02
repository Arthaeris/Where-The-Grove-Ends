// WHO GROWS INTO WHAT, AND WHEN. Only for the adventure: the first game (../game) keeps its own two levels (evolveAt), its runs are short.
// The levels are the owner's, from the page "Grove Ends evolutions" (2026-12-31). name: [level, when]
//   when: '' always, 'day' or 'night' by the clock of the phone, 'land' in the free land of its own element (Anti-Grove), 'void' out in the Void
//   'item': only with the thing it grows with (save.js: GEMS, from the shop). 'high', 'low': much or little confidence in others (confidence.js). The level is then the one from which wild ones look like that
const { floor, random } = Math;
const L = (when, t) => Object.fromEntries(t.trim().split(/\s+/).map(x => { const [n, lv] = x.split(':'); return [n, [+lv, when]]; }));
export const GROWS = {
  ...L('', `Mossprig:14 Elderbloom:30 Saguardian:26 Frondeer:21 Verdantler:33 Peonarch:27 Resonyx:25 Fiddlehop:12 Stradivicket:30 Arpeggi:17 Lyrasol:37 Nightveil:29 Umbrellion:23 Duskrook:21 Noctregent:36
    Brookfin:15 Tidecrest:34 Undulo:19 Cathedrel:22 Cindervix:14 Solaryx:36 Kilnward:20 Kilnossus:38 Rimehorn:27 Arachill:21 Drakicle:40 Narwhalberd:31 Geodome:23 Opalisk:25 Basilustre:51 Quartzal:19 Quartzalcoatl:37
    Lunarwing:22 Solamola:28 Lumare:26 Solstallion:48 Cragwool:30 Pangolith:21 Ursandstone:29 Megalursa:43 Galecrest:20 Aeronatta:27 Zephyrret:23 Empyrrel:46 Fungastropod:27 Mycastle:36 Mycelurk:32
    Boltwhip:17 Termitesla:14 Ampurr:22 Raijaguar:50 Reverine:24 Queensomnia:20 Somnapir:27 Bakuverie:43`), // Queensomnia: "knows a certain move", but not which one yet
  ...L('day', 'Timpanzee:25 Fortunyx:29 Maelstrusk:37 Phoenara:32 Dandelynx:31 Truffleur:32 Daydrifter:40 Auroradrake:49 Amberhound:28 Peavolt:31'),
  ...L('night', 'Gongorilla:25 Hexlynx:29 Selkira:37 Sootshrike:32 Thistlynx:31 Boaletus:32 Nightmarrow:40 Glaciathan:49 Ossuhowl:28 Falcohm:31 Veilshroom:19 Moreldritch:49'),
  ...L('void', 'Withorn:33'), // no level was given: the one of its sibling
  ...L('land', 'Fernwhim:20 Chimewhim:20 Gloamwhim:20 Tidewhim:20 Pyrewhim:20 Rimewhim:20 Gemwhim:20 Dawnwhim:20 Cragwhim:20 Galewhim:20 Sporewhim:20 Voltwhim:20 Lullwhim:20'),
};
Object.assign(GROWS, L('item', 'Magmaram:24 Monsoad:22 Garnetail:25 Sapphirrel:25'), L('high', 'Sunspine:18'), L('low', 'Eclipsine:18'));
export const isDay = (h = new Date().getHours()) => h >= 6 && h < 20;
const ripe = (n, at) => { const w = GROWS[n]?.[1]; return !w || (w === 'day' ? at.day : w === 'night' ? !at.day : w === 'void' ? !!at.void : w === 'item' ? false : w === 'high' ? at.others >= 4 : w === 'low' ? at.others <= 1 : w === 'land' ? !!at.land && KIND[n].el === at.land : false); };
// the forms that one of this kind can take at a level. at: { day, land: an element or null, void }. What needs something special goes before what always works
export function forms(n, lv, at = {}) { at = { day: isDay(), ...at }; const l = KIND[n].next.filter(x => GROWS[x] && lv >= GROWS[x][0] && ripe(x, at)), special = l.filter(x => GROWS[x][1]); return special.length ? special : l; }
export const nextForm = (n, lv, at) => { const l = forms(n, lv, at); return l.length ? l[floor(random() * l.length)] : null; };
// a wild one looks its age: back to the form it would still have, or on to the one it has by now. Which way it went does not matter there
const before = n => Object.keys(KIND).find(x => KIND[x].next.includes(n));
export function asOld(n, lv, up = false) { for (let i = 0; i < 2 && GROWS[n] && lv < GROWS[n][0]; i++) n = before(n) ?? n; if (up) for (;;) { const l = KIND[n].next.filter(x => GROWS[x] && lv >= GROWS[x][0]); if (!l.length) break; n = l[floor(random() * l.length)]; } return n; }
// in words, for the book: 'at level 32: one way by day, another by night'. lv: how old this one is, if it is somebody
const WITH = { Lavalamb: 'an Ember Heart', Tadpool: 'a Lily Crown', Chipmica: 'a Red Garnet or a Sapphire' };
const WHEN = { high: 'if it trusts others a lot', low: 'if it trusts nobody', day: 'by day', night: 'by night', land: 'in the land of an element', void: 'out in the Void' };
export function whenGrows(n, lv = 0) {
  if (WITH[n]) return 'Grows with ' + WITH[n]; const l = KIND[n].next.map(x => GROWS[x]).filter(Boolean); if (!l.length) return ''; const at = Math.min(...l.map(x => x[0])), w = [...new Set(l.map(x => x[1]))], sp = w.filter(Boolean).map(x => WHEN[x]);
  return 'Grows into a new form ' + (lv >= at ? 'at its next level' : 'at level ' + at) + (!sp.length ? '' : w.includes('') ? ', and into another one ' + sp[0] : sp.length > 1 ? ', one ' + sp[0] + ' and another ' + sp[1] : ', but only ' + sp[0]);
}
