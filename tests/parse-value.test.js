import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseValue } from '../src/audio/util.js';

test('parseValue reads what the readouts print', () => {
  assert.equal(parseValue('1.5 kHz'), 1500);
  assert.equal(parseValue('450 Hz'), 450);
  assert.equal(parseValue('\u22127.5 dB'), -7.5);
  assert.equal(parseValue('+6.0 dB'), 6);
  assert.equal(parseValue('1,40'), 1.4);
  assert.equal(parseValue(' 2k '), 2000);
});

test('parseValue rejects text that is not a number', () => {
  assert.ok(Number.isNaN(parseValue('loud')));
  assert.ok(Number.isNaN(parseValue('')));
});
