// THE QUESTS. Each place has its story, and verses: lost pieces of the world's song, one for each quest. Some can be had at once, others only when one comes back with the right friends.
// A quest is a line in the list as soon as somebody tells of it or one finds it oneself (save.quests: 1 heard, 2 done). Nothing here is ever needed to go on
import * as THREE from 'three';
import { V, clamp } from './world/field.js';
import { humShape, put } from './world/things.js';
const { sin, cos, max } = Math, A = V(), B = V();
// [id, name, what one has to do, which friends it takes, what the keeper of the list says when it is done]
const Q = (id, name, text, need = [], end = '') => ({ id, name, text, need, end });
export const QUESTS = {
  grove: [
    Q('g-fall', 'Behind the water', 'Dribblub swears that nobody ever looks behind the waterfall. So look.', [], 'It was wet, and it was worth it.'),
    Q('g-petals', 'Seven petals', 'The wind took seven golden petals from the blossoms. They lie all around the orchard, high and low.', [], 'The oldest blossom has all its petals again.'),
    Q('g-shelf', 'The high shelf', 'A table of rock in the east, and no way up. But the ground at its foot sounds hollow.', ['earth'], 'From up there one can see where the world ends.'),
    Q('g-roof', 'The garden on the roof', 'Light falls through the roof of the hollow hill, and with it a petal now and then. Something blooms up there.', ['spore'], 'The quietest garden in the world.'),
    Q('g-stones', 'What the old stones say', 'Seven stones, older than the tree. They would answer, if only somebody knew how to ask.', ['echo'], 'They said: thirteen threads, and one that holds them.'),
    Q('g-snow', 'Something cold', 'Tadpool has never seen snow. It would like to meet somebody who is made of it.', ['frost'], 'Tadpool will tell this story for a year.'),
    Q('g-wind', 'Where the wind begins', 'Warm wind rises from a ring of stones in the deep wood, up to islands that no jump can reach.', ['air'], 'So that is where it begins.'),
    Q('g-torn', 'The torn plateau', 'An old wire leads from the north meadow up to the plateau. Nobody remembers who strung it.', ['spark'], 'Somebody lived up here, before the night it all came apart.'),
  ],
  hollow: [
    Q('h-hoard', 'The buried hoard', 'Terracub has buried five things in the desert and forgotten where. Again.', ['earth'], 'It says it will write it down this time.'),
    Q('h-sunrise', 'Four fires for the mesa', 'Four bowls stand on the highest mesas. They want to burn together, and they do not burn long.', ['fire'], 'The whole desert saw it.'),
    Q('h-moon', 'The lost moon', 'A little moon hangs beside the world, and a blossom at the old stone could lead there. The stone listens to nature and light together.', ['nature', 'light'], 'It is a little less lost now.'),
    Q('h-peak', 'The top of the snow', 'The peak of the snow mountain stands on walls of smooth rock. Only the wind goes up there.', ['air'], 'The air up there tastes of stars.'),
    Q('h-eye', 'The eye in the dusk', 'Deep inside, a stone eye stares into the dark. It waits for a ray of light that has lost its way.', ['crystal'], 'It closed, slowly, and it looked happy.'),
    Q('h-bars', 'Behind the bars', 'Somebody locked a garden and threw away the key. Shadows do not need one.', ['dusk'], 'Nobody locks it any more.'),
    Q('h-wire', 'The silent line', 'A wire runs across the inside of the world, right past the sun.', ['spark'], 'For a moment you were a star.'),
    Q('h-dream', 'The bridge that was', 'Beyond the pool stands half a bridge. Pillowisp dreams of the other half.', ['dream'], 'It remembers you now, too.'),
  ],
  ribbon: [
    Q('r-nests', 'Empty nests', 'In spring five nests are empty. What belongs in them has rolled all over the meadow.', [], 'Five little faces look out.'),
    Q('r-round', 'Once round is twice round', 'Somebody says one can walk along the edge until one is back. It takes longer than one thinks.', [], 'And never once did you turn over.'),
    Q('r-falls', 'The frozen stairs', 'In summer a waterfall comes down from a rock that nobody has ever stood on.', ['frost'], 'It was worth the wet feet.'),
    Q('r-under', 'The dream of the stage', 'The old stage had a balcony once. The winter still dreams of it.', ['dream'], 'You could hear the applause.'),
    Q('r-hive', 'The sleeping hive', 'High in the autumn hangs something that hums. It is not a hum.', ['spore', 'air'], 'Honey for everybody.'),
    Q('r-wire', 'The last lamp', 'In the winter one lamp is dark, and a wire leads away from it, over the edge.', ['spark'], 'Now the whole street is lit.'),
    Q('r-shadow', 'The maze has a cellar', 'In the middle of the maze a shadow lies on the ground, and nothing stands there to throw it.', ['dusk'], 'It was only lonely.'),
  ],
  ring: [
    Q('f-anvil', 'The cold forge', 'Three bowls stand around an old anvil. Kilnub would love to see it glow once.', ['fire'], 'It sings when one strikes it.'),
    Q('f-spire', 'The top of the spire', 'The wire to the spire is torn, but the wind still blows there.', ['air'], 'One can see the fire from up there, and it sees you.'),
    Q('f-bones', 'Old bones', 'Something huge lies buried in the ash. Fossipup thinks it may be its grandmother.', ['earth'], 'It was. They have the same ears.'),
    Q('f-glass', 'The glass garden', 'Water has turned to glass where the fire met it. Behind it something still grows.', ['fire', 'nature'], 'The first green on black ground.'),
    Q('f-island', 'The island nobody visits', 'A rock in the lake of fire, and no rafts go there.', ['frost'], 'The ice held. Just about.'),
    Q('f-forge', 'The smiths before', 'Who built all this? The great square remembers. One would have to dream of it.', ['dream'], 'They waved.'),
  ],
  anti: [
    Q('a-lamps', 'Four lamps in the dark', 'On the dark side stand four lamps that nobody has ever lit. The Void lies between them.', ['light'], 'From far away they look like a house.'),
    Q('a-seed', 'A seed for nothing', 'Somewhere out in the Void there is a patch of earth. Real earth.', ['earth', 'nature', 'light'], 'One flower. It is not much. It is everything.'),
    Q('a-tower', 'The tower of nothing', 'A tower stands on the light side, as white as paper, and it has no stairs.', ['spore', 'air'], 'Seen from up here, the nothing is quite beautiful.'),
    Q('a-eye', 'Somebody is watching', 'An eye in the dark, half open. Two prisms lie beside it.', ['light', 'crystal'], 'It blinked. You are almost sure.'),
    Q('a-wire', 'The line without an end', 'A wire comes out of the dark and goes into the dark.', ['spark', 'light'], 'It had an end after all.'),
  ],
  valley: [
    Q('v-full', 'Every land a home', 'The valley has room for thirteen lands. It would love to see them all.', [], 'The river has never been this long.'),
    Q('v-song', 'The world\'s song', 'Crabernacle keeps what is left of the song. Bring it hums, as many as you like. You get nothing for it.', [], 'Now everybody can hear it.'),
  ],
};
export const ALL = Object.entries(QUESTS).flatMap(([at, l]) => l.map(q => Object.assign(q, { at }))), byId = Object.fromEntries(ALL.map(q => [q.id, q]));
export const NAMES = { grove: 'The grove', hollow: 'The hollow world', ribbon: 'The Endless Ribbon', ring: 'The Rolling Ring', anti: 'The Anti-Grove', valley: 'The Long Valley' };
const noteGeo = () => humShape(0.62);

