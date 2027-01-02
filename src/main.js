// Entry point: loads every screen, wires progress refreshes, then routes to the current hash.
import './compat.js';
import './views/settings.js';
import './styles/font.css';
import './styles/app.css';
import './styles/tokens.css';
import './styles/shell.css';
import './styles/eq.css';
import './styles/sound-map.css';
import './styles/sections.css';
import './styles/learn.css';
import './styles/ear.css';
import './styles/repair.css';
import './styles/studio.css';
import './styles/toolbox.css';
import './styles/now-playing.css';
import './ui/player.js';
import './views/fix.js';
import './views/studio.js';
import { onSave } from './progress.js';
import { route } from './router.js';
import { paintMap } from './ui/sound-map.js';
import { heat } from './views/ear.js';
import { home } from './views/learn.js';
import { tools } from './views/toolbox.js';

onSave(home);
onSave(heat);
addEventListener('hashchange', route);
home();
heat();
tools();
paintMap();
route();

// offline and instant reopen once installed; only over http(s), not when the file is opened from disk
if (location.protocol.startsWith('http')) {
  // the manifest only over the web: browsers refuse to load it from a file opened from disk
  document.head.append(
    Object.assign(document.createElement('link'), { rel: 'manifest', href: '/manifest.webmanifest' }),
  );
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  // a new release took over in the background: offer a reload instead of waiting for the next visit
  const hadWorker = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadWorker) return; // the very first install is not an update
    document.getElementById('update').hidden = false;
    document.getElementById('updatego').onclick = () => location.reload();
  });
}
