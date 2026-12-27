// Runs the v1 engine (commit fcc6350) in a sandbox and prints reference numbers for the refactor tests.
import { execSync } from 'node:child_process';
import vm from 'node:vm';

const src = execSync('git show fcc6350:src/engine.js', { encoding: 'utf8' });
const inert = new Proxy(function () {}, { get: () => inert, apply: () => inert, construct: () => inert });
const ctx = { document: inert, window: {}, localStorage: { getItem: () => null, setItem() {} }, console, Math, Float32Array, Float64Array };
vm.createContext(ctx);
vm.runInContext(src + ';globalThis.__x={resp,curve,FR,pk,ls,hs,autopre,zoneOf,hz,analyse}', ctx);
const { resp, curve, pk, ls, hs, autopre, zoneOf, hz, analyse } = ctx.__x;

const bands = [pk(1000, 6, 1), pk(250, -4.5, 2.5), ls(100, 5), hs(8000, -3), { t: 'HP', f: 80, g: 0, q: 0.71 }, { t: 'LP', f: 12000, g: 0, q: 0.71 }];
const freqs = [20, 50, 100, 250, 1000, 4000, 8000, 16000, 20000];
const sets = [[], [pk(1000, 6, 1)], bands];
const plain = v => JSON.parse(JSON.stringify(v));

const n = 96000, sr = 48000;
const ch = a => Float32Array.from({ length: n }, (_, i) => a * Math.sin(2 * Math.PI * 1000 * i / sr));
const L = ch(0.5), R = ch(0.25);
const buf = { numberOfChannels: 2, sampleRate: sr, length: n, duration: n / sr, getChannelData: i => (i ? R : L) };

console.log(JSON.stringify({
  resp: bands.flatMap(band => freqs.map(f => ({ band: plain(band), f, db: resp(band, f) }))),
  curve: sets.map(b => ({ bands: plain(b), y: plain(curve(b)) })),
  autopre: sets.map(b => ({ bands: plain(b), value: autopre(b) })),
  zoneOf: [20, 59, 60, 300, 799, 800, 5000, 19999].map(f => ({ f, zone: zoneOf(f) })),
  hz: [20, 999, 1000, 1500, 9949, 9950, 20000].map(f => [f, hz(f)]),
  analyse: plain(analyse(buf)),
}, null, 1));
