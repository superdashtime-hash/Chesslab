// Finds popular opponent replies that no course answers and writes answer lines to data/opening-gaps.js.
// Dev only. Needs Stockfish and a move-statistics file built from real games (tools/lichess/README.md):
//   STOCKFISH=/usr/games/stockfish node tools/fill-gaps.mjs tree.json [minGames=1000] [--append]
// --append keeps the lines already in data/opening-gaps.js (and counts them as covered), adding answers one layer deeper.
// A "gap": at a position some course passes through, with the opponent to move, a move played ≥8% of the time and
// in ≥ minGames games for which no course of that colour has a continuation. The answer line continues with
//   • your moves: the most popular human move if Stockfish rates it within 0.3 pawns of its best, else Stockfish's best;
//   • opponent moves: the most popular human reply (when there's enough data), else Stockfish's best;
// for up to 4 of your moves, and is kept only if the final position is sound for you by Stockfish: ≥ -0.4 as White,
// ≥ -0.8 as Black (several Black defences start slightly worse by Stockfish, and their own main lines end similarly).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SF, C } from './lichess/sf.mjs';
import { ROOT } from './lib/load.mjs';
const { counts } = JSON.parse(readFileSync(process.argv[2], 'utf8')), MIN = +(process.argv[3] || 1000), DEPTH = 15, APPEND = process.argv.includes('--append');
const norm = (s) => s.replace(/[+#]/g, ''), toks = (l) => C.parseLine(l).mv.map((x) => norm(x.san));
const num = (p) => Math.floor(p / 2) + 1 + (p % 2 ? '…' : '.');
const cov = { w: new Map(), b: new Map() }, through = { w: new Map(), b: new Map() };
for (const c of C.COURSES) for (const l of c.lines) { if (!APPEND && /of club games here/.test(l[2] || '')) continue; // ignore this tool's own earlier output (unless appending)
  const t = toks(l[1]);
  for (let k = 0; k < t.length; k++) { const p = t.slice(0, k).join(' ');
    if (!cov[c.side].has(p)) cov[c.side].set(p, new Set()); cov[c.side].get(p).add(t[k]);
    if (!through[c.side].has(p)) through[c.side].set(p, new Map()); const m = through[c.side].get(p); m.set(c.id, (m.get(c.id) || 0) + (l[4] ? 1 : 3)); } }
const gaps = [];
for (const side of ['w', 'b']) for (const [p, next] of cov[side]) {
  const plies = p ? p.split(' ').length : 0; if ((plies % 2 === 0) !== (side === 'b') || plies > 16) continue;
  const cnt = counts[p]; if (!cnt) continue; const tot = Object.values(cnt).reduce((a, b) => a + b, 0);
  for (const [m, n] of Object.entries(cnt)) if (!next.has(m) && n >= MIN && n / tot >= 0.08) {
    const owners = [...through[side].get(p).entries()].filter(([id]) => !/^traps/.test(id)).sort((a, b) => b[1] - a[1]);
    if (owners.length) gaps.push({ side, p, m, n, share: Math.round((1000 * n) / tot) / 10, owner: owners[0][0] }); } }
gaps.sort((a, b) => b.n - a.n);
console.log(`${gaps.length} gaps with ≥${MIN} games`);
const sf = new SF(), out = APPEND ? JSON.parse(JSON.stringify(C.GAP_LINES || {})) : {}, report = [];
const sanOf = (P, u) => { const m = C.legal(P).find((x) => C.sqName(x.from) + C.sqName(x.to) + (x.promo ? x.promo.toLowerCase() : '') === u); return m && C.toSan(P, m); };
for (const g of gaps) {
  const c = C.COURSES.find((x) => x.id === g.owner); let P = C.startPos(); const line = [];
  for (const s of [...(g.p ? g.p.split(' ') : []), g.m]) { const m = C.parseSan(P, s); line.push(C.toSan(P, m)); P = C.make(P, m); }
  const gapPly = line.length - 1; let mine = 0, firstAnswer = null, ok = true;
  while (mine < 4 && C.legal(P).length) {
    const key = line.map(norm).join(' '), cnt = counts[key] || {}, tot = Object.values(cnt).reduce((a, b) => a + b, 0);
    const pop = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
    let san;
    if (P.t === c.side) { const t = await sf.top(P, { multipv: 4, depth: DEPTH }); if (!t.length) break;
      const good = new Set(t.filter((x) => x.s >= t[0].s - 30).map((x) => norm(sanOf(P, x.pv[0]))));
      san = (tot >= 40 && pop.find(([m]) => good.has(m)) || [])[0] || norm(t[0].san[0]); mine++; }
    else { if (tot >= 60 && pop[0][1] >= 25) san = pop[0][0]; else { const t = await sf.top(P, { multipv: 1, depth: DEPTH }); if (!t.length) break; san = norm(t[0].san[0]); } }
    const m = C.parseSan(P, san); if (!m) { ok = false; break; }
    if (P.t === c.side && !firstAnswer) firstAnswer = { P, m, san: C.toSan(P, m), ply: line.length };
    line.push(C.toSan(P, m)); P = C.make(P, m);
  }
  if (!ok || mine < 2) { report.push(`skip (too short) ${g.p} → ${g.m}`); continue; }
  const end = await sf.top(P, { multipv: 1, depth: DEPTH + 1 }), forMe = !end.length ? 0 : (P.t === c.side ? end[0].s : -end[0].s);
  if (forMe < (c.side === 'w' ? -40 : -80)) { report.push(`skip (ends ${(forMe / 100).toFixed(2)} for you) ${c.id}: ${line.join(' ')}`); continue; }
  const how = forMe >= 100 ? 'You come out clearly better.' : forMe >= 30 ? 'You come out a little better.' : forMe >= -40 ? 'The position is balanced and comfortable to play.' : 'A normal position for this opening: your opponent has a little more space, you have a solid game.';
  const ex = C.explain(firstAnswer.P, firstAnswer.m, null); const why = ex ? ex.charAt(0).toLowerCase() + ex.slice(1).replace(/[.!]?$/, '.') : '';
  const idea = `Played in ${g.share}% of club games here. Answer with ${num(firstAnswer.ply)}${firstAnswer.san}: ${why} ${how}`;
  const elo = Math.max(800, Math.min(2200, Math.round((c.elo || 1400) / 100) * 100));
  (out[c.id] = out[c.id] || []).push([`If ${num(gapPly)}${line[gapPly]}`, line.join(' '), idea, elo]);
  report.push(`added ${c.id.padEnd(12)} ${(forMe / 100).toFixed(2).padStart(6)}  If ${num(gapPly)}${line[gapPly]}  (${g.n} games, ${g.share}%) — ${line.join(' ')}`);
}
sf.quit();
const body = Object.entries(out).map(([id, ls]) => `${JSON.stringify(id)}:[\n` + ls.map((l) => ' ' + JSON.stringify(l)).join(',\n') + ']').join(',\n');
writeFileSync(join(ROOT, 'data/opening-gaps.js'), `// Generated by tools/fill-gaps.mjs — answers to popular opponent replies that no course covered (from ${MIN}+ club games
// each, checked with Stockfish). Do not edit by hand; re-run the tool instead. Format: {courseId: [[name, moves, idea, elo], …]}
const GAP_LINES={\n${body}};\n`);
console.log(report.join('\n'));
console.log(`\nwrote ${Object.values(out).reduce((a, l) => a + l.length, 0)} lines for ${Object.keys(out).length} courses`);
