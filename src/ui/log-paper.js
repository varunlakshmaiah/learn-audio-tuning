// Semi-log chart paper: the frequency axis every graph, map and heatmap in the app shares.
const SPAN = Math.log(1000); // 20 Hz to 20 kHz is three decades

/** x position of frequency f on a log axis running from x0 (20 Hz) to x1 (20 kHz). */
export const logX = (f, x0, x1) => x0 + ((x1 - x0) * Math.log(f / 20)) / SPAN;

const LINES = [
  20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 3000, 4000, 5000, 6000, 7000,
  8000, 9000, 10000, 20000,
];
const DECADES = [100, 1000, 10000];

/** The paper's vertical rulings: heavy at each decade, light in between. */
export const rulings = (x0, x1) =>
  LINES.map((f) => ({ f, x: logX(f, x0, x1), weight: DECADES.includes(f) ? 'decade' : 'minor' }));

const NS = 'http://www.w3.org/2000/svg';
const node = (tag, attrs) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
};

/**
 * Append the paper's rulings (and, with zones, the 8 zone bands) to an SVG group.
 * zones: [{lo, hi}] from audio/zones.js; selected: index to tint in pencil, or -1.
 */
export function drawPaper(group, { x0, x1, top, bottom, zones = null, selected = -1 }) {
  if (zones) {
    zones.forEach((z, i) => {
      const a = logX(z.lo, x0, x1),
        b = logX(z.hi, x0, x1);
      group.append(
        node('rect', {
          x: a,
          y: top,
          width: b - a,
          height: bottom - top,
          class: i === selected ? 'paper-zone sel' : i % 2 ? 'paper-zone alt' : 'paper-zone',
        }),
      );
    });
  }
  for (const r of rulings(x0, x1)) {
    group.append(
      node('line', {
        x1: r.x,
        x2: r.x,
        y1: top,
        y2: bottom,
        class: r.weight === 'decade' ? 'paper-rule decade' : 'paper-rule',
      }),
    );
  }
  return group;
}
