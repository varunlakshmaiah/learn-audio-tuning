import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// One self-contained index.html: works from Cloudflare and when opened from disk.
export default defineConfig({
  plugins: [viteSingleFile()],
  build: { assetsInlineLimit: 100000000 },
});
