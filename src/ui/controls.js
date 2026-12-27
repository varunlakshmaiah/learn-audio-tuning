import { el } from '../audio/util.js';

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
    b = el('b'),
    w = el('div', { className: 'sl' }, el('label', { htmlFor: id, textContent: label }), b, r),
    get = () => (log ? min * (max / min) ** (r.value / 1000) : +r.value);
  w.put = (v) => {
    r.value = log ? (1000 * Math.log(v / min)) / Math.log(max / min) : v;
    b.textContent = fmt(v); // the stored value, so slider, chip and graph label agree
  };
  w.get = get;
  r.oninput = () => {
    b.textContent = fmt(get());
    cb(get());
  };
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
