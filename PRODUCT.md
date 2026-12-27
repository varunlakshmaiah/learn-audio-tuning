# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated, with one constraint: it must deploy to Cloudflare Workers (static assets). The current app is plain JavaScript and the Web Audio API, joined into one `index.html` by `build.py`, with no dependencies.

## Users

Three groups, weighted equally:
- complete beginners with no music background who are curious about EQ
- headphone and portable-player listeners who tune by ear (for example with FiiO Control)
- car-audio hobbyists who tune from REW measurements

All of them are learning a skill, usually on headphones, often for short daily sessions.

## Product Purpose

A free, interactive course for learning audio tuning and EQ by ear and by measurement. Success means a learner can hear what a frequency zone does, name a problem, and fix it with an EQ on their own gear.

## Positioning

It teaches and practises in the same place: lessons, adaptive ear-training games, scored repair jobs on badly tuned systems, live tuning of your own song, and a measurement coach. Everything runs in the browser, with no account, no server and no tracking, and songs never leave the device.

## Operating Context

- Headphones are recommended, because phone speakers can't play the two lowest zones.
- Sessions are short (10 minutes a day), and progress is kept in one browser's local storage.
- Learners bring their own song files and REW text exports, and take the EQ out as Equalizer APO text or FiiO Control XML.

## Capabilities and Constraints

- Sections: Learn (14 lessons and the sound map), Train your ear (4 games, 6 levels, which repeat weak zones), Repair jobs (8 jobs scored out of 100), Tune my music (song analysis, presets, measurement targets, coach), and Toolbox (symptom finder, power and delay calculators, glossary).
- The EQ editor allows up to 10 filters (peak, low shelf, high shelf, high-pass, low-pass), with undo/redo and a live spectrum. It is shared by Repair jobs and Tune my music.
- The 8-zone sound map, from Sub bass to Air, is the course's core idea.
- The FiiO XML layout isn't officially documented. Loudness figures and the "typical mix" are estimates.
- It is tested in desktop Chrome, and support for other browsers and phones is wanted.

## Brand Commitments

- The name is "Learn audio tuning".
- The voice is plain, friendly and jargon-light: technical terms are always explained and never assumed.
- The user has asked that it must not look like an average AI-generated site.

## Evidence on Hand

- Lessons, repair jobs, symptoms and the glossary are in `src/lessons.js`.
- `src/example-car.json` is a made-up car response, and must not be presented as real data.
- There are no testimonials, user counts or press, and none should be invented.

## Product Principles

1. Ear first: every concept can be heard, not only read.
2. One move at a time: change one thing and compare.
3. Private by default: nothing leaves the device.
4. Explain every term the moment it appears.
5. Hearing safety: start quiet, and take breaks.

## Accessibility & Inclusion

- Keyboard and screen-reader access to every control, including EQ handles.
- Respect reduced motion.
- 44px touch targets.
- Hearing-safety prompts around tones and boosts.
