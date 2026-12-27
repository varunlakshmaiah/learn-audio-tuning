import { A } from '../audio/engine.js';
import { FR, autopre, curve, mean, rms } from '../audio/filters.js';
import { $, clamp, el, hz, sgn } from '../audio/util.js';
import { Z, zoneOf } from '../audio/zones.js';
import { JOBS } from '../content/jobs.js';
import { P, save } from '../progress.js';
import { enter } from '../enter.js';
import { icon } from '../ui/controls.js';
import { sv } from '../ui/graph.js';
import { abBtn } from './learn.js';
import { Ed } from '../ui/eq-editor.js';

/* ---------- repair jobs ---------- */
export const J = { k: 0, see: true, on: true, h: 0, sol: false };
export const heard = (e) => ({
  f: JOBS[J.k].f,
  e: J.on ? e.b : [],
  pre: J.on ? autopre([...JOBS[J.k].f, ...e.b]) : autopre(JOBS[J.k].f),
  match: 1,
});
export function job(k) {
  J.k = k;
  J.h = 0;
  J.sol = false;
  J.on = true;
  const j = JOBS[k];
  J.err = null;
  J.score = null;
  J.heardIt = false;
  J.stage = 'listen';
  paintJobs();
  $('jcount').textContent = `Job ${k + 1} of ${JOBS.length}`;
  $('jt').textContent = j.n;
  $('js').textContent = j.s;
  $('jfb').textContent = 'Drag a handle, or add a filter, until the black line lies on the dashed blue target.';
  $('jfb').classList.add('prompt');
  $('jfb').classList.remove('pass');
  J.fresh = true;
  $('jed').replaceChildren();
  const fy = curve(j.f);
  J.ed = Ed($('jed'), {
    h: innerHeight < 640 ? 230 : 340, // short head-unit screens keep the editing row in view
    compact: 1,
    bands: [],
    lines: (e) => [
      ...(J.see
        ? [
            { y: fy, c: 'var(--ink-soft)', dash: '6 5', w: 1.8, n: 'Broken system' },
            {
              y: e.sum.map((v, i) => v + fy[i]),
              c: 'var(--ink)',
              w: 3,
              n: 'After your EQ',
            },
          ]
        : []),
      { y: e.sum, c: 'var(--hot)', tc: 'var(--hott)', w: 2, n: 'Your EQ' },
      ...(J.see ? [{ y: FLAT, c: 'var(--target)', dash: '7 5', w: 2, n: 'Target: flat' }] : []),
    ],
    marks: (g) => {
      if (!J.err) return;
      const x = g.x(J.err.f),
        y = g.y(clamp(J.err.db, -g.R, g.R));
      g.svg.append(
        sv('line', { x1: x, x2: x, y1: g.y(0), y2: y, class: 'err-line' }),
        sv(
          'text',
          { x: clamp(x, 60, g.W - 60), y: J.err.db > 0 ? y - 10 : y + 20, 'text-anchor': 'middle', class: 'err-label' },
          `Biggest error left: ${sgn(J.err.db)} dB at ${hz(J.err.f)}`,
        ),
      );
    },
    change: (e) => {
      J.err = null; // the last check described a different curve
      if (J.fresh && e.b.length) {
        J.fresh = false;
        $('jfb').classList.remove('prompt');
        $('jfb').textContent = '';
      }
      A.set(heard(e));
    },
  });
  // step 1 compares the untouched song with the broken system
  $('jlab').replaceChildren(
    abBtn(
      'Natural',
      'Broken',
      () => A.set({}),
      () => A.set({ f: JOBS[J.k].f, pre: autopre(JOBS[J.k].f), match: 1 }),
    ),
  );
  A.set({ f: j.f, pre: autopre(j.f), match: 1 });
  jui();
}
const FLAT = FR.map(() => 0);
function paintJobs() {
  const had = [...$('jobs').children].findIndex((d) => d.contains(document.activeElement));
  $('jobs').replaceChildren(
    ...JOBS.map((x, i) => {
      const s = P.job[i],
        b = el(
          'button',
          { type: 'button', className: 'job' + (i === J.k ? ' on' : '') },
          el('span', { textContent: `${i + 1}. ${x.n}` }),
          el('small', {}, ...(s >= 70 ? [icon('check'), String(s)] : [s ? `best ${s}` : 'new'])),
        );
      if (i === J.k) b.setAttribute('aria-current', 'true');
      b.onclick = () => {
        $('jobs').closest('details').open = false;
        job(i);
      };
      return el('div', { role: 'listitem' }, b);
    }),
  );
  if (had >= 0) $('jobs').children[had]?.firstChild.focus();
}
export function jui() {
  if (!$('jab').firstChild || $('jab').dataset.job !== String(J.k)) {
    $('jab').dataset.job = J.k;
    $('jab').replaceChildren(
      abBtn(
        'Before',
        'After my EQ',
        () => {
          J.on = false;
          A.set(heard(J.ed));
        },
        () => {
          J.on = true;
          A.set(heard(J.ed));
        },
      ),
    );
  }
  const cmp = $('jab').firstChild;
  if (cmp && cmp.side !== +J.on) cmp.set(+J.on);
  $('jshow').textContent = J.see ? 'Hide the measurement' : 'Show the measurement';
  $('jlisten').hidden = J.stage !== 'listen';
  $('jfix').hidden = J.stage !== 'fix';
  const m = $('jmeter');
  m.firstChild.style.width = `${J.score || 0}%`;
  m.setAttribute('aria-label', J.score == null ? 'No check yet' : `Last check ${J.score} of 100, pass at 70`);
  $('jlast').textContent = J.score == null ? 'Pass at 70' : `Last check: ${J.score} · pass at 70`;
}
const closeMore = () => ($('jfix').querySelector('.more').open = false);
$('jgo').onclick = () => {
  J.stage = 'fix';
  J.heardIt = true;
  J.on = true;
  A.set(heard(J.ed));
  jui();
  J.ed.paint();
  ($('jfix').querySelector('.cmp button.on') || $('jfix').querySelector('.cmp button'))?.focus({ preventScroll: true });
};
$('jback').onclick = () => {
  closeMore();
  J.stage = 'listen';
  A.set({ f: JOBS[J.k].f, pre: autopre(JOBS[J.k].f), match: 1 });
  $('jlab').firstChild?.set(1); // the control shows Broken, which is what plays
  jui();
};
$('jclear').onclick = () => {
  closeMore();
  J.ed.load([]);
};
$('jprev').onclick = () => job((J.k + JOBS.length - 1) % JOBS.length);
$('jnext').onclick = () => job((J.k + 1) % JOBS.length);
$('jprev').append(icon('prev'));
$('jnext').append(icon('next'));
$('jreset').onclick = () => {
  closeMore();
  J.h = 0;
  J.err = null;
  J.score = null;
  J.ed.load([]);
  $('jfb').textContent = 'Back to the start. Listen, then add your first filter.';
  jui();
};
$('jshow').onclick = () => {
  closeMore();
  J.see = !J.see;
  J.ed.paint();
  jui();
};
$('jhint').onclick = () => {
  closeMore();
  const h = JOBS[J.k].h;
  $('jfb').textContent = h[J.h];
  J.h = Math.min(J.h + 1, h.length - 1);
};
$('jcheck').onclick = () => {
  const j = JOBS[J.k],
    fy = curve(j.f),
    ok = (f) => f > 30 && f < 15000 && !(j.trap && f > 330 && f < 620),
    fit = (y) => {
      const m = mean(
        y.map((v, i) => (ok(FR[i]) ? v : 0)),
        30,
        15000,
      );
      return rms(
        y.map((v) => v - m),
        ok,
      );
    },
    left = fy.map((v, i) => v + J.ed.sum[i]);
  let p = Math.round(100 * clamp(1 - fit(left) / fit(fy), 0, 1)),
    t = '';
  if (j.trap && Math.max(...J.ed.sum.filter((_, i) => FR[i] > 330 && FR[i] < 620)) > 3) {
    p = Math.min(p, 40);
    t = ' You boosted the cancelled hole. In a real system that wastes power and changes nothing.';
  }
  const wI = left.reduce((b, v, i) => (ok(FR[i]) && Math.abs(v) > Math.abs(left[b]) ? i : b), FR.findIndex(ok));
  if (!t && p < 92)
    t = ` Biggest error left: ${sgn(left[wI])} dB near ${hz(FR[wI])}, in ${Z[zoneOf(FR[wI])].n.toLowerCase()}.`;
  J.err = p < 92 && !j.trap ? { f: FR[wI], db: left[wI] } : null;
  J.score = p;
  J.ed.paint();
  jui();
  $('jfb').classList.toggle('pass', p >= 70);
  $('jfb').textContent =
    `${p} out of 100. ${p >= 85 ? 'Master level.' : p >= 70 ? 'Passed.' : 'Not there yet.'}${t}${p >= 70 && J.see ? ' Now try it again with the measurement hidden.' : ''}`;
  if (p > (P.job[J.k] || 0)) {
    P.job[J.k] = p;
    save();
    paintJobs();
  }
};
enter.fix = () => job(J.k);
