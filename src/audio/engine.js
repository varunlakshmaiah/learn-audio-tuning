// Sound engine: one Web Audio graph shared by every screen.
// Path: source -> 6 fault filters -> comb delay mix -> 10 EQ filters -> preamp -> L/R delays -> loudness match -> meter + volume.
import { $, clamp, db, amp } from './util.js';
import { curve } from './filters.js';
import { analyse, KW } from './analysis.js';

export const A = { ctx: null, buf: {}, an: {}, src: null, kind: 'song', at: 0, t0: 0, cur: {}, vol: 0.35 };
export const TY = { PK: 'peaking', LS: 'lowshelf', HS: 'highshelf', LP: 'lowpass', HP: 'highpass' };
let booting = null;

export function ensure() {
  if (booting) {
    A.ctx.resume();
    return booting;
  }
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return Promise.reject(Error('This browser cannot play Web Audio.'));
  const x = (A.ctx = new C());
  const G = (v) => {
    const g = x.createGain();
    g.gain.value = v;
    return g;
  };
  const bq = () => {
    const b = x.createBiquadFilter();
    b.type = 'peaking';
    b.gain.value = 0;
    return b;
  };
  A.inp = G(1);
  A.inp.channelCount = 2;
  A.inp.channelCountMode = 'explicit';
  A.F = Array.from({ length: 6 }, bq);
  A.E = Array.from({ length: 10 }, bq);
  let p = A.inp;
  for (const b of A.F) {
    p.connect(b);
    p = b;
  }
  A.mix = G(1);
  A.dl = x.createDelay(0.05);
  A.dg = G(0);
  p.connect(A.mix);
  p.connect(A.dl);
  A.dl.connect(A.dg);
  A.dg.connect(A.mix);
  p = A.mix;
  for (const b of A.E) {
    p.connect(b);
    p = b;
  }
  A.pre = G(1);
  p.connect(A.pre);
  const sp = x.createChannelSplitter(2),
    mg = x.createChannelMerger(2);
  A.L = x.createDelay(0.05);
  A.R = x.createDelay(0.05);
  A.pre.connect(sp);
  sp.connect(A.L, 0);
  sp.connect(A.R, 1);
  A.L.connect(mg, 0, 0);
  A.R.connect(mg, 0, 1);
  A.mat = G(1);
  mg.connect(A.mat);
  A.meter = x.createAnalyser();
  A.meter.fftSize = 8192;
  A.meter.smoothingTimeConstant = 0.82;
  A.mat.connect(A.meter);
  A.out = G(A.vol ** 2);
  A.mat.connect(A.out);
  A.out.connect(x.destination);
  x.resume();
  return (booting = makeSong(x.sampleRate).then((b) => {
    A.buf.song = b;
    A.buf.pink = pink(x);
    A.an.song = analyse(b);
    A.an.pink = analyse(A.buf.pink);
    A.set(A.cur);
  }));
}

/** p: f = fault filters, e = EQ filters, pre dB, comb ms, l/r ms delay, match. */
A.set = (p) => {
  A.cur = p;
  if (!A.ctx || !A.F) return;
  const t = A.ctx.currentTime,
    go = (a, v) => a.setTargetAtTime(v, t, 0.012);
  const put = (slot, b) => {
    const on = b && b.on !== false,
      ty = TY[on ? b.t : 'PK'];
    if (slot.type !== ty) slot.type = ty;
    go(slot.frequency, on ? clamp(b.f, 10, A.ctx.sampleRate / 2 - 50) : 1000);
    go(slot.gain, on ? b.g : 0);
    go(slot.Q, !on ? 1 : b.t === 'LP' || b.t === 'HP' ? 20 * Math.log10(b.q) : b.q);
  };
  A.F.forEach((s, i) => put(s, p.f?.[i]));
  A.E.forEach((s, i) => put(s, p.e?.[i]));
  go(A.pre.gain, amp(p.pre || 0));
  A.dl.delayTime.setValueAtTime((p.comb || 0) / 1000, t);
  go(A.dg.gain, p.comb ? 1 : 0);
  go(A.mix.gain, p.comb ? 0.6 : 1);
  A.L.delayTime.setValueAtTime((p.l || 0) / 1000, t);
  A.R.delayTime.setValueAtTime((p.r || 0) / 1000, t);
  go(A.mat.gain, p.match ? amp(-(loudDelta([...(p.f || []), ...(p.e || [])]) + (p.pre || 0))) : 1);
};

/** Estimated loudness change in dB that these bands cause on the current source. */
export function loudDelta(bs) {
  const sp = (A.an[A.kind] || A.an.song)?.band;
  if (!sp || !bs.length) return 0;
  const c = curve(bs),
    k = KW();
  let a = 0,
    b = 0;
  sp.forEach((d, i) => {
    const w = 10 ** ((d + k[i]) / 10);
    a += w;
    b += w * 10 ** (c[i] / 10);
  });
  return clamp(db(b / a), -24, 24);
}

