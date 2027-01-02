// Share links for an EQ, and backup files for saved progress. Both arrive from outside the app,
// so everything read here is checked and clamped before it is used.
import { clamp } from '../audio/util.js';

const TYPES = ['PK', 'LS', 'HS', 'HP', 'LP'];
// numbers use ',' for the decimal point so '.' can separate fields: PK.110.-6.1,4
const num = (v, digits) => String(+v.toFixed(digits)).replace('.', ',');

/** "PK.110.-6.1,4_HS.8000.2,5.0,71" — URL-safe, about 15 characters a filter. */
export const encodeShare = (bands) =>
  bands
    .slice(0, 10)
    .map((b) => [b.t, Math.round(b.f), num(b.g, 1), num(b.q, 2)].concat(b.on === false ? ['0'] : []).join('.'))
    .join('_');

/** Filters from a share code; unknown or broken parts are dropped, values clamped to the EQ's limits. */
export function parseShare(code) {
  const out = [];
  for (const part of String(code).slice(0, 400).split('_')) {
    const [t, f, g, q, on] = part.split('.');
    const n = (x) => Number(String(x).replace(',', '.'));
    if (!TYPES.includes(t) || ![f, g, q].every((x) => x !== undefined && x !== '' && Number.isFinite(n(x)))) continue;
    const shelf = t === 'LS' || t === 'HS';
    const b = {
      t,
      f: Math.round(clamp(n(f), 20, 20000)),
      g: clamp(n(g), -18, 18),
      q: shelf ? 0.71 : clamp(n(q), 0.3, 8),
    };
    if (on === '0') b.on = false;
    out.push(b);
    if (out.length === 10) break;
  }
  return out;
}

const APP = 'learn-audio-tuning';
const NOT_A_BACKUP = 'This file is not a Learn audio tuning backup.';

/** A backup file's text from the saved values (an object of localStorage key → stored string). */
export function makeBackup(store, date) {
  const data = {};
  for (const k of Object.keys(store)) if (k.startsWith('tune.')) data[k] = store[k];
  return JSON.stringify({ app: APP, version: 1, saved: date, data }, null, 1);
}

/** [[key, value], …] to restore. Throws a plain message when the file is not a backup. */
export function parseBackup(text) {
  if (text.length > 300000) throw Error('This file is too large to be a backup.');
  let o;
  try {
    o = JSON.parse(text);
  } catch {
    throw Error(NOT_A_BACKUP);
  }
  if (!o || o.app !== APP || typeof o.data !== 'object' || !o.data) throw Error(NOT_A_BACKUP);
  if ((o.version || 1) > 1)
    throw Error('This backup was made by a newer version of the app. Reload the page to update, then restore it.');
  const out = [];
  for (const [k, v] of Object.entries(o.data)) {
    if (typeof v !== 'string') throw Error(NOT_A_BACKUP);
    if (!k.startsWith('tune.')) continue;
    let parsed;
    try {
      parsed = JSON.parse(v);
    } catch {
      continue; // a value the app could not read back is skipped
    }
    // the two structured values must have the shape the app reads, or it would break after reload
    const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
    if (k === 'tune.eq' && !(Array.isArray(parsed) && parsed.every(isObj))) continue;
    if (k === 'tune.p' && !isObj(parsed)) continue;
    out.push([k, v]);
  }
  return out;
}
