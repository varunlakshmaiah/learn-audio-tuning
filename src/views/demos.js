import { A } from '../audio/engine.js';
import { FR, autopre, curve, hs, ls, pk } from '../audio/filters.js';
import { amp, clamp, db, el, hz, sgn, store } from '../audio/util.js';
import { Z, zoneOf } from '../audio/zones.js';
import { calcP } from '../ui/calculators.js';
import { btn, pick, slider } from '../ui/controls.js';
import { TN } from '../ui/eq-editor.js';
import { Graph } from '../ui/graph.js';
import { soloF } from '../ui/sound-map.js';

import { abBtn, note } from './learn.js';

export const DEMO = {
  tone(d) {
    const say = el('p', { style: 'min-height:3.2em' }),
      up = (f) => {
        const z = Z[zoneOf(f)];
        say.textContent = `${z.n}: ${z.feel.toLowerCase()}. ${z.is}`;
        if (A.tone) A.tone.o.frequency.setTargetAtTime(f, A.ctx.currentTime, 0.02);
      },
      s = slider('Frequency', 30, 16000, 1, 200, hz, up, 1),
      b = btn(
        'Play the tone',
        async () => {
          if (A.tone) A.toneOff();
          else await A.toneOn(s.get());
          b.textContent = A.tone ? 'Stop the tone' : 'Play the tone';
        },
        'pri',
      );
    d.append(
      s,
      b,
      say,
      note(
        'Start quietly. Slide slowly upward and notice where it stops feeling like bass, and where it starts to hiss.',
      ),
    );
    up(200);
  },
  zones(d) {
    const inf = el('p', { style: 'min-height:4.6em' }),
      r = el('div', { className: 'row' });
    pick(r, [[-1, 'Whole song'], ...Z.map((z, i) => [i, z.n])], -1, (i) => {
      A.set(i < 0 ? {} : { f: soloF(i), match: i !== 0 && i !== 7 });
      A.play();
      inf.textContent =
        i < 0
          ? 'Everything together. Try to still pick out the zone you just heard.'
          : `${hz(Z[i].lo)} to ${hz(Z[i].hi)}. ${Z[i].is} Too much: ${Z[i].much}`;
    });
    d.append(r, inf, note('Go back and forth between one zone and the whole song three times each.'));
  },
  decibel(d) {
    const o = el('p'),
      s = slider(
        'Change',
        -20,
        6,
        1,
        0,
        (v) => sgn(v) + ' dB',
        (v) => {
          A.set({ pre: v });
          o.textContent = `Power \u00d7 ${(10 ** (v / 10)).toFixed(2)}, signal \u00d7 ${amp(v).toFixed(2)}.`;
        },
      );
    o.textContent = 'Power \u00d7 1.00, signal \u00d7 1.00.';
    d.append(
      btn('Play the song', () => A.play(), 'pri'),
      s,
      o,
      note('Close your eyes and ask when you first notice a change. For most people it is around 1 to 2 dB.'),
    );
  },
  filter(d) {
    const b = pk(200, 8, 1),
      g = () => gr.set([{ y: curve([b]), c: 'var(--hot)', w: 3 }]),
      r = el('div', { className: 'row' }),
      up = () => {
        A.set({ e: [b], pre: autopre([b]) });
        g();
      };
    pick(r, Object.entries(TN), 'PK', (k) => {
      b.t = k;
      up();
      A.play();
    });
    const box = el('div');
    d.append(r, box);
    const gr = Graph(box, { h: 220, live: 1 });
    d.append(
      slider(
        'Frequency',
        30,
        12000,
        1,
        200,
        hz,
        (v) => {
          b.f = v;
          up();
        },
        1,
      ),
      slider(
        'Gain',
        -15,
        15,
        1,
        8,
        (v) => sgn(v) + ' dB',
        (v) => {
          b.g = v;
          up();
        },
      ),
      note(
        'Pass filters ignore gain, because they only remove. Notice how a shelf keeps its change all the way to the edge.',
      ),
    );
    up();
  },
  q(d) {
    const b = pk(1000, 10, 1),
      box = el('div'),
      up = () => {
        A.set({ e: [b], pre: -8 });
        gr.set([{ y: curve([b]), c: 'var(--hot)', w: 3 }]);
      };
    d.append(
      btn('Play the song', () => A.play(), 'pri'),
      box,
    );
    const gr = Graph(box, { h: 220, live: 1 });
    d.append(
      slider(
        'Q',
        0.3,
        8,
        0.05,
        1,
        (v) => v.toFixed(1),
        (v) => {
          b.q = v;
          up();
        },
        1,
      ),
      slider(
        'Frequency',
        80,
        8000,
        1,
        1000,
        hz,
        (v) => {
          b.f = v;
          up();
        },
        1,
      ),
      note('Set Q to 8 and sweep the frequency slowly. That whistling ring is why narrow boosts are avoided.'),
    );
    up();
  },
  preamp(d) {
    const b = ls(120, 0);
    let pre = 0;
    const o = el('p', { role: 'status', style: 'font-weight:650' }),
      up = () => {
        A.set({ e: [b], pre });
        const p = (A.an[A.kind]?.peak ?? -3) + Math.max(0, b.g) + pre;
        o.textContent =
          p > 0
            ? `Estimated peak ${sgn(p)} dB over the ceiling. A real player would clip.`
            : `Estimated peak ${sgn(p)} dB. Safe.`;
        o.style.color = p > 0 ? 'var(--hott)' : 'var(--ok)';
      };
    d.append(
      btn('Play the song', () => A.play().then(up), 'pri'),
      slider(
        'Bass boost',
        0,
        12,
        1,
        0,
        (v) => sgn(v) + ' dB',
        (v) => {
          b.g = v;
          up();
        },
      ),
      slider(
        'Preamp',
        -12,
        0,
        1,
        0,
        (v) => sgn(v) + ' dB',
        (v) => {
          pre = v;
          up();
        },
      ),
      o,
      note('Boost the bass by 8, then find the smallest preamp cut that makes it safe.'),
    );
    up();
  },
  ab(d) {
    const e = [ls(100, 3), hs(8000, 3)];
    let m = 0,
      on = 1;
    const set = () => A.set(on ? { e, pre: m ? 0 : 3, match: m } : {});
    d.append(
      abBtn(
        'Original',
        'With EQ',
        () => {
          on = 0;
          set();
        },
        () => {
          on = 1;
          set();
        },
      ),
    );
    const l = el('label', { className: 'row', style: 'min-height:44px' }),
      c = el('input', {
        type: 'checkbox',
        style: 'width:22px;height:22px;accent-color:var(--hot)',
      });
    c.onchange = () => {
      m = c.checked;
      set();
    };
    l.append(c, 'Match loudness');
    d.append(
      l,
      note(
        'First compare without matching. The EQ version seems better. Tick the box and compare again. Now you hear only the tone change.',
      ),
    );
    set();
  },
  graph(d) {
    let t,
      ok = 0,
      n = 0;
    const box = el('div'),
      m = el('p', { role: 'status', style: 'min-height:3.2em' }),
      ask = () => {
        t = [40, 60, 100, 150, 250, 400, 700, 1000, 2000, 3000, 5000, 8000, 12000][(Math.random() * 13) | 0];
        m.textContent = `Tap where ${hz(t)} is.`;
      };
    d.append(m, box);
    const g = Graph(box, { h: 200, nolab: 1 });
    g.set([]);
    g.svg.style.cursor = 'crosshair';
    g.svg.addEventListener('click', (ev) => {
      const f = g.f(ev.clientX - g.svg.getBoundingClientRect().left),
        o = Math.abs(Math.log2(f / t));
      n++;
      if (o < 0.34) ok++;
      const was = t;
      ask();
      m.textContent = `${o < 0.34 ? 'Good' : 'Missed'}: you tapped ${hz(f)}, it wanted ${hz(was)}. ${ok} of ${n}. Now tap ${hz(t)}.`;
    });
    d.append(note('The thicker lines are 100 Hz, 1 kHz and 10 kHz. Count the lines from there.'));
    ask();
  },
  mic(d) {
    const box = el('div'),
      truth = curve([pk(70, 8, 1), pk(3000, -4, 1), hs(9000, -3)]),
      spots = Array.from({ length: 9 }, (_, k) =>
        FR.map((f, i) => {
          const ms = 1.1 + k * 0.23;
          return (
            db(1 + 0.62 + 2 * Math.sqrt(0.62) * Math.cos((2 * Math.PI * f * ms) / 1000)) * clamp((f - 90) / 300, 0, 1) -
            1 * clamp((f - 90) / 300, 0, 1) +
            truth[i]
          );
        }),
      );
    d.append(box);
    const g = Graph(box, { h: 240 }),
      up = (n) =>
        g.set([
          {
            y: truth,
            c: 'var(--link)',
            dash: '6 5',
            n: 'What is really there',
          },
          {
            y: FR.map((_, i) => db(spots.slice(0, n).reduce((s, y) => s + 10 ** (y[i] / 10), 0) / n)),
            c: 'var(--hot)',
            tc: 'var(--hott)',
            n: 'What you measure',
          },
        ]);
    d.append(
      slider('Microphone positions averaged', 1, 9, 1, 1, (v) => v, up),
      note(
        'This is a simulation. With one position the wiggles hide the truth. By six or more, the real shape appears.',
      ),
    );
    up(1);
  },
  target(d) {
    const T = {
        flat: [],
        room: [ls(110, 4), hs(6000, -2)],
        car: [ls(110, 7.5), hs(5000, -3)],
      },
      box = el('div'),
      r = el('div', { className: 'row' });
    d.append(r, box);
    const g = Graph(box, { h: 220, live: 1, range: 12 }),
      up = (k) => {
        A.set({ e: T[k], pre: 0, match: 1 });
        g.set([
          {
            y: T[k].length ? curve(T[k]) : FR.map(() => 0),
            c: 'var(--hot)',
            w: 3,
          },
        ]);
      };
    pick(
      r,
      [
        ['flat', 'Flat'],
        ['room', 'Home speakers'],
        ['car', 'Car'],
      ],
      'flat',
      (k) => {
        up(k);
        A.play();
      },
    );
    d.append(
      note(
        'Loudness is matched. On headphones the car target sounds bass heavy, because there is no road noise to hide it.',
      ),
    );
    up('flat');
  },
  comb(d) {
    let ms = 1.1,
      fix = 0;
    const box = el('div'),
      o = el('p'),
      up = () => {
        const e = fix ? [pk(500 / ms, 12, 4)] : [];
        A.set({ comb: ms, e, pre: fix ? -6 : 0 });
        o.textContent = `First dip at about ${hz(500 / ms)}, from ${(ms * 34.3).toFixed(0)} cm of extra distance.`;
        const c = curve(e);
        g.set([
          {
            y: FR.map((f, i) => db((2 + 2 * Math.cos((2 * Math.PI * f * ms) / 1000)) / 4) + c[i]),
            c: 'var(--hot)',
            w: 2.4,
          },
        ]);
      };
    d.append(
      btn('Play the song', () => A.play(), 'pri'),
      box,
    );
    const g = Graph(box, { h: 230, live: 1, range: 24 }),
      b = btn('Try to fix it with a 12 dB boost', () => {
        fix = !fix;
        b.textContent = fix ? 'Remove the boost' : 'Try to fix it with a 12 dB boost';
        up();
      });
    d.append(
      slider(
        'Delay between the two arrivals',
        0.2,
        5,
        0.1,
        1.1,
        (v) => v.toFixed(1) + ' ms',
        (v) => {
          ms = v;
          up();
        },
      ),
      o,
      b,
      note('The hole stays, and everything beside it jumps up. Pink noise in the player makes this very clear.'),
    );
    up();
  },
  align(d) {
    let L = 80,
      R = 130,
      on = 0;
    const o = el('p', { style: 'min-height:3.2em' }),
      up = () => {
        const df = Math.abs(R - L) / 34.3,
          near = L < R ? 'left' : 'right',
          far = Math.max(L, R);
        A.set({ l: on ? far / 34.3 : L / 34.3, r: on ? far / 34.3 : R / 34.3 });
        o.textContent =
          L === R
            ? 'Both arrive together.'
            : `${near === 'left' ? 'Left' : 'Right'} arrives ${df.toFixed(2)} ms early. Delay the ${near} by ${df.toFixed(2)} ms.` +
              (on ? ' Correction is on.' : '');
      },
      b = btn(
        'Turn alignment on',
        () => {
          on = !on;
          b.textContent = on ? 'Turn alignment off' : 'Turn alignment on';
          up();
          A.play();
        },
        'pri',
      );
    d.append(
      b,
      slider(
        'Distance to left speaker',
        40,
        200,
        5,
        80,
        (v) => v + ' cm',
        (v) => {
          L = v;
          up();
        },
      ),
      slider(
        'Distance to right speaker',
        40,
        200,
        5,
        130,
        (v) => v + ' cm',
        (v) => {
          R = v;
          up();
        },
      ),
      o,
      note('You need headphones or stereo speakers. Listen to where the melody sits: to one side, then centred.'),
    );
    up();
  },
  power(d) {
    calcP(d);
  },
  flow(d) {
    const S = [
        ['Listen first', 'Play three songs you know. Write down two things that bother you, in plain words.'],
        ['Turn everything off', 'EQ, loudness, bass boost, sound effects. Fix the volume.'],
        ['Measure', 'Left and right separately, several positions, then average.'],
        ['Choose a target', 'Car, room or earphones.'],
        ['Cut the biggest hill', 'One filter. Usually bass, between 60 and 250 Hz.'],
        ['Then the next biggest', 'Three to six filters are usually enough.'],
        ['Add gentle lifts', 'Wide, 3 dB at most. Leave deep narrow dips alone.'],
        ['Set the preamp', 'Minus the highest point of the curve.'],
        ['Compare fairly', 'Same loudness, back and forth, three songs.'],
        ['Measure again', 'Check that it did what you planned. Save the version.'],
      ],
      done = store.get('flow', {});
    S.forEach(([a, b], i) => {
      const c = el('input', {
        type: 'checkbox',
        id: 'fl' + i,
        checked: !!done[i],
        style: 'width:22px;height:22px;flex:none;accent-color:var(--hot)',
      });
      c.onchange = () => {
        done[i] = c.checked;
        store.set('flow', done);
      };
      d.append(
        el(
          'label',
          {
            htmlFor: 'fl' + i,
            style: 'display:flex;gap:12px;padding:9px 0;cursor:pointer',
          },
          c,
          el('span', {}, el('strong', { textContent: a + '. ' }), b),
        ),
      );
    });
    d.append(note('Use this list on your next real job. The ticks are remembered in this browser.'));
  },
};