A.now = () => {
  const b = A.buf[A.kind];
  return b ? (A.src ? (A.at + A.ctx.currentTime - A.t0) % b.duration : A.at) : 0;
};
A.stop = () => {
  if (A.tone) A.toneOff();
  if (!A.src) return;
  A.at = A.now();
  A.src.onended = null;
  A.src.stop();
  A.src = null;
  ui();
};
A.play = async () => {
  $('msg').textContent = booting ? '' : 'Preparing the practice song\u2026';
  try {
    await ensure();
  } catch (e) {
    $('msg').textContent = e.message;
    return;
  }
  $('msg').textContent = '';
  if (A.tone) A.toneOff();
  if (A.src) return;
  const b = A.buf[A.kind];
  A.src = A.ctx.createBufferSource();
  A.src.buffer = b;
  A.src.loop = true;
  A.src.connect(A.inp);
  A.at %= b.duration;
  A.src.start(0, A.at);
  A.t0 = A.ctx.currentTime;
  ui();
};
A.use = (k) => {
  const was = !!A.src;
  A.stop();
  A.kind = k;
  A.at = 0;
  $('src').value = k;
  A.set(A.cur);
  if (was) A.play();
};
A.toneOn = async (f) => {
  await ensure();
  A.stop();
  A.set({});
  const o = A.ctx.createOscillator(),
    g = A.ctx.createGain();
  g.gain.value = 0;
  o.frequency.value = f;
  o.connect(g);
  g.connect(A.mat);
  o.start();
  g.gain.setTargetAtTime(0.22, A.ctx.currentTime, 0.03);
  A.tone = { o, g };
  ui();
};
A.toneOff = () => {
  const { o, g } = A.tone;
  g.gain.setTargetAtTime(0, A.ctx.currentTime, 0.02);
  o.stop(A.ctx.currentTime + 0.15);
  A.tone = null;
  ui();
};

export function ui() {
  $('play').textContent = A.src ? 'Stop' : 'Play';
  document.dispatchEvent(new Event('playstate'));
}

export function pink(x) {
  const n = x.sampleRate * 8,
    b = x.createBuffer(2, n, x.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    const a = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      a[0] = 0.99886 * a[0] + w * 0.0555179;
      a[1] = 0.99332 * a[1] + w * 0.0750759;
      a[2] = 0.969 * a[2] + w * 0.153852;
      a[3] = 0.8665 * a[3] + w * 0.3104856;
      a[4] = 0.55 * a[4] + w * 0.5329522;
      a[5] = -0.7616 * a[5] - w * 0.016898;
      d[i] = (a[0] + a[1] + a[2] + a[3] + a[4] + a[5] + a[6] + w * 0.5362) * 0.055;
      a[6] = w * 0.115926;
    }
  }
  return b;
}

