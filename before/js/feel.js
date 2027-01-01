// HOW A JUMP FEELS. Every number a jump is made of, and eight ways to set them. The game uses 'spring' (chosen on 29 December). ?jumps lets one try them all
// v, v2: speed of the first and second jump. up: pull while rising with the button held. cut: after letting go. down: pull while falling. max: fastest fall
// apex, apexV: less pull near the top (share, below which speed). air: how much one can steer in the air. boost, dash: extra speed ahead with the first and second jump
// flutter, flutterS: the second jump carries upwards at this speed for so long. hit: how hard a landing looks
const base = { v: 9.2, v2: 7.9, up: 14.3, cut: 26.5, down: 23, max: 24, apex: 1, apexV: 0, air: 4.5, boost: 0, dash: 0, flutter: 0, flutterS: 0, hit: 1, stretch: 1.3 };
export const FEELS = [
  { id: 'now', name: 'The old jump', text: 'To compare. Slow at the top, soft on the way down.', ...base },
  { id: 'snappy', name: 'Snappy', text: 'Up quickly, down even quicker. You are back on the ground before you know it.', ...base, v: 12, v2: 10.6, up: 25, cut: 62, down: 42, max: 27, air: 8 },
  { id: 'heavy', name: 'Weighty', text: 'You feel the body. Low, strong, and it lands with a thump.', ...base, v: 11.4, v2: 10.4, up: 25, cut: 50, down: 58, max: 34, air: 3.2, hit: 1.9, stretch: 1.16 },
  { id: 'hold', name: 'Short or long press', text: 'A tap is a small hop. Hold it for the full height. The most control.', ...base, v: 10.8, v2: 9.8, up: 19, cut: 95, down: 38, max: 26, air: 8 },
  { id: 'hang', name: 'Hang time', text: 'Shoots up, stands still at the top for a blink, then drops.', ...base, v: 14.2, v2: 12.6, up: 38, cut: 72, down: 50, max: 30, apex: 0.3, apexV: 2.8, air: 9 },
  { id: 'leap', name: 'Leap and dash', text: 'The first jump carries you ahead, the second is a dash through the air.', ...base, v: 10.6, v2: 8.6, up: 21, cut: 48, down: 38, max: 27, air: 2.4, boost: 2.2, dash: 7.5 },
  { id: 'flutter', name: 'Flutter', text: 'A crisp first jump. Hold the second and it carries you up with quick beats.', ...base, v: 11.6, v2: 5.2, up: 25, cut: 55, down: 40, max: 26, air: 7, flutter: 4.9, flutterS: 0.55 },
  { id: 'spring', name: 'Big second jump', text: 'In the game now. The first jump is small and quick, the second a great somersault.', ...base, v: 11.2, v2: 14.2, up: 26, cut: 55, down: 38, max: 28, air: 7, stretch: 1.4 },
];
export const CHOSEN = 'spring', feel = { ...FEELS.find(f => f.id === CHOSEN) };
export const setFeel = id => Object.assign(feel, FEELS.find(f => f.id === id) ?? FEELS[0]);
