// Opening audit (dev only, needs Stockfish): for every course line, how much each of YOUR moves gives away compared
// with Stockfish's best (depth 16), and how the line's final position stands for you.
// Usage: STOCKFISH=/usr/games/stockfish node tools/audit-openings.mjs audit.json
import { writeFileSync } from 'node:fs';
import { SF, C } from './lichess/sf.mjs';
const WORKERS = +(process.env.WORKERS || 4), DEPTH = +(process.env.DEPTH || 16);
const uci = (m) => C.sqName(m.from) + C.sqName(m.to) + (m.promo ? m.promo.toLowerCase() : '');
const jobs = [], cache = new Map();
for (const c of C.COURSES) c.lines.forEach((l, i) => { const L = C.parseLine(l[1]);
  L.mv.forEach((x, k) => { if (L.pos[k].t === c.side) jobs.push({ fen: C.toFen(L.pos[k]), m: uci(x.m) }); });
  jobs.push({ fen: C.toFen(L.pos.at(-1)), end: true }); });
const uniq = [...new Map(jobs.map((j) => [j.fen + '|' + (j.m || 'end'), j])).values()];
console.log(`${uniq.length} positions to check`);
let next = 0;
async function work() { const sf = new SF();
  while (next < uniq.length) { const j = uniq[next++], P = C.fromFen(j.fen);
    if (j.end) { const t = await sf.top(P, { multipv: 1, depth: DEPTH - 2 }); cache.set(j.fen + '|end', t.length ? t[0].s : 0); continue; }
    const t = await sf.top(P, { multipv: 4, depth: DEPTH }); let mine = t.find((x) => x.pv[0] === j.m);
    let s = mine ? mine.s : null;
    if (s == null) { const m = C.legal(P).find((x) => uci(x) === j.m), Q = C.make(P, m), r = await sf.top(Q, { multipv: 1, depth: DEPTH - 1 }); s = r.length ? -r[0].s : 0; }
    cache.set(j.fen + '|' + j.m, { best: t[0].s, bestSan: t[0].san[0], played: s });
    if (next % 200 === 0) process.stdout.write(`${next} `); }
  sf.quit(); }
await Promise.all(Array.from({ length: WORKERS }, work));
const out = [];
for (const c of C.COURSES) c.lines.forEach((l, i) => { const L = C.parseLine(l[1]); const moves = [];
  L.mv.forEach((x, k) => { if (L.pos[k].t !== c.side) return; const r = cache.get(C.toFen(L.pos[k]) + '|' + uci(x.m)); moves.push({ k, san: x.san, loss: Math.max(0, r.best - r.played), best: r.bestSan, evalBefore: r.best }); });
  const endFen = C.toFen(L.pos.at(-1)), e = cache.get(endFen + '|end'), forMe = L.pos.at(-1).t === c.side ? e : -e;
  out.push({ course: c.id, name: c.name, side: c.side, i, line: l[0], dev: !!l[4], elo: l[3], moves: l[1], worst: moves.reduce((a, m) => (m.loss > a.loss ? m : a), { loss: 0 }), end: forMe, all: moves }); });
writeFileSync(process.argv[2] || 'audit.json', JSON.stringify(out));
console.log('\nwrote', out.length, 'lines');
