import { db, el, sgn } from '../audio/util.js';
import { slider } from './controls.js';

export function calcP(d) {
  let w = 2,
    b = 6,
    m = 25;
  const o = el('p', { style: 'font-weight:650;min-height:3.2em' }),
    up = () => {
      const n = w * 10 ** (b / 10);
      o.textContent =
        `The boost needs ${n < 10 ? n.toFixed(1) : Math.round(n)} W. ` +
        (n > m
          ? `That is over the ${m} W rating. Use less boost or less volume.`
          : `${Math.round((m / n) * 10) / 10} times below the ${m} W rating, so ${sgn(db(m / n))} dB of room is left.`);
      o.style.color = n > m ? 'var(--hott)' : '';
    };
  d.append(
    el('h3', { textContent: 'What a boost costs in power' }),
    slider(
      'Power in use now',
      0.5,
      30,
      0.5,
      2,
      (v) => v + ' W',
      (v) => {
        w = v;
        up();
      },
    ),
    slider(
      'Boost',
      0,
      12,
      1,
      6,
      (v) => sgn(v) + ' dB',
      (v) => {
        b = v;
        up();
      },
    ),
    slider(
      'Speaker rating (RMS)',
      5,
      150,
      5,
      25,
      (v) => v + ' W',
      (v) => {
        m = v;
        up();
      },
    ),
    o,
  );
  up();
}
