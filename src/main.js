// Entry point: loads every screen, wires progress refreshes, then routes to the current hash.
import './compat.js';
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
import './ui/player.js';
import './views/fix.js';
import './views/studio.js';
import { onSave } from './progress.js';
import { route } from './router.js';
import { ruleBand } from './ui/log-paper.js';
import { paintMap } from './ui/sound-map.js';
import { heat } from './views/ear.js';
import { home } from './views/learn.js';
import { tools } from './views/toolbox.js';

// every section opens on printed chart paper
document.querySelectorAll('#hero, .view > .band:first-child:not(.plain)').forEach(ruleBand);
onSave(home);
onSave(heat);
addEventListener('hashchange', route);
home();
heat();
tools();
paintMap();
route();
