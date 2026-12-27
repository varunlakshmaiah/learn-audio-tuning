// Where EQ handles sit on a graph, and which one a pointer is over. DOM-free so it can be tested.
import { clamp, hz, sgn } from '../audio/util.js';
import { Z, zoneOf } from '../audio/zones.js';

const isPass = (b) => b.t === 'HP' || b.t === 'LP';

/** y of a band's handle: pass filters are drawn on the 0 dB line. */
export const handleY = (band, g) => g.y(isPass(band) ? 0 : clamp(band.g, -g.R, g.R));

/** Index of the nearest handle within radius px of (x, y), or -1. */
export function hitTest(bands, x, y, g, radius = 26) {
  let best = radius,
    hit = -1;
  bands.forEach((b, i) => {
    const d = Math.hypot(g.x(b.f) - x, handleY(b, g) - y);
    if (d < best) {
      best = d;
      hit = i;
    }
  });
  return hit;
}

export const TN = { PK: 'Peak', LS: 'Low shelf', HS: 'High shelf', HP: 'High-pass', LP: 'Low-pass' };

// Same frequency rounding as dragging: 1 Hz below 200, 5 Hz below 2k, 50 Hz above.
const roundF = (v) => Math.round(v < 200 ? v : v < 2000 ? Math.round(v / 5) * 5 : Math.round(v / 50) * 50);

/** Keyboard move for a focused handle. Returns a new band; values stay inside the EQ's limits. */
export function nudge(band, key, shift) {
  const b = { ...band };
  const fStep = 2 ** (shift ? 1 / 3 : 1 / 12),
    gStep = shift ? 3 : 0.5;
  if (key === 'ArrowRight') b.f = roundF(clamp(b.f * fStep, 20, 20000));
  else if (key === 'ArrowLeft') b.f = roundF(clamp(b.f / fStep, 20, 20000));
  else if ((key === 'ArrowUp' || key === 'ArrowDown') && !isPass(b))
    b.g = clamp(b.g + (key === 'ArrowUp' ? gStep : -gStep), -18, 18);
  else if (key === ']') b.q = +clamp(b.q * 1.1, 0.3, 8).toFixed(2);
  else if (key === '[') b.q = +clamp(b.q / 1.1, 0.3, 8).toFixed(2);
  return b;
}

/**
 * Wheel to Q steps: one step per 60px of scrolling, so a trackpad flick moves Q a few notches.
 * Returns [steps, leftover px]; positive steps = scrolled up = narrower.
 */
export function wheelSteps(acc, deltaY, deltaMode) {
  const total = acc + deltaY * (deltaMode === 1 ? 16 : 1);
  const steps = Math.trunc(-total / 60) || 0; // no negative zero
  return [steps, total + steps * 60];
}

/** Pencil label shown beside a dragged handle, e.g. "Body · 450 Hz · −4.5 dB". */
export const handleLabel = (b) => `${Z[zoneOf(b.f)].n} · ${hz(b.f)} · ${isPass(b) ? TN[b.t] : sgn(b.g) + ' dB'}`;

/** Screen-reader text for a handle, e.g. "Filter 2, peak, 450 hertz, minus 4.5 dB, in Body". */
export function handleAria(b, i) {
  const f = hz(b.f).replace(' kHz', ' kilohertz').replace(' Hz', ' hertz');
  const g = isPass(b) ? '' : `${b.g > 0 ? 'plus ' : b.g < 0 ? 'minus ' : ''}${Math.abs(b.g)} dB, `;
  return `Filter ${i + 1}, ${TN[b.t].toLowerCase()}, ${f}, ${g}in ${Z[zoneOf(b.f)].n}`;
}
