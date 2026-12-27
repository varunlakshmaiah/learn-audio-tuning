// The EQ editor shared by Repair jobs and Tune my music: shaped handles on chart paper,
// drag, keyboard, wheel and pinch, with undo/redo and the classic controls underneath.
import { curve, pk, resp, FR } from '../audio/filters.js';
import { clamp, el, hz, sgn } from '../audio/util.js';
import { zoneOf } from '../audio/zones.js';
import { btn, icon, slider } from './controls.js';
import { TN, handleAria, handleLabel, handleY, hitTest, nudge, wheelSteps } from './eq-geometry.js';
import { Graph, sv } from './graph.js';

export { TN };

const isPass = (b) => b.t === 'HP' || b.t === 'LP';
const ZERO = FR.map(() => 0);
const KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '[', ']'];

/** Handle outline by filter type: peak disc, shelf half-disc facing its side, pass-filter wedge. */
function handlePath(t, r) {
  if (t === 'LS') return `M${r * 0.35} ${-r}A${r} ${r} 0 0 0 ${r * 0.35} ${r}Z`;
  if (t === 'HS') return `M${-r * 0.35} ${-r}A${r} ${r} 0 0 1 ${-r * 0.35} ${r}Z`;
  if (t === 'HP') return `M${-r} ${r * 0.8}L${r} ${r * 0.8}L${r} ${-r}Z`;
  if (t === 'LP') return `M${-r} ${-r}L${-r} ${r * 0.8}L${r} ${r * 0.8}Z`;
  return `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`;
}

