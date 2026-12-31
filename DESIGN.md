---
name: Learn audio tuning
description: Hear a zone, name a problem, fix it with an EQ, all drawn on semi-log chart paper.
colors:
  paper: "#f7faf5"
  paper-2: "#ecf3ea"
  ink: "#10261f"
  ink-soft: "#3d5a51"
  rule: "#d3e6d9"
  rule-strong: "#93bfa6"
  line: "#6f9a85"
  pencil: "#c8341c"
  pencil-text: "#a82a17"
  on-pencil: "#ffffff"
  pencil-wash: "#c8341c1f"
  target: "#2a56a8"
  ok: "#1d6b45"
  paper-night: "#0d1a16"
  paper-2-night: "#13241f"
  ink-night: "#e4efe8"
  ink-soft-night: "#a7c0b5"
  rule-night: "#1c362e"
  rule-strong-night: "#2f5a4b"
  line-night: "#56806f"
  pencil-night: "#ff6a4d"
  pencil-text-night: "#ff8a70"
  on-pencil-night: "#0d1a16"
  pencil-wash-night: "#ff6a4d26"
  target-night: "#8fb4ff"
  ok-night: "#6fd3a8"
typography:
  display:
    fontFamily: "'Archivo Variable', Archivo, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(36px, 5.4vw, 64px)"
    fontWeight: 720
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 116"
  headline:
    fontFamily: "'Archivo Variable', Archivo, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(25px, 3.4vw, 34px)"
    fontWeight: 720
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 116"
  title:
    fontFamily: "'Archivo Variable', Archivo, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "19px"
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 112"
  body:
    fontFamily: "'Archivo Variable', Archivo, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'tnum'"
  label:
    fontFamily: "'Archivo Variable', Archivo, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 650
    lineHeight: 1.15
    fontFeature: "'tnum'"
rounded:
  hair: "3px"
spacing:
  xs: "4px"
  sm: "10px"
  md: "20px"
  band: "clamp(24px, 4vw, 52px)"
  gutter: "max(5vw, 16px)"
components:
  button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hair}"
    padding: "8px 15px"
    height: "44px"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.hair}"
    padding: "8px 15px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.ink-soft}"
    textColor: "{colors.paper}"
  chip-selected:
    backgroundColor: "{colors.pencil-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hair}"
    height: "44px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hair}"
    height: "44px"
  nav-link:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "17px 12px 14px"
  sheet-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hair}"
    padding: "16px 18px"
---

# Design System: Learn audio tuning

## Overview

**Creative North Star: "The Plotting Sheet"**

The whole app is drawn on the paper a frequency response is plotted on. The ground is plain near-white paper; the semi-log graph paper (true logarithmic rulings from 20 Hz to 20 kHz, heavy at each decade, light at 2 through 9, pale green) is printed only inside the plots: the sound map, every EQ graph and the ear heatmap. Dark green-black ink carries text, structure and measured curves. Red pencil is everything the learner owns. A second, blue ink marks targets. The dark theme is not a different skin; it is the same sheet as a night print, switched by a `prefers-color-scheme` media query from one set of tokens, or by the reader in Settings (Auto, Light or Dark), which sets `data-theme` on the root and overrides the media query.

Density is that of a working instrument page: hairline borders, small 3px corners, tabular figures everywhere a number can change, and no decoration that is not also a measurement. Every chart, the sound map and the ear heatmap share one continuous log-frequency axis, so a zone sits in the same column wherever it appears. The system refuses the dark glowing-plugin EQ and the pastel edtech card grid.

