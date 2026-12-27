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

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Put on headphones, start at a low volume, and tap a zone on the sound map.

There is nothing to install. To host it yourself, serve `index.html` from any static host, such as GitHub Pages.

## Project structure

| Path | Purpose |
|---|---|
| `index.html` | The built app, in one file. Do not edit it by hand |
| `src/head.html` | Page layout and styles |
| `src/engine.js` | Filter maths, audio engine, practice song and analysis |
| `src/lessons.js` | Lessons, repair jobs, symptoms and glossary |
| `src/app.js` | Screens, EQ editor, games, coach, import and export |
| `src/example-car.json` | Made-up car response used for practice |
| `build.py` | Joins `src/` into `index.html` |

It uses plain JavaScript and the Web Audio API, with no dependencies. After changing anything in `src/`, rebuild with Python 3:

```
python3 build.py
```

## Contributing

Issues and pull requests are welcome. Clearer lesson wording, new repair jobs and browser fixes are especially useful. Edit the files in `src/`, run the build, and commit the rebuilt `index.html` with your change.

## Limits

- Tested in Chrome on desktop. Reports from other browsers and phones are welcome.
- The "typical mix" used in song analysis is an approximation, and loudness readings are estimates.
- The FiiO XML layout is not officially documented. It was tried on a Snowsky Retro Nano. Check the values in FiiO Control after loading, and before listening.
- Progress is stored in one browser. Clearing its site data removes it.
- The page loads the Archivo font from Google Fonts. Offline, it falls back to a system font.

## Hearing safety

Start quietly, especially with headphones, tones and boosted EQ. Take a break after 20 to 30 minutes.

## License

[MIT](LICENSE) © 2026 Varun Lakshmaiah
