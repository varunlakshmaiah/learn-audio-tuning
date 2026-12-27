import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseApo, formatApo, formatFiioXml, parseRew } from '../src/io/formats.js';
import { pk, ls } from '../src/audio/filters.js';

const NONE = 'No filters found. Each line should look like: Filter 1: ON PK Fc 100 Hz Gain -3.0 dB Q 1.00';

test('parseApo reads a peak line', () => {
  assert.deepEqual(parseApo('Filter 1: ON PK Fc 100 Hz Gain -3.0 dB Q 1.00'), [{ t: 'PK', f: 100, g: -3, q: 1 }]);
});

test('parseApo maps LSC to a low shelf with default Q', () => {
  assert.deepEqual(parseApo('ON LSC Fc 105 Hz Gain 4 dB'), [{ t: 'LS', f: 105, g: 4, q: 0.71 }]);
});

test('parseApo clamps out-of-range values and defaults missing gain to 0', () => {
  assert.deepEqual(parseApo('ON HPQ Fc 10 Hz Q 0.1'), [{ t: 'HP', f: 20, g: 0, q: 0.3 }]);
});

test('parseApo throws the v1 message when nothing matches', () => {
  assert.throws(() => parseApo('hello'), { message: NONE });
});

test('formatApo writes the v1 text layout', () => {
  assert.equal(
    formatApo([pk(1000, 6, 1), { t: 'HP', f: 80, g: 0, q: 0.71 }], '-6.0'),
    'Preamp: -6.0 dB\nFilter 1: ON PK Fc 1000 Hz Gain 6.0 dB Q 1.00\nFilter 2: ON HPQ Fc 80 Hz Q 0.71\n',
  );
});

test('formatApo and parseApo round-trip peak and shelf bands', () => {
  const b = [pk(250, -4.5, 2.5), ls(100, 5)];
  assert.deepEqual(parseApo(formatApo(b, '0.0')), b);
});

test('formatFiioXml refuses what FiiO cannot hold, with the v1 messages', () => {
  assert.throws(
    () =>
      formatFiioXml(
        Array.from({ length: 10 }, () => pk(1000, 1)),
        '0.0',
      ),
    { message: 'The XML holds 9 filters. Remove one first.' },
  );
  assert.throws(() => formatFiioXml([{ t: 'HP', f: 80, g: 0, q: 0.71 }], '0.0'), {
    message: 'Replace pass filters with a shelf first. Their FiiO code is not confirmed.',
  });
  assert.throws(() => formatFiioXml([pk(1000, 13)], '0.0'), { message: 'FiiO allows 12 dB at most per filter.' });
});

test('formatFiioXml pads to 10 slots with a blank tenth at 16 kHz', () => {
  const x = formatFiioXml([pk(1000, -3, 2)], '-1.5');
  assert.equal((x.match(/<eq index=/g) || []).length, 10);
  assert.match(x, /<param name="masterGain">-1.5<\/param>/);
  assert.match(x, /<eq index="9">\n {10}<param name="type">0<\/param>\n {10}<param name="freq">16000<\/param>/);
});

test('parseRew skips headers and reads comma rows', () => {
  const rows = ['* REW export', 'Freq(Hz), SPL(dB)', ...Array.from({ length: 30 }, (_, i) => `${20 + i * 10},-3.1`)];
  const p = parseRew(rows.join('\r\n'));
  assert.equal(p.length, 30);
  assert.deepEqual(p[0], [20, -3.1]);
});

test('parseRew returns nothing when there are fewer than 20 points', () => {
  assert.deepEqual(parseRew(Array.from({ length: 10 }, (_, i) => `${100 + i} 1.0`).join('\n')), []);
});
