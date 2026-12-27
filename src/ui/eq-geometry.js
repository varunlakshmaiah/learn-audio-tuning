// Where EQ handles sit on a graph, and which one a pointer is over. DOM-free so it can be tested.
import { clamp } from '../audio/util.js';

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
