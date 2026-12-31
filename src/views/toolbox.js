import { $, el, hz } from '../audio/util.js';
import { Z } from '../audio/zones.js';
import { SYM } from '../content/symptoms.js';
import { GL } from '../content/glossary.js';
import { calcP } from '../ui/calculators.js';
import { icon, slider } from '../ui/controls.js';
import { logX } from '../ui/log-paper.js';
import { hearZone } from '../ui/sound-map.js';

/* ---------- toolbox ---------- */
const GROUPS = [
  ['all', 'All', () => true],
  ['low', 'Bass end', (z) => z >= 0 && z <= 2],
  ['voice', 'Voice', (z) => z >= 3 && z <= 5],
  ['top', 'Treble', (z) => z >= 6],
  ['none', 'Not EQ', (z) => !(z >= 0)],
];
let group = 'all';
function card([a, b, z]) {
  const zone = Z[z],
    d = el(
      'details',
      { className: 'sym-row' },
      el(
        'summary',
        {},
        el('b', { textContent: a }),
        el('span', { className: 'mute', textContent: zone ? zone.n : 'Not EQ' }),
      ),
    );
  const body = el('div', { className: 'sym-body' }, el('p', { textContent: b }));
  if (zone) {
    const left = logX(zone.lo, 0, 100),
      bar = el(
        'div',
        { className: 'axis', role: 'img', ariaLabel: `${zone.n}, ${hz(zone.lo)} to ${hz(zone.hi)}` },
        el('i'),
      );
    bar.firstChild.style.cssText = `left:${left}%;width:${logX(zone.hi, 0, 100) - left}%`;
    const play = el('button', { type: 'button' }, icon('play'), `Hear ${zone.n.toLowerCase()}`);
    play.onclick = () => hearZone(z);
    body.append(bar, el('div', { className: 'row' }, play));
  } else if (/delay/i.test(b)) {
    // only the timing problem points at the delay calculator
    const go = el('button', { type: 'button', className: 'link', textContent: 'Open the delay calculator' });
    go.onclick = () => toolTab('calc');
    body.append(go);
  }
  d.append(body);
  return d;
}
export function tools() {
  const q = $('find').value.toLowerCase(),
    hit = (a) => a.join(' ').toLowerCase().includes(q),
    inGroup = GROUPS.find((g) => g[0] === group)[2];
  const s = SYM.filter((x) => inGroup(x[2]) && hit([x[0], x[1], Z[x[2]]?.n || '']));
  const had = [...$('symf').children].indexOf(document.activeElement);
  $('symf').replaceChildren(
    ...GROUPS.map(([k, label, f]) => {
      const b = el('button', {
        type: 'button',
        className: k === group ? 'on' : '',
        textContent: `${label} · ${SYM.filter((x) => f(x[2])).length}`,
      });
      b.setAttribute('aria-pressed', k === group);
      b.onclick = () => {
        group = k;
        tools();
      };
      return b;
    }),
  );
  if (had >= 0) $('symf').children[had].focus();
  $('sym').replaceChildren(...s.map(card));
  if (!s.length) $('sym').textContent = 'No match. Try a simpler word, such as bass, voice or sharp.';
  const g = GL.filter(hit);
  $('gl').replaceChildren(...g.map(([a, b]) => el('p', {}, el('strong', { textContent: a + '. ' }), b)));
  if (!g.length) $('gl').textContent = 'No match. Try a simpler word, such as bass, voice or sharp.';
}
$('find').oninput = tools;
calcP($('calcp'));
{
  const d = $('calcd');
  let a = 80,
    b = 130;
  const o = el('p', { className: 'calc-out' }),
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

// three tabs: symptoms, calculators, glossary
export function toolTab(k) {
  for (const t of ['sym', 'calc', 'gl', 'set']) {
    $('tp-' + t).hidden = t !== k;
    $('tt-' + t).setAttribute('aria-selected', t === k);
    $('tt-' + t).className = t === k ? 'on' : '';
  }
  $('find').hidden = k === 'calc' || k === 'set'; // search covers problems and words only
}
document.querySelectorAll('.ttabs button').forEach((b) => (b.onclick = () => toolTab(b.dataset.tab)));
toolTab('sym');
$('footset').onclick = () => setTimeout(() => toolTab('set'));
