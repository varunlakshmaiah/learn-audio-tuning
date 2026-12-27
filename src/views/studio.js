import exampleCar from '../content/example-car.json';
import { POP, analyse } from '../audio/analysis.js';
import { A, ensure } from '../audio/engine.js';
import { FR, N, autopre, curve, hs, interp, ls, mean, pk, smooth } from '../audio/filters.js';
import { $, clamp, db, el, hz, sgn, store } from '../audio/util.js';
import { Z, zoneOf } from '../audio/zones.js';

import { go } from '../router.js';
import { enter } from '../enter.js';
import { btn, pick } from '../ui/controls.js';
import { Ed, TN } from '../ui/eq-editor.js';
import { soloF } from '../ui/sound-map.js';
import { E } from './ear.js';

/* ---------- studio ---------- */
export const EXAMPLE = interp(exampleCar),
  TG = {
    car: [
      'Car',
      [
        [20, -6],
        [35, 1],
        [50, 8],
        [80, 8],
        [120, 4],
        [180, 0.3],
        [1000, 0],
        [2500, 0.5],
        [5000, 0],
        [10000, -1.5],
        [18000, -3],
      ],
    ],
    room: [
      'Home speakers',
      [
        [20, 0],
        [35, 4],
        [80, 4],
        [200, 1.5],
        [1000, 0],
        [5000, -1.5],
        [18000, -4],
      ],
    ],
    flat: [
      'Flat',
      [
        [20, 0],
        [20000, 0],
      ],
    ],
  };
export const PRE = {
    '': 'Choose\u2026',
    ref: 'Example car correction',
    warm: 'Warm and soft',
    clear: 'Clear voice',
    small: 'Small speaker rescue',
    late: 'Late-night quiet',
  },
  PB = {
    ref: [ls(240, -6), pk(157, -4, 3), pk(8150, -3.5, 1.2), pk(2340, -3.5, 3)],
    warm: [ls(150, 2.5), hs(5000, -2.5)],
    clear: [pk(250, -3, 1), pk(3000, 2, 1)],
    small: [{ t: 'HP', f: 70, g: 0, q: 0.7 }, pk(120, 3, 1), pk(300, -2, 1)],
    late: [ls(100, 4), hs(9000, 2)],
  };
export const S = {
  mode: store.get('smode', 'song'),
  on: true,
  t: store.get('tgt', 'car'),
  meas: EXAMPLE,
  mn: 'Example car sweep. Made up for practice, not a real measurement.',
};
export let sed;
export const zero = (y, a, b) => {
    const m = mean(y, a, b);
    return y.map((v) => v - m);
  },
  songY = () => {
    const a = A.an[A.kind === 'pink' ? 'song' : A.kind] || A.an.song;
    return a ? zero(smooth(a.band, 1), 200, 5000) : null;
  },
  popY = zero(POP, 200, 5000);
