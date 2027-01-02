import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encodeShare, parseShare, makeBackup, parseBackup } from '../src/io/share.js';

const bands = [
  { t: 'PK', f: 110, g: -6, q: 1.4 },
  { t: 'HS', f: 8000, g: 2.5, q: 0.71 },
  { t: 'HP', f: 30, g: 0, q: 0.71, on: false },
];

test('a shared EQ link round-trips the filters', () => {
  assert.deepEqual(parseShare(encodeShare(bands)), bands);
});

test('the share code is short and safe to put in a URL', () => {
  const s = encodeShare(bands);
  assert.match(s, /^[A-Za-z0-9.,_~-]+$/);
  assert.ok(s.length < 80);
});

test('a tampered link is cleaned up, never trusted', () => {
  // unknown types dropped, numbers clamped to the EQ's limits, at most 10 filters
  assert.deepEqual(parseShare('PK.99999.40.99_XX.100.0.1_LS.1.-50.0'), [
    { t: 'PK', f: 20000, g: 18, q: 8 },
    { t: 'LS', f: 20, g: -18, q: 0.71 },
  ]);
  assert.equal(parseShare('PK.100.1.1_'.repeat(30)).length, 10);
  assert.deepEqual(parseShare('<script>'), []);
  assert.deepEqual(parseShare('PK.abc.1.1'), []);
});

test("a backup keeps only this app's saved values", () => {
  const store = { 'tune.p': '{"les":{"0":1}}', 'tune.vol': '40', 'other.app': 'x' };
  const text = makeBackup(store, '2026-12-31');
  const entries = parseBackup(text);
  assert.deepEqual(entries, [
    ['tune.p', '{"les":{"0":1}}'],
    ['tune.vol', '40'],
  ]);
});

test('restoring rejects files that are not a backup', () => {
  assert.throws(() => parseBackup('not json'), /not a Learn audio tuning backup/);
  assert.throws(() => parseBackup('{"app":"other","data":{}}'), /not a Learn audio tuning backup/);
  assert.throws(
    () => parseBackup(JSON.stringify({ app: 'learn-audio-tuning', data: { 'tune.p': 5 } })),
    /not a Learn audio tuning backup/,
  );
  assert.throws(() => parseBackup('x'.repeat(300001)), /too large/);
  // keys outside tune.* are ignored, values must be valid JSON text
  assert.deepEqual(
    parseBackup(JSON.stringify({ app: 'learn-audio-tuning', data: { 'tune.vol': '30', evil: '1', 'tune.bad': '{' } })),
    [['tune.vol', '30']],
  );
});

test('restoring skips saved values with the wrong shape, so the app cannot break after reload', () => {
  const data = { 'tune.eq': '"1"', 'tune.p': '5', 'tune.vol': '30', 'tune.theme': '"dark"' };
  assert.deepEqual(parseBackup(JSON.stringify({ app: 'learn-audio-tuning', data })), [
    ['tune.vol', '30'],
    ['tune.theme', '"dark"'],
  ]);
  const ok = { 'tune.eq': '[{"t":"PK","f":100,"g":-3,"q":1}]', 'tune.p': '{"les":{}}' };
  assert.equal(parseBackup(JSON.stringify({ app: 'learn-audio-tuning', data: ok })).length, 2);
});

test('a backup from a newer version of the app is refused with a clear reason', () => {
  const newer = JSON.stringify({ app: 'learn-audio-tuning', version: 2, data: { 'tune.vol': '30' } });
  assert.throws(() => parseBackup(newer), /newer version/);
  const old = JSON.stringify({ app: 'learn-audio-tuning', data: { 'tune.vol': '30' } }); // no version: treat as 1
  assert.deepEqual(parseBackup(old), [['tune.vol', '30']]);
});
