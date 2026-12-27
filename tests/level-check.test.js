import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelSetToday, dayKey } from '../src/ui/level-check.js';

test('dayKey is the local calendar date', () => {
  assert.equal(dayKey(new Date(2026, 11, 27, 23, 59)), '2026-12-27');
  assert.equal(dayKey(new Date(2026, 0, 5, 0, 1)), '2026-01-05');
});

test('the quiet-level check counts only for the day it was done', () => {
  const now = new Date(2026, 11, 27, 9, 0);
  assert.equal(levelSetToday('2026-12-27', now), true);
  assert.equal(levelSetToday('2026-12-26', now), false);
  assert.equal(levelSetToday(null, now), false);
});
