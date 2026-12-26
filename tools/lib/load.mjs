// Loads the browser source files into a Node VM context so tools and tests
// use exactly the same code as the app. No dependencies.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CORE_FILES = [
  'src/rules.js', 'src/openings-1.js', 'src/openings-2.js', 'src/openings-3.js', 'src/openings-4.js', 'data/master-stats.js', 'src/openings-5.js', 'data/opening-gaps.js', 'src/openings-6.js',
  'data/puzzles.js', 'src/engine.js', 'src/explain.js',
];
const read = (f) => readFileSync(join(ROOT, f), 'utf8');

/**
 * Returns a context exposing the app's globals (COURSES, PUZZLES, legal, make, explain, …).
 * With { learn: true } it also loads the Learn lessons, using light DOM stubs.
 * With { generator: fn } it loads the puzzle generator; fn receives its postMessage calls.
 * With { play: true } it loads the Play-tab engine (think, choose, evalPos).
 */
export function load({ learn = false, generator = null, play = false } = {}) {
  const files = [...CORE_FILES, ...(learn ? ['src/lessons.js', 'src/theory.js', 'src/learn.js'] : []), ...(generator ? ['src/generator-worker.js'] : []), ...(play ? ['src/play-worker.js'] : [])];
  const stub = new Proxy(function () {}, { get: () => stub, apply: () => stub, set: () => true });
  const ctx = { console, Math, Date, JSON, Object, Array, Map, Set, String, Number, Error,
    store: {}, board: stub, $: () => stub, save() {}, glyph: () => '', postMessage: generator || (() => {}) };
  vm.createContext(ctx);
  const names = ['COURSES', 'PUZZLES', 'MASTER_STATS', 'startPos', 'legal', 'make', 'toSan', 'inCheck', 'gen', 'attacked',
    'GAP_LINES', 'parseLine', 'parseFrom', 'parseSan', 'fromFen', 'toFen', 'sqIdx', 'sqName',
    'gbest', 'gsearch', 'gqs', 'gmat', 'analyze', 'grate', 'gtheme', 'explain', 'refute', 'mateIn1'];
  if (learn) names.push('LESSONS', 'LFLAT', 'goalOk', 'defend', 'lrGrade', 'lrDue', 'store');
  if (generator) names.push('onmessage', 'genAccept', 'genPool');
  if (play) names.push('think', 'choose', 'noisy', 'evalPos', 'bookMove');
  vm.runInContext(files.map(read).join('\n;\n') + `\n;this.__api={${names.join(',')}};`, ctx, { filename: 'chess-lab' });
  return ctx.__api;
}
