// ---------- THE SAVE
const FRESH = { v: 2, dex: ["Whimlet"], best: 0, runs: 0, won: 0, lead: "Whimlet", at: "wonder", see: "Whimlet", view: "home", run: null, up: {}, bond: {}, beat: {}, kit: {}, pals: [], top: 0, dust: 0, hard: 1 };
const copyOf = x => JSON.parse(JSON.stringify(x));
// legends start only after they were beaten 3 times
const canLead = (s, n) => s.dex.includes(n) && (!KIND[n].legend || (s.beat[n] ?? 0) >= RULE.legendWins);
function openSave(x) {
  const s = { ...copyOf(FRESH), ...(x?.v === 2 ? x : {}) }, r = s.run;
  // what the data no longer knows is left out, so that a mistake there cannot break the game
  s.dex = s.dex.filter(n => KIND[n]); if (!s.dex.length) s.dex = ["Whimlet"];
  if (!canLead(s, s.lead)) s.lead = s.dex.find(n => canLead(s, n)) ?? "Whimlet";
  if (!KIND[s.see]) s.see = "Whimlet"; if (!D.families[s.at]) s.at = "wonder";
  if (r) {
    const team = r.team.filter(m => KIND[m.n]); s.run = team.length && r.rooms?.length ? { up: {}, dust: 0, cleared: 0, wins: 0, turn: 0, rests: 0, rolls: 0, free: 0, charms: [], q: [], ...r, bag: { berry: 0, honey: 0, wake: 0, dawn: 0, ...r.bag }, team, charms: r.charms.filter(c => CHARMS[c]) } : null;
    if (s.run?.guest && !KIND[s.run.guest.n]) { s.run.guest = null; s.run.screen = "map"; }
  }
  return s;
}
const points = (s, n) => s.bond[firstForm(n)] ?? 0;
const bondOf = (s, n) => RULE.bondSteps.filter(x => points(s, n) >= x).length, upCost = (s, id) => D.camp[id].price * ((s.up[id] ?? 0) + 1);
// what a starter knows at its first level, and the 4 moves it starts with: chosen by the player (s.kit) only if it knows more than 4
const startLv = (s, n) => RULE.startLevel + bondOf(s, n), knows = (s, n) => learnset(n).filter((_, i) => startLv(s, n) >= RULE.learnAt[i]);
const kitOf = (s, n) => { const l = knows(s, n), on = s.kit[n]?.filter(id => l.includes(id)); return l.length < 5 ? l : on?.length ? on : [l[0], ...l.slice(-3)]; };
const starterOf = (s, n) => { const m = newStarter(n, startLv(s, n)); m.mv = [...new Set([...kitOf(s, n), ...m.mv])].slice(0, 4); refill(m); return m; };
// Company: who starts on the bench, chosen by the player (s.pals), one for each level. null: an empty slot
const company = (s, n) => Array.from({ length: n }, (_, i) => { const x = s.pals[i]; return x && x !== s.lead && canLead(s, x) ? x : null; });
const inFight = r => !!r && (r.screen === "menu" || (["team", "member", "moves"].includes(r.screen) && r.from === "menu"));
// a round is running, or the leader has no choice: only Next
const waits = r => r.q?.length > 0 || r.team[0].hp <= 0 || foeOf(r).hp <= 0 || r.team[0].ch !== undefined || r.team[0].tired;
// an action that may change the save. It is stored in the browser after each one
const act = f => async (ctx, args) => { if (!use(ctx.state.data)) return; const s = ctx.state.save = openSave(ctx.state.save); f(s, s.run, args ?? {}); storage.set("save", s); };
