import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';

test('the build is one self-contained index.html with no outside requests', () => {
  execSync('npx vite build', { stdio: 'ignore' });
  // index.html plus the static files search engines and chatbots read
  assert.deepEqual(readdirSync('dist').sort(), ['index.html', 'llms.txt', 'og.png', 'robots.txt', 'sitemap.xml']);
  const html = readFileSync('dist/index.html', 'utf8');
  for (const bad of ['src="http', 'rel="stylesheet" href="http', '<script src=', 'fonts.googleapis'])
    assert.ok(!html.includes(bad), `found ${bad}`);
});

test('the build avoids features that older Android head-unit browsers lack', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  for (const bad of ['light-dark(', 'color-mix(', ':has(', '||=', '??=', '.at(-1)', 'inset:'])
    assert.ok(!html.includes(bad), `found ${bad}`);
  assert.ok(
    html.includes('replaceChildren=function') || /replaceChildren\s*=/.test(html),
    'replaceChildren fallback missing',
  );
});
