import { drawPaper, logX } from '../ui/log-paper.js';
import { A } from '../audio/engine.js';
import { autopre, curve, pk, rms } from '../audio/filters.js';
import { $, clamp, el, hz, store } from '../audio/util.js';
import { Z, zoneOf } from '../audio/zones.js';
import { P, save } from '../progress.js';
import { enter } from '../enter.js';
import { btn, slider } from '../ui/controls.js';
import { Ed } from '../ui/eq-editor.js';
import { abBtn, weakest } from './learn.js';
import { levelCard } from '../ui/level-check.js';

/* ---------- ear training ---------- */
export const E = { mode: store.get('mode', 'zone'), focus: -1, s: 0 };
export const MODES = {
  zone: 'Which zone changed?',
  freq: 'Find the frequency',
  lev: 'How many dB?',
  match: 'Copy the EQ',
};
export const LV = [
  [[1, 3, 6], 12],
  [[1, 2, 3, 5, 6], 10],
  [[0, 1, 2, 3, 4, 5, 6, 7], 10],
  [[0, 1, 2, 3, 4, 5, 6, 7], 7],
  [[0, 1, 2, 3, 4, 5, 6, 7], 6, 1],
  [[0, 1, 2, 3, 4, 5, 6, 7], 4, 1],
];
export const lvl = () => P.lvl[E.mode] || 1;
export function score(ok, z) {
  E.s = ok ? Math.max(1, E.s + 1) : Math.min(-1, E.s - 1);
  if (z != null) {
    const c = P.zone[z] || [0, 0];
    P.zone[z] = [c[0] + (ok ? 1 : 0), c[1] + 1];
  }
  P.n++;
  let m = '';
  const L = lvl();
  if (E.s >= 4 && L < 6) {
    P.lvl[E.mode] = L + 1;
    E.s = 0;
    m = ` Level up: you are on level ${L + 1}.`;
  } else if (E.s <= -3 && L > 1) {
    P.lvl[E.mode] = L - 1;
    E.s = 0;
    m = ` Dropping to level ${L - 1} to rebuild.`;
  }
  save();
  return m;
}
export function heat() {
  $('heatbox').hidden = !Object.keys(P.zone).length; // nothing to show until the first answers
  // same columns as the sound map: each zone as wide as its stretch of the log axis
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 1000 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(
    drawPaper(document.createElementNS('http://www.w3.org/2000/svg', 'g'), {
      x0: 0,
      x1: 1000,
      top: 0,
      bottom: 100,
      zones: Z,
    }),
  );
  $('heat').replaceChildren(
    svg,
    ...Z.map((z, i) => {
      const s = P.zone[i],
        p = s ? Math.round((100 * s[0]) / s[1]) : 0,
        left = logX(z.lo, 0, 100),
        col = el(
          'div',
          { className: 'heat-col' + (s && s[1] >= 3 && p < 60 ? ' low' : '') + (s ? '' : ' none') },
          el('i', { style: `--p:${p / 100}` }),
          el('b', { textContent: z.n }),
          el('span', { textContent: s ? `${s[0]} of ${s[1]}` : '\u2013' }),
        );
      col.style.left = left + '%';
      col.style.width = logX(z.hi, 0, 100) - left + '%';
      return col;
    }),
  );
  const [w, m] = weakest();
  $('heatnote').textContent =
    w < 0
      ? 'Answer a few questions and your strong and weak zones appear here.'
      : m < 0.6
        ? `Weakest so far: ${Z[w].n.toLowerCase()}. It will come up more often.`
        : 'Nicely balanced. Keep going.';
}
export function pickZone(set) {
  if (E.focus >= 0) {
    const f = E.focus;
    if (set.includes(f) && Math.random() < 0.5) return f;
  }
  const w = set.map((i) => {
    const s = P.zone[i];
    return s ? 1 + 2 * (1 - s[0] / s[1]) : 1.6;
  });
  let r = Math.random() * w.reduce((a, b) => a + b);
  return set[w.findIndex((x) => (r -= x) < 0)] ?? set[0];
}
const keyed = (bs) => {
  bs.slice(0, 9).forEach((b, k) => b.prepend(el('kbd', { className: 'ans-key', textContent: k + 1 })));
  E.ans = bs;
};
export function ask() {
  const G = $('game');
  G.replaceChildren();
  const L = lvl(),
    fb = el('div', { className: 'fb', role: 'status' }),
    head = (t) => G.append(el('h2', { className: 'q-text', textContent: t })),
    next = () => {
      const b = btn('Next question ', ask, 'pri');
      b.append(el('kbd', { textContent: 'Enter' }));
      E.next = b;
      queueMicrotask(() => b.isConnected && b.focus({ preventScroll: true })); // Enter goes on, even after a mouse answer
      return b;
    };
  E.ab = null;
  E.ans = [];
  E.next = null;
  let done = 0;
  const ab = (x) => {
    const r = abBtn(
      'Original',
      'Changed',
      () => A.set({}),
      () => A.set(x),
    );
    G.append(r);
    E.ab = r;
    A.set(x);
  };
  if (E.focus >= 0 && E.mode === 'zone')
    G.append(
      el(
        'p',
        {},
        `Focusing on ${Z[E.focus].n.toLowerCase()}. `,
        btn('Stop focusing', () => {
          E.focus = -1;
          ask();
        }),
      ),
    );
  if (E.mode === 'zone') {
    const [set0, g0, cut] = LV[L - 1],
      set = E.focus >= 0 && !set0.includes(E.focus) ? [...set0, E.focus].sort((a, b) => a - b) : set0,
      z = pickZone(set),
      g = cut && Math.random() < 0.5 ? -g0 : g0,
      b = [pk(Z[z].c, g, z === 7 || !z ? 0.9 : 1.2)],
      x = { e: b, pre: autopre(b), match: 1 };
    head(
      cut ? `One zone was raised or lowered by ${g0} dB. Which one?` : `One zone was raised by ${g0} dB. Which one?`,
    );
    ab(x);
    const bs = set.map((i) => {
      const q = btn('', () => {
        if (done) return;
        done = 1;
        const ok = i === z;
        bs.forEach((y, k) => (y.className = set[k] === z ? 'good' : y === q ? 'bad' : ''));
        const m = score(ok, z);
        fb.append(
          el('p', {
            textContent: `${ok ? 'Right' : 'It was ' + Z[z].n.toLowerCase()}. ${hz(Z[z].c)} went ${g > 0 ? 'up' : 'down'}. ${g > 0 ? Z[z].much : Z[z].little}${ok ? '' : ' Switch between Original and Changed again and listen for that.'}${m}`,
          }),
          next(),
        );
      });
      q.append(el('strong', { textContent: Z[i].n }), el('br'), el('small', { textContent: Z[i].feel }));
      return q;
    });
    keyed(bs);
    G.append(el('div', { className: 'ans' }, ...bs));
  } else if (E.mode === 'freq') {
    const g = [12, 12, 10, 9, 7, 6][L - 1],
      q = [1.4, 2, 2, 3, 3, 4][L - 1],
      f = 60 * 2 ** (Math.random() * 7.4),
      b = [pk(f, g, q)],
      x = { e: b, pre: autopre(b), match: 1 };
    head(`One spot was raised by ${g} dB. Slide to where you hear it. Pink noise makes this easier than music.`);
    ab(x);
    const s = slider('Your guess', 40, 16000, 1, 800, hz, () => {}, 1),
      c = btn(
        'Check',
        () => {
          if (done) return;
          done = 1;
          c.disabled = true;
          const o = Math.abs(Math.log2(s.get() / f)),
            ok = o < [1, 0.8, 0.65, 0.5, 0.4, 0.33][L - 1],
            m = score(ok, zoneOf(f));
          fb.append(
            el('p', {
              textContent: `${ok ? 'Good' : 'Not close enough'}. It was ${hz(f)} and you said ${hz(s.get())}, ${o < 0.1 ? 'spot on' : o.toFixed(1) + ' octaves away'}. That is the ${Z[zoneOf(f)].n.toLowerCase()} zone.${m}`,
            }),
            next(),
          );
        },
        'pri',
      );
    G.append(s, c);
  } else if (E.mode === 'lev') {
    const set = [
        [2, 10],
        [3, 6, 10],
        [2, 4, 8],
        [1, 3, 5],
        [1, 2, 3, 4],
        [1, 1.5, 2, 3],
      ][L - 1],
      g = set[(Math.random() * set.length) | 0];
    head('The second version is quieter. By how much?');
    const r = abBtn(
      'Original',
      'Quieter',
      () => A.set({}),
      () => A.set({ pre: -g }),
    );
    G.append(r);
    E.ab = r;
    A.set({ pre: -g });
    const bs = set.map((v) => {
      const q = btn(v + ' dB', () => {
        if (done) return;
        done = 1;
        const ok = v === g;
        bs.forEach((y, k) => (y.className = set[k] === g ? 'good' : y === q ? 'bad' : ''));
        const m = score(ok);
        fb.append(
          el('p', {
            textContent: `${ok ? 'Right' : 'It was ' + g + ' dB'}. ${g < 2 ? 'Changes this small are easy to miss.' : g < 5 ? 'This is a normal size for a tuning move.' : 'This is a big change in tuning.'}${m}`,
          }),
          next(),
        );
      });
      return q;
    });
    keyed(bs);
    G.append(el('div', { className: 'ans' }, ...bs));
  } else {
    const n = L < 3 ? 1 : L < 5 ? 2 : 3,
      used = [],
      T = Array.from({ length: n }, () => {
        let z;
        do z = (Math.random() * 8) | 0;
        while (used.some((u) => Math.abs(u - z) < 2));
        used.push(z);
        return pk(Z[z].c, (Math.random() < 0.5 ? -1 : 1) * [9, 8, 8, 6, 6, 5][L - 1], 1);
      }),
      ty = curve(T),
      x = { e: T, pre: autopre(T), match: 1 };
    head(`The target has ${n} hidden filter${n > 1 ? 's' : ''}. Build your own EQ until both sound the same.`);
    let side = 1,
      ed;
    const mine = () => ({ e: ed.b, pre: autopre(ed.b), match: 1 }),
      r = abBtn(
        'Target',
        'Mine',
        () => {
          side = 0;
          A.set(x);
        },
        () => {
          side = 1;
          A.set(mine());
        },
      );
    G.append(r);
    E.ab = r;
    const box = el('div');
    G.append(box);
    ed = Ed(box, {
      h: 260,
      bands: [pk(1000, 0, 1)],
      lines: (e) => [
        { y: e.sum, c: 'var(--hot)', tc: 'var(--hott)', w: 3, n: 'Mine' },
        ...(done ? [{ y: ty, c: 'var(--target)', dash: '6 5', n: 'Target' }] : []),
      ],
      change: (e) => {
        if (side) A.set({ e: e.b, pre: autopre(e.b), match: 1 });
      },
    });
    A.set(mine());
    const c = btn(
      'Check',
      () => {
        if (done) return;
        done = 1;
        c.disabled = true;
        const ok2 = (f) => f > 30 && f < 16000,
          a = rms(ty, ok2),
          e = rms(
            ty.map((v, i) => v - ed.sum[i]),
            ok2,
          ),
          p = Math.round(100 * clamp(1 - e / a, 0, 1)),
          m = score(p >= 60);
        ed.paint();
        fb.append(
          el('p', {
            textContent: `${p}% match. ${p >= 80 ? 'Excellent.' : p >= 60 ? 'Good, that passes.' : 'Compare the two lines, move your filters onto the target, and listen to how it changes.'}${m}`,
          }),
          next(),
        );
      },
      'pri',
    );
    G.append(c);
  }
  G.append(fb);
}
const DESC = {
  zone: 'Name the boosted zone',
  freq: 'Pin a boost on the axis',
  lev: 'Judge the size of a change',
  match: 'Match a hidden EQ by ear',
};
function paintModes() {
  $('modesum').replaceChildren(
    el('span', { textContent: 'Game: ' }),
    el('b', { textContent: MODES[E.mode] }),
    el('small', { textContent: `Level ${P.lvl[E.mode] || 1} of 6` }),
  );
  const had = [...$('modes').children].indexOf(document.activeElement);
  $('modes').replaceChildren(
    ...Object.entries(MODES).map(([k, name]) => {
      const b = el(
        'button',
        { type: 'button', className: 'mode-card' + (k === E.mode ? ' on' : '') },
        el('b', { textContent: name }),
        el('span', { textContent: DESC[k] }),
        el('small', {
          textContent: P.lvl[k] ? `Level ${P.lvl[k]} of 6` : k === E.mode ? 'Level 1 of 6' : 'Not started',
        }),
      );
      b.setAttribute('aria-pressed', k === E.mode);
      b.onclick = () => {
        E.mode = k;
        E.s = 0;
        store.set('mode', k);
        $('modes').closest('details').open = false;
        paintModes();
        ask();
      };
      return b;
    }),
  );
  if (had >= 0) $('modes').children[had].focus();
}
enter.ear = () => {
  paintModes();
  ask();
};
// keys while training: A and B compare, 1–9 answer, Enter goes on
addEventListener('keydown', (e) => {
  if ($('v-ear').classList.contains('show') === false || e.altKey || e.ctrlKey || e.metaKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.closest?.('[role=slider]')) return;
  const k = e.key.toLowerCase();
  if ((k === 'a' || k === 'b') && E.ab) {
    e.preventDefault();
    E.ab.choose(k === 'a' ? 0 : 1);
  } else if (/^[1-9]$/.test(k) && E.ans[+k - 1] && !E.next) {
    e.preventDefault();
    E.ans[+k - 1].click();
  } else if (k === 'enter' && E.next && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    E.next.click();
  }
});

$('earlevel').replaceChildren(levelCard({ inline: true }));
