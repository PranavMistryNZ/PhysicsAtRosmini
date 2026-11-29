// Builds src/progress/fixtures/legacy-codes.json by running the old site's own legacy/assets/progress.js.
// The codes and the report text in it are the reference the TypeScript port must still read and match.
// Run with: node scripts/make-code-fixtures.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

process.env.TZ = 'UTC';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FIXED_TIME = Date.UTC(2026, 2, 14, 12, 0, 0);

const store = new Map();
const localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => void store.set(key, String(value)),
  removeItem: (key) => void store.delete(key),
  key: (index) => [...store.keys()][index] ?? null,
  get length() {
    return store.size;
  },
};

class FixedDate extends Date {
  constructor(...args) {
    super(...(args.length ? args : [FIXED_TIME]));
  }
}

const window = { localStorage, CompressionStream, DecompressionStream, addEventListener() {}, Date: FixedDate };
const context = vm.createContext({
  window,
  localStorage,
  document: { readyState: 'complete', querySelector: () => null, addEventListener() {} },
  Date: FixedDate,
  Response,
  Blob,
  TextEncoder,
  TextDecoder,
  CompressionStream,
  DecompressionStream,
  atob,
  btoa,
  console,
});
vm.runInContext(readFileSync(resolve(root, 'legacy/assets/progress.js'), 'utf8'), context, { filename: 'progress.js' });
const legacy = window.SiteProgress;

const summary = (id, overrides) => ({
  id,
  total: 20,
  conf: 8,
  get: 6,
  not: 2,
  weak: ['Doppler effect', 'beats'],
  quiz: [['Mixed quiz', 7, 10]],
  quizN: 3,
  exams: [{ d: '2026-02-01', q: ['Q1', 'Q2'], g: ['A', 'M'], timed: true }],
  ceo: [4, 2],
  spot: 3,
  draw: 2,
  rr: 5,
  t: FIXED_TIME,
  ...overrides,
});

const state = {
  'nx-scope': { 'wave-1': 2, 'wave-2': 1 },
  'nx-best-mixed': 7,
  'mech-scope': { m1: 2 },
  'y12mech-ratings': { r1: 1 },
  'y12mech-order-2026': ['b', 'a'],
  'y12nuc-ex-alpha': { done: true },
  'site-sum-y13waves': summary('y13waves'),
  'site-sum-y12mech': summary('y12mech', { quizN: 1, quiz: [['Forces', 5, 5]], exams: [], ceo: null, spot: null, draw: 0, rr: 0 }),
  'site-me': { name: 'Test Student' },
};
for (const [key, value] of Object.entries(state)) legacy.set(key, value);

const base64Url = (text) => Buffer.from(text).toString('base64url');

const oldCodeBodies = {
  'W13.': { 'nx-scope': { 'wave-1': 2 }, 'nx-best-mixed': 4 },
  'E13.': { 'emag-scope': { e1: 1 }, 'emag-ceo': { done: 3 } },
  'W12.': { ratings: { w1: 2 }, 'ex-alpha': { done: true } },
  'M12.': { ratings: { m1: 1 }, 'order-2026': ['b', 'a'], 'best-forces': 3 },
  'E12.': { ratings: { c1: 2 }, 'rr-done': 4 },
  'N12.': { ratings: { n1: 0 }, 'exm-decay': { done: true } },
  'P12.': { ratings: { p1: 1 }, 'best-graphs': 2 },
};

const legacyCodes = {};
for (const [prefix, body] of Object.entries(oldCodeBodies)) {
  const code = prefix + base64Url(JSON.stringify(body));
  legacyCodes[prefix] = { code, decoded: await legacy.decode(code) };
}

const data = legacy.collect('Test Student');
const pr1 = await legacy.encode(data);

delete window.CompressionStream;
const pr0 = await legacy.encode(data);

const fixtures = {
  note: 'Made by scripts/make-code-fixtures.mjs with the old legacy/assets/progress.js. Do not edit by hand.',
  fixedTime: FIXED_TIME,
  state,
  data,
  pr1,
  pr0,
  legacyCodes,
  report: legacy.report('Test Student', legacy.summaries(), pr1),
};

const outFile = resolve(root, 'src/progress/fixtures/legacy-codes.json');
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, `${JSON.stringify(fixtures, null, 2)}\n`);
console.log(`wrote ${outFile}`);
