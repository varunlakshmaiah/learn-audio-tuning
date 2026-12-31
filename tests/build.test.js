import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

test('the build is one self-contained index.html with no outside requests', () => {
  execSync('npx vite build', { stdio: 'ignore' });
  // index.html plus the static files search engines and chatbots read
  assert.deepEqual(readdirSync('dist').sort(), [
    '_headers',
    'icon-192.png',
    'icon-512.png',
    'index.html',
    'llms.txt',
    'manifest.webmanifest',
    'og.png',
    'robots.txt',
    'sitemap.xml',
    'sw.js',
  ]);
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

test('the security policy allows exactly the inline app script and nothing from other sites', async () => {
  const { createHash } = await import('node:crypto');
  const html = readFileSync('dist/index.html', 'utf8');
  const headers = readFileSync('dist/_headers', 'utf8');
  const code = /<script type="module"[^>]*>([\s\S]*?)<\/script>/.exec(html)[1];
  const hash = createHash('sha256').update(code).digest('base64');
  assert.ok(headers.includes(`'sha256-${hash}'`), 'CSP hash does not match the inline script');
  for (const h of [
    'Content-Security-Policy',
    'X-Content-Type-Options: nosniff',
    'Referrer-Policy',
    'Permissions-Policy',
    "frame-ancestors 'none'",
  ])
    assert.ok(headers.includes(h), `missing ${h}`);
  assert.ok(!/script-src[^;]*unsafe-inline/.test(headers), 'scripts must not allow unsafe-inline');
});

test('the service worker caches this exact build', () => {
  const sw = readFileSync('dist/sw.js', 'utf8');
  const html = readFileSync('dist/index.html', 'utf8');
  const { createHash } = require('node:crypto');
  assert.ok(
    sw.includes(createHash('sha256').update(html).digest('hex').slice(0, 12)),
    'cache name must change with each build',
  );
  const m = JSON.parse(readFileSync('dist/manifest.webmanifest', 'utf8'));
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, '/');
});
