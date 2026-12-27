// Small shared helpers: DOM shortcuts, maths, number formatting and saved settings.
export const $ = (id) => document.getElementById(id);
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const db = (x) => 10 * Math.log10(Math.max(x, 1e-20));
export const amp = (d) => 10 ** (d / 20);

export const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in props) {
    // ariaLabel/role as attributes: property reflection only arrived in Chrome 81 and Firefox 119
    if (k === 'role') e.setAttribute('role', props[k]);
    else if (k.startsWith('aria')) e.setAttribute('aria-' + k.slice(4).toLowerCase(), props[k]);
    else e[k] = props[k];
  }
  e.append(...kids);
  return e;
};

// Every saved value lives under a "tune." key; keep the prefix so v1 progress still loads.
export const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem('tune.' + key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem('tune.' + key, JSON.stringify(value));
    } catch {}
  },
};

export const hz = (f) =>
  f >= 1000 ? (f / 1000).toFixed(f < 9950 ? 1 : 0).replace(/\.0$/, '') + ' kHz' : Math.round(f) + ' Hz';

export const sgn = (g) => (g > 0 ? '+' : g < 0 ? '\u2212' : '') + Math.abs(g).toFixed(1);

/** Read a typed value like "1.5 kHz", "−7.5 dB" or "1,40". NaN when it isn't a number. */
export function parseValue(text) {
  const t = String(text).trim().replace('\u2212', '-').replace(',', '.').toLowerCase();
  const m = /^([-+]?\d*\.?\d+)\s*(k)?/.exec(t);
  return m ? +m[1] * (m[2] ? 1000 : 1) : NaN;
}