export const played = () => ({
  e: S.on ? sed.b : [],
  pre: S.on ? autopre(sed.b) : 0,
  match: $('match').checked,
});
export function studio() {
  if (!sed) {
    sed = Ed($('sed'), {
      h: 360,
      range: S.mode === 'meas' ? 24 : 18,
      bands: store.get('eq', []),
      lines: (e) => {
        if (S.mode === 'meas') {
          const T = interp(TG[S.t][1]);
          return [
            { y: S.meas, c: 'var(--link)', w: 1.6, n: 'Measured' },
            { y: T, c: 'var(--mute)', dash: '5 5', w: 1.6, n: 'Target' },
            {
              y: zero(
                S.meas.map((v, i) => v + e.sum[i]),
                800,
                10000,
              ),
              c: 'var(--ink)',
              w: 3,
              n: 'After EQ',
            },
            { y: e.sum, c: 'var(--hot)', tc: 'var(--hott)', w: 2, n: 'EQ' },
          ];
        }
        const y = songY();
        return [
          ...(y
            ? [
                {
                  y: y.map((v, i) => v - popY[i] + e.sum[i]),
                  c: 'var(--ink)',
                  w: 1.8,
                  n: 'Song compared with a typical mix',
                },
              ]
            : []),
          { y: e.sum, c: 'var(--hot)', tc: 'var(--hott)', w: 3, n: 'EQ' },
        ];
      },
      change: () => {
        store.set('eq', sed.b);
        A.set(played());
        coach();
        text();
      },
    });
  }
  A.set(played());
  sui();
  report();
  coach();
  text();
  sed.paint();
}
export function sui() {
  pick(
    $('smode'),
    [
      ['song', 'By ear, with a song'],
      ['meas', 'From a measurement'],
    ],
    S.mode,
    (k) => {
      S.mode = k;
      store.set('smode', k);
      $('sed').replaceChildren();
      sed = null;
      studio();
    },
  );
  $('songbox').hidden = S.mode !== 'song';
  $('measbox').hidden = S.mode !== 'meas';
  $('mname').textContent = S.mn;
  $('sab').textContent = S.on ? 'EQ is on' : 'EQ is off';
  $('sab').className = S.on ? 'on' : '';
  $('sab').setAttribute('aria-pressed', S.on);
}
$('sab').onclick = () => {
  S.on = !S.on;
  A.set(played());
  sui();
};
$('match').onchange = () => A.set(played());
$('tsel').append(
  ...Object.entries(TG).map(([k, v]) => el('option', { value: k, textContent: v[0], selected: k === S.t })),
);
$('tsel').onchange = () => {
  S.t = $('tsel').value;
  store.set('tgt', S.t);
  sed.paint();
  coach();
};
$('preset').append(...Object.entries(PRE).map(([k, v]) => el('option', { value: k, textContent: v })));
$('preset').onchange = () => {
  const k = $('preset').value;
  if (k) sed.load(PB[k]);
  $('preset').value = '';
};
/* the coach finds the single most useful next move */
export let CAND;
export function nextMove() {
  const m = S.mode === 'meas',
    y = m ? S.meas : songY();
  if (!y) return null;
  let r = y.map((v, i) => v + sed.sum[i]);
  const T = m ? interp(TG[S.t][1]) : popY;
  r = smooth(
    r.map((v, i) => v - T[i]),
    m ? 0.35 : 0.8,
  );
  const lo = m ? 38 : 45,
    hi = m ? 13000 : 12000,
    ok = FR.map((f) => f >= lo && f <= hi),
    skip = [];
  r = zero(r, m ? 800 : 200, m ? 10000 : 5000);
  /* deep, narrow dips are probably cancellation: note them and leave them out */
  if (m)
    for (let i = 1; i < N - 1; i++)
      if (ok[i] && r[i] < -5 && r[i] <= r[i - 1] && r[i] < r[i + 1]) {
        let a = i,
          b = i;
        while (a > 0 && r[a - 1] < r[i] / 2) a--;
        while (b < N - 1 && r[b + 1] < r[i] / 2) b++;
        if (Math.log2(FR[b] / FR[a]) < 1.2) {
          skip.push({ f: FR[i], d: r[i] });
          for (let k = a; k <= b; k++) ok[k] = false;
        }
      }
  /* try many filters, keep the one that removes the most error */
  CAND ||= [
    ...[90, 130, 180, 240, 320].map((f) => ls(f, -6)),
    ...[4000, 6000, 8500].map((f) => hs(f, -6)),
    ...Array.from({ length: 27 }, (_, i) => 45 * 2 ** (i * 0.3)).flatMap((f) =>
      [0.5, 0.8, 1.2, 2, 3].map((q) => pk(Math.round(f < 200 ? f : f / 10) * (f < 200 ? 1 : 10), -6, q)),
    ),
  ].map((b) => ({ b, u: curve([b]).map((v) => v / -6) }));
  const err = (v) => {
      let s = 0,
        q = 0,
        n = 0;
      for (let i = 0; i < N; i++)
        if (ok[i]) {
          s += v[i];
          q += v[i] ** 2;
          n++;
        }
      return Math.sqrt(Math.max(0, q / n - (s / n) ** 2));
    },
    e0 = err(r);
  let best = null;
  for (const { b, u } of CAND) {
    let su = 0,
      sr = 0,
      n = 0,
      uu = 0,
      ru = 0;
    for (let i = 0; i < N; i++)
      if (ok[i]) {
        su += u[i];
        sr += r[i];
        uu += u[i] ** 2;
        ru += u[i] * r[i];
        n++;
      }
    let g = -(ru / n - (su * sr) / n / n) / (uu / n - (su / n) ** 2);
    g = Math.round(clamp(g * (m ? 1 : 0.6), m ? -12 : -4, 3) * 2) / 2;
    if (Math.abs(g) < 1) continue;
    const near = FR.reduce((k, f, i) => (Math.abs(f - b.f) < Math.abs(FR[k] - b.f) ? i : k), 0);
    if (g > 0 && (sed.sum[near] > 2 || (b.t !== 'PK' && b.t !== 'HS'))) continue;
    const c = curve([{ ...b, g }]),
      gain = (e0 - err(r.map((v, i) => v + c[i]))) * (g > 0 ? 0.6 : 1);
    if (!best || gain > best.k) best = { k: gain, b: { ...b, g } };
  }
  return best && best.k > (m ? 0.12 : 0.25) && e0 > (m ? 1.2 : 2)
    ? { skip, gain: -best.b.g, b: best.b }
    : { skip, done: 1 };
}
export function coach() {
  const c = $('coach'),
    mv = nextMove();
  c.replaceChildren(el('h3', { textContent: 'Coach' }));
  if (!mv) {
    c.append(el('p', { textContent: 'Press Play once and I will analyse the song.' }));
    return;
  }
  const m = S.mode === 'meas';
  if (mv.done || sed.b.length >= 10)
    c.append(
      el('p', {
        textContent:
          sed.b.length >= 10
            ? 'All ten filters are used. Remove the smallest one before adding more.'
            : m
              ? 'No big, safe corrections are left. Set the loudness, listen, and trust your ears from here.'
              : 'The balance is close to a typical finished mix. There is nothing you need to fix, so use this song for practice.',
      }),
    );
  else {
    const b = mv.b,
      z = Z[zoneOf(b.t === 'LS' ? b.f * 0.6 : b.f)],
      up = mv.gain > 0;
    c.append(
      el(
        'p',
        {},
        el('strong', { textContent: `Look at ${z.n.toLowerCase()} next. ` }),
        `There is too ${up ? 'much' : 'little'} there compared with ${m ? 'your target' : 'a typical mix'}. ${up ? z.much : z.little} Guess the fix yourself first, then compare with mine.`,
      ),
      el(
        'p',
        { className: 'row', style: 'margin:0' },
        btn(
          'Show and apply my move',
          () => {
            const t = `${TN[b.t]}, ${hz(b.f)}, ${sgn(b.g)} dB${b.t === 'PK' ? ', Q ' + b.q : ''}`;
            sed.add(b);
            c.prepend(
              el(
                'p',
                { role: 'status' },
                el('strong', { textContent: 'Applied: ' + t + '. ' }),
                up
                  ? 'I cut, because lowering what is too loud is safer than raising the rest.'
                  : 'I kept the boost small and wide.',
              ),
            );
          },
          'pri',
        ),
        btn('Hear this zone alone', () => {
          A.set({ f: soloF(Z.indexOf(z)), match: 1 });
          A.play();
          setTimeout(() => A.set(played()), 5000);
        }),
        btn('Practise this zone', () => {
          E.focus = Z.indexOf(z);
          E.mode = 'zone';
          go('ear');
        }),
      ),
    );
  }
  for (const s of mv.skip)
    c.append(
      el(
        'p',
        { style: 'margin:12px 0 0' },
        `Leave the ${Math.abs(s.d).toFixed(0)} dB dip near ${hz(s.f)}. It is deep and narrow, which usually means cancellation, and a boost would not fill it.`,
      ),
    );
  if (!m)
    c.append(
      el(
        'p',
        { className: 'mute', style: 'margin:12px 0 0' },
        'A song can differ from typical on purpose. Judge your system by several songs, never by one.',
      ),
    );
}
export function report() {
  const R = $('report'),
    a = A.an[A.kind === 'pink' ? 'song' : A.kind];
  if (!a) {
    R.replaceChildren();
    return;
  }
  const y = songY(),
    dv = Z.map((z) =>
      mean(
        y.map((v, i) => v - popY[i]),
        z.lo,
        z.hi,
      ),
    ),
    T = [];
  const hi = dv.reduce((b, v, i) => (i > 0 && i < 7 && v > dv[b] ? i : b), 1),
    lo = dv.reduce((b, v, i) => (i > 0 && i < 7 && v < dv[b] ? i : b), 1);
  T.push(
    [
      `Hear what stands out: ${Z[hi].n.toLowerCase()}`,
      `This song has the most extra energy here, ${sgn(dv[hi])} dB compared with a typical mix. Cut it by 4 dB, switch the EQ on and off, and describe the change in one word.`,
      () => sed.load([pk(Z[hi].c, -4, 1)]),
    ],
    [
      `Bring back what is missing: ${Z[lo].n.toLowerCase()}`,
      `This is the quietest zone here, ${sgn(dv[lo])} dB. Lift it by 3 dB and decide whether the song improves or only sounds different.`,
      () => sed.load([pk(Z[lo].c, 3, 0.8)]),
    ],
    [
      'Follow the voice',
      'Put a narrow 8 dB boost at 500 Hz, then drag it slowly to 3 kHz. Notice where the singer jumps forward, then where it turns harsh.',
      () => sed.load([pk(500, 8, 2)]),
    ],
    [
      'Find the kick drum',
      'Hear only the bass zone and count the kicks. Then play the full song and keep hearing them.',
      () => {
        sed.load([]);
        A.set({ f: soloF(1), match: 1 });
        A.play();
      },
    ],
  );
  const F = [
    [a.lufs.toFixed(1) + ' LUFS', 'average loudness, estimated. Streaming is often near \u221214'],
    [a.peak.toFixed(1) + ' dBFS', a.clip ? `highest peak, with ${a.clip} clipped moments` : 'highest peak'],
    [
      a.crest.toFixed(0) + ' dB',
      a.crest < 9
        ? 'peak to average: heavily compressed'
        : a.crest < 14
          ? 'peak to average: normal punch'
          : 'peak to average: very dynamic',
    ],
    [
      a.corr > 0.9 ? 'Narrow' : a.corr > 0.5 ? 'Normal' : 'Wide',
      `stereo width (left and right ${Math.round(a.corr * 100)}% alike)`,
    ],
  ];
  R.replaceChildren(
    el(
      'div',
      { className: 'figs' },
      ...F.map(([x, t]) => el('div', {}, el('b', { textContent: x }), el('small', { textContent: t }))),
    ),
    el('h3', { textContent: 'Practice made from this song' }),
    ...T.map(([h, t, f]) =>
      el(
        'div',
        { className: 'task' },
        el('strong', { textContent: h }),
        el('p', { textContent: t }),
        btn('Set it up', () => {
          S.on = true;
          sui();
          f();
          A.play();
          $('sed').scrollIntoView({ block: 'center' });
        }),
      ),
    ),
  );
}
export async function loadSong(f) {
  if (!f) return;
  const n = $('fname');
  n.textContent = `Reading ${f.name}\u2026`;
  try {
    if (f.size > 120e6) throw Error('That file is over 120 MB. Try an MP3 or a shorter file.');
    await ensure();
    const ab = await f.arrayBuffer();
    const b = await new Promise((r, j) => {
      const p = A.ctx.decodeAudioData(ab, r, j);
      p?.catch?.(j);
    }).catch(() => {
      throw Error('This browser could not read that file. MP3, WAV and M4A usually work.');
    });
    n.textContent = 'Analysing\u2026';
    await new Promise((r) => setTimeout(r, 30));
    A.stop();
    A.buf.mine = b;
    A.an.mine = analyse(b);
    $('src').querySelector('[value=mine]').disabled = false;
    A.use('mine');
    n.textContent = `${f.name}, ${Math.floor(b.duration / 60)}:${String(Math.floor(b.duration % 60)).padStart(2, '0')}`;
    report();
    coach();
    sed.paint();
  } catch (e) {
    n.textContent = e.message;
  }
}
$('file').onchange = (e) => {
  loadSong(e.target.files[0]);
  e.target.value = '';
};
export const dr = $('drop');
dr.ondragover = (e) => {
  e.preventDefault();
  dr.classList.add('over');
};
dr.ondragleave = () => dr.classList.remove('over');
dr.ondrop = (e) => {
  e.preventDefault();
  dr.classList.remove('over');
  loadSong(e.dataTransfer.files[0]);
};
$('mfile').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const p = [];
  for (const l of (await f.text()).split(/\r?\n/)) {
    const m = /^\s*(\d[\d.]*)[\s,;]+(-?[\d.]+)/.exec(l);
    if (m && +m[1] >= 15 && +m[1] <= 22000 && isFinite(+m[2])) p.push([+m[1], +m[2]]);
  }
  if (p.length < 20) {
    $('mname').textContent =
      'I could not find frequency and dB columns. In REW use File, Export, Export measurement as text.';
    return;
  }
  let j = 0;
  const y = FR.map((c) => {
    const a = c * 2 ** (-1 / 6),
      b = c * 2 ** (1 / 6);
    while (j < p.length - 1 && p[j][0] < a) j++;
    let s = 0,
      n = 0;
    for (let i = j; i < p.length && p[i][0] <= b; i++) {
      s += 10 ** (p[i][1] / 10);
      n++;
    }
    return n ? db(s / n) : null;
  });
  if (y.includes(null)) {
    const q = interp(p);
    y.forEach((v, i) => {
      if (v === null) y[i] = q[i];
    });
  }
  S.meas = zero(y, 800, 10000);
  S.mn = `${f.name}: ${p.length.toLocaleString()} points, smoothed to a third of an octave.`;
  $('mname').textContent = S.mn;
  sed.paint();
  coach();
};
$('mexample').onclick = () => {
  S.meas = EXAMPLE;
  S.mn = 'Example car sweep. Made up for practice, not a real measurement.';
  $('mname').textContent = S.mn;
  sed.paint();
  coach();
};
/* import and export */
export const live = () => sed.b.filter((b) => b.on !== false),
  pre = () => autopre(live()) - 0.049;
