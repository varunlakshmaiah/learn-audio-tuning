# Chart-paper redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the minified single-file app into readable ES modules built by Vite into one self-contained `index.html`, deploy it to Cloudflare Workers, and redesign every screen in the Semi-log Chart Paper world. The EQ editor and the sound map come first.

**Architecture:** Pure logic (filter maths, formats, EQ geometry) lives in DOM-free modules covered by `node --test`. Golden numbers are captured from the original code before any refactor. The UI is plain DOM and SVG modules per section. `vite-plugin-singlefile` inlines all JS, CSS and the font into `dist/index.html`, which Wrangler serves as static assets.

**Tech Stack:** Vanilla JS (ES modules), Web Audio API, Vite, vite-plugin-singlefile, @fontsource-variable/archivo (build-time only), Wrangler, Node 26 `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-27-redesign-design.md`. The direction contract is in `.impeccable/surfaces/index-html.md`, and product truth is in `PRODUCT.md`.

## Global Constraints

- No runtime dependencies. Every npm package is a `devDependency`.
- `dist/index.html` is one file: no external `src=`/`href=` except `#` anchors and `data:` URIs. It works from `file://` and from Cloudflare.
- No third-party requests at runtime. The Google Fonts link is removed.
- `localStorage` keys keep the `tune.` prefix and the existing key names and shapes (`store.get/set` in `src/engine.js`).
- Filter responses, scores and analysis numbers stay identical to the golden fixture.
- Lesson, job, symptom and glossary copy in `src/lessons.js` stays word for word.
- WCAG AA contrast in light and dark, 44px minimum targets, every control usable by keyboard, `prefers-reduced-motion` honoured.
- Phones must not break: usable responsive fallbacks, including touch drag, with no dedicated phone layouts.
- Inks: red pencil = the learner's own (EQ, selection, answers); dashed blue ink = targets; green-black ink = text and measured curves; pale green = log rulings.
- Log rulings are real log spacing drawn in SVG, never `repeating-linear-gradient` stripes.
- Font: Archivo variable (width axis for display), `font-variant-numeric: tabular-nums` on all numbers.

## Review Focus

1. **A returning learner with v1 progress** in `localStorage` sees their lessons and ear levels intact. Covered by a test in Task 3.
2. **`dist/index.html` opened by double-click (`file://`)** plays the practice song. Covered by a test in Task 4, which checks the build has no external references.
3. **A malformed APO paste or REW file** (headers, comma separators, fewer than 20 points, `Gain` missing) gives the same messages as today and never throws uncaught. Covered by tests in Task 4.
4. **Touch drag on a high-pass or low-pass handle** moves the handle and doesn't scroll the page. Covered by the `hitTest` test in Task 6.
5. **Keyboard nudging at the limits** (20 Hz, 20 kHz, ±18 dB, Q 0.3–8) clamps instead of producing NaN or overshooting. Covered by the `nudge` test in Task 7.

---

### Task 1: Golden fixture from the original code

**Files:**
- Create: `package.json`, `scripts/capture-golden.mjs`, `tests/fixtures/golden.json`

**Interfaces:**
- Produces: `tests/fixtures/golden.json` with keys `resp` (array of `{band, f, db}`), `curve` (array of `{bands, y}` with the 220-point `y`), `autopre` (array of `{bands, value}`), `zoneOf` (array of `{f, zone}`), `hz` (array of `[f, string]`), `analyse` (one object, the `analyse()` result for the synthetic buffer below).

