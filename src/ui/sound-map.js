import { A } from '../audio/engine.js';
import { $, el, hz } from '../audio/util.js';
import { Z } from '../audio/zones.js';

export let solo = -1;
export const soloF = (i) => [
  { t: 'HP', f: Z[i].lo, g: 0, q: 0.7 },
  { t: 'HP', f: Z[i].lo, g: 0, q: 0.7 },
  { t: 'LP', f: Z[i].hi, g: 0, q: 0.7 },
  { t: 'LP', f: Z[i].hi, g: 0, q: 0.7 },
];
export function hearZone(i) {
  solo = solo === i ? -1 : i;
  A.set(solo < 0 ? {} : { f: soloF(i), match: i !== 0 && i !== 7 });
  if (solo >= 0) A.play();
  paintMap();
}
export function paintMap() {
  $('map').replaceChildren(
    ...Z.map((z, i) => {
      const b = el(
        'button',
        {
          className: i === solo ? 'sel' : '',
          ariaLabel: `${z.n}, ${hz(z.lo)} to ${hz(z.hi)}`,
        },
        el('u', {}, el('i', { style: `height:${z.h}%` })),
        el('span', { textContent: z.n }),
      );
      b.setAttribute('aria-pressed', i === solo);
      b.onclick = () => hearZone(i);
      return b;
    }),
  );
  const z = Z[Math.max(0, solo)],
    k = solo < 0 ? 2 : solo,
    q = Z[k];
  $('zinfo').replaceChildren(
    el('p', {}, el('strong', { textContent: `${q.n}, ${hz(q.lo)} to ${hz(q.hi)}. ` }), q.feel + '. ' + q.is),
    el('p', {
      textContent:
        `Too much: ${q.much} Too little: ${q.little}` + (solo < 0 ? '' : ' Tap it again to hear the whole song.'),
    }),
  );
}

/* home */

export function resetSolo() {
  solo = -1;
}