export const apo = () =>
  `Preamp: ${pstr()} dB\n` +
  live()
    .map(
      (b, i) =>
        `Filter ${i + 1}: ON ${{ PK: 'PK', LS: 'LSC', HS: 'HSC', HP: 'HPQ', LP: 'LPQ' }[b.t]} Fc ${b.f} Hz${b.t === 'HP' || b.t === 'LP' ? '' : ` Gain ${b.g.toFixed(1)} dB`} Q ${(b.t === 'LS' || b.t === 'HS' ? 0.71 : b.q).toFixed(2)}`,
    )
    .join('\n') +
  '\n';
export const pstr = () => (autopre(live()) > -0.05 ? '0.0' : pre().toFixed(1));
export function text() {
  $('apo').value = apo();
}
export function xml() {
  const b = live();
  if (b.length > 9) throw Error('The XML holds 9 filters. Remove one first.');
  if (b.some((x) => x.t === 'HP' || x.t === 'LP'))
    throw Error('Replace pass filters with a shelf first. Their FiiO code is not confirmed.');
  if (b.some((x) => Math.abs(x.g) > 12)) throw Error('FiiO allows 12 dB at most per filter.');
  const c = [...b];
  while (c.length < 10) c.push(pk(c.length === 9 ? 16000 : 1000, 0, 1));
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<FiiO_DSP model="RETRO NANO" version="0.0.1">\n  <module name="EQ">\n    <eqGroup>\n      <param name="masterGain">${pstr()}</param>\n      <eqList>\n` +
    c
      .map(
        (x, i) =>
          `        <eq index="${i}">\n          <param name="type">${{ PK: 0, LS: 1, HS: 2 }[x.t]}</param>\n          <param name="freq">${x.f}</param>\n          <param name="gain">${x.g.toFixed(1)}</param>\n          <param name="q">${(x.t === 'PK' ? x.q : 0.7).toFixed(2)}</param>\n        </eq>\n`,
      )
      .join('') +
    `      </eqList>\n    </eqGroup>\n  </module>\n  <styleName>My tuning</styleName>\n  <description>Made with Learn audio tuning</description>\n</FiiO_DSP>\n`
  );
}
export const io = async (f) => {
  try {
    $('iomsg').textContent = (await f()) || '';
  } catch (e) {
    $('iomsg').textContent = e?.message || 'That did not work here. Select the text and copy it by hand.';
  }
};
$('apoload').onclick = () =>
  io(() => {
    const b = [];
    for (const m of $('apo').value.matchAll(
      /ON\s+(PK|PEQ|LSC?|LSQ|HSC?|HSQ|HPQ?|LPQ?)\s+Fc\s+([\d.]+)\s*Hz(?:\s+Gain\s+([-+\d.]+)\s*dB)?(?:\s+Q\s+([\d.]+))?/gi,
    )) {
      const k = m[1].toUpperCase(),
        t = k[0] === 'P' ? 'PK' : k.slice(0, 2);
      b.push({
        t,
        f: clamp(+m[2], 20, 20000),
        g: clamp(+(m[3] || 0), -18, 18),
        q: clamp(+(m[4] || 0.71), 0.3, 8),
      });
    }
    if (!b.length)
      throw Error('No filters found. Each line should look like: Filter 1: ON PK Fc 100 Hz Gain -3.0 dB Q 1.00');
    sed.load(b);
    return `${Math.min(10, b.length)} filters loaded.`;
  });
$('apocopy').onclick = () =>
  io(async () => {
    await navigator.clipboard.writeText(apo());
    return 'Copied.';
  });
$('xmlcopy').onclick = () =>
  io(async () => {
    const x = xml();
    await navigator.clipboard.writeText(x);
    return 'XML copied.';
  });
export const download = (name, data) => {
  const u = URL.createObjectURL(new Blob([data], { type: 'text/plain' })),
    l = el('a', { href: u, download: name });
  document.body.append(l);
  l.click();
  l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
  return 'Saved.';
};
$('aposave').onclick = () => io(() => download('my-tuning-peq.txt', apo()));
$('xmlsave').onclick = () => io(() => download('my-tuning-fiio.xml', xml()));
enter.studio = studio;