**Key Characteristics:**
- Real semi-log rulings (decades heavy, 2-9 light) behind every graph, map and section head.
- Three marking roles: ink (fact), pencil (the learner's own), dashed blue (target).
- One axis: zone columns line up across sound map, heatmap, EQ graph and analysis.
- Archivo Variable with the width axis opened for display; tabular numerals throughout.
- Flat paper, 1px hairlines, 3px corners, solid-ink primary actions.
- Light paper and dark night print from the same tokens.

## Colors

A printed sheet: green-black ink on near-white green paper, pale green rulings, one red pencil and one blue target ink. Each light token has a `-night` partner; the source is one light and one night value per role in `src/styles/tokens.css`.

### Primary
- **Red Pencil** (pencil / pencil-night): the learner's marks only: the EQ trace, the selected filter handle and its chip, the selected zone column and its 4px base rule, EQ and lesson-demo sliders, and their chosen answer. Never a selected tab, a current page, the player or a warning.
- **Pencil Lead Text** (pencil-text / pencil-text-night): pencil when it has to be read as text: selected zone names, the floating EQ readout, the weakest zones on the heatmap. 6.6:1 on paper (7.8:1 night).
- **Pencil Wash** (pencil-wash / pencil-wash-night): the translucent fill under a selected chip or segmented option, the drop zone while dragging a file, text selection. Zone tints mix pencil at 7-12% into transparent.

### Secondary
- **Target Blue Ink** (target / target-night): dashed lines that show where a curve should go, and the focus ring. 6.7:1 on paper (8.6:1 night).

### Tertiary
- **Tick Green** (ok / ok-night): right answers and completed lessons only.

### Neutral
- **Printed Paper** (paper / paper-night): page ground, cards, buttons, graph backgrounds.
- **Second Sheet** (paper-2 / paper-2-night): alternate zone bands, demo panels, quiet blocks.
- **Plotting Ink** (ink / ink-night): text, top bar and player rules, measured curves, primary buttons. 15.1:1 in both themes.
- **Faded Ink** (ink-soft / ink-soft-night): secondary text, axis labels, the 0 dB line, reference curves. 7.2:1 (9.2:1 night).
- **Minor Ruling** (rule / rule-night): the 2-9 rulings and horizontal 32px rulings; inner dividers.
- **Decade Ruling** (rule-strong / rule-strong-night): decade rulings, card and sheet borders, the inactive switch track.
- **Control Line** (line / line-night): the border on buttons, selects and inputs. 3.0:1 (4.0:1 night), the non-text minimum.

### Named Rules
**The Pencil Is Yours Rule.** Pencil red marks only what the learner made or chose: their EQ, their selection, their answer. A primary action is solid ink, never pencil.

**The Three Inks Rule.** Solid ink is fact, pencil is the learner, dashed blue is the target. A new curve picks one of these roles before it picks a colour.

**The Same Sheet Rule.** Every colour has a light and a night value, set in `tokens.css` by a plain `prefers-color-scheme` media query plus matching `:root[data-theme]` overrides for the Settings choice (not `light-dark()`, so Chrome 80 head units still get both). The browser `theme-color` follows the chosen theme too. A new colour that exists in only one theme is a bug.

## Typography

**Display Font:** Archivo Variable (with Archivo, Helvetica Neue, Arial)
**Body Font:** Archivo Variable, same family
**Label Font:** Archivo Variable at small sizes, used for axis labels, legends and readouts

**Character:** One self-hosted grotesque doing every job. Headlines open the width axis (wdth 116-118%) and go heavy (720-760), which reads like a printed chart title; body stays at normal width so lessons are easy to read.

### Hierarchy
- **Display** (720, wdth 116%, clamp(36px, 5.4vw, 64px), 1): the first-screen headline over the sound map.
- **Headline** (720, wdth 116%, clamp(25px, 3.4vw, 34px), 1.1): section heads. Page h1 elsewhere runs clamp(32px, 5vw, 50px).
- **Title** (650, wdth 112%, 19px, 1.25): lesson groups, repair job names, panel heads.
- **Body** (400, 16px, 1.55): lessons and instructions, capped at 68ch.
- **Label** (650, 12-13px): axis frequencies, zone names under graphs, legends, the handle numbers (760, 12px). The wordmark in the top bar is 760 at 15px, wdth 118%.

### Named Rules
**The Tabular Figures Rule.** Every number that can change (Hz, dB, Q, scores, counts) uses tabular numerals, so readouts do not jitter while dragging.

**The One Family Rule.** Archivo carries everything. Hierarchy comes from weight and width, not a second face.

## Layout

Content sits in a single column capped at 1180px, with bands padded clamp(24px, 4vw, 52px) vertically and max(5vw, 16px) at the sides. Flexible rows wrap with a 10px gap; multi-column groups use an auto-fit grid with 330px minimum columns and a clamp(20px, 3vw, 40px) gap. The top bar is sticky with a 2px ink rule beneath it. There is no player bar: a small now-playing control (Play/Stop, title and time, a Sound menu with source, position and volume) is docked at the right of the top bar on screens wider than 760px and sits above the tab bar on phones once anything has played. Each page does one job at a time: steps (Repair: hear it, fix it; lessons: Read, Try it, Check yourself; Tune my music: three numbered steps), tabs (Toolbox) and disclosures (course groups, Go deeper, More menus) hold the rest.

The printed paper sits behind the whole Learn first screen and behind every other section head, where it fades out (mask to transparent) before the work area so controls never sit on busy rulings. Horizontal rulings fall every 32px.

Phones must not break. Under 760px the section links scroll under a pinned wordmark with a fade at the right edge, and on the first screen the sheet comes before the facts card. Under 560-640px zone names under the sound map and heatmap turn vertical and Hz ranges are hidden; the plot keeps its true log axis rather than reflowing. From 1000px the EQ's Shape, Frequency, Gain and Q controls sit on one row. Touch targets are at least 44px tall.

## Elevation & Depth

Flat. Paper does not float, and the system has no shadow vocabulary. Depth comes from ink weight: 1px hairlines for cards and sheets, 2px ink rules for the top bar, player and graph baselines, and alternating paper-2 zone bands. The only shadows in the build are functional: an inset 2px ring on quiz answers (right in green, wrong in pencil) and a paper-coloured fade that lets nav links slide under the pinned wordmark.

### Named Rules
**The Printed Sheet Rule.** Nothing lifts off the page. To separate something, rule it, tint it with paper-2, or change the ink weight.

## Shapes

Small, near-square corners (3px) on every button, input, card and sheet; nav links and zone columns are square. Borders are 1px hairlines by default, 2px when ink marks structure or a selected chip, 3-4px only for the current-section underline and the selected zone's base rule. Round shapes are reserved for the A/B switch track and thumb, and the peak handle.

## Components

### Buttons
Plain, printed, and quiet until pressed.
- **Shape:** near-square (3px), at least 44px tall, padding 8px 15px.
- **Default:** paper background, 1px control-line border, ink text. Hover darkens the border to ink.
- **Primary:** solid ink with paper text; hover softens to faded ink. One per screen: the page's own action (Start, Next question, Check my repair, Choose a song, Show and apply my move). The player's Play is an ink outline so it never competes.
- **Disabled:** 45% opacity.

### Chips and segmented choices
- **Selected:** an ink outline (2px) or an ink underline, ink text at 650. This covers tabs, mode cards, filters, jobs and the current page. The EQ filter chip is the one exception: it is circled in pencil because it is the learner's own filter.
- **Unselected:** the default button.

### Cards / Containers
- **Corner Style:** 3px.
- **Background:** paper, or paper-2 for demos.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px decade ruling.
- **Internal Padding:** 16-20px.

### Inputs / Fields
- **Style:** paper background, 1px control-line border, 3px corners, 44px tall. Range sliders and checkboxes take the pencil accent.
- **Focus:** a 3px target-blue outline offset 2px, shared by every focusable element.
- **Drop zone:** control-line border at rest; pencil border and pencil wash while a file is over it.

### Navigation
- **Style:** paper top bar with a 2px ink rule beneath. Wordmark at 760, wdth 118%.
- **Links:** ink, square, padding 17px 12px 14px, a 3px transparent underline. Hover shows the decade ruling as the underline; the current section is underlined in ink. On phones the section links become a bottom tab bar with drawn icons.
- **Mobile:** links scroll horizontally under the pinned wordmark with a right-edge fade.

### EQ Graph (signature)
The learner draws on chart paper.
- **Ground:** true semi-log rulings with the eight zones as alternating bands and named along the bottom axis; the selected filter's zone is tinted pencil and its name turns pencil-text.
- **Curves:** measured curves in solid ink or faded ink; targets dashed in target blue; the learner's EQ in pencil, 2-3px, with the selected filter's own shape washed in pencil under it.
- **Handles:** shaped by filter type. A circle for peak, a half-disc facing its open side for low and high shelf, a right triangle for high-pass and low-pass. Each has a 2px ink stroke on paper and an ink number; the selected handle is filled pencil with on-pencil text and grows from 11 to 13px radius. A bypassed filter has a dashed faded-ink stroke; unselected handles dim to 55%. Focus swaps the stroke for 3px target blue. Pass filters sit on the 0 dB line.
- **Readout:** a pencil-text label (720, 13px) with a paper halo floats by the active handle.
- **Motion:** after a set of filters loads, the EQ line draws on like a pencil stroke (0.6s, cubic-bezier(0.16, 1, 0.3, 1)). With reduced motion it appears drawn.

### Sound Map (signature)
The first screen is a sheet: the practice song's measured curve in 2.5px ink across eight zone columns, each with a 2px ink baseline holding its name and Hz range. The selected column is tinted pencil, its base rule becomes 4px pencil, and the learner's pencil trace runs over it. A legend card at the top right keys ink against pencil.

### Ear Heatmap
Results on the same log axis: an ink bar per zone over a 2px ink baseline; zones the learner is weakest in turn pencil, with pencil-text names.

### A/B Switch
**Compare control.** Every A/B moment uses one control: two halves (for example Before | After my EQ) in a 2px ink frame. Choosing a half starts playback; only the half that is playing is marked, with an ink underline and a drawn pause icon; pressing it again stops. Keys A and B. A status line says what is playing or that the song is loading.

### Settings, sharing and footer
- **Settings** is the fourth Toolbox tab: a segmented Auto/Light/Dark control (ink underline marks the choice), Install the app (shown only when the browser offers it, otherwise a one-line how-to), and backup rows: Download a backup, Restore from a backup (outline buttons) and Start over (a link, with a confirm). The Toolbox search hides on this tab.
- **Share it** is one more export row in Tune my music step 3. A link that cannot be copied appears in a read-only box to copy by hand. Opening a link shows a plain note at the top of step 2 that says Undo brings back your own EQ.
- **Footer**: one hairline-ruled line on the 1180px column with the privacy promise, a Settings and backup link and the source link. No other chrome.
- **One left edge**: every page's heading starts on the same 1180px column edge, so tabs never shift the headline sideways.

## Do's and Don'ts

- **Do** give each page one job and one solid primary; put the rest behind a step, a tab, a More menu or a disclosure.
- **Don't** box things to separate them. Only the plot and the Compare control are framed; use space, type weight and a 1px rule otherwise.
- **Don't** print rulings behind text; graph paper lives inside plots.

### Do:
- **Do** draw every frequency axis with the shared log rulings (20 Hz-20 kHz, heavy decades at 100, 1k and 10k) so zone columns align across views.
- **Do** keep pencil for the learner's own work and solid ink for the one primary action.
- **Do** dash targets in target blue, and dash anything that is "not yours yet" (bypassed filters, the broken system) in faded ink.
- **Do** define every new colour for both themes in tokens.css and check it against both papers (text at least 4.5:1, control borders at least 3:1).
- **Do** use tabular numerals for every changing number and 44px minimum targets.
- **Do** give any new motion a reduced-motion state that shows the end result.

### Don't:
- **Don't** make the EQ a dark glowing plugin panel, and don't break the sheet into a pastel card grid.
- **Don't** use pencil red for primary buttons, generic highlights or alerts.
- **Don't** add drop shadows or floating cards; the paper is flat.
- **Don't** round corners past 3px, except the A/B switch and the peak handle.
- **Don't** draw a frequency axis on a linear scale or with evenly spaced zone columns.
- **Don't** introduce a second typeface; vary Archivo's weight and width instead.
