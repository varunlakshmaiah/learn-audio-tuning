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
