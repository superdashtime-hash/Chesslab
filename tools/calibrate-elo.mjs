// Calibrates "You played like ~Elo" (Game review) against real games. For every player in a set of rated Lichess
// rapid/classical games that carry engine evaluations, it measures the average win-chance lost per move in
// competitive positions (|eval| < 4 pawns, opening-book moves excluded), the same way src/review.js does, and then
// tabulates that number's 25th / 50th / 75th percentile for each 100-point rating band. In tests this predicted
// rating better than accuracy or average centipawn loss (Spearman 0.42 vs 0.35 and 0.39).
//
// Input: JSON lines {w, b, sans[], ev[]} (ev = Lichess [%eval] after each move). See README → "Elo estimate".
// Usage: node tools/calibrate-elo.mjs games.jsonl  → prints the ELO_CAL table for src/review.js
// (games.jsonl: one rated game per line, {w, b, sans[], ev[]}, e.g. streamed from database.lichess.org.)
import { readFileSync } from 'node:fs';
import { load } from './lib/load.mjs';
const C = load();
const WP = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
const MACC = (d) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * d) - 3.1669));
const toks = C.COURSES.flatMap((c) => c.lines.map((l) => l[1].trim().split(/\s+/).map((s) => s.replace(/[+#]/g, ''))));
const bookLen = (sans) => { let n = 0; for (const t of toks) { let k = 0; while (k < t.length && k < sans.length && t[k] === sans[k]) k++; if (k > n) n = k; } return Math.min(n, 20); };
const cp = (e, mover) => (e == null ? null : e[0] === '#' ? (+e.slice(1) > 0 ? 1 : -1) * (10000 - 2 * Math.abs(+e.slice(1))) : Math.round(parseFloat(e) * 100));
const samples = [];
for (const line of readFileSync(process.argv[2], 'utf8').split('\n')) {
  if (!line) continue; const g = JSON.parse(line);
  let P = C.startPos(); const sans = [], sides = []; let ok = true;
  for (const s of g.sans) { const m = C.parseSan(P, s); if (!m) { ok = false; break; } sides.push(P.t); sans.push(C.toSan(P, m).replace(/[+#]/g, '')); P = C.make(P, m); }
  if (!ok) continue;
  const ev = [20, ...g.ev.map((e) => cp(e))];
  if (ev.at(-1) == null && C.inCheck(P, P.t) && !C.legal(P).length) ev[ev.length - 1] = P.t === 'w' ? -10000 : 10000;
  if (ev.some((x) => x == null)) continue;
  const book = bookLen(sans);
  for (const side of ['w', 'b']) { const d = [];
    for (let i = book; i < sans.length; i++) { if (sides[i] !== side) continue; const sg = side === 'w' ? 1 : -1;
      if (Math.abs(ev[i]) < 400) d.push(Math.max(0, WP(sg * ev[i]) - WP(sg * ev[i + 1]))); }
    if (d.length >= 8) samples.push({ wpl: d.reduce((p, x) => p + x, 0) / d.length, elo: side === 'w' ? g.w : g.b }); }
}
// 100-point rating bands; percentiles of the win%-loss; then force each column to fall as rating rises
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); const i = (s.length - 1) * p, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const rows = [];
for (let lo = 500; lo < 2800; lo += 100) { const e = samples.filter((x) => x.elo >= lo && x.elo < lo + 100).map((x) => x.wpl); if (e.length < 80) continue; rows.push([lo + 50, q(e, 0.25), q(e, 0.5), q(e, 0.75), e.length]); }
for (const k of [1, 2, 3]) for (let changed = true; changed;) { changed = false; for (let i = 1; i < rows.length; i++) if (rows[i][k] > rows[i - 1][k]) { const m = (rows[i][k] + rows[i - 1][k]) / 2; rows[i][k] = rows[i - 1][k] = m; changed = true; } }
const f = (x) => Math.round(x * 100) / 100;
console.log(`players: ${samples.length}`);
console.log('const ELO_CAL=[' + rows.map((r) => `[${r[0]},${f(r[1])},${f(r[2])},${f(r[3])}]`).join(',') + ']; // [rating, win%-loss p25, median, p75]');
for (const r of rows) console.log(`${String(r[0]).padStart(4)}  n=${String(r[4]).padStart(5)}  p25 ${f(r[1])}  median ${f(r[2])}  p75 ${f(r[3])}`);
