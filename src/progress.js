// Learner progress, kept in this browser under the v1 key "tune.p".
import { store } from './audio/util.js';

export let P = store.get('p', {});
P = {
  les: P.les || {},
  zone: P.zone || {},
  lvl: P.lvl || {},
  job: P.job || {},
  n: P.n || 0,
};

const listeners = [];
/** Run fn after every save, so screens showing progress can refresh. */
export const onSave = (fn) => listeners.push(fn);

export function save() {
  store.set('p', P);
  listeners.forEach((fn) => fn());
}
