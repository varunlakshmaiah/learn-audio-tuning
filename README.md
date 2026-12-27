# Learn audio tuning

A free, interactive course for learning audio tuning and EQ by ear and by measurement. No music background needed.

![The sound map on the first screen](docs/screenshot.png)

Everything runs in your browser. There is no account, no server and no tracking, and songs you load never leave your device.

## Features

- **Learn:** 14 short lessons, each with a plain explanation, the key technical terms, a live demo and a question
- **Train your ear:** four listening games with six levels, which repeat your weak zones more often
- **Repair jobs:** eight badly tuned systems to fix with a real EQ, scored out of 100
- **Tune my music:** load a song to see its loudness, balance and stereo width, get practice tasks, and tune it live
- **Tune from a measurement:** load a [REW](https://www.roomeqwizard.com/) text export and work towards a car, room or flat target, with a coach that suggests one move at a time
- **Toolbox:** symptom finder, power and delay calculators, and a glossary

Your EQ can be imported and exported as Equalizer APO text, or exported as XML for FiiO Control.

## Get started

Use it online at https://learn-audio-tuning.psyvar.workers.dev, or:

1. Download `index.html` from the latest GitHub release, or build it yourself (see below).
2. Open it in a modern browser. It is one self-contained file and works offline, straight from disk.
3. Put on headphones, start at a low volume, and tap a zone on the sound map.

## Develop

You need Node 20 or newer.

```
npm install
npm run dev      # live-reloading dev server
npm test         # filter maths, import and export formats, saved progress, single-file build
npm run lint
npm run smoke    # builds, then clicks through every screen in a local Chromium browser
npm run build    # writes dist/index.html, one self-contained file
npm run deploy   # builds and deploys to Cloudflare Workers (static assets)
```

Every push to `main` is tested and deployed to Cloudflare by `.github/workflows/deploy.yml`. It needs two repository secrets: `CLOUDFLARE_API_TOKEN` (a token made from the "Edit Cloudflare Workers" template) and `CLOUDFLARE_ACCOUNT_ID`.

`npm run smoke` uses Brave at its default macOS path. Set `CHROME` to another Chromium browser's executable to use that instead.

## Project structure

| Path | Purpose |
|---|---|
| `index.html` | Page markup and the Vite entry |
| `src/main.js` | Starts the app: loads every screen and routes to the current page |
| `src/audio/` | Filter maths, audio engine, practice song and song analysis |
| `src/content/` | Lessons, repair jobs, symptoms, glossary and the example car |
| `src/ui/` | Shared pieces: EQ graph and editor, sound map, player bar, controls |
| `src/views/` | One file per section: learn, ear, fix, studio, toolbox |
| `src/io/formats.js` | Equalizer APO text, FiiO XML and REW import |
| `src/styles/` | Styles and the bundled Archivo font |
| `tests/` | `node --test` suites; `tests/fixtures/golden.json` holds the v1 reference numbers |
| `wrangler.jsonc` | Cloudflare Workers config |

It uses plain JavaScript and the Web Audio API, with no runtime dependencies. Vite, Wrangler and the test tools are development-only.

## Contributing

Issues and pull requests are welcome. Clearer lesson wording, new repair jobs and browser fixes are especially useful. Run `npm test` and `npm run lint` before opening a pull request.

## Limits

- Tested in Chrome on desktop. Reports from other browsers and phones are welcome.
- The "typical mix" used in song analysis is an approximation, and loudness readings are estimates.
- The FiiO XML layout is not officially documented. It was tried on a Snowsky Retro Nano. Check the values in FiiO Control after loading, and before listening.
- Progress is stored in one browser. Clearing its site data removes it.

## Hearing safety

Start quietly, especially with headphones, tones and boosted EQ. Take a break after 20 to 30 minutes.

## License

[MIT](LICENSE) © 2026 Varun Lakshmaiah
