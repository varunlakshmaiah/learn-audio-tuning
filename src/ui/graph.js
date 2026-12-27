// Frequency-response graph drawn on semi-log chart paper, with an optional live spectrum behind it.
import { A } from '../audio/engine.js';
import { FR } from '../audio/filters.js';
import { clamp, el } from '../audio/util.js';
import { Z } from '../audio/zones.js';
import { drawPaper } from './log-paper.js';

export const NS = 'http://www.w3.org/2000/svg',
  sv = (t, a, x) => {
    const e = document.createElementNS(NS, t);
    for (const k in a) e.setAttribute(k, a[k]);
    if (x != null) e.textContent = x;
    return e;
  };

/**
 * o: { h, range, label, live, nolab, zones, after(g), move(g) }
 * Lines passed to g.set: { y[220], c colour, w width, dash, n legend name, tc legend colour, fill, draw }
 */
export function Graph(root, o = {}) {
  const H = o.h || 300,
    wrap = el('div', { className: 'graph' }),
    cv = el('canvas'),
    svg = sv('svg', {
      height: H,
      role: 'img',
      'aria-label': o.label || 'Frequency response graph',
    });
  wrap.style.cssText = `position:relative;touch-action:${o.handles ? 'none' : 'pan-y'}`;
  cv.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none';
  wrap.append(cv, svg);
  root.append(wrap);
  svg.style.position = 'relative';
  const g = { svg, W: 600, R: o.range || 18, data: [] };
  const l = 34,
    b = o.zones ? 44 : 24,
    t = 8;
  g.x = (f) => l + ((g.W - l - 8) * Math.log(f / 20)) / Math.log(1000);
  g.y = (d) => t + ((H - t - b) * (g.R - d)) / (2 * g.R);
  g.f = (x) => clamp(20 * 1000 ** ((x - l) / (g.W - l - 8)), 20, 20000);
  g.d = (y) => g.R - ((y - t) * 2 * g.R) / (H - t - b);
  g.selZone = -1;

  const pathD = (L) => {
    const d = FR.map(
      (f, i) => (i ? 'L' : 'M') + g.x(f).toFixed(1) + ' ' + g.y(clamp(L.y[i], -g.R - 3, g.R + 3)).toFixed(1),
    ).join('');
    return L.fill ? `${d}L${g.x(20000).toFixed(1)} ${g.y(0)}L${g.x(20).toFixed(1)} ${g.y(0)}Z` : d;
  };

  g.draw = () => {
    const w = svg.clientWidth;
    if (!w) return;
    g.W = w;
    svg.setAttribute('viewBox', `0 0 ${w} ${H}`);
    svg.replaceChildren();
    const x0 = g.x(20),
      x1 = g.x(20000);
    svg.append(
      drawPaper(sv('g', { class: 'paper' }), {
        x0,
        x1,
        top: t,
        bottom: H - b,
        zones: o.zones ? Z : null,
        selected: g.selZone,
      }),
    );
    const st = g.R > 20 ? 10 : 6;
    for (let d = -Math.floor(g.R / st) * st; d <= g.R; d += st) {
      svg.append(
        sv('line', { x1: x0, x2: x1, y1: g.y(d), y2: g.y(d), class: d ? 'paper-rule' : 'paper-zero' }),
        sv(
          'text',
          { x: l - 6, y: g.y(d) + 4, 'text-anchor': 'end' },
          (d > 0 ? '+' : d < 0 ? '\u2212' : '') + Math.abs(d),
        ),
      );
    }
    if (!o.nolab)
      for (const f of w < 480 ? [50, 200, 1000, 5000] : [30, 50, 100, 200, 500, 1000, 2000, 5000, 10000])
        svg.append(sv('text', { x: g.x(f), y: H - b + 16, 'text-anchor': 'middle' }, f < 1000 ? f : f / 1000 + 'k'));
    if (o.zones && w >= 560)
      Z.forEach((z, i) =>
        svg.append(
          sv(
            'text',
            {
              x: (g.x(z.lo) + g.x(z.hi)) / 2,
              y: H - 8,
              'text-anchor': 'middle',
              class: i === g.selZone ? 'zone-name sel' : 'zone-name',
            },
            z.n,
          ),
        ),
      );
    const used = [];
    g.paths = [];
    for (const L of g.data) {
      const path = sv('path', {
        d: pathD(L),
        fill: L.fill ? 'var(--pencil-wash)' : 'none',
        stroke: L.fill ? 'none' : L.c,
        'stroke-width': L.w || 2.4,
        'stroke-dasharray': L.dash || 'none',
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round',
      });
      if (L.draw) {
        path.setAttribute('pathLength', 1);
        path.classList.add('pencil-draw');
      }
      g.paths.push(path);
      svg.append(path);
      if (L.n && used.length < 5) {
        // legend entry: a short sample of the line itself, then its name
        const x = l + 8 + used.reduce((s, n) => s + n, 0);
        const tx = sv('text', { x: 0, y: 0, class: 'legend', style: 'fill:' + (L.tc || L.c) }, L.n);
        const sw = sv('line', {
          stroke: L.c,
          'stroke-width': Math.min(L.w || 2.4, 3),
          'stroke-dasharray': L.dash || 'none',
          'stroke-linecap': 'round',
        });
        svg.append(sw, tx);
        const tw = (tx.getComputedTextLength?.() || L.n.length * 7) + 28;
        const row = Math.floor(x + tw > w - 10 ? 1 : 0);
        const lx = row ? l + 8 + (used.r2 || 0) : x,
          ly = t + 16 + row * 17;
        sw.setAttribute('x1', lx);
        sw.setAttribute('x2', lx + 20);
        sw.setAttribute('y1', ly - 4);
        sw.setAttribute('y2', ly - 4);
        tx.setAttribute('x', lx + 26);
        tx.setAttribute('y', ly);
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
  /** Move the pencil-tinted zone without redrawing the paper. */
  g.setZone = (i) => {
    if (i === g.selZone) return;
    g.selZone = i;
    svg.querySelectorAll('.paper-zone').forEach((r, k) => r.classList.toggle('sel', k === i));
    svg.querySelectorAll('.zone-name').forEach((t, k) => t.classList.toggle('sel', k === i));
  };
  /** Cheap redraw while dragging: move the existing curves instead of rebuilding the SVG. */
  g.update = (d) => {
    if (!g.paths || d.length !== g.paths.length) return g.set(d);
    g.data = d;
    d.forEach((L, i) => g.paths[i].setAttribute('d', pathD(L)));
    o.move?.(g);
  };
  g.ro = new ResizeObserver(() => g.draw());
  g.ro.observe(svg);

  // Live spectrum: runs only while this graph is live, on screen, and audio is playing.
  const buf = new Float32Array(4096);
  let running = false,
    visible = true,
    color = '';
  const readColor = () => (color = getComputedStyle(svg).color);
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    start();
  });
  const teardown = () => {
    document.removeEventListener('playstate', start);
    scheme.removeEventListener('change', readColor);
    io.disconnect();
    g.ro.disconnect();
  };
  function start() {
    if (g.seen && !svg.isConnected) return teardown();
    g.seen ||= svg.isConnected;
    if (running || !o.live || !svg.isConnected || !visible || !A.src || !A.meter) return;
    running = true;
    if (!color) readColor();
    requestAnimationFrame(frame);
  }
  function frame() {
    const w = svg.clientWidth,
      c = cv.getContext('2d');
    if (!svg.isConnected || !visible || !A.src || !w) {
      running = false;
      c.clearRect(0, 0, cv.width, cv.height);
      return start();
    }
    if (cv.width !== w || cv.height !== H) {
      cv.width = w;
      cv.height = H;
    }
    c.clearRect(0, 0, w, H);
    A.meter.getFloatFrequencyData(buf);
    c.fillStyle = color;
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
    requestAnimationFrame(frame);
  }
  if (o.live) {
    document.addEventListener('playstate', start);
    scheme.addEventListener('change', readColor);
    io.observe(svg);
    queueMicrotask(start);
  }
  return g;
}
