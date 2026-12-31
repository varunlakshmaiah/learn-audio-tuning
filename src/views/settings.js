// Settings (Toolbox tab): theme, installing the app, and backing up or restoring progress.
import { $, el, store } from '../audio/util.js';
import { makeBackup, parseBackup } from '../io/share.js';

const THEMES = [
  ['auto', 'Auto'],
  ['light', 'Light'],
  ['dark', 'Dark'],
];
const BAR = { light: '#f7faf5', dark: '#0d1a16' };
export function applyTheme(t = store.get('theme', 'auto')) {
  if (t === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
  // the browser bar colour follows a chosen theme; Auto restores the per-scheme values from the page head
  document.querySelectorAll('meta[name=theme-color]').forEach((m) => {
    if (!m.dataset.auto) m.dataset.auto = m.content;
    m.content = t === 'auto' ? m.dataset.auto : BAR[t];
  });
}
applyTheme();

function paintThemes() {
  const cur = store.get('theme', 'auto');
  $('themes').replaceChildren(
    ...THEMES.map(([k, label]) => {
      const b = el('button', { type: 'button', role: 'radio', textContent: label, className: k === cur ? 'on' : '' });
      b.setAttribute('aria-checked', k === cur);
      b.onclick = () => {
        store.set('theme', k);
        applyTheme(k);
        paintThemes();
        $('themes').querySelector('[aria-checked=true]').focus();
      };
      return b;
    }),
  );
}
paintThemes();

// installing: browsers that support it hand us a prompt; otherwise explain where the option lives
let prompt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function paintInstall() {
  $('install').hidden = !prompt;
  $('installnote').textContent = standalone()
    ? 'Installed. It opens on its own and works offline.'
    : prompt
      ? 'Install it for a home-screen icon, its own window and offline use.'
      : 'Open the site once while online, then use your browser menu: Add to Home screen or Install app. It then works offline.';
}
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  prompt = e;
  paintInstall();
});
addEventListener('appinstalled', () => {
  prompt = null;
  paintInstall();
});
$('install').onclick = async () => {
  if (!prompt) return;
  prompt.prompt();
  await prompt.userChoice.catch(() => {});
  prompt = null;
  paintInstall();
};
paintInstall();

const saved = () => {
  const o = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith('tune.')) o[k] = localStorage.getItem(k);
  }
  return o;
};
$('backup').onclick = () => {
  const day = new Date().toISOString().slice(0, 10);
  const url = URL.createObjectURL(new Blob([makeBackup(saved(), day)], { type: 'application/json' }));
  const a = el('a', { href: url, download: `learn-audio-tuning-backup-${day}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('setmsg').textContent = 'Backup downloaded.';
};
$('restorefile').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const entries = parseBackup(await f.text());
    if (!confirm(`Replace the progress in this browser with the backup (${entries.length} saved items)?`)) return;
    const before = saved();
    try {
      for (const k of Object.keys(before)) localStorage.removeItem(k);
      for (const [k, v] of entries) localStorage.setItem(k, v);
    } catch {
      // storage full or blocked part-way: put the old progress back rather than leave it half wiped
      for (const k of Object.keys(saved())) localStorage.removeItem(k);
      for (const [k, v] of Object.entries(before)) localStorage.setItem(k, v);
      throw Error('This browser would not save the backup, so your progress was left as it was.');
    }
    location.reload();
  } catch (err) {
    $('setmsg').textContent = err.message;
  }
};
$('reset').onclick = () => {
  if (
    !confirm(
      'Delete all progress, settings and your saved EQ in this browser? Download a backup first if you might want it back.',
    )
  )
    return;
  for (const k of Object.keys(saved())) localStorage.removeItem(k);
  location.reload();
};
