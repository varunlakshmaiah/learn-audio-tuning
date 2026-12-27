import { A } from '../audio/engine.js';
import { $, el } from '../audio/util.js';
import { Z } from '../audio/zones.js';
import { JOBS } from '../content/jobs.js';
import { LS } from '../content/lessons.js';
import { P, save } from '../progress.js';
import { go } from '../router.js';
import { btn, icon, rich } from '../ui/controls.js';
import { levelCard } from '../ui/level-check.js';
import { DEMO } from './demos.js';
import { E } from './ear.js';
import { J } from './fix.js';

export function weakest() {
  let w = -1,
    m = 2;
  Z.forEach((_, i) => {
    const s = P.zone[i];
    if (s && s[1] >= 3) {
      const a = s[0] / s[1];
      if (a < m) {
        m = a;
        w = i;
      }
    }
  });
  return [w, m];
}
export function home() {
  const d = Object.keys(P.les).length,
    t = Object.values(P.zone).reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]),
    j = Object.values(P.job).filter((x) => x >= 70).length,
    [w, m] = weakest();
  $('nc-learn').textContent = `${d}/${LS.length}`;
  $('nc-fix').textContent = `${j}/${JOBS.length}`;
  $('nc-ear').textContent = t[1] ? `${Math.round((100 * t[0]) / t[1])}%` : '';
  const i = LS.findIndex((_, i) => !P.les[i]);
  let a, why, f;
  if (i >= 0 && (i < 3 || t[1] >= 8 * Math.floor(i / 3))) {
    a = (d ? 'Continue: ' : 'Start: ') + LS[i].n;
    why = 'Next lesson, about five minutes.';
    f = () => go('lesson-' + (i + 1));
  } else if (w >= 0 && m < 0.7) {
    a = 'Practise ' + Z[w].n.toLowerCase();
    why = 'Your weakest zone so far.';
    f = () => {
      E.focus = w;
      go('ear');
    };
  } else if (j < JOBS.length && t[1] >= 16) {
    const k = JOBS.findIndex((_, i) => !(P.job[i] >= 70));
    a = 'Repair job: ' + JOBS[k].n;
    why = 'Put it all together.';
    f = () => {
      J.k = k;
      go('fix');
    };
  } else if (i >= 0 || t[1] < 200) {
    a = 'Ten minutes of ear training';
    why = 'Your ears need to catch up with the lessons.';
    f = () => go('ear');
  } else {
    a = 'Tune your own music';
    why = 'You have finished the course. Keep your ears sharp on real songs.';
    f = () => go('studio');
  }
  $('next').textContent = a;
  $('nextwhy').textContent = why;
  $('next').onclick = f;
  const nextLesson = LS.findIndex((_, k) => !P.les[k]);
  $('path').replaceChildren(
    ...['Hear it', 'Shape it', 'Measure it', 'Fix it'].map((grp) => {
      const items = LS.map((l, k) => [l, k]).filter((x) => x[0].s === grp),
        done = items.filter(([, k]) => P.les[k]).length,
        here = items.some(([, k]) => k === nextLesson);
      const d = el(
        'details',
        { className: 'route-group' + (done === items.length ? ' done' : here ? ' here' : '') },
        el('summary', {}, el('b', { textContent: grp }), el('small', { textContent: `${done} of ${items.length}` })),
        el(
          'ol',
          {},
          ...items.map(([l, k]) => {
            const b = btn('', () => go('lesson-' + (k + 1)), k === nextLesson ? 'here' : '');
            b.append(el('span', { textContent: l.n }));
            if (P.les[k]) b.append(el('em', {}, icon('check'), 'Done'));
            else if (k === nextLesson)
              b.append(el('em', { className: 'here-mark', textContent: 'You are here · 5 min' }));
            return el('li', {}, b);
          }),
        ),
      );
      d.open = here || (nextLesson < 0 && grp === 'Fix it');
      return d;
    }),
  );
  $('practice').replaceChildren(
    el(
      'a',
      { href: '#ear', className: 'practice-card' },
      el('b', { textContent: 'Train your ear' }),
      el('span', { textContent: t[1] ? `${t[0]} of ${t[1]} answers right so far` : 'Ten minutes a day works best' }),
      el('strong', { textContent: 'Start a round' }),
    ),
    el(
      'a',
      { href: '#fix', className: 'practice-card' },
      el('b', { textContent: 'Repair jobs' }),
      el('span', { textContent: `${j} of ${JOBS.length} passed` }),
      el('strong', { textContent: 'See the jobs' }),
    ),
  );
}