/** An original eight-bar groove, synthesised note by note so nothing has to be downloaded. */
export async function makeSong(sr) {
  const bpm = 96,
    bt = 60 / bpm,
    bars = 8,
    len = bars * 4 * bt;
  const x = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, Math.ceil(len * sr), sr);
  const bus = x.createGain();
  bus.gain.value = 0.5;
  bus.connect(x.destination);
  const nb = x.createBuffer(1, sr, sr),
    nd = nb.getChannelData(0);
  let seed = 7;
  for (let i = 0; i < sr; i++) {
    seed = (seed * 16807) % 2147483647;
    nd[i] = seed / 1073741823 - 1;
  }
  const env = (t, a, peak, d) => {
    const g = x.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0008, t + a + d);
    return g;
  };
  const flt = (ty, f, q = 0.7, g = 0) => {
    const b = x.createBiquadFilter();
    b.type = ty;
    b.frequency.value = f;
    b.Q.value = q;
    b.gain.value = g;
    return b;
  };
  const pan = (p) => {
    const s = x.createStereoPanner ? x.createStereoPanner() : x.createGain();
    if (s.pan) s.pan.value = p;
    s.connect(bus);
    return s;
  };
  const P = { c: pan(0), l: pan(-0.45), r: pan(0.45) };
  const osc = (ty, f, t, d, out, det = 0) => {
    const o = x.createOscillator();
    o.type = ty;
    o.frequency.value = f;
    o.detune.value = det;
    o.connect(out);
    o.start(t);
    o.stop(Math.min(len, t + d));
    return o;
  };
  const noise = (t, d, out) => {
    const s = x.createBufferSource();
    s.buffer = nb;
    s.connect(out);
    s.start(t, (t * 0.37) % 0.5, d);
  };
  const roots = [55, 43.65, 65.41, 49];
  const ch = [
    [220, 261.6, 329.6],
    [174.6, 220, 261.6],
    [196, 261.6, 329.6],
    [196, 246.9, 293.7],
  ];
  const mel = [
    [659, 1.5],
    [587, 0.5],
    [523, 1],
    [440, 1],
    [523, 1.5],
    [440, 0.5],
    [392, 2],
    [659, 1],
    [784, 1],
    [659, 1],
    [587, 1],
    [587, 1.5],
    [494, 0.5],
    [440, 2],
  ];
  for (let b = 0; b < bars; b++) {
    const t = b * 4 * bt,
      r = roots[b % 4];
    // kick and click
    for (const k of [0, 1.5, 2, 3.5].slice(0, b % 2 ? 4 : 3)) {
      const g = env(t + k * bt, 0.002, 0.95, 0.32);
      g.connect(P.c);
      const o = osc('sine', 130, t + k * bt, 0.4, g);
      o.frequency.setValueAtTime(130, t + k * bt);
      o.frequency.exponentialRampToValueAtTime(48, t + k * bt + 0.09);
      const c = env(t + k * bt, 0.001, 0.16, 0.02),
        h = flt('highpass', 1800);
      h.connect(c);
      c.connect(P.c);
      noise(t + k * bt, 0.03, h);
    }
    // snare
    for (const s of [1, 3]) {
      const g = env(t + s * bt, 0.001, 0.42, 0.17),
        h = flt('bandpass', 2300, 0.5);
      h.connect(g);
      g.connect(P.c);
      noise(t + s * bt, 0.2, h);
      const g2 = env(t + s * bt, 0.001, 0.3, 0.1);
      g2.connect(P.c);
      osc('triangle', 196, t + s * bt, 0.14, g2);
    }
    // hats
    for (let i = 0; i < 8; i++) {
      const g = env(t + (i * bt) / 2, 0.001, i % 2 ? 0.2 : 0.13, i === 7 ? 0.22 : 0.055),
        h = flt('highpass', 7800);
      h.connect(g);
      g.connect(i % 2 ? P.r : P.l);
      noise(t + (i * bt) / 2, 0.24, h);
    }
    // bass
    for (const [k, d, m] of [
      [0, 1.3, 1],
      [1.5, 0.45, 1],
      [2, 0.9, 1],
      [3, 0.45, 1.5],
      [3.5, 0.45, 2],
    ]) {
      const g = env(t + k * bt, 0.008, 0.5, d * bt),
        f = flt('lowpass', 620, 1);
      f.connect(g);
      g.connect(P.c);
      osc('sawtooth', r * m, t + k * bt, d * bt + 0.1, f);
    }
    // pads
    ch[b % 4].forEach((f, i) => {
      for (const [p, d] of [
        [P.l, -7],
        [P.r, 7],
      ]) {
        const g = env(t + 0.01, 0.05, 0.085, 3.7 * bt),
          l = flt('lowpass', 2600);
        l.connect(g);
        g.connect(p);
        osc('sawtooth', f * (i ? 1 : 0.5), t + 0.01, 3.9 * bt, l, d);
      }
    });
  }
  // sung melody through vowel formants
  let t = 0;
  for (let rep = 0; rep < 2; rep++)
    for (const [f, d] of mel) {
      const L = d * bt,
        g = x.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.3, t + 0.05);
      g.gain.setValueAtTime(0.3, t + L * 0.75);
      g.gain.linearRampToValueAtTime(0, t + L * 0.97);
      g.connect(P.c);
      const s = x.createGain();
      s.gain.value = 0.5;
      for (const [c, q, a] of [
        [640, 2, 1],
        [1150, 4, 0.55],
        [2750, 5, 0.5],
        [3600, 5, 0.3],
      ]) {
        const b = flt('bandpass', c, q),
          v = x.createGain();
        v.gain.value = a;
        s.connect(b);
        b.connect(v);
        v.connect(g);
      }
      const o = osc('sawtooth', f / 2, t, L, s),
        vg = x.createGain();
      vg.gain.value = 4;
      osc('sine', 5.4, t, L, vg);
      vg.connect(o.frequency);
      const br = env(t, 0.004, 0.09, 0.07),
        h = flt('highpass', 5200);
      h.connect(br);
      br.connect(P.c);
      noise(t, 0.08, h);
      t += L;
    }
  const out = await x.startRendering();
  let m = 0;
  for (let c = 0; c < 2; c++) for (const v of out.getChannelData(c)) m = Math.max(m, Math.abs(v));
  for (let c = 0; c < 2; c++) {
    const d = out.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] *= 0.7 / m;
  }
  return out;
}
