// Filter maths: the same biquad formulas real equalisers use, evaluated at 48 kHz.
import { db } from './util.js';

export const N = 220;
export const FR = Array.from({ length: N }, (_, i) => 20 * 1000 ** (i / (N - 1)));

/** Gain in dB of one filter band {t, f, g, q} at frequency f. */
export function resp(b, f) {
  const A = 10 ** (b.g / 40);
  const w = (2 * Math.PI * f) / 48000;
  const q = b.t === 'PK' || b.t === 'LP' || b.t === 'HP' ? b.q : 0.7071;
  const a = Math.sin((2 * Math.PI * b.f) / 48000) / 2 / q;
  const c = Math.cos((2 * Math.PI * b.f) / 48000);
  const s = 2 * Math.sqrt(A) * a;
  let B, D;
  if (b.t === 'PK') {
    B = [1 + a * A, -2 * c, 1 - a * A];
    D = [1 + a / A, -2 * c, 1 - a / A];
  } else if (b.t === 'LP' || b.t === 'HP') {
    const k = b.t === 'LP' ? 1 - c : 1 + c;
    B = [k / 2, b.t === 'LP' ? k : -k, k / 2];
    D = [1 + a, -2 * c, 1 - a];
  } else {
    const z = b.t === 'LS' ? 1 : -1;
    B = [A * (A + 1 - z * (A - 1) * c + s), 2 * z * A * (A - 1 - z * (A + 1) * c), A * (A + 1 - z * (A - 1) * c - s)];
    D = [A + 1 + z * (A - 1) * c + s, -2 * z * (A - 1 + z * (A + 1) * c), A + 1 + z * (A - 1) * c - s];
  }
  const mag2 = (v) => {
    const re = v[0] + v[1] * Math.cos(w) + v[2] * Math.cos(2 * w);
    const im = v[1] * Math.sin(w) + v[2] * Math.sin(2 * w);
    return re * re + im * im;
  };
  return db(mag2(B) / mag2(D));
}

/** Summed response of all switched-on bands at the FR points. */
export const curve = (bands) => FR.map((f) => bands.reduce((sum, b) => sum + (b.on === false ? 0 : resp(b, f)), 0));

export const mean = (y, lo, hi) => {
  let s = 0,
    n = 0;
  FR.forEach((f, i) => {
    if (f >= lo && f <= hi) {
      s += y[i];
      n++;
    }
  });
  return s / n;
};

export const rms = (y, ok) => {
  let s = 0,
    n = 0;
  FR.forEach((f, i) => {
    if (ok(f)) {
      s += y[i] ** 2;
      n++;
    }
  });
  return Math.sqrt(s / n);
};

export const smooth = (y, oct) => {
  const h = Math.round(((oct / 2) * (N - 1)) / Math.log2(1000));
  return y.map((_, i) => {
    let s = 0,
      n = 0;
    for (let j = Math.max(0, i - h); j <= Math.min(N - 1, i + h); j++) {
      s += y[j];
      n++;
    }
    return s / n;
  });
};

/** Log-interpolate [[f, dB], ...] points onto FR. */
export const interp = (pts) =>
  FR.map((f) => {
    const i = pts.findIndex((p) => p[0] >= f);
    if (i < 0) return pts[pts.length - 1][1];
    if (!i) return pts[0][1];
    const [a, b] = [pts[i - 1], pts[i]];
    const k = Math.log(f / a[0]) / Math.log(b[0] / a[0]);
    return a[1] + (b[1] - a[1]) * k;
  });

export const pk = (f, g, q = 1) => ({ t: 'PK', f, g, q });
export const ls = (f, g) => ({ t: 'LS', f, g, q: 0.71 });
export const hs = (f, g) => ({ t: 'HS', f, g, q: 0.71 });

/** Preamp needed so the EQ never boosts above 0 dB. */
export const autopre = (bands) => -Math.max(0, Math.max(...curve(bands)));
