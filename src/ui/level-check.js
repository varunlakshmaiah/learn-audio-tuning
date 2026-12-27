// "Set a quiet level first": a check tone before loud practice, remembered for the day.
import { A } from '../audio/engine.js';
import { el, store } from '../audio/util.js';
import { icon } from './controls.js';

export const dayKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const levelSetToday = (stored, now = new Date()) => stored === dayKey(now);

/** A card with a check-tone button. Returns the card element. */
export function levelCard({ compact = false, inline = false } = {}) {
  const note = el('span', { className: 'lvl-note', role: 'status' }),
    b = el('button', { type: 'button' });
  const paint = () => {
    b.replaceChildren(icon(A.tone ? 'stop' : 'play'), A.tone ? 'Stop check tone' : 'Play check tone');
    note.replaceChildren(...(levelSetToday(store.get('level', null)) ? [icon('check'), 'Level set today'] : []));
  };
  b.onclick = async () => {
    if (A.tone) A.toneOff();
    else {
      await A.toneOn(1000);
      store.set('level', dayKey(new Date()));
    }
    paint();
  };
  document.addEventListener('playstate', paint);
  paint();
  if (inline)
    return el(
      'p',
      { className: 'level-inline' },
      el('span', { textContent: 'Using headphones? Set a quiet level first.' }),
      b,
      note,
    );
  return el(
    'aside',
    { className: 'level-card' + (compact ? ' compact' : '') },
    el('h2', { textContent: compact ? 'Before you listen' : 'Set a quiet level first' }),
    el('p', {
      textContent: compact
        ? 'Boosts in these games reach 12 dB. Play the check tone and keep it soft.'
        : 'Play the check tone and turn your volume down until it is clearly audible but soft. Loud practice tires your ears in minutes.',
    }),
    el('div', { className: 'row' }, b, note),
  );
}
