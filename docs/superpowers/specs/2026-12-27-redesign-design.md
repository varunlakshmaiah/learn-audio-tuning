# Learn audio tuning: redesign and restructure

Date: 2026-12-27 · Status: awaiting owner approval (builder check done)

## Intent

The app works, but it looks basic and generic. The owner wants the best UX possible and a distinctive, expert-level interface that doesn't read as an average AI-made site. The redesign serves the project's goal: teaching beginners, headphone and portable-player listeners, and car-audio hobbyists (weighted equally, see `PRODUCT.md`) to hear a frequency zone, name a problem and fix it with an EQ.

## Goals

1. One new visual world, **Semi-log Chart Paper**, across all five sections: Learn, Train your ear, Repair jobs, Tune my music and Toolbox.
2. The most craft goes to the **EQ editor** (shared by Repair jobs and Tune my music) and the **sound map** (the first screen).
3. Readable source: replace the hand-minified `src/` with normal ES modules that contributors can work on.
4. Deploy to **Cloudflare Workers** as static assets.
5. Fix the known performance and touch problems in the EQ graph.
6. Keep every existing feature and all stored progress.

## Non-goals

- No new lessons, games, repair jobs or tools. Content in `src/lessons.js` stays word for word unless a label has to change to fit.
- No accounts, backend, analytics or server code beyond static file serving.
- No UI framework.

## Anti-goals (failure even if it works)

- It looks like a dark audio plugin with glowing curves, or a pastel edtech card grid.
- The audio maths changes behaviour: filter responses, scores or analysis numbers differ from today.
- A learner loses progress, because the `localStorage` keys are prefixed `tune.` and must be kept.
- Privacy regresses: no third-party requests at runtime, and songs never leave the device.
- Accessibility regresses: keyboard use, screen readers, 44px targets, reduced motion.

## Constraints

- Hosting: Cloudflare Workers static assets (`wrangler.jsonc` with `assets.directory: "./dist"`), with no Worker script needed.
- No runtime dependencies. Dev-only tools (Vite, Wrangler) are fine.
- Self-host the font, which removes today's Google Fonts request.
- **Still one file (owner decision):** the build outputs one self-contained `index.html`, with JS, CSS and the font inlined (for example with `vite-plugin-singlefile`, dev-only). It must work both from Cloudflare and when opened straight from disk, so the README's "download and open" promise stays.
- **Phones must not break (owner decision):** desktop-first. Phones get responsive fallbacks that stay usable, including touch dragging, but no dedicated phone layouts.
- Desktop Chrome is the tested baseline. Safari and Firefox should work.

## Approaches considered

| | Approach | Trade-off | Outcome |
|---|---|---|---|
| A | Plain JS as ES modules, built with Vite, deployed to Workers | One dev-only tool. Keeps zero runtime deps and makes the code readable. | **Chosen** by the owner |
| B | Svelte rewrite | Components suit the UI, but means rewriting 45 KB of working logic and adds framework learning for contributors | Rejected |
| C | Keep `build.py` single file, restyle only | Least setup, but redesigning minified code is slow and fragile | Rejected |

Visual direction was chosen from a rolled hand. The owner picked **Semi-log Chart Paper** over Hi-fi Catalogue, Mixtape J-card and the dark-plugin standard. The direction contract is in the surface brief (`.impeccable/` brief for `index.html`).

## Decided

### Visual world: Semi-log Chart Paper
- **Ground:** printed log-frequency graph paper. The vertical rulings are truly logarithmic (decades heavier, 2–9 lighter), drawn as SVG and not as uniform CSS stripes.
- **Inks:** dark green-black ink for text and measured curves, pale green rulings, and **red pencil** for anything that is the learner's own (their EQ, their selection, their answer). Targets (measurement targets, repair-job answers, coach) use a **dashed blue ink**: dashed so it doesn't rely on colour alone, and blue against red so it's safe for colour-blind learners. *(My call.)*
- **Dark theme:** the same sheet as a night print (dark green ground, light ink, brighter pencil). Both themes are kept, as today.
- **Font:** Archivo, self-hosted, with the width axis for display and tabular figures for all numbers.
- **Signature move:** one continuous log-frequency axis. The 8 zones (Sub bass … Air) are the same columns on the sound map, the ear heatmap, the EQ graph and the song analysis. The learner's EQ trace draws on like a pencil line over the inked measurement.

