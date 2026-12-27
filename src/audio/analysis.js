// Song analysis: spectrum, loudness, peaks, crest factor and stereo correlation.
import { db } from './util.js';
import { FR, resp, hs, interp, curve } from './filters.js';

export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let l = 2; l <= n; l <<= 1) {
    const h = l >> 1,
      wr = Math.cos((2 * Math.PI) / l),
      wi = -Math.sin((2 * Math.PI) / l);
    for (let i = 0; i < n; i += l) {
      let cr = 1,
        ci = 0;
      for (let k = 0; k < h; k++) {
        const a = i + k,
          b = a + h;
        const xr = re[b] * cr - im[b] * ci,
          xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr;
        im[b] = im[a] - xi;
        re[a] += xr;
        im[a] += xi;
        const q = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = q;
      }
    }
  }
}

/** Analyse an AudioBuffer: {band, peak, lufs, crest, clip, corr, dur}. */
export function analyse(buf) {
  const n = 8192,
    sr = buf.sampleRate;
  const L = buf.getChannelData(0),
    R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L;
  const len = L.length;
  const fr = Math.max(1, Math.min(260, Math.floor((len / n) * 2) - 1));
  const hop = fr > 1 ? (len - n) / (fr - 1) : 0;
  const w = Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  const W = w.reduce((s, v) => s + v * v, 0);
  const P = new Float64Array(n / 2),
    kw = new Float64Array(n / 2);
  // K-weighting for the loudness estimate
  for (let k = 1; k < n / 2; k++) {
    const f = (k * sr) / n;
    kw[k] = 10 ** ((resp(hs(1682, 4), Math.min(f, 20000)) + resp({ t: 'HP', f: 38, g: 0, q: 0.5 }, f)) / 10);
  }
  const fl = [];
  let ll = 0,
    rr = 0,
    lr = 0;
  for (let j = 0; j < fr; j++) {
    const o = Math.max(0, Math.floor(j * hop)),
      a = new Float64Array(n),
      b = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const l = L[o + i] || 0,
        r = R[o + i] || 0;
      a[i] = l * w[i];
      b[i] = r * w[i];
      ll += l * l;
      rr += r * r;
      lr += l * r;
    }
    fft(a, b);
    let e = 0;
    for (let k = 1; k < n / 2; k++) {
      const p = (a[k] ** 2 + b[k] ** 2 + a[n - k] ** 2 + b[n - k] ** 2) / (n * W);
      P[k] += p;
      e += p * kw[k];
    }
    fl.push(e);
  }
  const band = FR.map((f) => {
    const lo = f * 2 ** (-1 / 6),
      hi = f * 2 ** (1 / 6);
    const a = Math.max(1, Math.round((lo * n) / sr)),
      b = Math.min(n / 2 - 1, Math.max(a, Math.round((hi * n) / sr)));
    let s = 0;
    for (let k = a; k <= b; k++) s += P[k];
    return db(((s / (b - a + 1)) * (hi - lo) * n) / sr / fr);
  });
  const lu = (v) => -0.691 + db(v);
  const avg = (v) => v.reduce((s, q) => s + q, 0) / Math.max(1, v.length);
  const g1 = fl.filter((v) => lu(v) > -70);
  const g2 = g1.filter((v) => lu(v) > lu(avg(g1)) - 10);
  let peak = 0,
    clip = 0,
    sq = 0,
    run = 0;
  for (let i = 0; i < len; i++) {
    const v = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    if (v > peak) peak = v;
    sq += (L[i] ** 2 + R[i] ** 2) / 2;
    if (v >= 0.999) {
      run++;
      if (run === 3) clip++;
    } else run = 0;
  }
  return {
    band,
    peak: 20 * Math.log10(peak || 1e-9),
    lufs: lu(avg(g2)),
    crest: 20 * Math.log10((peak || 1e-9) / Math.sqrt(sq / len || 1e-18)),
    clip,
    corr: lr / Math.sqrt(ll * rr || 1),
    dur: len / sr,
  };
}

/** K-weighting curve on FR, computed once. */
export const KW = () => (KW.v ||= curve([hs(1682, 4), { t: 'HP', f: 38, g: 0, q: 0.5 }]));

// Rough average balance of finished pop and rock, in third-octave bands.
export const POP = interp([
  [20, -20],
  [31, -9],
  [40, -3],
  [50, 0],
  [63, 1.5],
  [80, 1.5],
  [100, 1],
  [125, 0],
  [160, -1],
  [200, -2],
  [250, -2.5],
  [315, -3],
  [400, -3.5],
  [500, -4],
  [630, -4.5],
  [800, -5.5],
  [1000, -6.5],
  [1250, -7.5],
  [1600, -8.5],
  [2000, -9.5],
  [2500, -10.5],
  [3150, -11.5],
  [4000, -12.5],
  [5000, -14],
  [6300, -15.5],
  [8000, -17],
  [10000, -19],
  [12500, -22],
  [16000, -28],
  [20000, -38],
]);
