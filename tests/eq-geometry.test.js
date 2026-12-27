import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleY, hitTest } from '../src/ui/eq-geometry.js';

// A plain linear stand-in for a Graph: 1px per Hz-ish on x, 10px per dB on y, ±18 dB range.
const g = { R: 18, x: (f) => f, y: (d) => 200 - d * 10 };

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
  const bands = [
    { t: 'PK', f: 100, g: 0, q: 1 },
    { t: 'PK', f: 110, g: 0, q: 1 },
  ];
  assert.equal(hitTest(bands, 108, g.y(0), g), 1);
});

test('nothing is hit beyond the radius', () => {
  assert.equal(hitTest([{ t: 'PK', f: 100, g: 0, q: 1 }], 130, g.y(0), g), -1);
});

import { nudge, handleLabel, handleAria } from '../src/ui/eq-geometry.js';
import { pk } from '../src/audio/filters.js';

const finite = (b) => ['f', 'g', 'q'].every((k) => Number.isFinite(b[k]));

test('nudge clamps at every limit and never produces NaN', () => {
  const top = { t: 'PK', f: 20000, g: 18, q: 8 };
  assert.equal(nudge(top, 'ArrowRight', true).f, 20000);
  assert.equal(nudge(top, 'ArrowUp', false).g, 18);
  assert.equal(nudge(top, ']', false).q, 8);
  const bottom = { t: 'PK', f: 20, g: -18, q: 0.3 };
  assert.equal(nudge(bottom, 'ArrowLeft', true).f, 20);
  assert.equal(nudge(bottom, 'ArrowDown', true).g, -18);
  assert.equal(nudge(bottom, '[', false).q, 0.3);
  for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '[', ']']) {
    assert.ok(finite(nudge(top, k, true)) && finite(nudge(bottom, k, false)), k);
  }
});

test('nudge steps: a semitone or a third of an octave, half a dB or 3 dB', () => {
  assert.equal(nudge(pk(1000, 0, 1), 'ArrowRight', false).f, 1060);
  assert.equal(nudge(pk(1000, 0, 1), 'ArrowRight', true).f, 1260);
  assert.equal(nudge(pk(1000, 0, 1), 'ArrowUp', false).g, 0.5);
  assert.equal(nudge(pk(1000, 0, 1), 'ArrowDown', true).g, -3);
  assert.equal(nudge(pk(1000, 0, 1), ']', false).q, 1.1);
});

test('nudge never changes the gain of a pass filter, and returns a new object', () => {
  const hp = { t: 'HP', f: 80, g: 0, q: 0.71 };
  assert.equal(nudge(hp, 'ArrowUp', false).g, 0);
  assert.notEqual(nudge(hp, 'ArrowUp', false), hp);
});

test('handleLabel names the zone so dragging teaches it', () => {
  assert.equal(handleLabel(pk(450, -4.5, 1)), 'Body · 450 Hz · −4.5 dB');
  assert.equal(handleLabel({ t: 'HP', f: 80, g: 0, q: 0.71 }), 'Bass · 80 Hz · High-pass');
});

test('handleAria reads well in a screen reader', () => {
  assert.equal(handleAria(pk(450, -4.5, 1), 1), 'Filter 2, peak, 450 hertz, minus 4.5 dB, in Body');
});

import { wheelSteps } from '../src/ui/eq-geometry.js';

test('wheelSteps turns one trackpad flick into a few Q steps, not dozens', () => {
  let acc = 0,
    steps = 0;
  for (let i = 0; i < 40; i++) {
    const [s, rest] = wheelSteps(acc, -6, 0);
    steps += s;
    acc = rest;
  } // 240px of small deltas
  assert.equal(steps, 4); // up = narrower: positive steps, one per 60px
  assert.deepEqual(wheelSteps(0, 120, 0), [-2, 0]);
  assert.deepEqual(wheelSteps(0, 3, 1), [0, 48]); // line mode: 3 lines ≈ 48px
});
