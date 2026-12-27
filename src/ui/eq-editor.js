import { curve, pk } from '../audio/filters.js';
import { clamp, el, hz, sgn } from '../audio/util.js';

import { btn, slider } from './controls.js';
import { hitTest, handleY } from './eq-geometry.js';
import { Graph, sv } from './graph.js';

export const TN = {
  PK: 'Peak',
  LS: 'Low shelf',
  HS: 'High shelf',
  HP: 'High-pass',
  LP: 'Low-pass',
};
export function Ed(root, o) {
  const e = { b: o.bands || [], i: 0, u: [], r: [] },
    snap = () => JSON.stringify(e.b),
    mark = () => {
      e.u.push(e.last);
      if (e.u.length > 60) e.u.shift();
      e.r = [];
    },
    g = Graph(root, {
      h: o.h || 320,
      live: 1,
      range: o.range,
      label: 'Equaliser graph. Drag the round handles, or use the controls below.',
      move: (g) => {
        e.nodes?.forEach(([c, tx], i) => {
          const b = e.b[i],
            x = g.x(b.f),
            y = handleY(b, g);
          c.setAttribute('cx', x);
          c.setAttribute('cy', y);
          tx.setAttribute('x', x);
          tx.setAttribute('y', y + 4.5);
        });
      },
      after: (g) => {
        e.nodes = [];
        e.b.forEach((b, i) => {
          const y = handleY(b, g),
            x = g.x(b.f),
            s = i === e.i;
          const nodes = [
            sv('circle', {
              cx: x,
              cy: y,
              r: s ? 13 : 10,
              fill: b.on === false ? 'var(--bg)' : s ? 'var(--hot)' : 'var(--tl2)',
              stroke: s ? 'var(--ink)' : '#fff',
              'stroke-width': 2,
              style: 'cursor:grab',
            }),
            sv(
              'text',
              {
                x,
                y: y + 4.5,
                'text-anchor': 'middle',
                style:
                  'pointer-events:none;font-weight:700;fill:' +
                  (b.on === false ? 'var(--mute)' : s ? '#1d0b02' : '#fff'),
              },
              i + 1,
            ),
          ];
          e.nodes.push(nodes);
          g.svg.append(...nodes);
        });
      },
    });
  e.last = snap();
  const chips = el('div', { className: 'row' }),
    box = el('div', { className: 'cols' });
  chips.style.margin = '12px 0';
  box.style.gap = '4px 28px';
  root.append(chips, box);
  const ty = el(
      'select',
      { ariaLabel: 'Filter shape' },
      ...Object.keys(TN).map((k) => el('option', { value: k, textContent: TN[k] })),
    ),
    on = el('input', { type: 'checkbox' });
  on.style.cssText = 'width:22px;height:22px;accent-color:var(--hot)';
  const f = slider(
      'Frequency (where)',
      20,
      20000,
      1,
      1000,
      hz,
      (v) => ch('f', Math.round(v < 200 ? v : v < 2000 ? Math.round(v / 5) * 5 : Math.round(v / 50) * 50)),
      1,
    ),
    ga = slider(
      'Gain (how much)',
      -18,
      18,
      0.5,
      0,
      (v) => sgn(v) + ' dB',
      (v) => ch('g', v),
    ),
    q = slider(
      'Q (how narrow)',
      0.3,
      8,
      0.05,
      1,
      (v) => v.toFixed(2),
      (v) => ch('q', +v.toFixed(2)),
      1,
    );
  const top = el(
    'div',
    { className: 'row' },
    el('label', {}, 'Shape ', ty),
    el('label', { className: 'row', style: 'gap:6px' }, on, 'Filter on'),
  );
  top.style.minHeight = '74px';
  box.append(top, f, ga, q);
  let hold;
  const ch = (k, v) => {
    if (!e.b[e.i]) return;
    if (!hold) {
      mark();
      hold = 1;
    }
    e.b[e.i][k] = v;
    fin();
  };
  root.addEventListener('change', () => {
    hold = 0;
    e.last = snap();
  });
  ty.onchange = () => {
    ch('t', ty.value);
    hold = 0;
    e.show();
  };
  on.onchange = () => {
    ch('on', on.checked);
    hold = 0;
    e.show();
  };
  const fin = (fast) => {
    e.sum = curve(e.b);
    o.change?.(e);
    e.paint(fast);
  };
  e.paint = (fast) => {
    e.sum = curve(e.b);
    (fast ? g.update : g.set)(o.lines(e));
  };
  e.show = () => {
    e.i = clamp(e.i, 0, Math.max(0, e.b.length - 1));
    const b = e.b[e.i];
    chips.replaceChildren(
      ...e.b.map((b, i) => {
        const x = btn(
          `${i + 1}  ${hz(b.f)}  ${b.t === 'HP' || b.t === 'LP' ? TN[b.t] : sgn(b.g)}`,
          () => {
            e.i = i;
            e.show();
            e.paint();
          },
          i === e.i ? 'on' : '',
        );
        x.setAttribute('aria-pressed', i === e.i);
        return x;
      }),
      btn('Add filter', () => e.add(pk(1000, 0, 1)), 'pri'),
    );
    chips.lastChild.disabled = e.b.length >= 10;
    const u = btn('Undo', () => {
        if (e.u.length) {
          e.r.push(snap());
          e.load(JSON.parse(e.u.pop()), 1);
        }
      }),
      r = btn('Redo', () => {
        if (e.r.length) {
          e.u.push(snap());
          e.load(JSON.parse(e.r.pop()), 1);
        }
      });
    u.disabled = !e.u.length;
    r.disabled = !e.r.length;
    chips.append(
      btn('Remove', () => {
        mark();
        e.b.splice(e.i, 1);
        e.last = snap();
        e.show();
        fin();
      }),
      u,
      r,
      btn('Clear all', () => e.load([])),
    );
    box.hidden = !b;
    if (b) {
      ty.value = b.t;
      on.checked = b.on !== false;
      f.put(b.f);
      ga.put(b.g);
      q.put(b.q);
      ga.style.visibility = b.t === 'HP' || b.t === 'LP' ? 'hidden' : '';
      q.style.visibility = b.t === 'LS' || b.t === 'HS' ? 'hidden' : '';
    }
  };
  e.add = (b) => {
    if (e.b.length >= 10) return;
    mark();
    e.b.push({ ...b });
    e.i = e.b.length - 1;
    e.last = snap();
    e.show();
    fin();
  };
  e.load = (b, un) => {
    if (!un) mark();
    e.b = b.slice(0, 10).map((x) => ({ ...x }));
    e.last = snap();
    e.show();
    fin();
  };
  let drag = -1;
  const at = (ev) => {
    const r = g.svg.getBoundingClientRect();
    return [ev.clientX - r.left, ev.clientY - r.top];
  };
  g.svg.addEventListener('pointerdown', (ev) => {
    const [x, y] = at(ev),
      k = hitTest(e.b, x, y, g);
    if (k < 0) return;
    ev.preventDefault();
    drag = k;
    e.i = k;
    mark();
    g.svg.setPointerCapture(ev.pointerId);
    e.show();
    e.paint();
  });
  g.svg.addEventListener('pointermove', (ev) => {
    if (drag < 0) return;
    const [x, y] = at(ev),
      b = e.b[drag],
      v = g.f(x);
    b.f = Math.round(v < 200 ? v : v < 2000 ? Math.round(v / 5) * 5 : Math.round(v / 50) * 50);
    if (b.t !== 'HP' && b.t !== 'LP') b.g = Math.round(clamp(g.d(y), -18, 18) * 2) / 2;
    f.put(b.f);
    ga.put(b.g);
    fin(true);
  });
  for (const n of ['pointerup', 'pointercancel'])
    g.svg.addEventListener(n, () => {
      if (drag >= 0) {
        drag = -1;
        e.last = snap();
        e.show();
      }
    });
  g.svg.addEventListener(
    'touchstart',
    (ev) => {
      const t = ev.touches[0],
        [x, y] = at(t);
      if (hitTest(e.b, x, y, g) >= 0) ev.preventDefault();
    },
    { passive: false },
  );
  e.show();
  e.paint();
  return e;
}
