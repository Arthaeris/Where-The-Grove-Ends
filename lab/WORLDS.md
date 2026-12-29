# The torn worlds

The plan for the story and the shapes. What the game already says is marked (in the game). Everything else is a proposal.

## The story
- **Primaloom** wove the world out of thirteen threads and still mends it at night. It never found the time to finish itself (in the game). There are thirteen elements besides wonder, one for each thread.
- One night the threads were pulled out of the world. Land after land came undone. Where a thread caught, the land was drawn into a strange shape.
- **The grove** held, because **Ancestree**, from whom everything alive descends (in the game), holds it with its roots. That is where the grove ends.
- In every shape a legend keeps one thread. Won back, it goes home, and the grove grows by a piece of that land.
- **The last boss everyone expects** is Primaloom, in The knot.
- **The true last boss** is **the Unfinished** (working name): the flip side of Primaloom, the part of itself that it never made. It pulled the threads, to be finished at last. It is not evil. It was forgotten.
- **Whimlet** is the last loose thread, once kept for Primaloom itself. So nobody has decided yet what it will be (in the game), and so the Unfinished wants it.
- Left open: who strung the loom?

## The rules every shape follows
1. **Two sides.** A bright side with the land of its element, and a flip side. The flip side is always night: indigo ground, pale violet paths, crystals, toadstools, lanterns.
2. **The golden seam.** Stitches of golden thread run where the two sides meet.
3. **Gold means crossing.** Golden planks lead over a seam or through the air from piece to piece. Ways on the ground have the colour of the land.
4. **The spindle** moves the shape. Each shape has one movement that only it can do, and it changes which ways exist.
5. **Portals** are always the same arch, sandy on the bright side and violet on the flip side. One can see through them and walk through them.
6. **The knot before the legend.** It comes undone when both fire bowls burn. (The cube has its own knot: every side in one colour. The moons have none, there the spindle is the riddle.)
7. **The old stone** wakes for two elements in the team and opens one hidden way with a rare charm. It is never needed to finish.
8. **Any team can finish any shape**, and there is never a place without a way out.
9. **Worlds float freely.** Nothing holds them, and other torn worlds drift far away.
10. Same steering, same size of creatures, same camera height. On round shapes the camera slowly turns with the player.

## The roster
| Part | Shape | Element | Legend | Movement |
|---|---|---|---|---|
| 1 | Big and small | spore | Mycastle | a portal makes you tiny |
| 1 | Endless ribbon | nature | Annuroboros | one side only, four seasons |
| 1 | Snail shell | water | Abyssaline | everything shrinks towards the middle |
| 1 | Smoke ring | fire | Calderagon | the ring rolls inside out |
| 2 | Hourglass | earth | Orogenon | turned over, its sand buries one half |
| 2 | Living flower | light | Heliarch | petals open and close |
| 2 | Mirror lake | frost | Boreowl | water rises on one side, sinks on the other |
| 2 | Folding land | echo | Stradivicket | the strip folds like an accordion |
| 2 | Geode | crystal | Basilustre | two halves open and shut |
| 3 | Clockwork | spark | Galvanaga | two wheels turn each other |
| 3 | Twin stairs | air | Tempestral | rungs between two spirals move |
| 3 | Moons (any number, several per element) | dream | Somnuluna | portals lead elsewhere |
| 3 | Hollow world | dusk | Umbrarch | a second world inside the crust |
| End | Colour cube | wonder | Ancestree | top and bottom turn |
| End | The knot | wonder | Primaloom, then the Unfinished | golden loops jump between crossings |

## Building a new shape
`js/weave.js` does all of the above. A shape gives its surfaces (`rev`, `tube`, `slab`), how its pieces move (`at(k)`), its places, ways, and which golden links exist in which position. See `js/levels-d.js`.
