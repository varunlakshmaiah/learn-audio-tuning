import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';

test('the build is one self-contained index.html with no outside requests', () => {
  execSync('npx vite build', { stdio: 'ignore' });
  assert.deepEqual(readdirSync('dist'), ['index.html']);
  const html = readFileSync('dist/index.html', 'utf8');
  for (const bad of ['src="http', 'href="http', '<script src=', 'fonts.googleapis'])
    assert.ok(!html.includes(bad), `found ${bad}`);
});