- [ ] **Step 1: Create `package.json`** with `"type": "module"`, `"private": true`, and scripts `test: node --test tests/`, `dev: vite`, `build: vite build`, `deploy: vite build && wrangler deploy`. Add devDependencies `vite`, `vite-plugin-singlefile`, `@fontsource-variable/archivo` and `wrangler` (latest), then run `npm install`. Add `node_modules/` and `dist/` to `.gitignore`.
- [ ] **Step 2: Write `scripts/capture-golden.mjs`.** It reads `src/engine.js` from git ref `fcc6350` (`git show fcc6350:src/engine.js`) and evaluates it in `node:vm` with stubs: `document`, `localStorage`, `window` and `AudioContext` as inert objects. It exposes `resp, curve, FR, pk, ls, hs, autopre, zoneOf, hz, analyse` by appending `;globalThis.__x={resp,curve,FR,pk,ls,hs,autopre,zoneOf,hz,analyse}` to the source. Cases:
  - `resp`: bands `pk(1000,6,1)`, `pk(250,-4.5,2.5)`, `ls(100,5)`, `hs(8000,-3)`, `{t:'HP',f:80,g:0,q:.71}`, `{t:'LP',f:12000,g:0,q:.71}`, each at f ∈ {20, 50, 100, 250, 1000, 4000, 8000, 16000, 20000}.
  - `curve` and `autopre`: `[]`, `[pk(1000,6,1)]`, and all six bands above together.
  - `zoneOf`: f ∈ {20, 59, 60, 300, 799, 800, 5000, 19999}.
  - `hz`: f ∈ {20, 999, 1000, 1500, 9949, 9950, 20000}.
  - `analyse`: a stub AudioBuffer `{numberOfChannels:2, sampleRate:48000, length:96000, duration:2, getChannelData:i=>Float32Array}` holding a 1 kHz sine at amplitude 0.5 on the left and 0.25 on the right.

  If `analyse` needs browser-only APIs the stubs can't fake, drop that key and note it in the commit message.
- [ ] **Step 3: Run `node scripts/capture-golden.mjs > tests/fixtures/golden.json`.** Expected: valid JSON with every key, no `NaN` or `null` values in `db`/`y`.
- [ ] **Step 4: Commit:** `git add package.json package-lock.json .gitignore scripts tests && git commit -m "test: capture golden numbers from v1 engine"`.

### Task 2: Engine as readable modules

**Files:**
- Create: `src/audio/util.js` (`$`, `el`, `clamp`, `db`, `amp`, `hz`, `sgn`, `store`), `src/audio/zones.js` (`Z`, `zoneOf`), `src/audio/filters.js` (`N`, `FR`, `resp`, `curve`, `pk`, `ls`, `hs`, `autopre`, `mean`, `rms`, `smooth`, `interp`), `src/audio/engine.js` (`A`, `TY`, `ensure`, `loudDelta`, `pink`, `makeSong`), `src/audio/analysis.js` (`fft`, `analyse`, `POP`, `KW`)
- Test: `tests/filters.test.js`
- Delete: `src/engine.js` (in Task 3, once nothing imports it)

**Interfaces:**
- Consumes: `tests/fixtures/golden.json` from Task 1.
- Produces: the named exports above, each with the same name, parameters and return value as the v1 global. `resp(band:{t,f,g,q,on?}, f:number) → dB number`, `curve(bands[]) → number[220]`, `zoneOf(f) → zone index`.

- [ ] **Step 1: Write `tests/filters.test.js`.** For every golden case, assert `Math.abs(actual - golden) < 1e-9` for `resp`, every point of `curve`, and `autopre`, plus exact equality for `zoneOf`, `hz` and the numeric fields of `analyse` (tolerance 1e-6).
- [ ] **Step 2: Run `npm test`.** Expected: FAIL, with module not found.
- [ ] **Step 3: Split and reformat `src/engine.js` into the five modules.** Expand one-letter locals only where it doesn't change logic. Keep every constant and operator as is. Analysis/engine code that touches the DOM stays behind function calls, so importing `filters.js` and `analysis.js` in Node needs no DOM.
- [ ] **Step 4: Run `npm test`.** Expected: all PASS.
- [ ] **Step 5: Commit:** `git commit -m "refactor: split engine into readable audio modules"`.

### Task 3: Content, UI and views as modules, built by Vite into one file

