import { test } from 'node:test';
import assert from 'node:assert/strict';

// A v1 save, shaped like `let P=store.get('p',{})` in the original app.js.
const saved = JSON.stringify({
  les: { 0: 1, 3: 1 },
  zone: { 2: [5, 7], 4: [1, 3] },
  lvl: { zone: 3, boost: 2 },
  job: { 1: 88 },
  n: 42,
});
const mem = new Map([['tune.p', saved]]);
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) };

const { P, save } = await import('../src/progress.js');

test('v1 progress loads unchanged', () => {
  assert.deepEqual(P, JSON.parse(saved));
});

test('saving unchanged progress writes the same JSON back', () => {
  save();
  assert.equal(mem.get('tune.p'), saved);
});

test('save tells listeners so the screens can refresh', async () => {
  const { onSave } = await import('../src/progress.js');
  let calls = 0;
  onSave(() => calls++);
  save();
  assert.equal(calls, 1);
});
