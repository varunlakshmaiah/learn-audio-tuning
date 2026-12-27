import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logX, rulings } from '../src/ui/log-paper.js';

test('logX maps 20 Hz to 20 kHz onto the span, log-spaced', () => {
  assert.equal(logX(20, 0, 1000), 0);
  assert.equal(logX(20000, 0, 1000), 1000);
  assert.ok(Math.abs(logX(632.456, 0, 1000) - 500) < 1e-3);
});

test('rulings sit at 20, 30 … 90, 100 … 900, 1k … 9k, 10k and 20k', () => {
  const r = rulings(0, 1000);
  assert.equal(r.length, 28);
  assert.deepEqual(
    r.filter((x) => x.weight === 'decade').map((x) => x.f),
    [100, 1000, 10000],
  );
  assert.ok(r.every((x, i) => i === 0 || x.x > r[i - 1].x));
});

import { monotonePath } from '../src/ui/log-paper.js';

const segs = (d) =>
  [...d.matchAll(/C([\d.-]+) ([\d.-]+) ([\d.-]+) ([\d.-]+) ([\d.-]+) ([\d.-]+)/g)].map((m) => m.slice(1).map(Number));

test('monotonePath passes through every point', () => {
  const pts = [
    [0, 50],
    [10, 20],
    [30, 25],
    [60, 80],
    [100, 80],
  ];
  const d = monotonePath(pts);
  assert.match(d, /^M0 50/);
  const ends = segs(d).map((s) => [s[4], s[5]]);
  assert.deepEqual(ends, pts.slice(1));
});

test('monotonePath never overshoots between points', () => {
  const pts = [
    [0, 50],
    [10, 20],
    [30, 25],
    [60, 80],
    [100, 80],
  ];
  segs(monotonePath(pts)).forEach((s, i) => {
    const [a, b] = [pts[i][1], pts[i + 1][1]].sort((x, y) => x - y);
    for (const y of [s[1], s[3]]) assert.ok(y >= a - 1e-9 && y <= b + 1e-9, `segment ${i}: ${y} outside ${a}..${b}`);
  });
});