**Files:**
- Create: `src/content/{lessons,jobs,symptoms,glossary}.js` (from `LS`, `JOBS`, `SYM`, `GL`), `src/content/example-car.json` (moved), `src/ui/{graph,eq-editor,player,sound-map,controls}.js` (`Graph`, `Ed`/`TN`, player bar, `paintMap`/`hearZone`, `slider`/`btn`/`pick`), `src/views/{learn,ear,fix,studio,toolbox}.js` (each exports `enter()`), `src/progress.js` (`P`, `save`), `src/main.js` (router: `VIEWS`, `route`, `go`), `index.html` (markup from `src/head.html`), `src/styles/app.css` (all v1 `<style>` blocks, unchanged), `vite.config.js`
- Test: `tests/progress.test.js`
- Delete: `src/engine.js`, `src/lessons.js`, `src/app.js`, `src/head.html`, `build.py`, and the old committed root `index.html` (replaced by the Vite entry)

**Interfaces:**
- Consumes: Task 2 exports.
- Produces: `src/progress.js` exports `P` (the progress object) and `save()`, and reads and writes the same `tune.*` keys as v1. `Graph(root, opts) → g` and `Ed(root, opts) → e` keep their v1 option and return shapes, and Tasks 6 and 7 extend them. Each view module exports `enter(): void`, which `main.js` calls on route change.

- [ ] **Step 1: Write `tests/progress.test.js`.** Stub `globalThis.localStorage` with a Map-backed object pre-filled with a v1-shaped progress value. Read the real key names and shapes from `let P=` in `src/app.js` at `fcc6350` and copy one realistic saved value in as the fixture. Assert that importing `src/progress.js` exposes the same values in `P`, and that `save()` writes back a byte-identical JSON string for an unchanged `P`.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL, with module not found.
- [ ] **Step 3: Move the code into the modules.** Replace cross-file globals with explicit imports. Import `example-car.json` directly instead of the `__EXAMPLE__` string replacement. Set up `vite.config.js` with `viteSingleFile()` and `build.assetsInlineLimit: 100000000`.
- [ ] **Step 4: Run `npm test && npm run build`.** Expected: tests PASS, and the build writes exactly one file, `dist/index.html`.
- [ ] **Step 5: Smoke-test by hand** in Chrome with `npm run dev`. On each of the five sections, play/stop, tap a sound-map zone, open a lesson and answer its question, play one ear-game round, drag an EQ handle in a repair job and check it, load the example car, and paste and load an APO line. Expected: same behaviour as v1 and no console errors.
- [ ] **Step 6: Commit:** `git commit -m "refactor: readable modules, Vite single-file build"`.

### Task 4: Formats as pure functions, deploy config, README

**Files:**
- Create: `src/io/formats.js`, `wrangler.jsonc`
- Modify: `src/views/studio.js` (call the format functions instead of inline code), `README.md`
- Test: `tests/formats.test.js`, `tests/build.test.js`

**Interfaces:**
- Produces:
  - `parseApo(text:string) → band[]` (throws `Error('No filters found. Each line should look like: Filter 1: ON PK Fc 100 Hz Gain -3.0 dB Q 1.00')` when empty)
  - `formatApo(bands[], preampText:string) → string`
  - `formatFiioXml(bands[]) → string` (throws the three v1 messages verbatim)
  - `parseRew(text:string) → [f, dB][]` (returns `[]` when fewer than 20 valid points; the caller keeps its v1 message)

- [ ] **Step 1: Write `tests/formats.test.js`:**
  - `parseApo('Filter 1: ON PK Fc 100 Hz Gain -3.0 dB Q 1.00')` deep-equals `[{t:'PK',f:100,g:-3,q:1}]`.
  - `'ON LSC Fc 105 Hz Gain 4 dB'` gives `t:'LS'`, `q:.71`.
  - `'ON HPQ Fc 10 Hz Q 0.1'` clamps to `f:20`, `q:.3`, `g:0`.
  - `parseApo('hello')` throws the message above.
  - `formatApo([pk(1000,6,1),{t:'HP',f:80,g:0,q:.71}],'-6.0')` equals `'Preamp: -6.0 dB\nFilter 1: ON PK Fc 1000 Hz Gain 6.0 dB Q 1.00\nFilter 2: ON HPQ Fc 80 Hz Q 0.71\n'`.
  - `parseApo(formatApo(b,'0.0'))` round-trips `b` for peak and shelf bands.
  - `formatFiioXml` throws `'The XML holds 9 filters. Remove one first.'` for 10 bands, the pass-filter message for a high-pass band, and `'FiiO allows 12 dB at most per filter.'` for a gain of 13.
  - `parseRew` on a 30-line text with a `* header` line and `20,−3.1`-style comma rows returns 30 pairs; on 10 lines it returns `[]`.
