import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

// After the single file is built: write Cloudflare's _headers with a content security policy that allows
// exactly the one inline app script (by hash), and a service worker whose cache name changes with each build.
const deployFiles = () => ({
  name: 'deploy-files',
  apply: 'build',
  closeBundle() {
    const html = readFileSync('dist/index.html', 'utf8');
    const code = /<script type="module"[^>]*>([\s\S]*?)<\/script>/.exec(html)[1];
    const scriptHash = createHash('sha256').update(code).digest('base64');
    const build = createHash('sha256').update(html).digest('hex').slice(0, 12);
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'sha256-${scriptHash}'`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "media-src 'self' blob: data:",
      "connect-src 'self'",
      "worker-src 'self'",
      "manifest-src 'self'",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors 'none'",
    ].join('; ');
    writeFileSync(
      'dist/_headers',
      `/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=31536000; includeSubDomains

/sw.js
  Cache-Control: no-cache

/og.png
  Cache-Control: public, max-age=604800

/icon-*
  Cache-Control: public, max-age=604800
`,
    );
    writeFileSync('dist/sw.js', readFileSync('src/sw.template.js', 'utf8').replace('__BUILD__', build));
  },
});

// One self-contained index.html: works from Cloudflare and when opened from disk.
export default defineConfig({
  plugins: [viteSingleFile(), deployFiles()],
  // chrome80 so the built file runs in older Android head-unit and phone WebViews.
  build: { assetsInlineLimit: 100000000, target: 'chrome80', cssTarget: 'chrome80' },
});
