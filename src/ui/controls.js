import { el, parseValue } from '../audio/util.js';

/* ---------- small helpers ---------- */
export const rich = (t) => {
  const p = el('p');
  t.split('**').forEach((x, i) => p.append(i % 2 ? el('strong', { textContent: x }) : x));
  return p;
};
export let uid = 0;
export function slider(label, min, max, step, val, fmt, cb, log) {
  const id = 's' + uid++,
    r = el('input', {
      type: 'range',
      id,
      min: log ? 0 : min,
      max: log ? 1000 : max,
      step: log ? 1 : step,
    }),
    // the readout is also a field: type an exact value ("1.5k", "-3") and press Enter
    b = el('input', { className: 'slv', type: 'text', inputMode: 'decimal', ariaLabel: `${label}, exact value` }),
    w = el('div', { className: 'sl' }, el('label', { htmlFor: id, textContent: label }), b, r),
    get = () => (log ? min * (max / min) ** (r.value / 1000) : +r.value);
  w.put = (v) => {
    r.value = log ? (1000 * Math.log(v / min)) / Math.log(max / min) : v;
    b.value = fmt(v); // the stored value, so slider, chip and graph label agree
  };
  w.get = get;
  r.oninput = () => {
    b.value = fmt(get());
    cb(get());
  };
  b.onchange = () => {
    const v = parseValue(b.value);
    if (Number.isNaN(v)) return w.put(get());
    const c = Math.min(max, Math.max(min, v));
    w.put(c);
    cb(c);
  };
  b.onfocus = () => b.select();
  w.put(val);
  return w;
}
export const btn = (t, f, c = '') => {
  const b = el('button', { textContent: t, className: c });
  b.onclick = () => f(b);
  return b;
};
export const pick = (box, opts, cur, cb) => {
  box.replaceChildren(
    ...opts.map(([k, t]) => {
      const b = btn(
        t,
        () => {
          [...box.children].forEach((x) => {
            x.classList.toggle('on', x === b);
            x.setAttribute('aria-pressed', x === b);
          });
          cb(k);
        },
        k === cur ? 'on' : '',
      );
      b.setAttribute('aria-pressed', k === cur);
      return b;
    }),
  );
};
export const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v);

/** Small drawn icons (stroke or fill follows currentColor). */
const ICONS = {
  play: '<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none"/>',
  stop: '<path d="M6 6h12v12H6z" fill="currentColor" stroke="none"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none"/>',
  prev: '<path d="M15 5l-7 7 7 7" fill="none"/>',
  next: '<path d="M9 5l7 7-7 7" fill="none"/>',
  undo: '<path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2" fill="none"/>',
  redo: '<path d="M15 7l5 5-5 5M20 12H9a5 5 0 0 0 0 10h2" fill="none"/>',
};
export function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', 'ic');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = ICONS[name];
  return s;
}