### Sound map first screen
- The measured curve on the sheet comes from the existing practice-song analysis (today's bar heights for each zone). It's a new way of drawing data that already exists, not a new feature. *(My call.)*

### EQ editor UX (the main event)
These are my calls, made for "highest UX". The owner can veto any of them.
- **Handle shape shows filter type:** peak is a disc, shelves are half-discs, high-pass and low-pass are wedges.
- **Drag** changes frequency and gain as today. To change Q, scroll the wheel *while the pointer is on the selected handle* (so the page still scrolls everywhere else), pinch on touch, or use the Q slider. There's no separate Q grip. *(My call: avoids taking over page scrolling.)*
- **Handles are keyboard-focusable:** arrows nudge frequency and gain, Shift moves in bigger steps, and `[` and `]` change Q. Each handle announces "Filter 2, peak, 450 hertz, minus 4.5 dB, in Body".
- **While dragging,** a pencil label next to the handle reads `Body · 450 Hz · −4.5 dB`, which teaches the zone names as you work.
- **Selecting a filter** lifts its own curve and dims the other filters' curves and chips.
- **The sound map's zone columns sit behind the graph** in the same log grid.
- **A/B (bypass) is a prominent toggle** beside the graph, using the existing "Match loudness" option from Tune my music.
- Existing features stay: up to 10 filters, five shapes, on/off per filter, undo/redo (60 steps), clear, presets, APO and FiiO import/export.

### Performance and bug fixes
- Run the live-spectrum `requestAnimationFrame` loop only when the graph is live, visible and audio is playing. Stop it when the graph is removed.
- Read computed colours once per theme change, not once per frame.
- During a drag, move the handle and curve paths in place. Don't rebuild the whole SVG on each pointer move.
- Fix the touch bug: `touchstart` hit-testing uses the gain position for high-pass and low-pass handles, but they're drawn at 0 dB.

### Code structure
- `src/` becomes ES modules, roughly split as: `audio/` (filters, engine, analysis), `content/` (lessons, jobs, symptoms, glossary), `ui/` (graph, EQ editor, player, sound map), and `views/` (one per section). The exact boundaries are the builder's call.
- `index.html` becomes the Vite entry and builds to `dist/index.html`, one file. `build.py` is removed, and the README is updated: `npm run dev`, `npm run build`, `npx wrangler deploy`. Should the built file also be committed for download, or attached to releases? Builder's call; the README must say where to get it.
- The example car JSON is imported as a module instead of string-replaced.

### Tests
- `node --test` for the parts where a silent change would hurt: filter magnitude response (for example, a peak at its centre frequency equals its gain; a shelf reaches its gain far past its corner), APO text parse and export round trip, FiiO XML export shape, and REW import parsing.
- Get the reference numbers for these tests from the current code before refactoring, so they prove behaviour didn't change.

### Order of work
1. Restructure to readable modules with no visual change. Add tests. Confirm the app behaves the same.
2. Add Vite and Wrangler config, check that `wrangler deploy` serves the build, and update the README.
3. Visual world: tokens, the log-paper ground, the shell (top bar and player bar), both themes.
4. EQ editor redesign and performance fixes.
5. Sound map / Learn first screen.
6. The remaining sections: Train your ear, Repair jobs page chrome, Tune my music, Toolbox.
7. Impeccable finish review, then write DESIGN.md from the built result.

## Left to the builder

- Exact module boundaries and file names.
- How the CSS is organised (one file or one per view), as long as it uses shared tokens.
- Exact colour values within the direction's inks, as long as they pass WCAG AA in both themes.
- Motion details within the pencil-draw idea, which must respect reduced motion.
