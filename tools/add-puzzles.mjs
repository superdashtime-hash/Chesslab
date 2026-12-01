// Merges mined puzzles (JSON array from mine-puzzles.mjs) into data/puzzles.js,
// skipping duplicates and anything that doesn't replay legally.
// Usage: node tools/add-puzzles.mjs mined.json [more.json …]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load, ROOT } from './lib/load.mjs';

const C = load();
const file = join(ROOT, 'data/puzzles.js');
const src = readFileSync(file, 'utf8');
const header = src.slice(0, src.indexOf('const PUZZLES='));
const list = [...C.PUZZLES].map((z) => ({ ...z }));
const have = new Set(list.map((z) => z.fen));
let added = 0;
for (const f of process.argv.slice(2)) {
  for (const z of JSON.parse(readFileSync(f, 'utf8'))) {
    if (have.has(z.fen)) continue;
    try { C.parseFrom(C.fromFen(z.fen), z.moves); } catch { console.warn('skipped (illegal):', z.fen); continue; }
    const o = { fen: z.fen, moves: z.moves, r: z.r, th: z.th, src: z.src };
    if (z.kd) o.kd = z.kd;
    for (const k of ['line', 'ph', 'mv']) if (z[k] !== undefined) o[k] = z[k]; // "After the opening" puzzles
    list.push(o); have.add(z.fen); added++;
  }
}
writeFileSync(file, header + 'const PUZZLES=[' + list.map((z) => JSON.stringify(z)).join(',\n') + '];\n');
console.log(`Added ${added} puzzles (total ${list.length}). Run \`npm test\` to rebuild and verify.`);
