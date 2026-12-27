import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleY, hitTest } from '../src/ui/eq-geometry.js';

// A plain linear stand-in for a Graph: 1px per Hz-ish on x, 10px per dB on y, ±18 dB range.
const g = { R: 18, x: f => f, y: d => 200 - d * 10 };

test('pass filters sit on the 0 dB line whatever their stored gain', () => {
  assert.equal(handleY({ t: 'HP', f: 80, g: 12, q: 0.71 }, g), g.y(0));
  assert.equal(handleY({ t: 'PK', f: 80, g: 12, q: 1 }, g), g.y(12));
  assert.equal(handleY({ t: 'PK', f: 80, g: 40, q: 1 }, g), g.y(18));
});

test('a high-pass handle is hit where it is drawn, at 0 dB', () => {
  const bands = [{ t: 'HP', f: 80, g: 12, q: 0.71 }];
  assert.equal(hitTest(bands, g.x(80), g.y(0), g), 0);
  assert.equal(hitTest(bands, g.x(80), g.y(12), g), -1);
});

test('the nearer of two handles wins', () => {
  const bands = [{ t: 'PK', f: 100, g: 0, q: 1 }, { t: 'PK', f: 110, g: 0, q: 1 }];
  assert.equal(hitTest(bands, 108, g.y(0), g), 1);
});

test('nothing is hit beyond the radius', () => {
  assert.equal(hitTest([{ t: 'PK', f: 100, g: 0, q: 1 }], 130, g.y(0), g), -1);
});
