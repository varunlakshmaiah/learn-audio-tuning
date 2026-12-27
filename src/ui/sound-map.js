// The sound map: the first screen, drawn as a sheet of semi-log chart paper.
// Each zone is a column you can tap to hear only that part of the practice song.
import { A } from '../audio/engine.js';
import { $, el, hz } from '../audio/util.js';
import { Z } from '../audio/zones.js';
import { drawPaper, logX, monotonePath } from './log-paper.js';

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
export function resetSolo() {
  solo = -1;
}

const W = 1000,
  H = 300,
  TOP = 16,
  FLOOR = 300;
const NS = 'http://www.w3.org/2000/svg';
const node = (t, a) => {
  const e = document.createElementNS(NS, t);
  for (const k in a) e.setAttribute(k, a[k]);
  return e;
};
// Typical balance of a song across the zones (Z[].h), drawn as one ink line through each zone's centre.
const yOf = (h) => FLOOR - (h / 100) * (FLOOR - TOP - 20);
const PTS = [[0, yOf(Z[0].h)], ...Z.map((z) => [logX(z.c, 0, W), yOf(z.h)]), [W, yOf(Z[Z.length - 1].h)]];
const LINE = monotonePath(PTS);

function paintSheet(sel) {
  const svg = $('sheetsvg');
  svg.replaceChildren(
    drawPaper(node('g', { class: 'paper' }), { x0: 0, x1: W, top: 0, bottom: H, zones: Z, selected: sel }),
  );
  // horizontal rulings, so the sheet reads as graph paper both ways
  for (let y = 50; y < H; y += 50)
    svg.firstChild.append(node('line', { x1: 0, x2: W, y1: y, y2: y, class: 'paper-rule' }));
  const clip = node('clipPath', { id: 'zoneclip' });
  if (sel >= 0) {
    const a = logX(Z[sel].lo, 0, W);
    clip.append(node('rect', { x: a, y: 0, width: logX(Z[sel].hi, 0, W) - a, height: H }));
  }
  svg.append(
    clip,
    node('path', { d: LINE, class: 'sheet-ink' }),
    // what you hear: the same line, only inside the chosen zone, in pencil with a wash below it
    node('path', { d: `${LINE}L${W} ${H}L0 ${H}Z`, class: 'sheet-wash', 'clip-path': 'url(#zoneclip)' }),
    node('path', { d: LINE, class: 'sheet-pencil', 'clip-path': 'url(#zoneclip)' }),
  );
  svg.querySelector('.sheet-pencil').style.display = sel < 0 ? 'none' : '';
  svg.querySelector('.sheet-wash').style.display = sel < 0 ? 'none' : '';
}

export function paintMap() {
  paintSheet(solo);
  const had = [...$('map').children].indexOf(document.activeElement);
  $('map').replaceChildren(
    ...Z.map((z, i) => {
      const left = logX(z.lo, 0, 100),
        b = el(
          'button',
          { className: i === solo ? 'sel' : '', ariaLabel: `${z.n}, ${hz(z.lo)} to ${hz(z.hi)}` },
          el('span', { className: 'zn', textContent: z.n }),
          el('span', { className: 'zr', textContent: `${hz(z.lo)}–${hz(z.hi)}` }),
        );
      b.style.left = left + '%';
      b.style.width = logX(z.hi, 0, 100) - left + '%';
      b.setAttribute('aria-pressed', i === solo);
      b.onclick = () => hearZone(i);
      return b;
    }),
  );
  if (had >= 0) $('map').children[had].focus();
  const k = solo < 0 ? 2 : solo,
    q = Z[k];
  $('mapgo').textContent =
    solo < 0 ? `or tap a zone to hear it alone, such as ${q.n.toLowerCase()}` : 'Back to the whole song';
  $('mapgo').onclick = () => hearZone(k);
  // no zone chosen: a neutral card, so it never names a zone the sheet doesn't show
  $('zinfo').classList.toggle('neutral', solo < 0);
  $('zinfo').replaceChildren(
    el(
      'ul',
      { className: 'sheet-key', ariaLabel: 'Key' },
      el('li', {}, el('i', { className: 'k-ink' }), 'A typical song'),
      ...(solo < 0 ? [] : [el('li', {}, el('i', { className: 'k-pencil' }), 'What you hear')]),
    ),
    ...(solo < 0
      ? [
          el('p', {
            textContent:
              'Tap a zone on the map to hear it alone. What it does, and how too much or too little sounds, appears here.',
          }),
        ]
      : [
          el('p', {}, el('strong', { textContent: `${q.n}, ${hz(q.lo)} to ${hz(q.hi)}. ` }), q.feel + '. ' + q.is),
          el('p', { textContent: `Too much: ${q.much} Too little: ${q.little} Tap it again to hear the whole song.` }),
        ]),
  );
}
