import { A } from '../audio/engine.js';
import { $, store } from '../audio/util.js';
import { view } from '../router.js';
import { coach, report, sed } from '../views/studio.js';

/* ---------- player ---------- */
$('play').onclick = () =>
  A.src
    ? A.stop()
    : A.play().then(() => {
        if (view === 'studio') {
          report();
          coach();
          sed.paint();
        }
      });
$('src').onchange = () => {
  A.use($('src').value);
  if (view === 'studio') {
    report();
    coach();
    sed?.paint();
  }
};
export const setVol = () => {
  A.vol = $('vol').value / 100;
  if (A.out) A.out.gain.setTargetAtTime(A.vol ** 2, A.ctx.currentTime, 0.02);
  store.set('vol', +$('vol').value);
  // hearing safety: loud long sessions tire ears fast
  $('volwarn').textContent = +$('vol').value > 55 ? 'Loud. Lower it for long sessions.' : '';
};
$('vol').value = store.get('vol', 35);
A.vol = $('vol').value / 100;
$('vol').oninput = setVol;
setVol();
export let sk = 0;
$('seek').oninput = () => {
  sk = 1;
};
$('seek').onchange = () => {
  const b = A.buf[A.kind];
  sk = 0;
  if (!b) return;
  const on = !!A.src;
  A.stop();
  A.at = ($('seek').value / 1000) * b.duration;
  if (on) A.play();
};
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const TITLES = { song: 'Practice song', pink: 'Pink noise', mine: 'My song' };
setInterval(() => {
  const b = A.buf[A.kind];
  if (b && !sk) $('seek').value = (1000 * A.now()) / b.duration;
  $('ptitle').textContent = TITLES[A.kind] || 'Practice song';
  $('ptime').textContent = A.tone
    ? 'Test tone'
    : b
      ? `${mmss(A.now())} / ${mmss(b.duration)}${A.src ? '' : ' · paused'}`
      : 'Press play';
  showBar();
}, 250);
// the now-playing control appears only while something plays (or loads, or its Sound menu is open)
function showBar() {
  document.body.classList.toggle(
    'audio-on',
    !!(A.src || A.tone || $('msg').textContent || document.querySelector('.psettings[open]')),
  );
}
document.addEventListener('playstate', showBar);
addEventListener('keydown', (e) => {
  if (
    e.code === 'Space' &&
    !/^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY|A)$/.test(e.target.tagName) &&
    !e.target.closest?.('[role=slider],[contenteditable]')
  ) {
    e.preventDefault();
    $('play').click();
  }
});
