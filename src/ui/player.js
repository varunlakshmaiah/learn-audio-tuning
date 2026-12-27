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
};
$('vol').value = store.get('vol', 35);
A.vol = $('vol').value / 100;
$('vol').oninput = setVol;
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
setInterval(() => {
  const b = A.buf[A.kind];
  if (b && !sk) $('seek').value = (1000 * A.now()) / b.duration;
}, 250);
addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY|A/.test(e.target.tagName)) {
    e.preventDefault();
    $('play').click();
  }
});