- [ ] **Step 2: Write `tests/build.test.js`.** Run `npm run build` (`execSync`), read `dist/index.html`, and assert that no `src="http`, `href="http`, `<script src=` or `fonts.googleapis` appears, and that `readdirSync('dist')` deep-equals `['index.html']`.
- [ ] **Step 3: Run `npm test`.** Expected: the new tests FAIL.
- [ ] **Step 4: Move the logic of v1's `apoload`, `apo`, `xml` and the REW reader** into `src/io/formats.js` unchanged, and wire `studio.js` to it. Create `wrangler.jsonc` with `{"name":"learn-audio-tuning","compatibility_date":"2026-12-01","assets":{"directory":"./dist"}}`.
- [ ] **Step 5: Run `npm test`.** Expected: all PASS. Then run `npx wrangler dev`. Expected: the app is served at the local URL.
- [ ] **Step 6: Update `README.md`:** the project structure table, `npm install` / `npm run dev` / `npm test` / `npm run deploy`, and "download `index.html` from the latest GitHub release and open it". Remove the Google Fonts limit line.
- [ ] **Step 7: Commit:** `git commit -m "feat: pure format functions, Cloudflare deploy, README"`.

### Task 5: The visual world: tokens, log paper, shell, both themes

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/shell.css`, `src/ui/log-paper.js`
- Modify: `index.html` (top bar, player bar markup), `src/styles/app.css` (consume tokens), `src/main.js` (import font)
- Test: `tests/log-paper.test.js`

**Interfaces:**
- Produces:
  - `logX(f:number, x0:number, x1:number) → number`: maps 20 Hz–20 kHz log onto x0..x1.
  - `rulings(x0, x1) → {f:number, x:number, weight:'decade'|'minor'}[]`: rulings at 20, 30…90, 100…900, 1k…9k, 10k and 20k. Decade weight at 100, 1k, 10k.
  - `paperSvg(width, height, {zones?:boolean}) → SVGSVGElement`
  - CSS tokens: `--paper`, `--ink`, `--ink-soft`, `--rule`, `--rule-strong`, `--pencil`, `--pencil-text`, `--target`, `--focus`, `--radius: 3px`, `--hair: 1px`.

- [ ] **Step 1: Write `tests/log-paper.test.js`:**
  - `logX(20,0,1000)===0`, `logX(20000,0,1000)===1000`, `Math.abs(logX(632.456,0,1000)-500)<1e-6`.
  - `rulings(0,1000).length===28`.
  - The decade rulings are exactly the ones at f 100, 1000 and 10000.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Implement `log-paper.js`.** Then write tokens for light (paper near-white with a green cast, ink green-black, rulings pale green, pencil red, target blue) and dark ("night print": dark green ground, light ink, brighter pencil). Pick exact hexes that pass AA: body ink ≥ 7:1 and `--pencil-text` ≥ 4.5:1 on `--paper`. Keep the `data-theme` override from v1. Import `@fontsource-variable/archivo/wdth.css` in `main.js`. Rebuild the top bar (name plus five links, ink rule underneath, current page marked by a pencil underline and `aria-current`) and the player bar (a paper strip with an ink top rule) in `shell.css`.
- [ ] **Step 4: Run `npm test && npm run build`, then run the Impeccable detector** (`<skill>/scripts/impeccable detect --json index.html src/styles`). Expected: tests PASS, no contrast findings.
- [ ] **Step 5: Commit:** `git commit -m "feat: chart-paper tokens, log paper, shell, themes"`.

### Task 6: Graph performance and touch fix

**Files:**
- Create: `src/ui/eq-geometry.js`
- Modify: `src/ui/graph.js`, `src/ui/eq-editor.js`
- Test: `tests/eq-geometry.test.js`

**Interfaces:**
- Consumes: `logX` from Task 5.
- Produces:
  - `handleY(band, g) → number`: returns `g.y(0)` for HP/LP, otherwise `g.y(clamp(band.g,-g.R,g.R))`.
  - `hitTest(bands, x, y, g, radius=26) → index|-1`: uses `handleY`, nearest wins.
  - `Graph` gains `g.updateCurves()`, which updates existing `<path>` `d` attributes in place. `g.draw()` still rebuilds the grid only on resize or data shape change.

- [ ] **Step 1: Write `tests/eq-geometry.test.js`.** Use a fake `g` with linear `x`/`y`. A high-pass band at `{f:80,g:12}` is hit at `(g.x(80), g.y(0))` and not at `(g.x(80), g.y(12))`. Of two bands 10px apart, the nearer index wins. A point 30px away returns -1.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Implement it.** Use `hitTest` for both `pointerdown` and `touchstart`, which fixes the v1 bug. The live loop starts only when `opts.live`, the SVG is connected and intersecting (IntersectionObserver), and audio is playing. It stops on disconnect. The fill colour is read once and again on `prefers-color-scheme`/`data-theme` change. `pointermove` calls `updateCurves()` and moves the handle nodes instead of calling `draw()`.
- [ ] **Step 4: Run `npm test`, then profile by hand.** In Chrome DevTools Performance, take a 5 s recording on Repair jobs with audio stopped. Expected: no recurring rAF callbacks. While dragging, no full SVG `replaceChildren` per move.
- [ ] **Step 5: Commit:** `git commit -m "perf: gate live spectrum, in-place drag updates; fix touch hit-test"`.

### Task 7: EQ editor redesign

**Files:**
- Modify: `src/ui/eq-editor.js`, `src/ui/graph.js`, `src/ui/eq-geometry.js`, `src/styles/app.css` (or create `src/styles/eq.css`)
- Test: `tests/eq-geometry.test.js` (extend)

**Interfaces:**
- Consumes: `hitTest`, `handleY`, `paperSvg`, `Z`, `zoneOf`, `hz`, `sgn`.
- Produces:
  - `nudge(band, key:string, shift:boolean) → band` (new object). ArrowLeft/Right move f by ×/÷ 2^(1/12), or 2^(1/3) with Shift, using v1's rounding. ArrowUp/Down move g by ±0.5, or ±3 with Shift, but not on HP/LP. `[`/`]` move q by ÷/× 1.1. Results are clamped to f 20–20000, g −18–18, q 0.3–8.
  - `handleLabel(band) → string`, e.g. `'Body · 450 Hz · −4.5 dB'` (HP/LP: `'Bass · 80 Hz · High-pass'`).
  - `handleAria(band, i) → string`, e.g. `'Filter 2, peak, 450 hertz, minus 4.5 dB, in Body'`.

- [ ] **Step 1: Extend the tests:**
  - `nudge({t:'PK',f:20000,g:18,q:8},'ArrowRight',true)` keeps f 20000, and `'ArrowUp'` keeps g 18. `nudge({t:'PK',f:20,g:-18,q:.3},'[',false)` keeps q 0.3. No `NaN` in any field.
  - `nudge({t:'HP',f:80,g:0,q:.71},'ArrowUp',false).g===0`.
  - `handleLabel(pk(450,-4.5,1))==='Body · 450 Hz · −4.5 dB'`.
  - `handleAria(pk(450,-4.5,1),1)==='Filter 2, peak, 450 hertz, minus 4.5 dB, in Body'`.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Build the editor UI from the spec's EQ section:**
  - Handle shapes are drawn as SVG paths: peak is a disc, LS/HS are half-discs facing their shelf side, HP/LP are wedges.
  - Each handle is a focusable `<g tabindex="0" role="slider" aria-valuetext={handleAria}>` and uses `nudge` on keydown.
  - The wheel changes Q only when the pointer is over the selected handle (`preventDefault` only then). A two-pointer pinch changes Q.
  - While a handle is dragged or focused, a pencil label shows `handleLabel` next to it.
  - The selected filter's curve and chip are at full ink, and the others drop to 35% opacity.
  - The paper zone columns (`paperSvg(..., {zones:true})`) sit behind the curves, with zone names on the axis.
  - The learner's sum curve is drawn in pencil and targets in dashed `--target`.
  - A/B is a large toggle (`aria-pressed`) beside the graph, using v1's bypass and "Match loudness".
  - The sum curve draws on with `stroke-dashoffset` over 600 ms after `load()`, with no animation under reduced motion.
  - Keep: 10 filters, five shapes, on/off, undo/redo (60), remove, clear, sliders.
- [ ] **Step 4: Run `npm test && npm run build`. Then check by hand** with keyboard only (Tab to a handle, arrows, `[`/`]`), with VoiceOver reading the aria text, at 360px width with touch emulation, and in both themes.
- [ ] **Step 5: Commit:** `git commit -m "feat: chart-paper EQ editor with shaped handles, keyboard, zone labels"`.

### Task 8: Sound map first screen

**Files:**
- Modify: `index.html` (Learn hero markup), `src/ui/sound-map.js`, `src/views/learn.js`, styles

**Interfaces:**
- Consumes: `paperSvg`, `logX`, `Z`, `hearZone`.

- [ ] **Step 1: Rebuild the hero to the contract's FIRST VIEWPORT.** The ruled sheet fills most of the viewport, with the headline and lede top left and the primary "Hear only <zone>" button under them. A legend card top right shows the practice song in ink and your EQ in pencil, plus the selected zone's range, too much and too little. An ink curve through the `Z[].h` values at each zone's centre (`Z[].c`) runs across the sheet, smoothed with a monotone cubic. Zone bands are `<button aria-pressed>` columns spanning `logX(lo)..logX(hi)`, labelled on the bottom axis with name and Hz range. The selected band is pencil-tinted, and tapping it again plays the whole song as in v1. Below 560px, labels rotate as v1 does. The zone info keeps `aria-live="polite"`.
- [ ] **Step 2: Run `npm run build` and check by hand.** Tab through the zones and press Enter on each, play/stop, check 1440, 1280 and 390 widths, and both themes. Expected: same behaviour as v1.
- [ ] **Step 3: Commit:** `git commit -m "feat: chart-paper sound map"`.

### Task 9: Remaining sections

**Files:**
- Modify: `index.html`, `src/views/{learn,ear,fix,studio,toolbox}.js`, styles

- [ ] **Step 1: Restyle the remaining sections in the world's vocabulary** (tokens, hairlines, ink/pencil/target roles, tabular numbers). No copy changes.
  - **Learn:** progress figures and the lesson path, plus the lesson page (technical terms, demo, quiz states: correct gets a pencil tick, wrong gets a pencil strike plus the right answer inked).
  - **Train your ear:** the game, level display, and the heatmap as the 8 zone columns on `paperSvg`, with weak zones in pencil.
  - **Repair jobs:** the job row and feedback.
  - **Tune my music:** the drop zone, figures, coach, and the import/export `<details>`.
  - **Toolbox:** symptoms, calculators and glossary.
- [ ] **Step 2: Run `npm test && npm run build`, then the detector** on `index.html src/styles src/ui src/views`. Expected: tests PASS. Fix mechanical findings.
- [ ] **Step 3: Commit:** `git commit -m "feat: chart-paper styling for all sections"`.

### Task 10: Finish review and DESIGN.md

- [ ] **Step 1: Capture screenshots** of `.impeccable/review/desktop.png` (1440, full page, Learn) and `mobile.png` (390), plus one desktop capture each of Repair jobs and Tune my music with the EQ in use.
- [ ] **Step 2: Spawn `impeccable:impeccable-finish-reviewer`** with the spec, the direction contract, screenshots, detector findings and craft-floor path. Act on its disposition: apply one fix batch, then a verdict pass.
- [ ] **Step 3: Spawn `impeccable:impeccable-documenter`** to write `DESIGN.md` and `.impeccable/design.json` from the build.
- [ ] **Step 4: Run `npm test && npm run build`.** Expected: PASS. Commit: `git commit -m "docs: DESIGN.md from shipped chart-paper build"`.
