import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// One self-contained index.html: works from Cloudflare and when opened from disk.
export default defineConfig({
  plugins: [viteSingleFile()],
  // chrome80 so the built file runs in older Android head-unit and phone WebViews.
  build: { assetsInlineLimit: 100000000, target: 'chrome80', cssTarget: 'chrome80' },
});
