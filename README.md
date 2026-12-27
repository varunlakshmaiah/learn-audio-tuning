# Learn audio tuning

**A free, interactive course for learning EQ and audio tuning by ear and by measurement.** Hear a frequency zone, name the problem, fix it with a real equaliser. No music background needed, no account, nothing to install.

**[Open the app: learn-audio-tuning.psyvar.workers.dev](https://learn-audio-tuning.psyvar.workers.dev)**

It's for three kinds of learner:
- complete beginners curious about what an EQ does
- headphone and portable-player (DAP) listeners who tune by ear
- car-audio hobbyists who tune a DSP from [Room EQ Wizard (REW)](https://www.roomeqwizard.com/) measurements

Everything runs in your browser. There is no server and no tracking, and songs you load never leave your device.

![Learn home: the sound map on semi-log chart paper, with Body chosen](docs/screenshots/learn.png)

## What you can do

| | |
|---|---|
| **Learn**: 14 five-minute lessons, each with a plain explanation, the must-know technical terms, a live demo that stays in view, and a question. | ![A lesson with its Try it now panel](docs/screenshots/lesson.png) |
| **Train your ear**: four listening games ("Which zone changed?", "Find the frequency", "How many dB?", "Copy the EQ") with six levels that repeat your weak zones. Compare Original and Changed with one control: choose a side and it plays. Keys: A and B to compare, 1 to 9 to answer, Enter for the next question. | ![The ear game after a right answer](docs/screenshots/train-your-ear.png) |
| **Repair jobs**: eight badly tuned systems to fix with a parametric EQ, scored out of 100. The flat target is always drawn, and the biggest error left is marked on the graph. Type exact values or drag the handles. | ![A repair job after Check my repair](docs/screenshots/repair-jobs.png) |
| **Tune my music**: load a song to see its loudness, balance and stereo width, and tune it live with loudness-matched A/B. **From a measurement**: load a REW text export, choose a car, room or flat target, and follow a coach that suggests one move at a time. | ![Tuning the example car with the Coach](docs/screenshots/tune-from-a-measurement.png) |
| **Toolbox**: find the problem in plain words ("boomy", "harsh", "S sounds sting") and hear the zone it lives in. Also a power calculator, a speaker-delay calculator and a glossary. | ![The Toolbox symptom finder](docs/screenshots/toolbox.png) |

Your EQ can be imported and exported as Equalizer APO text, or exported as XML for FiiO Control.

### Phones, car head units and dark mode

The app works on phones (with a bottom tab bar) and on Android car head-unit browsers: short landscape screens such as 1024×600 and 800×480, on Chrome 80 or newer. It follows your system's light or dark setting.

| Phone | Car head unit, 1024×600, dark | Car head unit, 800×480 |
|---|---|---|
| ![Learn on a phone](docs/screenshots/phone-learn.png) | ![Repair jobs on a 1024×600 head unit in dark mode](docs/screenshots/head-unit-1024x600.png) | ![Train your ear on an 800×480 head unit](docs/screenshots/head-unit-800x480.png) |

## Get started

1. Open **https://learn-audio-tuning.psyvar.workers.dev**, or download `index.html` from the [latest release](https://github.com/varunlakshmaiah/learn-audio-tuning/releases/latest) and open it. It is one self-contained file and works offline, straight from disk.
2. Put on headphones and press **Play check tone** to set a quiet level.
3. Tap a zone on the sound map, or press **Start** for the first lesson.

## Design

The interface is drawn on semi-log chart paper, the paper a frequency response is plotted on. One shared logarithmic frequency axis runs through the sound map, the ear heatmap and every EQ graph. The colours have fixed jobs: ink is fact, red pencil is only your own marks (your EQ, your chosen zone, your answers), and dashed blue is the target.

- [DESIGN.md](DESIGN.md): the design system (colours, type, components and rules), with tokens in [.impeccable/design.json](.impeccable/design.json)
- [docs/design/mockups/](docs/design/mockups/): the approved redesign mockups for every page, exported from the design canvas
- [PRODUCT.md](PRODUCT.md): who it's for and what it must keep

| Mockup: Repair jobs | Mockup: phone |
|---|---|
| ![Repair jobs mockup](docs/design/mockups/repair-jobs.png) | ![Phone mockup of Train your ear](docs/design/mockups/phone-train-your-ear.png) |

## Develop

You need Node 20 or newer.

```
npm install
npm run dev      # live-reloading dev server
npm test         # filter maths, formats, saved progress, level check, typed values, single-file build and old-browser checks
npm run lint
npm run smoke    # builds, then clicks through every screen in a local Chromium browser
npm run build    # writes dist/: one self-contained index.html, plus robots.txt, sitemap.xml, llms.txt and og.png
npm run deploy   # builds and deploys to Cloudflare Workers (static assets)
```

Every push to `main` is tested and deployed to Cloudflare by `.github/workflows/deploy.yml`. It needs two repository secrets: `CLOUDFLARE_API_TOKEN` (made from the "Edit Cloudflare Workers" template) and `CLOUDFLARE_ACCOUNT_ID`.

`npm run smoke` uses Brave at its default macOS path. Set `CHROME` to another Chromium browser's executable to use that instead.

## Project structure

| Path | Purpose |
|---|---|
| `index.html` | Page markup, search and social metadata, and the Vite entry |
| `src/main.js` | Starts the app: loads every screen and routes to the current page |
| `src/compat.js` | Small fallbacks for older Android WebViews |
| `src/audio/` | Filter maths, audio engine, practice song and song analysis |
| `src/content/` | Lessons, repair jobs, symptoms, glossary and the example car |
| `src/ui/` | Shared pieces: EQ graph and editor, sound map, Compare control, level check, player |
| `src/views/` | One file per section: learn, ear, fix, studio, toolbox |
| `src/io/formats.js` | Equalizer APO text, FiiO XML and REW import |
| `src/styles/` | Tokens, shell and one stylesheet per section, plus the bundled Archivo font |
| `public/` | `robots.txt`, `sitemap.xml`, `llms.txt` and the social preview image |
| `tests/` | `node --test` suites; `tests/fixtures/golden.json` holds the v1 reference numbers |
| `docs/` | Screenshots and design mockup exports |
| `wrangler.jsonc` | Cloudflare Workers config |

It uses plain JavaScript and the Web Audio API, with no runtime dependencies. Vite, Wrangler and the test tools are development-only.

## Contributing

Issues and pull requests are welcome. Clearer lesson wording, new repair jobs and reports from real phones and car head units are especially useful. Run `npm test` and `npm run lint` before opening a pull request.

## Limits

- Tested in desktop Chrome and Brave, plus emulated phone and head-unit screens. Reports from real devices are welcome.
- On Chrome 80 to 83, some spacing between items is tighter (flex `gap` arrived in Chrome 84), and keyboard focus rings need Chrome 86. Everything still works.
- The "typical mix" used in song analysis is an approximation, and loudness readings are estimates.
- The FiiO XML layout is not officially documented. It was tried on a Snowsky Retro Nano. Check the values in FiiO Control after loading, and before listening.
- Progress is stored in one browser. Clearing its site data removes it.

## Hearing safety

Start quietly, especially with headphones, tones and boosted EQ. Use the check tone, keep the volume under the warning, and take a break after 20 to 30 minutes.

## License

[MIT](LICENSE) © 2026 Varun Lakshmaiah
