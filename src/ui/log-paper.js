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
          class: `paper-zone${i % 2 ? ' alt' : ''}${i === selected ? ' sel' : ''}`,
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

/** Smooth SVG path through [x, y] points that never overshoots them (Fritsch–Carlson monotone cubic). */
export function monotonePath(pts) {
  const n = pts.length,
    d = [],
    m = [];
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  for (let i = 0; i < n; i++)
    m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i],
      b = m[i + 1] / d[i],
      s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  const r = (v) => +v.toFixed(2);
  let out = `M${r(pts[0][0])} ${r(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i],
      [x1, y1] = pts[i + 1],
      h = (x1 - x0) / 3;
    out += `C${r(x0 + h)} ${r(y0 + m[i] * h)} ${r(x1 - h)} ${r(y1 - m[i + 1] * h)} ${r(x1)} ${r(y1)}`;
  }
  return out;
}

/**
 * Print the paper behind a whole band: log rulings aligned with the content column's charts,
 * and horizontal rulings every 32px. Redraws on resize.
 */
export function ruleBand(band) {
  const box = band.querySelector('.in') || band;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ruled-bg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('preserveAspectRatio', 'none');
  box.prepend(svg);
  const draw = () => {
    const h = svg.clientHeight,
      w = 1000;
    if (!h) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const g = drawPaper(node('g', {}), { x0: 0, x1: w, top: 0, bottom: h });
    for (let y = 32; y < h; y += 32) g.append(node('line', { x1: 0, x2: w, y1: y, y2: y, class: 'paper-rule' }));
    svg.replaceChildren(g);
  };
  new ResizeObserver(draw).observe(svg);
}
