import { pk, ls, hs } from '../audio/filters.js';
export const JOBS = [
  {
    n: 'The boomy hatchback',
    s: 'Every kick drum hangs in the air and voices are covered.',
    f: [pk(110, 9, 1)],
    h: [
      'The problem is one wide hill in the low end.',
      'Try a peak filter near 110 Hz, with Q about 1.',
      'Cut roughly 9 dB.',
    ],
  },
  {
    n: 'Thin little speaker',
    s: 'Voices are clear, but there is no weight at all.',
    f: [ls(140, -9)],
    h: [
      'The whole bottom is low, not one spot.',
      'A low shelf near 140 Hz fits better than a peak.',
      'Lift about 9 dB. This speaker can take it, but many real ones cannot.',
    ],
  },
  {
    n: 'The harsh one',
    s: 'It is exciting for a minute, then it hurts.',
    f: [pk(3200, 8, 1.4)],
    h: [
      'Look where your ear is most sensitive.',
      'It is between 2 and 5 kHz.',
      'Cut about 8 dB near 3.2 kHz, with Q about 1.4.',
    ],
  },
  {
    n: 'Blanket over the speaker',
    s: 'Words are hard to follow and cymbals are gone.',
    f: [hs(4000, -10)],
    h: ['The whole top is missing.', 'Use a high shelf.', 'Lift about 10 dB from around 4 kHz.'],
  },
  {
    n: 'The buried singer',
    s: 'The music is full, but the voice stays behind it.',
    f: [pk(250, 7, 1), pk(3000, -5, 1)],
    h: [
      'There are two problems. One covers the voice, one removes its clarity.',
      'Mud sits near 250 Hz. Clarity sits near 3 kHz.',
      'Cut 7 dB at 250 Hz and lift 5 dB at 3 kHz.',
    ],
  },
  {
    n: 'The shop demo',
    s: 'Huge bass, bright top, and everything human has gone.',
    f: [ls(100, 8), pk(1000, -7, 0.7), hs(7000, 6)],
    h: [
      'This is the smile curve: both ends up, middle down.',
      'You need three filters: a low shelf, a wide peak and a high shelf.',
      '\u22128 at 100 Hz, +7 at 1 kHz with Q 0.7, \u22126 at 7 kHz.',
    ],
  },
  {
    n: 'A real car',
    s: 'Boom, a hollow voice and a sharp edge, all together.',
    f: [ls(150, 9), pk(125, 6, 2), pk(500, -6, 1.2), pk(2000, 4, 3), pk(10000, 4, 1)],
    h: [
      'Start with the biggest problem and ignore the rest. That is the bass.',
      'Take the shelf down first, then the extra hill near 125 Hz.',
      'Then lift 500 Hz gently and trim 2 kHz and 10 kHz.',
    ],
  },
  {
    n: 'The trap',
    s: 'There is a boom, and a deep hole at 450 Hz caused by two speakers cancelling.',
    f: [pk(90, 8, 1.2), pk(450, -16, 5)],
    trap: 1,
    h: [
      'One of these two problems should not be touched.',
      'The narrow, deep hole is cancellation. Leave it.',
      'Only cut the 90 Hz hill, by about 8 dB.',
    ],
  },
];
