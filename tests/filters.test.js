import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resp, curve, autopre } from '../src/audio/filters.js';
import { zoneOf } from '../src/audio/zones.js';
import { hz } from '../src/audio/util.js';
import { analyse } from '../src/audio/analysis.js';

const golden = JSON.parse(readFileSync(new URL('./fixtures/golden.json', import.meta.url)));
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

test('resp matches v1 for every band and frequency', () => {
  for (const c of golden.resp) near(resp(c.band, c.f), c.db, 1e-9, `${c.band.t}@${c.f}`);
});

test('curve matches v1 at all 220 points', () => {
  for (const c of golden.curve) curve(c.bands).forEach((y, i) => near(y, c.y[i], 1e-9, `point ${i}`));
});

test('autopre matches v1', () => {
  for (const c of golden.autopre) near(autopre(c.bands), c.value, 1e-9, 'autopre');
});

test('zoneOf and hz match v1', () => {
  for (const c of golden.zoneOf) assert.equal(zoneOf(c.f), c.zone);
  for (const [f, s] of golden.hz) assert.equal(hz(f), s);
});

test('analyse matches v1 on a synthetic stereo sine', () => {
  const n = 96000,
    sr = 48000;
  const ch = (a) => Float32Array.from({ length: n }, (_, i) => a * Math.sin((2 * Math.PI * 1000 * i) / sr));
  const L = ch(0.5),
    R = ch(0.25);
  const out = analyse({
    numberOfChannels: 2,
    sampleRate: sr,
    length: n,
    duration: n / sr,
    getChannelData: (i) => (i ? R : L),
  });
  const cmp = (a, b, path) => {
    if (typeof b === 'number') near(a, b, 1e-6, path);
    else if (b && typeof b === 'object') for (const k of Object.keys(b)) cmp(a?.[k], b[k], `${path}.${k}`);
    else assert.equal(a, b, path);
  };
  cmp(JSON.parse(JSON.stringify(out)), golden.analyse, 'analyse');
});

test('zoneOf puts the top of the range in Air, not Sub bass', async () => {
  const { Z } = await import('../src/audio/zones.js');
  assert.equal(zoneOf(20000), Z.length - 1);
  assert.equal(zoneOf(25000), Z.length - 1);
});
