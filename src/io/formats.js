// EQ import and export: Equalizer APO text, FiiO Control XML, and REW measurement text.
import { clamp } from '../audio/util.js';
import { pk } from '../audio/filters.js';

const APO_TYPE = { PK: 'PK', LS: 'LSC', HS: 'HSC', HP: 'HPQ', LP: 'LPQ' };
const isPass = (b) => b.t === 'HP' || b.t === 'LP';
const isShelf = (b) => b.t === 'LS' || b.t === 'HS';

/** Read filters from APO-style text. Throws when none are found. */
export function parseApo(text) {
  const bands = [];
  const re =
    /ON\s+(PK|PEQ|LSC?|LSQ|HSC?|HSQ|HPQ?|LPQ?)\s+Fc\s+([\d.]+)\s*Hz(?:\s+Gain\s+([-+\d.]+)\s*dB)?(?:\s+Q\s+([\d.]+))?/gi;
  for (const m of text.matchAll(re)) {
    const k = m[1].toUpperCase();
    bands.push({
      t: k[0] === 'P' ? 'PK' : k.slice(0, 2),
      f: clamp(+m[2], 20, 20000),
      g: clamp(+(m[3] || 0), -18, 18),
      q: clamp(+(m[4] || 0.71), 0.3, 8),
    });
  }
  if (!bands.length)
    throw Error('No filters found. Each line should look like: Filter 1: ON PK Fc 100 Hz Gain -3.0 dB Q 1.00');
  return bands;
}

/** Write switched-on bands as APO text. preampText is already formatted, e.g. "-6.0". */
export const formatApo = (bands, preampText) =>
  `Preamp: ${preampText} dB\n` +
  bands
    .map(
      (b, i) =>
        `Filter ${i + 1}: ON ${APO_TYPE[b.t]} Fc ${b.f} Hz${isPass(b) ? '' : ` Gain ${b.g.toFixed(1)} dB`} Q ${(isShelf(b) ? 0.71 : b.q).toFixed(2)}`,
    )
    .join('\n') +
  '\n';

/** FiiO Control XML (layout tried on a Snowsky Retro Nano). Throws when the bands don't fit. */
export function formatFiioXml(bands, preampText) {
  if (bands.length > 9) throw Error('The XML holds 9 filters. Remove one first.');
  if (bands.some(isPass)) throw Error('Replace pass filters with a shelf first. Their FiiO code is not confirmed.');
  if (bands.some((x) => Math.abs(x.g) > 12)) throw Error('FiiO allows 12 dB at most per filter.');
  const c = [...bands];
  // the tenth slot stays blank on purpose
  while (c.length < 10) c.push(pk(c.length === 9 ? 16000 : 1000, 0, 1));
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<FiiO_DSP model="RETRO NANO" version="0.0.1">\n  <module name="EQ">\n    <eqGroup>\n      <param name="masterGain">${preampText}</param>\n      <eqList>\n` +
    c
      .map(
        (x, i) =>
          `        <eq index="${i}">\n          <param name="type">${{ PK: 0, LS: 1, HS: 2 }[x.t]}</param>\n          <param name="freq">${x.f}</param>\n          <param name="gain">${x.g.toFixed(1)}</param>\n          <param name="q">${(x.t === 'PK' ? x.q : 0.7).toFixed(2)}</param>\n        </eq>\n`,
      )
      .join('') +
    `      </eqList>\n    </eqGroup>\n  </module>\n  <styleName>My tuning</styleName>\n  <description>Made with Learn audio tuning</description>\n</FiiO_DSP>\n`
  );
}

/** [frequency, dB] pairs from a REW text export; [] when fewer than 20 usable rows. */
export function parseRew(text) {
  const p = [];
  for (const l of text.split(/\r?\n/)) {
    const m = /^\s*(\d[\d.]*)[\s,;]+(-?[\d.]+)/.exec(l);
    if (m && +m[1] >= 15 && +m[1] <= 22000 && isFinite(+m[2])) p.push([+m[1], +m[2]]);
  }
  return p.length < 20 ? [] : p;
}
