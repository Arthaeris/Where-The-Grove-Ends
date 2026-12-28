// ALL THAT A TAP CAN DO. Each action gets the save s, the run r (null between runs) and the arguments of the button
const actions = {
  stay: async () => {},
  // the window for the save: copy it, or load one (save-code.js)
  saves: async () => openSaves(),
  // between runs
  book: act((s, r, { to, at, see, slot }) => { if (r) return; s.view = to; s.pg = 0; s.slot = slot ?? 0; if (at) s.at = at; if (see) s.see = see; }),
  lead: act((s, r, { n }) => {
    if (r || (n && !canLead(s, n))) return;
    if (s.slot) { const l = company(s, D.camp.pal.most); l[s.slot - 1] = n || null; s.pals = l; s.view = "bench"; } else if (n) { s.lead = n; s.view = "hero"; }
    s.slot = 0;
  }),
  // takes a move into the start moves of your starter, or out of them
  kit: act((s, r, { id }) => { const l = knows(s, s.lead), on = kitOf(s, s.lead); if (r || l.length < 5 || !l.includes(id)) return; const to = on.includes(id) ? on.filter(x => x !== id) : [...on, id]; if (to.length && to.length < 5) s.kit = { ...s.kit, [s.lead]: to }; }),
  turn: act((s, r, { d }) => { s.pg = Math.max(0, (s.pg ?? 0) + d); }),
  tune: act((s, r) => { if (!r) s.hard = (s.hard + 1) % RULE.difficulty.length; }),
  // how fast a round plays out
  pace: async () => { pace = (pace + 1) % PACES.length; storage.set("pace", pace); },
  // deletes the save, only from the second question. act() then writes the new one over the copy in storage
  wipe: act((s, r) => { if (!r && s.view === "reset") Object.assign(s, copyOf(FRESH)); }),
  improve: act((s, r, { id }) => { const u = D.camp[id], n = s.up[id] ?? 0; if (r || !u || n >= u.most || s.dust < upCost(s, id)) return; s.dust -= upCost(s, id); s.up = { ...s.up, [id]: n + 1 }; }),
  begin: act((s, r) => {
    if (r) return;
    const up = s.up, n = up.pouch ?? 0; s.view = "home";
    r = s.run = { realm: 0, el: "", hard: s.hard, up: { ...up }, team: [s.lead, ...company(s, up.pal ?? 0).filter(Boolean)].map(x => starterOf(s, x)), bag: { berry: 3 + n, honey: 2 + n, wake: up.root ?? 0, dawn: 0 }, coins: 5 + 6 * (up.purse ?? 0), charms: shuffle(Object.keys(CHARMS).filter(c => !CHARMS[c].rare)).slice(0, up.keep ?? 0), rooms: [{ c: 0, k: "start", d: true, s: true }], pos: 0, q: [], wins: 0, turn: 0, calm: 0, dust: 0, cleared: 0, offer: null, saved: false, log: [] };
    r.team.forEach(m => { m.hp = stats(m, r).hp; }); choosePath(r);
  }),
  home: act((s, r) => { if (r?.screen === "over") { s.run = null; s.view = "home"; } }),
  // the way through the realms
  path: act((s, r, { i }) => { const p = r?.screen === "path" && r.paths[i]; if (!p) return; newRealm(r, p.el, p.tw, p.boss); r.paths = null; }),
  onward: act((s, r) => { if (r?.screen === "win") choosePath(r); }),
  // the button on the map asks first
  quit: act((s, r) => { if (r?.screen === "map") r.screen = "quit"; }),
  retire: act((s, r) => { if (r?.screen === "win") finish(s, r, ["You come home with the crown!"]); else if (r?.screen === "quit") finish(s, r, ["You head home from realm " + r.realm + "."]); }),
  // screens of a run
  back: async (ctx, args) => actions.view(ctx, args),
  close: async ctx => actions.view(ctx, { to: "team" }),
  card: async (ctx, { i }) => actions.view(ctx, { to: "member", i }),
  view: act((s, r, { to, i }) => {
    if (!r) { s.view = to; return; }
    if (!["menu", "map", "quit", "charms", "team", "member", "moves"].includes(r.screen) || (inFight(r) && r.team[0].hp <= 0 && !["team", "member"].includes(to))) return;
    const home = inFight(r) ? "menu" : "map";
    if (to === "team") { if (!["member", "moves"].includes(r.screen)) r.look = home === "menu" && r.team[1] ? 1 : 0; r.from = home; r.screen = to; }
    else if (to === "member") { if (r.team[i ?? r.look]) { r.from = home; r.look = i ?? r.look; r.flip = false; r.screen = to; } }
    else if (to === home || (home === "map" && to === "charms")) r.screen = to;
  }),
  pick: act((s, r, { i }) => { if (["team", "full"].includes(r?.screen) && r.team[i]) r.look = i; }),
  flip: act((s, r) => { if (r?.screen === "member") r.flip = !r.flip; }),
  read: act((s, r, { id }) => { if (r?.screen === "charms") r.read = id; }),
  // the moves of a creature, outside of fights
  moves: act((s, r) => { if (r?.screen === "member" && !inFight(r)) { r.screen = "moves"; r.slot = 0; } }),
  slot: act((s, r, { i }) => { if (r?.screen === "moves") r.slot = i; }),
  teach: act((s, r, { id }) => { const m = r?.screen === "moves" && r.team[r.look]; if (!m || !known(m).includes(id) || m.mv.includes(id)) return; const i = m.mv.length < 4 ? m.mv.length : r.slot ?? 0; if (m.mv[i]) m.kn = [...new Set([...(m.kn ?? []), m.mv[i]])]; m.mv[i] = id; refill(m); r.slot = i; }),
  // into a room, by its cell
  go: act((s, r, { c }) => {
    const x = r?.screen === "map" ? doors(r).find(d => d.c === c) : null;
    if (!x) return;
    r.pos = c;
    // a room seen for the first time gives strength back, to the team and to foes it ran from
    if (!x.s) { x.s = true; heal(r, RULE.roomHeal + boon(null, r, "rest"), false); for (const o of r.rooms) if (o.m && o !== x && !o.d) { const max = stats(o.m).hp; o.m.hp = Math.min(max, o.m.hp + Math.ceil(max * 0.15)); } }
    if (isFight(x) && x.d) { r.screen = "visit"; r.log = D.ui.visit; }
    else if (isFight(x)) enter(r, x);
    else if (x.k === "chest") { x.d = true; clear(r, 1); showOffer(r, { t: "charm", n: 3 }, D.ui.chest); }
    else if (x.k === "shop") { x.shop ??= newShop(r); x.d = true; r.screen = "shop"; purse(r, "A small shop."); }
    else { const e = x.k === "grove" ? D.grove : D.events[x.e] ?? D.events[0]; r.screen = x.k; r.log = [e.name + ".", e.line]; }
  }),
  // a new foe in a beaten room: half the experience, no coins, and it is stronger each time
  rematch: act((s, r) => { const x = r?.screen === "visit" && here(r); if (!x || !again(x)) return; const l = rematchLv(r, x); x.n = (x.n ?? 0) + 1; x.q = null; x.m = makeFoe(r, wildName(r.el, l), l); x.k = "wild"; r.re = true; enter(r, x); }),
  // in a fight: choose, then Next goes through the round
  move: act((s, r, { i }) => { if (inFight(r) && !waits(r) && (r.team[0].u[i] > 0 || !r.team[0].u.some(n => n > 0))) round(s, r, i); }),
  next: act((s, r) => { if (!inFight(r)) return; const m = r.team[0]; if (r.q?.length) step(r); else if (m.hp <= 0 || foeOf(r).hp <= 0) fallen(s, r); else if (m.ch !== undefined || m.tired) round(s, r, m.ch ?? 0); }),
  befriend: act((s, r) => { if (!inFight(r) || waits(r) || shy(r)) return; const f = foeOf(r).n, open = r.team[0].n + " wants to be friends."; if (chance(befriendOdds(r))) { report(r, { by: "me", ask: true, yes: true, open, lines: [f + " trusts you!"] }); won(s, r, true); } else round(s, r, -1, [f + " is not sure yet."], { ask: true, open, lines: [f + " is not sure yet."] }); }),
  honey: act((s, r) => { if (!inFight(r) || waits(r) || !r.bag.honey || here(r).k === "legend") return; r.bag.honey--; r.calm += 0.25; round(s, r, -1, [foeOf(r).n + " likes the honey.", D.ui.odds], { gift: true, open: "You offer some honey.", lines: [foeOf(r).n + " likes the honey."] }); }),
  berry: act((s, r) => {
    const m = r?.team[0], max = m ? stats(m, r).hp : 0, fight = inFight(r);
    if (!r || !r.bag.berry || m.hp <= 0 || m.hp >= max || !(fight ? !waits(r) : r.screen === "map")) return;
    r.bag.berry--; const was = m.hp; heals(m, r, max * (0.5 + boon(null, r, "berry")));
    if (fight) round(s, r, -1, [m.n + " eats a berry."], { self: true, heal: true, el: "nature", mv: {}, back: m.hp - was }); else r.log = ["That berry did some good."];
  }),
  // a root wakes a creature. In a fight this costs a turn, but not if the leader fell
  wake: act((s, r, { i, id }) => { const m = r?.screen === "team" && r.team[i]; if (!m || m.hp > 0 || !r.bag[id]) return; r.bag[id]--; heals(m, r, stats(m, r).hp * (id === "dawn" ? 1 : 0.5)); if (inFight(r) && r.team[0].hp > 0 && i) { r.screen = "menu"; round(s, r, -1, [m.n + " wakes up."]); } else if (inFight(r) && !i) { r.screen = "menu"; round(s, r, -1, [m.n + " wakes up."]); } }),
  run: act((s, r) => { if (!inFight(r) || waits(r)) return; const x = here(r); if (r.re) { r.re = false; toMap(r); return; } r.pos = near(x.c).find(c => { const y = roomAt(r, c); return y && passed(y); }) ?? r.rooms[0].c; r.team.forEach(refill); refill(x.m); r.screen = "map"; r.log = [D.ui.away]; }),
  // creature i takes the lead. In a fight this costs a turn, but not if the leader fell
  swap: act((s, r, { i }) => {
    const m = r?.team[i], fight = inFight(r), fell = r?.team[0].hp <= 0;
    if (!i || !m || m.hp <= 0 || !(fight || ["map", "team", "member"].includes(r.screen))) return;
    const old = r.team[0], st = old.st, u = old.u, tt = old.t; if (fight) { refill(old); Object.assign(old, { st, u, t: tt }); }
    [r.team[0], r.team[i]] = [m, old]; r.log = [m.n + " leads now."]; r.look = 0;
    if (fight) { r.screen = "menu"; r.pop = null; if (fell) { r.log = [m.n + " steps in.", "What will it do?"]; report(r, { by: "me", steps: true, open: m.n + " steps in!" }); } else round(s, r, -1, [m.n + " steps in."], { steps: true, open: m.n + " steps in!" }); } else { r.screen = "team"; r.from = "map"; }
  }),
  // rewards
  take: act((s, r, { i }) => { const o = r?.screen === "offer" ? r.offer[i] : null; if (o && !give(r, o)) toMap(r); }),
  forget: act((s, r, { i }) => { if (r?.screen !== "forget") return; const m = r.team[0]; if (i >= 0) { m.kn = [...new Set([...(m.kn ?? []), m.mv[i]])]; m.mv[i] = r.learn; m.u[i] = moveOf(r.learn).u; } r.learn = null; if (r.then === "shop") { r.screen = "shop"; purse(r, "A good deal."); } else toMap(r); }),
  skip: act((s, r) => { if (r?.screen !== "offer") return; r.coins += skipPay(r); toMap(r); }),
  reroll: act((s, r) => {
    const cost = r && rollPrice(r); if (!["offer", "shop"].includes(r?.screen) || r.coins < cost) return;
    r.coins -= cost; if (r.free > 0) r.free--; else r.rolls++;
    if (r.screen === "shop") { here(r).shop = newShop(r); purse(r, "New goods for you."); } else newOffer(r, r.of);
  }),
  // shop, grove, events
  buy: act((s, r, { i }) => { const o = r?.screen === "shop" && here(r).shop[i]; if (!o || o.sold || r.coins < o.p) return; r.coins -= o.p; if (o.t !== "item") o.sold = true; r.then = "shop"; if (!give(r, o)) purse(r, "A good deal."); }),
  rest: act((s, r) => { const p = r?.screen === "shop" && restPrice(r); if (!p || r.coins < p) return; r.coins -= p; r.rests++; heal(r, 1, true); purse(r, "Everyone feels better."); }),
  deal: act((s, r, { i }) => {
    const x = r && here(r), e = r?.screen === "grove" ? D.grove : r?.screen === "event" ? D.events[x.e] ?? D.events[0] : null, c = e?.choices[i]; if (!c || !canPay(r, c)) return;
    x.d = true; clear(r, 1);
    for (const [k, v] of Object.entries(c.pay ?? {})) if (k === "coins") r.coins -= price(r, v); else if (k !== "hp") r.bag[k] -= v;
    // a new level heals, so what costs health is paid after it
    const m = r.team[0], late = c.get.lv, hurt = () => { m.hp = Math.max(1, Math.floor(m.hp - stats(m, r).hp * (c.pay?.hp ?? 0))); };
    if (!late) hurt(); gain(s, r, c.get); if (late) hurt();
  }),
  leave: act((s, r) => { if (["shop", "event", "grove", "visit"].includes(r?.screen)) toMap(r); }),
  // the team is full: the guest takes the place of creature i, or with no i it waits at home
  trade: act((s, r, { i }) => {
    if (r?.screen !== "full") return;
    const m = r.guest, old = r.team[i]; r.guest = null;
    if (old) { r.team[i] = m; r.gone = { ...r.gone, [firstForm(old.n)]: r.cleared }; }
    toMap(r); r.log = [old ? m.n + " joins, " + old.n + " goes home." : m.n + " waits at home."];
  }),
};