export function Ed(root, o) {
  const e = { b: o.bands || [], i: 0, u: [], r: [], show() {} },
    snap = () => JSON.stringify(e.b),
    mark = () => {
      e.u.push(e.last);
      if (e.u.length > 60) e.u.shift();
      e.r = [];
    };
  let drag = -1,
    focusI = -1,
    labelI = -1;

  const g = Graph(root, {
    h: o.h || 340,
    live: 1,
    handles: 1,
    zones: 1,
    range: o.range,
    label: 'Equaliser graph. Drag a handle, or Tab to it and use the arrow keys. [ and ] change Q.',
    move: (g) => e.nodes?.forEach((n, i) => placeHandle(n, e.b[i], i, g)),
    after: (g) => {
      e.nodes = e.b.map((b, i) => {
        const node = sv('g', { tabindex: 0, role: 'slider', 'aria-valuemin': 20, 'aria-valuemax': 20000 });
        node.append(
          sv('path', { class: 'handle-shape' }),
          sv('text', { 'text-anchor': 'middle', class: 'handle-num' }, i + 1),
        );
        node.addEventListener('focus', () => {
          focusI = i;
          if (e.i !== i) select(i);
          else showLabel(i);
        });
        node.addEventListener('blur', () => {
          if (e.redraw) return; // the handle is being redrawn, not left
          if (focusI === i) focusI = -1;
          if (drag < 0) showLabel(-1);
        });
        node.addEventListener('keydown', (ev) => key(ev, i));
        placeHandle(node, b, i, g);
        g.svg.append(node);
        return node;
      });
      e.label = sv('text', { class: 'eq-label' });
      g.svg.append(e.label);
      showLabel(labelI);
      o.marks?.(g); // callers can annotate the graph, e.g. the biggest error left
      if (focusI >= 0) e.nodes[focusI]?.focus({ preventScroll: true });
    },
  });

  function placeHandle(node, b, i, g) {
    const s = i === e.i,
      r = s ? 13 : 11,
      x = g.x(b.f),
      y = handleY(b, g);
    node.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    node.setAttribute(
      'class',
      `handle${s ? ' sel' : ''}${b.on === false ? ' off' : ''}${e.b.length > 1 && !s ? ' dim' : ''}`,
    );
    node.setAttribute('aria-valuenow', b.f);
    node.setAttribute('aria-valuetext', handleAria(b, i));
    node.firstChild.setAttribute('d', handlePath(b.t, r));
    node.lastChild.setAttribute('y', isPass(b) ? 1 : 4.5);
    if (i === labelI) showLabel(i);
  }

  function showLabel(i) {
    labelI = i;
    if (!e.label) return;
    const b = e.b[i];
    e.label.textContent = b ? handleLabel(b) : '';
    if (!b) return;
    const x = g.x(b.f),
      y = handleY(b, g),
      w = g.W;
    e.label.setAttribute('x', clamp(x, 40, w - 12));
    e.label.setAttribute('text-anchor', x < 140 ? 'start' : x > w - 140 ? 'end' : 'middle');
    e.label.setAttribute('y', y < 64 ? y + 34 : y - 20); // stay clear of the legend row
  }

  e.last = snap();
  const chips = el('div', { className: 'row eq-chips' }),
    box = el('div', { className: 'cols eq-controls' });
  root.append(chips, box);
  const ty = el(
      'select',
      { ariaLabel: 'Filter shape' },
      ...Object.keys(TN).map((k) => el('option', { value: k, textContent: TN[k] })),
    ),
    on = el('input', { type: 'checkbox' });
  on.style.cssText = 'width:22px;height:22px';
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
    fin(k !== 't' && k !== 'on');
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
  const chipText = (b, i) => `${i + 1} · ${hz(b.f)} · ${isPass(b) ? TN[b.t] : sgn(b.g)}`;
  const fin = (fast) => {
    e.sum = curve(e.b);
    o.change?.(e);
    e.paint(fast);
    // keep the selected chip in step while dragging or nudging
    if (fast && e.b[e.i] && chips.children[e.i]) chips.children[e.i].textContent = chipText(e.b[e.i], e.i);
  };
  e.paint = (fast) => {
    e.sum = curve(e.b);
    const sel = e.b[e.i];
    if (fast) g.setZone(sel ? zoneOf(sel.f) : -1);
    else g.selZone = sel ? zoneOf(sel.f) : -1;
    // the selected filter's own shape, washed in pencil under everything else
    const wash = { y: sel && sel.on !== false ? FR.map((fr) => resp(sel, fr)) : ZERO, fill: 1 };
    const lines = o.lines(e).map((L) => (L.y === e.sum && e.drawOn ? { ...L, draw: 1 } : L));
    e.drawOn = 0;
    e.redraw = 1;
    (fast ? g.update : g.set)([wash, ...lines]);
    e.redraw = 0;
  };
  function select(i) {
    e.i = i;
    e.show();
    e.paint();
    showLabel(i);
  }
  function key(ev, i) {
    if (!KEYS.includes(ev.key)) return;
    ev.preventDefault();
    if (!ev.repeat) mark();
    e.b[i] = nudge(e.b[i], ev.key, ev.shiftKey);
    e.last = snap();
    const b = e.b[i];
    f.put(b.f);
    ga.put(b.g);
    q.put(b.q);
    fin(true);
    showLabel(i);
    clearTimeout(e.chipT);
    e.chipT = setTimeout(() => e.show(), 250);
  }
  e.show = () => {
    e.i = clamp(e.i, 0, Math.max(0, e.b.length - 1));
    const b = e.b[e.i];
    chips.replaceChildren(
      ...e.b.map((b, i) => {
        const x = btn(chipText(b, i), () => select(i), i === e.i ? 'on' : '');
        x.setAttribute('aria-pressed', i === e.i);
        return x;
      }),
      btn(o.compact ? '+ Add filter' : 'Add filter', () => e.add(pk(1000, 0, 1)), o.compact ? 'add' : 'pri'),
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
    const remove = btn('Remove', () => {
      mark();
      e.b.splice(e.i, 1);
      e.last = snap();
      e.show();
      fin();
    });
    if (o.compact) {
      // compact: Undo and Redo as small icons, Remove inside the filter panel, Clear all lives in the page's menu
      for (const [x, ic, label] of [
        [u, 'undo', 'Undo'],
        [r, 'redo', 'Redo'],
      ]) {
        x.replaceChildren(icon(ic));
        x.className = 'iconbtn';
        x.setAttribute('aria-label', label);
      }
      remove.textContent = 'Remove this filter';
      remove.className = 'link';
      chips.append(el('span', { className: 'grow' }), u, r);
      box.querySelector('.ed-remove')?.remove();
      box.append(el('div', { className: 'ed-remove' }, remove));
    } else
      chips.append(
        remove,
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
      ga.style.visibility = isPass(b) ? 'hidden' : '';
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
    e.drawOn = 1;
    e.show();
    fin();
  };

  // Pointer: drag a handle; two fingers on the graph pinch Q of the selected filter.
  const at = (ev) => {
    const r = g.svg.getBoundingClientRect();
    return [ev.clientX - r.left, ev.clientY - r.top];
  };
  const touches = new Map();
  let pinch = null;
  const usesQ = (b) => b && (b.t === 'PK' || isPass(b));
  g.svg.addEventListener('pointerdown', (ev) => {
    touches.set(ev.pointerId, at(ev));
    if (touches.size === 2 && usesQ(e.b[e.i])) {
      const [a, c] = [...touches.values()];
      pinch = { d0: Math.hypot(a[0] - c[0], a[1] - c[1]), q0: e.b[e.i].q };
      drag = -1;
      mark();
      return;
    }
    const [x, y] = at(ev),
      k = hitTest(e.b, x, y, g);
    if (k < 0) return;
    ev.preventDefault();
    drag = k;
    e.i = k;
    labelI = k;
    mark();
    g.svg.setPointerCapture(ev.pointerId);
    e.show();
    e.paint();
  });
  g.svg.addEventListener('pointermove', (ev) => {
    if (touches.has(ev.pointerId)) touches.set(ev.pointerId, at(ev));
    if (pinch && touches.size === 2) {
      const [a, c] = [...touches.values()],
        b = e.b[e.i];
      b.q = +clamp((pinch.q0 * Math.hypot(a[0] - c[0], a[1] - c[1])) / Math.max(1, pinch.d0), 0.3, 8).toFixed(2);
      q.put(b.q);
      fin(true);
      return;
    }
    if (drag < 0) return;
    const [x, y] = at(ev),
      b = e.b[drag],
      v = g.f(x);
    b.f = Math.round(v < 200 ? v : v < 2000 ? Math.round(v / 5) * 5 : Math.round(v / 50) * 50);
    if (!isPass(b)) b.g = Math.round(clamp(g.d(y), -18, 18) * 2) / 2;
    f.put(b.f);
    ga.put(b.g);
    fin(true);
  });
  for (const n of ['pointerup', 'pointercancel'])
    g.svg.addEventListener(n, (ev) => {
      touches.delete(ev.pointerId);
      if (pinch && touches.size < 2) {
        pinch = null;
        e.last = snap();
        e.show();
      }
      if (drag >= 0) {
        drag = -1;
        if (focusI < 0) labelI = -1;
        e.last = snap();
        e.show();
        e.paint();
      }
    });
  g.svg.addEventListener(
    'touchstart',
    (ev) => {
      const [x, y] = at(ev.touches[0]);
      if (ev.touches.length > 1 || hitTest(e.b, x, y, g) >= 0) ev.preventDefault();
    },
    { passive: false },
  );
  // Wheel over the selected handle changes its Q; anywhere else the page scrolls as usual.
  g.svg.addEventListener(
    'wheel',
    (ev) => {
      const [x, y] = at(ev),
        b = e.b[e.i];
      if (!usesQ(b) || hitTest(e.b, x, y, g) !== e.i) return;
      ev.preventDefault();
      if (Date.now() - (e.wheelT || 0) > 400) {
        mark(); // one undo step per scroll gesture
        e.wheelAcc = 0;
      }
      e.wheelT = Date.now();
      const [steps, rest] = wheelSteps(e.wheelAcc || 0, ev.deltaY, ev.deltaMode);
      e.wheelAcc = rest;
      for (let n = 0; n < Math.abs(steps); n++) e.b[e.i] = nudge(e.b[e.i], steps > 0 ? ']' : '[', false);
      e.last = snap();
      q.put(e.b[e.i].q);
      fin(true);
      labelI = e.i;
      showLabel(e.i);
    },
    { passive: false },
  );
  e.show();
  e.paint();
  return e;
}
