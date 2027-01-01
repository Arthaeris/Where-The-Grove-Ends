// LITTLE NOTES on creatures: things nobody needs to know. Always the same ones for the same creature
const seedOf = (s) => { let h = 11; for (const c of s) h = (h * 33 + c.charCodeAt(0)) % 100003; return h; };
const OWN = {
  wonder: ['Sneezes stars. Small ones.', 'Is a different kind of tired each day.', 'Its shadow is sometimes late.', 'Hums a tune that nobody has written yet.'],
  nature: ['Leans towards the sun when it thinks nobody looks.', 'Drinks with its feet.', 'Bees think it is a very slow flower.', 'Smells of rain, also in summer.'],
  fire: ['Toast is no problem. Butter is.', 'Warms the tea of its friends, asked or not.', 'Goes out for a second when it is startled.', 'Is not allowed near haystacks. It knows why.'],
  water: ['Never spills. Always drips.', 'Has a favourite puddle and will not say which.', 'Counts the waves and gets up to eleven.', 'Swims in circles when it is happy.'],
  earth: ['Keeps a pebble for bad days.', 'Moves house rarely, houses often.', 'Finds sand in places where no sand should be.', 'Is patient. Has been waiting since Tuesday.'],
  air: ['Cannot stay cross in a good wind.', 'Has lost four hats. None of them were its own.', 'Lands on its feet, mostly.', 'Collects clouds, but cannot keep them.'],
  spark: ['Its hugs tickle a little.', 'Cannot sit still. Has tried twice.', 'All clocks near it run fast.', 'Falls asleep at once and wakes up with a bang.'],
  frost: ['Its favourite season is over too soon.', 'Blows on ice cream to be polite.', 'Never forgets a footprint.', 'Is warm to friends. Please do not tell.'],
  light: ['Is afraid of the dark, but only for others.', 'Looks good in every picture.', 'Wakes everybody up. Is sorry each time.', 'Finds lost keys.'],
  dusk: ['Wins at hide and seek, then forgets to come out.', 'Is a morning person. Tells no one.', 'Knows where the moon goes by day.', 'Whispers, also when shouting.'],
  crystal: ['Checks its shine in every puddle.', 'Rings softly when it laughs.', 'Has one side that it likes best.', 'Is harder than it looks, and looks hard.'],
  spore: ['Its best friends grow on it.', 'Please do not sneeze near it.', 'Thinks that old bread is just getting good.', 'Knows the whole forest by its first name.'],
  dream: ['Answers questions that were asked yesterday.', 'Naps are its work. It works hard.', 'Has met you before, in a dream. You were taller.', 'Snores in tune.'],
  echo: ['Always has the last word. Word.', 'Hears biscuits from three hills away.', 'Taps its foot to the rain.', 'Knows one joke and tells it to every cave.'],
};
const ALL = ['Saves the best berry for last, then forgets it.', 'Pretends not to like being petted.', 'Turns round three times before it lies down.', 'Walks a little faster past big rocks.', 'Has a serious face and no serious thoughts.', 'Shares its food. Not the honey.', 'Greets every butterfly.', 'Always finds the warmest spot of the camp.', 'Practises looking dangerous at night.', 'Does not like Mondays, but is not sure when they are.', 'Laughs with a small delay.', 'Is bad at secrets and good at naps.', 'Wants to see the sea. Or something bigger.', 'Thinks that you are the one who was befriended.', 'Has never lost a staring contest against a stone.'];
const LOVES = ['warm stones', 'the first hour after rain', 'being carried', 'crumbs of any kind', 'high places', 'the smell of honey', 'long walks with short breaks', 'puddles', 'the sound of leaves', 'a good scratch', 'watching ants', 'sleeping in the middle'];
const HATES = ['wet socks', 'being counted', 'cold spoons', 'the word soon', 'loud geese', 'closed doors', 'soap', 'getting up', 'thunder at dinner', 'narrow bridges', 'surprises', 'losing at tag'];
const WEIGHT = ['As heavy as a loaf of bread.', 'As heavy as two cats.', 'As heavy as a full bucket.', 'As heavy as a wet sheep.', 'Heavier than it admits.', 'As heavy as a big pumpkin.'];
export function notesOf(name, el) { const h = seedOf(name), own = OWN[el] ?? ALL; return { lines: [own[h % own.length], ALL[(h >> 3) % ALL.length]], loves: LOVES[(h >> 2) % LOVES.length], hates: HATES[(h >> 5) % HATES.length], weight: WEIGHT[(h >> 4) % WEIGHT.length] }; }
