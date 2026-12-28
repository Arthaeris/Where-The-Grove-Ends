// THE DATA: use() turns data/game-data.json into the globals below. Names: a and b attacker and target, el element, foe the opponent, me the leader (team[0]), mine true if the player strikes, r the run, s the save.
// The map is COLS x ROWS cells.
const COLS = 5, ROWS = 4;
// RULE: the numbers for difficulty and growth (balance in the data)
let D = null, CHARMS, ITEMS, RULE, EL, ELS, KIND, MOVES, NORM;
// true if the data is there. KIND: name -> {el, stage 1-3, next forms, legend}. MOVES: "fire0" -> the move with all that its kind does
function use(d) {
  if (!d || d === D) return !!d;
  D = d; RULE = d.balance; CHARMS = d.charms; ITEMS = d.items; EL = d.elements; ELS = Object.keys(d.families); KIND = {}; MOVES = {};
  for (const el of ELS) {
    for (const line of d.families[el]) { const forms = line.split(" > ").map(f => f.split(" | ")); forms.forEach((names, i) => names.forEach(n => { KIND[n] = { el, stage: i + 1, next: forms[i + 1] ?? [] }; })); }
    for (const n of d.legends[el] ?? []) KIND[n] = { el, stage: 1, next: [], legend: true };
  }
  // Whimlet takes the element of the realm in which it evolves
  for (const [el, n] of Object.entries(d.whimletForms)) KIND[n] = { el, stage: 2, next: [] };
  KIND.Whimlet.next = Object.values(d.whimletForms);
  // first: the first form of its line
  for (const n in KIND) if (KIND[n].stage === 1) { KIND[n].first = n; for (const a of KIND[n].next) { KIND[a].first = n; for (const b of KIND[a].next) KIND[b].first = n; } }
  for (const el in EL) EL[el].moves.forEach((m, i) => { const [name, kind] = m.split(":"), k = d.kinds[kind], brings = k.st ? EL[el].brings : ""; MOVES[el + i] = { ...k, el, name, brings, text: k.text.replace("{}", d.states[brings]?.does ?? (el === "none" ? "basic" : el)) }; });
  // of each of the four base values: the highest that any creature has, and the average of all
  NORM = [0, 1, 2, 3].map(i => { const l = Object.keys(KIND).map(n => Math.round(baseOf(n)[i])); return [Math.max(...l), l.reduce((a, x) => a + x) / l.length]; });
  return true;
}
