import { enter } from './enter.js';
import { A } from './audio/engine.js';

import { LS } from './content/lessons.js';
import { paintMap, resetSolo } from './ui/sound-map.js';
import { closeLesson, openLesson } from './views/learn.js';

/* ---------- views ---------- */
export const VIEWS = ['learn', 'ear', 'fix', 'studio', 'toolbox'];
export let view = '';
export function route() {
  const h = location.hash.slice(1).split('?')[0],
    L = /^lesson-(\d+)$/.exec(h),
    v = L ? 'learn' : VIEWS.includes(h) ? h : 'learn';
  // an in-page anchor such as the skip link (#main) or #calcd: let the browser scroll there
  if (h && view && !L && !VIEWS.includes(h) && document.getElementById(h)) return;
  if (v !== view || L || h !== location.hash.slice(1)) {
    if (v !== view) {
      if (A.tone) A.toneOff();
      A.set({});
      resetSolo();
      paintMap();
      if (view) scrollTo(0, 0);
    }
    view = v;
    document.body.dataset.view = v;
    document.querySelectorAll('.view').forEach((s) => s.classList.toggle('show', s.id === 'v-' + v));
    document.querySelectorAll('#sections a').forEach((a) => {
      if (a.hash === '#' + v) {
        a.setAttribute('aria-current', 'page');
        a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.clientWidth / 2 + a.offsetWidth / 2;
      } else a.removeAttribute('aria-current');
    });
    enter[v]?.();
  }
  if (v === 'learn') L && LS[L[1] - 1] ? openLesson(L[1] - 1) : closeLesson();
}
export const go = (h) => {
  if (location.hash === '#' + h) route();
  else location.hash = h;
};

/* sound map */
