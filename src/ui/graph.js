import { A } from '../audio/engine.js';
import { FR } from '../audio/filters.js';
import { clamp, el } from '../audio/util.js';

/* ---------- graph and equaliser ---------- */
export const NS = 'http://www.w3.org/2000/svg',
  sv = (t, a, x) => {
    const e = document.createElementNS(NS, t);
    for (const k in a) e.setAttribute(k, a[k]);
    if (x != null) e.textContent = x;
    return e;
  };
export function Graph(root, o = {}) {
  const H = o.h || 300,
    wrap = el('div'),
    cv = el('canvas'),
    svg = sv('svg', {
      height: H,
      role: 'img',
      'aria-label': o.label || 'Frequency response graph',
    });
  wrap.style.cssText = 'position:relative;touch-action:pan-y';
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  wrap.append(cv, svg);
  root.append(wrap);
  svg.style.position = 'relative';
  const g = { svg, W: 600, R: o.range || 18, data: [] };
  const l = 34,
    b = 24,
    t = 8;
  g.x = (f) => l + ((g.W - l - 8) * Math.log(f / 20)) / Math.log(1000);
  g.y = (d) => t + ((H - t - b) * (g.R - d)) / (2 * g.R);
  g.f = (x) => clamp(20 * 1000 ** ((x - l) / (g.W - l - 8)), 20, 20000);
  g.d = (y) => g.R - ((y - t) * 2 * g.R) / (H - t - b);
  g.draw = () => {
    const w = svg.clientWidth;
    if (!w) return;
    g.W = w;
    svg.setAttribute('viewBox', `0 0 ${w} ${H}`);
    svg.replaceChildren();
    const st = g.R > 20 ? 10 : 6;
    for (let d = -Math.floor(g.R / st) * st; d <= g.R; d += st) {
      svg.append(
        sv('line', {
          x1: l,
          x2: w - 8,
          y1: g.y(d),
          y2: g.y(d),
          stroke: d ? 'var(--line)' : 'var(--mute)',
          'stroke-width': 1,
        }),
        sv(
          'text',
          { x: l - 6, y: g.y(d) + 4, 'text-anchor': 'end' },
          (d > 0 ? '+' : d < 0 ? '\u2212' : '') + Math.abs(d),
        ),
      );
    }
    for (const f of [
      20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 3000, 4000, 5000, 6000,
      7000, 8000, 9000, 10000, 20000,
    ])
      svg.append(
        sv('line', {
          x1: g.x(f),
          x2: g.x(f),
          y1: t,
          y2: H - b,
          stroke: 'var(--line)',
          'stroke-width': [100, 1000, 10000].includes(f) ? 1.4 : 0.5,
        }),
      );
    if (!o.nolab)
      for (const f of w < 480 ? [50, 200, 1000, 5000] : [30, 50, 100, 200, 500, 1000, 2000, 5000, 10000])
        svg.append(sv('text', { x: g.x(f), y: H - 6, 'text-anchor': 'middle' }, f < 1000 ? f : f / 1000 + 'k'));
    const used = [];
    for (const L of g.data) {
      svg.append(
        sv('path', {
          d: FR.map(
            (f, i) => (i ? 'L' : 'M') + g.x(f).toFixed(1) + ' ' + g.y(clamp(L.y[i], -g.R - 3, g.R + 3)).toFixed(1),
          ).join(''),
          fill: 'none',
          stroke: L.c,
          'stroke-width': L.w || 2.4,
          'stroke-dasharray': L.dash || 'none',
          'stroke-linejoin': 'round',
        }),
      );
      if (L.n && used.length < 5) {
        const x = l + 8 + used.reduce((s, n) => s + n, 0);
        const tx = sv('text', { x: 0, y: 0, style: 'font-weight:650;fill:' + (L.tc || L.c) }, L.n);
        svg.append(tx);
        const tw = tx.getComputedTextLength?.() || L.n.length * 7;
        const row = Math.floor(x + tw > w - 10 ? 1 : 0);
        tx.setAttribute('x', row ? l + 8 + (used.r2 || 0) : x);
        tx.setAttribute('y', t + 16 + row * 17);
        if (row) used.r2 = (used.r2 || 0) + tw + 16;
        else used.push(tw + 16);
      }
    }
    o.after?.(g);
  };
  g.set = (d) => {
    g.data = d;
    g.draw();
  };
  g.ro = new ResizeObserver(() => g.draw());
  g.ro.observe(svg);
  const buf = new Float32Array(4096);
  (function live() {
    if (!svg.isConnected && g.seen) return;
    g.seen = g.seen || svg.isConnected;
    requestAnimationFrame(live);
    if (!o.live || !svg.clientWidth) return;
    const c = cv.getContext('2d'),
      w = svg.clientWidth;
    if (cv.width !== w || cv.height !== H) {
      cv.width = w;
      cv.height = H;
    }
    c.clearRect(0, 0, w, H);
    if (!A.src || !A.meter) return;
    A.meter.getFloatFrequencyData(buf);
    c.fillStyle = getComputedStyle(svg).color;
    c.globalAlpha = 0.16;
    c.beginPath();
    c.moveTo(g.x(20), H - b);
    const df = A.ctx.sampleRate / 8192;
    FR.forEach((f) => {
      const i0 = Math.max(1, Math.round((f * 0.94) / df)),
        i1 = Math.max(i0, Math.round((f * 1.06) / df));
      let m = -140;
      for (let i = i0; i <= i1; i++) m = Math.max(m, buf[i]);
      c.lineTo(g.x(f), H - b - clamp((m + 10 * Math.log10(f / 100) * 0.9 + 100) / 80, 0, 1) * (H - t - b));
    });
    c.lineTo(g.x(20000), H - b);
    c.fill();
  })();
  return g;
}