export class Quests {
  constructor(w, save, game, hud) { Object.assign(this, { w, save, game, hud }); this.spots = []; w.quests = this; }
  state(id) { return this.save.quests?.[id] ?? 0; } done(id) { return this.state(id) === 2; }
  count(at) { const l = QUESTS[at] ?? []; return [l.filter(q => this.done(q.id)).length, l.length]; }
  hear(id) { const q = byId[id]; if (!q || this.state(id)) return; (this.save.quests ??= {})[id] = 1; this.save.questNews = true; this.game.store(); this.hud.toast?.('New quest', q.name); this.game.newsQuest?.(); }
  async finish(id, { at, up } = {}) {
    const q = byId[id]; if (!q || this.done(id)) return; (this.save.quests ??= {})[id] = 2; this.save.questNews = true; this.game.store(); const w = this.w, p = at ?? w.m.feet(), u = up ?? w.m.up; w.sound?.play('solved'); w.glim?.shower(p, u, 18, '#ffe27a'); w.fx.ring?.(p, u, { color: '#ffe9a0', size: 4, life: 0.9 }); w.fx.burst?.('star', p, u, { n: 30, color: '#ffe27a' }); w.me.play?.('cheer', 1.6); w.shake(0.25);
    const [n, all] = this.count(q.at); this.hud.card(q.name, `${q.end} ${n} of ${all} verses: ${NAMES[q.at]}.`); this.game.newsQuest?.(); this.game.sure?.(this.save.team[0], 'self', 2); this.onDone?.(q);
  }
  // A VERSE: a great golden hum that turns in the air under a thin ray of light. To touch it is to finish the quest. hidden: not there until show()
  verse(id, d, { hidden = false, high = 1.15 } = {}) {
    const w = this.w, self = this, m = new THREE.Mesh(this.geo ??= noteGeo(), this.mat ??= new THREE.MeshStandardMaterial({ vertexColors: true, color: '#ffc83a', roughness: 0.2, metalness: 0.15, emissive: '#ffb020', emissiveIntensity: 0.65, side: THREE.DoubleSide })), ray = new THREE.Mesh(this.rayG ??= new THREE.CylinderGeometry(0.5, 0.9, 9, 20, 1, true).translate(0, 4.5, 0), this.rayM ??= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float y, f; void main() { y = uv.y; vec3 n = normalize(normalMatrix * normal); f = abs(n.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float y, f; void main() { float a = (1.0 - y) * f * f * 0.42; gl_FragColor = vec4(vec3(1.0, 0.82, 0.4) * a, a); }' })); w.scene.add(m, ray); let on = !hidden, k = 0;
    const T = w.thing({ p: d.p, up: d.up, verse: id, show() { if (on) return; on = true; w.sound?.play('wonder'); w.fx.burst?.('star', d.p, d.up, { n: 16, color: '#ffe27a' }); }, get here() { return on && !self.done(id); },
      update(t, dt) { const want = T.here; k += ((want ? 1 : 0) - k) * (1 - Math.exp(-dt * 5)); const far = d.p.distanceToSquared(w.m.p), see = k > 0.02 && far < 4900; m.visible = ray.visible = see; if (!see) return; A.copy(d.p).addScaledVector(d.up, high + 0.13 * sin(w.t * 1.9)); const a = w.t * 1.5; put(m, A, d.up, B.set(cos(a), 0.2, sin(a))); m.scale.setScalar(k); put(ray, d.p, d.up); ray.scale.set(k, 1, k); if (want && Math.random() < dt * 4) w.fx.burst?.('sparkle', A, d.up, { n: 1, color: '#ffe27a' }); if (want && far < 400) self.hear(id); if (want && !w.flying && !w.inFight && A.distanceTo(w.m.p) < 1.25) self.finish(id, { at: d.p, up: d.up }); } }); return T;
  }
  // THINGS TO GATHER. places: [{ p, up }]. secs: how long one has once the first is taken (0: as long as one likes). make: a mesh for each
  gather(id, places, { secs = 0, color = '#ffd65a', make, hidden = false, name = '', done } = {}) {
    const w = this.w, self = this; let on = !hidden, left = 0; const have = () => (this.save.bits ??= {})[id] ??= [], L = places.map((d, i) => { const m = make ? make(i) : new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), new THREE.MeshStandardMaterial({ color, roughness: 0.2, emissive: color, emissiveIntensity: 0.5, flatShading: true })); w.scene.add(m); return { d, m, i }; }), got = i => (secs ? L[i].got : have().includes(i)), all = () => L.every(x => got(x.i));
    const T = w.thing({ p: places[0].p, start() { on = true; if (secs) left = secs; }, get on() { return on; }, get left() { return left; }, update(t, dt) { if (secs && left > 0) { left -= dt; self.hud.clock?.(left / secs, L.filter(x => x.got).length + '/' + L.length); if (left <= 0) { self.hud.clock?.(0); if (!self.done(id)) { for (const x of L) x.got = false; on = !hidden; w.sound?.play('wrong'); self.hud.say('Too slow. They have faded again.'); } } } for (const x of L) { const see = on && !self.done(id) && !got(x.i), far = x.d.p.distanceToSquared(w.m.p); x.m.visible = see && far < 3600; if (!x.m.visible) continue; A.copy(x.d.p).addScaledVector(x.d.up, 0.75 + 0.1 * sin(w.t * 2.2 + x.i)); put(x.m, A, x.d.up, B.set(cos(w.t + x.i), 0.1, sin(w.t + x.i))); if (far < 260) self.hear(id); if (A.distanceTo(w.m.p) < 1.3 && !w.flying && !w.inFight) { if (secs) { if (!left) left = secs; x.got = true; } else { have().push(x.i); self.game.store(); } const n = L.filter(y => got(y.i)).length; w.sound?.play('collect', { rate: 1 + n * 0.09 }); w.fx.burst?.('star', A, x.d.up, { n: 12, color }); if (!all()) self.hud.toast?.(`${n} of ${L.length}`, name || byId[id].name); else { left = 0; self.hud.clock?.(0); done ? done() : self.finish(id, { at: x.d.p, up: x.d.up }); } } } } }); T.list = L; return T;
  }
}
void clamp; void max;
