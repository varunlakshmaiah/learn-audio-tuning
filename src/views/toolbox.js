import { $, el, hz } from '../audio/util.js';
import { Z } from '../audio/zones.js';
import { SYM } from '../content/symptoms.js';
import { GL } from '../content/glossary.js';
import { calcP } from '../ui/calculators.js';
import { slider } from '../ui/controls.js';

/* ---------- toolbox ---------- */
export function tools() {
  const q = $('find').value.toLowerCase(),
    hit = (a) => a.join(' ').toLowerCase().includes(q);
  const s = SYM.filter((x) => hit([x[0], x[1], Z[x[2]]?.n || '']));
  $('sym').replaceChildren(...s.map(([a, b]) => el('div', {}, el('b', { textContent: a }), b)));
  if (!s.length) $('sym').textContent = 'No match. Try a simpler word, such as bass, voice or sharp.';
  $('gl').replaceChildren(...GL.filter(hit).map(([a, b]) => el('p', {}, el('strong', { textContent: a + '. ' }), b)));
}
$('find').oninput = tools;
calcP($('calcp'));
{
  const d = $('calcd');
  let a = 80,
    b = 130;
  const o = el('p', { style: 'font-weight:650' }),
    up = () => {
      const t = Math.abs(a - b) / 34.3;
      o.textContent =
        a === b
          ? 'No delay needed.'
          : `Delay the nearer speaker by ${t.toFixed(2)} ms. Without it, left and right first cancel near ${hz(500 / t)}.`;
    };
  d.append(
    el('h3', { textContent: 'Speaker delay from distance' }),
    slider(
      'Nearer speaker',
      20,
      300,
      5,
      80,
      (v) => v + ' cm',
      (v) => {
        a = v;
        up();
      },
    ),
    slider(
      'Farther speaker',
      20,
      300,
      5,
      130,
      (v) => v + ' cm',
      (v) => {
        b = v;
        up();
      },
    ),
    o,
  );
  up();
}
