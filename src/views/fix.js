import { A } from '../audio/engine.js';
import { FR, autopre, curve, mean, rms } from '../audio/filters.js';
import { $, clamp, hz, sgn } from '../audio/util.js';
import { Z, zoneOf } from '../audio/zones.js';
import { JOBS } from '../content/jobs.js';
import { P, save } from '../progress.js';
import { enter } from '../enter.js';
import { pick } from '../ui/controls.js';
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
  pick(
    $('jobs'),
    JOBS.map((x, i) => [i, `${i + 1}. ${x.n}${P.job[i] ? ` (${P.job[i]})` : ''}`]),
    k,
    job,
  );
  $('jt').textContent = j.n;
  $('js').textContent = j.s;
  $('jfb').textContent = 'Press Play, listen, then add your first filter.';
  J.fresh = true;
  $('jed').replaceChildren();
  const fy = curve(j.f);
  J.ed = Ed($('jed'), {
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
    ],
    change: (e) => {
      if (J.fresh && e.b.length) {
        J.fresh = false;
        $('jfb').textContent = '';
      }
      A.set(heard(e));
    },
  });
  A.set(heard(J.ed));
  jui();
}
export function jui() {
  $('jab').textContent = J.on ? 'Hear without my EQ' : 'Hear with my EQ';
  $('jab').dataset.on = J.on;
  $('jshow').textContent = J.see ? 'Hide the measurement' : 'Show the measurement';
}
$('jab').onclick = () => {
  J.on = !J.on;
  A.set(heard(J.ed));
  A.play();
  jui();
};
$('jshow').onclick = () => {
  J.see = !J.see;
  J.ed.paint();
  jui();
};
$('jhint').onclick = () => {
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
  $('jfb').textContent =
    `${p} out of 100. ${p >= 85 ? 'Master level.' : p >= 70 ? 'Passed.' : 'Not there yet.'}${t}${p >= 70 && J.see ? ' Now try it again with the measurement hidden.' : ''}`;
  if (p > (P.job[J.k] || 0)) {
    P.job[J.k] = p;
    save();
    pick(
      $('jobs'),
      JOBS.map((x, i) => [i, `${i + 1}. ${x.n}${P.job[i] ? ` (${P.job[i]})` : ''}`]),
      J.k,
      job,
    );
  }
};
enter.fix = () => job(J.k);