/* lessons */
export let cur = -1;
export function closeLesson() {
  if (cur >= 0) {
    A.set({});
    if (A.tone) A.toneOff();
  }
  cur = -1;
  $('lesson').hidden = true;
  $('hero').hidden = $('home').hidden = false;
}
export function openLesson(i) {
  cur = i;
  A.set({});
  if (A.tone) A.toneOff();
  const l = LS[i];
  $('hero').hidden = $('home').hidden = true;
  $('lesson').hidden = false;
  $('ltitle').textContent = l.n;
  $('lidea').replaceChildren(...l.i.map(rich));
  $('ltech').replaceChildren(...l.t.flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })]));
  const d = $('ldemo');
  d.replaceChildren();
  DEMO[l.d](d);
  const grp = LS.map((x, k) => [x, k]).filter((x) => x[0].s === l.s),
    pos = grp.findIndex(([, k]) => k === i);
  $('lgroup').textContent = l.s;
  $('lpos').textContent = `Lesson ${pos + 1} of ${grp.length}`;
  $('ldots').replaceChildren(
    ...grp.map(([, k]) => el('span', { className: k === i ? 'cur' : P.les[k] ? 'done' : '' })),
  );
  const PRACTICE = {
    'Hear it': ['#ear', 'Practise zones in Train your ear'],
    'Shape it': ['#ear', 'Practise in Copy the EQ'],
    'Measure it': ['#studio', 'Try it on a measurement'],
    'Fix it': ['#fix', 'Put it to work in a repair job'],
  };
  [$('lpractice').href, $('lpractice').textContent] = PRACTICE[l.s] || PRACTICE['Hear it'];
  lessonStep('read');
  $('lquiz').replaceChildren(
    ...l.q.map(([q, o, a, w]) => {
      const fb = el('p', { role: 'status' }),
        bs = o.map((t, k) =>
          btn(`${k + 1}  ${t}`, (b) => {
            bs.forEach((x, j) => (x.className = j === a ? 'good' : x === b ? 'bad' : ''));
            fb.textContent = (k === a ? 'Right. ' : 'Not quite. ') + w;
            P.les[i] = 1;
            save();
          }),
        );
      return el('div', {}, el('p', { textContent: q }), ...bs, fb);
    }),
  );
  $('lprev').disabled = !i;
  $('lprev').textContent = i ? `Previous: ${LS[i - 1].n}` : 'Previous';
  $('lnext').textContent = i < LS.length - 1 ? `Next: ${LS[i + 1].n}` : 'Go to repair jobs';
  scrollTo(0, 0);
}
$('lback').onclick = () => go('learn');
$('lprev').onclick = () => go('lesson-' + cur);
$('lnext').onclick = () => go(cur < LS.length - 1 ? 'lesson-' + (cur + 2) : 'fix');

/* lesson demos */
export const note = (t) => el('p', { className: 'mute', textContent: t });
/**
 * The one Compare control: two sides that each start playback when chosen, show which is
 * playing, and stop when the playing side is pressed again. Keys A and B (see ear.js).
 */
export const abBtn = (a, b, fa, fb) => {
  let side = 1;
  const r = el('div', { className: 'cmp-group' }),
    group = el('div', { className: 'cmp', role: 'group', ariaLabel: 'Compare' }),
    status = el('span', { className: 'cmp-status', role: 'status' });
  const sides = [a, b].map((label, k) => {
    const x = el('button', { type: 'button' });
    x.onclick = () => choose(k);
    return x;
  });
  function paint() {
    if (r.painted && !r.isConnected) return document.removeEventListener('playstate', paint);
    r.painted = true;
    sides.forEach((x, k) => {
      const on = k === side,
        playing = on && !!A.src;
      x.setAttribute('aria-pressed', on);
      x.className = playing ? 'on' : on ? 'sel' : '';
      x.replaceChildren(icon(playing ? 'pause' : 'play'), ` ${k ? b : a} `, el('kbd', { textContent: k ? 'B' : 'A' }));
    });
    status.textContent = A.src
      ? `Playing: ${side ? b : a}`
      : A.buf.song
        ? 'Stopped. Choose a side to hear it.'
        : 'Choose a side to start the song.';
  }
  function choose(k) {
    if (k === side && A.src) {
      A.stop();
      return paint();
    }
    side = k;
    (k ? fb : fa)();
    A.play();
    paint();
    if (!A.buf.song) status.textContent = 'Preparing the practice song\u2026';
  }
  document.addEventListener('playstate', paint);
  group.append(...sides);
  r.append(group, status);
  r.choose = choose;
  r.set = (k) => {
    side = k;
    paint();
  };
  Object.defineProperty(r, 'side', { get: () => side });
  paint();
  return r;
};

// the quiet-level card on the Learn first screen
$('levelslot').replaceChildren(levelCard({ inline: true }));

// number keys answer the lesson question while a lesson is open
addEventListener('keydown', (e) => {
  if (cur < 0 || $('lesson').hidden || !$('v-learn').classList.contains('show') || e.altKey || e.ctrlKey || e.metaKey)
    return;
  if ($('ls-check').hidden || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; // only on the Check step
  const n = +e.key;
  const opts = $('lquiz').querySelectorAll('button');
  if (n >= 1 && n <= opts.length) {
    e.preventDefault();
    opts[n - 1].click();
    opts[n - 1].focus();
  }
});

// a lesson is three steps shown one at a time: Read, Try it, Check yourself
function lessonStep(step) {
  for (const k of ['read', 'try', 'check']) {
    $('ls-' + k).hidden = k !== step;
    $('lt-' + k).setAttribute('aria-selected', k === step);
    $('lt-' + k).className = k === step ? 'on' : '';
  }
}
document.querySelectorAll('.lsteps button').forEach((b) => (b.onclick = () => lessonStep(b.dataset.step)));
document.querySelectorAll('#lesson [data-go]').forEach(
  (b) =>
    (b.onclick = () => {
      lessonStep(b.dataset.go);
      document.querySelector('.lesson-top').scrollIntoView({ block: 'start' });
    }),
);
