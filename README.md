# Learn audio tuning

**A free, interactive course for learning EQ and audio tuning by ear and by measurement.** Hear a frequency zone, name the problem, fix it with a real equaliser. No music background needed, no account, nothing to install.

**[Open the app: learn-audio-tuning.psyvar.workers.dev](https://learn-audio-tuning.psyvar.workers.dev)**

It's for three kinds of learner:
- complete beginners curious about what an EQ does
- headphone and portable-player (DAP) listeners who tune by ear
- car-audio hobbyists who tune a DSP from [Room EQ Wizard (REW)](https://www.roomeqwizard.com/) measurements

Everything runs in your browser. There is no server and no tracking, and songs you load never leave your device.

![Learn home: one Start button and the sound map](docs/screenshots/learn.png)

## What you can do

Every page does one thing at a time, and everything else waits behind a step, a tab or a **More** menu.

| | |
|---|---|
| **Learn**: one button starts your next five-minute lesson. Below it, the sound map: tap a zone to hear only that part of the song and read what it does. | ![Learn: tap a zone on the sound map](docs/screenshots/learn-zone.png) |
| **Lessons** come in three steps: **Read**, **Try it** (a live demo), **Check yourself**. Technical terms wait behind "Go deeper". | ![A lesson on its Try it step](docs/screenshots/lesson.png) |
| **Train your ear**: four listening games with six levels that repeat your weak zones. Choose Original or Changed and it plays. Keys: A and B to compare, 1 to 9 to answer, Enter for the next question. | ![The ear game after a right answer](docs/screenshots/train-your-ear.png) |
| **Repair jobs**: eight badly tuned systems. First hear the problem (Natural vs Broken), then fix it with a parametric EQ against a drawn target, and check your score out of 100. The biggest error left is marked on the graph. | ![A repair job after Check my repair](docs/screenshots/repair-jobs.png) |
| **Tune my music** in three steps: choose a song or a [REW](https://www.roomeqwizard.com/) measurement (car, room or flat target), tune it with a coach that suggests one move at a time, then take the EQ with you. | ![Tuning the example car with the Coach](docs/screenshots/tune-from-a-measurement.png) |
| **Toolbox**: find the problem in plain words ("boomy", "harsh", "S sounds sting") and hear the zone it lives in, plus a power calculator, a speaker-delay calculator and a glossary, each on its own tab. | ![The Toolbox symptom finder](docs/screenshots/toolbox.png) |

While sound plays, a small **now-playing** control in the top bar (above the tab bar on phones) lets you stop, switch to pink noise or your own song, seek and set the volume.


### Also built in
- **Install it like an app.** Add it to your home screen or car head unit for its own window. After the first visit it works fully offline.
- **Share an EQ as a link.** In Tune my music, "Copy a share link" makes a link that opens your EQ for anyone.
- **Back up your progress.** Progress lives only in your browser. Settings (in the Toolbox) can download a backup, restore it on another device, or start over.
- **Light, dark or auto theme.** Auto follows your device, so a car's night mode switches it too.

![Settings: theme, install and backup](docs/screenshots/settings.png)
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

The interface is plain paper with semi-log chart paper, the paper a frequency response is plotted on, printed only inside the plots. One shared logarithmic frequency axis runs through the sound map, the ear heatmap and every EQ graph. The colours have fixed jobs: ink is fact, red pencil is only your own marks (your EQ, your chosen zone, your answers), and dashed blue is the target.

- [DESIGN.md](DESIGN.md): the design system (colours, type, components and rules), with tokens in [.impeccable/design.json](.impeccable/design.json)
- [docs/design/mockups/](docs/design/mockups/): the approved redesign mockups for every page, exported from the design canvas
- [PRODUCT.md](PRODUCT.md): who it's for and what it must keep

| Mockup: Repair jobs | Mockup: phone |
|---|---|
| ![Repair jobs mockup](docs/design/mockups/repair-jobs.png) | ![Phone mockup of Train your ear](docs/design/mockups/phone-train-your-ear.png) |

## Built for lots of visitors

- **No server work per visitor.** The whole app is one static file served from Cloudflare's edge; there is no backend, database or account system to overload.
- **Small:** about 92 KB compressed for a first visit, including the font. Repeat visits come from the browser's cache (a service worker) and work offline.
- **Safe by default:** a strict content security policy that allows only the app's own script, plus nosniff, referrer, permissions and HSTS headers, set in `dist/_headers` at build time.
- **Private:** no analytics, no cookies, no third-party requests. Songs and measurements never leave the device.

## Develop

You need Node 20 or newer.

```
npm install
npm run dev      # live-reloading dev server
npm test         # filter maths, formats, saved progress, level check, typed values, single-file build and old-browser checks
npm run lint
npm run smoke    # builds, then clicks through every screen in a local Chromium browser
npm run build    # writes dist/: one self-contained index.html, plus _headers, sw.js, manifest, icons, robots.txt, sitemap.xml, llms.txt and og.png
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
| `public/` | Manifest and icons, `robots.txt`, `sitemap.xml`, `llms.txt` and the social preview image |
| `src/sw.template.js` | The offline service worker (the build stamps a per-version cache name) |
| `src/io/share.js` | Share links and backup files, checked and clamped on the way in |
| `scripts/subset-font.sh` | Rebuilds the cut-down font |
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
- Progress is stored in one browser. Clearing its site data removes it, so download a backup from Settings.
- After a new release, an open or installed copy shows "A new version is ready" with a reload button.
- On a custom Cloudflare domain, keep Rocket Loader, Email Obfuscation and automatic Web Analytics off: they rewrite the page, and the security policy then blocks its script.

## Hearing safety

Start quietly, especially with headphones, tones and boosted EQ. Use the check tone, keep the volume under the warning, and take a break after 20 to 30 minutes.

## License

[MIT](LICENSE) © 2026 Varun Lakshmaiah
