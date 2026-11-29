// Mines new puzzles with the same generator the app uses (src/generator-worker.js).
// It plays games out of the opening lines, waits for a tactical mistake and keeps
// positions where exactly one move wins (verified by search).
//
// Usage: node tools/mine-puzzles.mjs [--mode easy|medium|hard] [--count 10]
//                                    [--side any|w|b] [--course any|<course id>] [--out mined.json]
// Then review the file and merge with: node tools/add-puzzles.mjs mined.json
import { writeFileSync } from 'node:fs';
import { load } from './lib/load.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const mode = arg('mode', 'medium'), count = +arg('count', 10), side = arg('side', 'any'), course = arg('course', 'any');
const out = arg('out', 'mined.json');

let last = null;
const api = load({ generator: (msg) => { if (msg.type === 'done') last = msg; } });
if (course !== 'any' && !api.COURSES.some((c) => c.id === course)) {
  console.error(`Unknown course "${course}". Ids: ${api.COURSES.map((c) => c.id).join(', ')}`);
  process.exit(1);
}
const found = [];
const seen = new Set(api.PUZZLES.map((z) => z.fen));
const t0 = Date.now();
while (found.length < count) {
  last = null;
  api.onmessage({ data: { mode, side, course } }); // runs until it finds one puzzle
  const z = last.z;
  if (seen.has(z.fen)) continue;
  seen.add(z.fen);
  found.push(z);
  console.log(`[${found.length}/${count}] ${z.th.padEnd(13)} ~${z.r}  ${z.src} — ${z.moves}  (${(last.ms / 1000).toFixed(1)}s)`);
}
writeFileSync(out, JSON.stringify(found, null, 1));
console.log(`\nWrote ${found.length} puzzles to ${out} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
