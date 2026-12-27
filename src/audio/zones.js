// The eight zones of hearing that the whole course is built around.
export const Z = [
  { n: 'Sub bass', lo: 20, hi: 60, c: 45, h: 52, feel: 'Felt more than heard', is: 'Rumble, deep drops, the lowest organ and synth notes.', much: 'Everything shakes and small speakers distort.', little: 'Music feels light, but voices stay clear.' },
  { n: 'Bass', lo: 60, hi: 120, c: 85, h: 92, feel: 'Punch and weight', is: 'Kick drum thump and most bass guitar notes.', much: 'Heavy, slow and tiring.', little: 'Thin, with no punch.' },
  { n: 'Boom and mud', lo: 120, hi: 300, c: 200, h: 84, feel: 'Warmth, or mud', is: 'The warm part of voices, guitars and drums. Cars usually have too much here.', much: 'Boomy, as if the singer is in a box.', little: 'Cold and hollow.' },
  { n: 'Body', lo: 300, hi: 800, c: 500, h: 74, feel: 'The heart of a voice', is: 'The main energy of singing and speech, piano and guitar.', much: 'Boxy, like a telephone.', little: 'Voices sound far away.' },
  { n: 'Nasal', lo: 800, hi: 2000, c: 1300, h: 60, feel: 'Edge of a voice', is: 'The part that makes a voice sound nasal or a horn sound honky.', much: 'Honky and shouty.', little: 'Soft and distant.' },
  { n: 'Presence', lo: 2000, hi: 5000, c: 3200, h: 48, feel: 'Clarity of words', is: 'Consonants, guitar attack, snare crack. Your ear is most sensitive here.', much: 'Harsh and tiring.', little: 'Dull, words are hard to follow.' },
  { n: 'Sharpness', lo: 5000, hi: 9000, c: 6800, h: 36, feel: 'S and T sounds', is: 'The hiss of S sounds and the bite of cymbals.', much: 'S sounds spit and sting.', little: 'Smooth but veiled.' },
  { n: 'Air', lo: 9000, hi: 20000, c: 12500, h: 24, feel: 'Sparkle and space', is: 'Shimmer, room sound and breath. This fades with age, so you may hear less of it.', much: 'Hissy and brittle.', little: 'Closed in.' },
];

export const zoneOf = f => Math.max(0, Z.findIndex(z => f < z.hi));
