// Calibrates the Play tab's bots. Dev only (Stockfish 16 for analysis; the app's own Stockfish 10 runs in Node via tools/lib/sf10.mjs).
//
// Two measurements:
//  • measure — the "plays like" rating of a Stockfish 10 skill level, on the Rating check's scale: the bot answers a pool of
//    positions from real rated games, and the human calibration in data/rating-check.js (how players of each rating moved
//    in such positions) turns its answers into a rating. This anchors Stockfish's skills 0–4 (SKC in src/play.js).
//  • match — bot vs bot games. Everything else is placed this way, from those anchors: higher Stockfish skills and the
//    built-in engine both look much better move by move than they play (their mistakes are rarer but bigger than a
//    human's), so "measure" overrates them. Results used for SKC: skills 0→1→2→3→4 +168, +70, +191, +228 (games agree
//    with "measure"), 4 vs 8 +241, 8 vs 12 +301, 12 vs 16 and 16 vs 20 about +600 each (40 games per match).
//
//   node tools/calibrate-bots.mjs pool samples.json pool.json          positions (from tools/rating-check.mjs sample),
//                                                                       every legal move analysed with Stockfish 16
//   node tools/calibrate-bots.mjs measure pool.json 800,1500,2400       the app's level for each rating (built-in levels
//                                                                       are overrated, see above); env SKILL=n [MS=n] for
//                                                                       one fixed skill; REPS=n answers per position (2)
//   node tools/calibrate-bots.mjs match A B 40                          A vs B, alternating colours, from course openings;
//                                                                       A/B: app:<rating> | sk:<skill> | set:[p,depth,noise]
//                                                                       | think:<depth>:<ms>
//
// The scale is Lichess rapid/classical, 600–2500 (the range of the calibration data). Think times are measured on
// this machine — phones are slower, so time-limited levels play a bit weaker there.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { SF, C } from './lichess/sf.mjs';
import { ROOT, load } from './lib/load.mjs';
import { SF10 } from './lib/sf10.mjs';
const WP = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
const [mode, inp, arg, arg2] = process.argv.slice(2);
let seed = 7; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const uci = (m) => C.sqName(m.from) + C.sqName(m.to) + (m.promo ? m.promo.toLowerCase() : '');
// the Play tab's own level settings, read from src/play.js
const playSrc = readFileSync(join(ROOT, 'src/play.js'), 'utf8'), grab = (re) => { const m = playSrc.match(re); if (!m) throw new Error('src/play.js changed: ' + re); return m[1]; };
const SKILL = new Function(grab(/^(const SKC=.*)$/m) + '\n' + grab(/^(const SKILL=.*)$/m) + '\nreturn SKILL;')(), useSF = eval(grab(/const useSF=(e=>[^;]+);/)), MS = eval('sk=>' + grab(/ms=([^;,]+sk\*\d+)[;,]/));
const E = load({ play: true }); let sf10;
// one move by a bot spec
async function botMove(spec, P) {
  const L = C.legal(P); if (L.length === 1) return L[0]; const [k, a, b] = spec.split(':');
  if (k === 'set') { const [p, d, n] = JSON.parse(a); return E.noisy(P, L, p, d, n); }
  if (k === 'think') return E.think(P, +a, +b).m;
  let s; if (k === 'sk') s = +a; else if (k === 'app') { if (!useSF(+a)) return E.choose(P, +a, Array(20).fill('x')); const f = SKILL(+a); s = Math.floor(f) + (Math.random() < f % 1 ? 1 : 0); }
  else throw new Error('bot spec ' + spec);
  const u = await sf10.move(C.toFen(P) + ' 0 1', s, b ? +b : MS(s)); return L.find((m) => uci(m) === u); }
if (mode === 'pool') {
  const all = JSON.parse(readFileSync(inp, 'utf8')), N = +(process.env.POOL || 500), pick = [];
  const c = all.filter((x) => x.gap >= 8), q = all.filter((x) => x.gap < 8);
  for (const [xs, n] of [[c, Math.round(N * 0.65)], [q, Math.round(N * 0.35)]]) for (let k = 0; k < n; k++) pick.push(xs.splice(Math.floor(rnd() * xs.length), 1)[0]);
  const sfs = Array.from({ length: +(process.env.ENGINES || 4) }, () => new SF()); let i = 0; const out = [];
  await Promise.all(sfs.map(async (sf) => { while (i < pick.length) { const x = pick[i++], P = C.fromFen(x.fen), n = C.legal(P).length, top = await sf.top(P, { multipv: n, depth: +(process.env.DEPTH || 12) });
    if (top.length < n) continue; const best = WP(top[0].s), mv = {}; for (const t of top) mv[t.san[0]] = +Math.max(0, best - WP(t.s)).toFixed(1);
    out.push({ fen: x.fen, mv, t: best - WP(top[1].s) >= 8 ? 'c' : 'q' }); if (out.length % 50 === 0) console.error(out.length); } }));
  sfs.forEach((s) => s.quit()); writeFileSync(arg, JSON.stringify(out)); console.log('wrote', out.length, 'positions');
}
if (mode === 'measure') {
  const ctx = {}; vm.createContext(ctx); vm.runInContext(readFileSync(join(ROOT, 'data/rating-check.js'), 'utf8') + ';this.R={RC_BINS,RC_GRID,RC_CAL}', ctx);
  const { RC_BINS: BINS, RC_GRID: GRID, RC_CAL: CAL } = ctx.R, binOf = (w) => { let k = 0; while (k < BINS.length && w >= BINS[k]) k++; return k; };
  const pool = JSON.parse(readFileSync(inp, 'utf8')), REPS = +(process.env.REPS || 2); sf10 = await new SF10().ready();
  for (const elo of (arg || '800').split(',').map(Number)) {
    const spec = process.env.SKILL ? `sk:${process.env.SKILL}${process.env.MS ? ':' + process.env.MS : ''}` : `app:${elo}`;
    let lp = GRID.map(() => 0), wsum = 0, n = 0, big = 0; const t0 = Date.now();
    for (let r = 0; r < REPS; r++) for (const x of pool) { const P = C.fromFen(x.fen), m = await botMove(spec, P), san = C.toSan(P, m), w = x.mv[san] ?? x.mv[san.replace(/[+#]$/, '')] ?? 50;
      lp = lp.map((v, g) => v + Math.log(CAL[x.t][g][binOf(w)])); wsum += w; n++; if (w >= 20) big++; }
    const mx = Math.max(...lp), p = lp.map((v) => Math.exp(v - mx)), s = p.reduce((a, b) => a + b, 0); let est = 0; p.forEach((v, g) => (est += v / s * GRID[g]));
    const lab = est <= GRID[0] + 25 ? '≤' + GRID[0] : est >= GRID.at(-1) - 25 ? '≥' + GRID.at(-1) : Math.round(est);
    console.log(`${spec.padEnd(10)}: plays like ${lab}  (avg win% lost ${(wsum / n).toFixed(1)}, blunders ${(big / n * 100).toFixed(0)}%, ${((Date.now() - t0) / n).toFixed(0)} ms/move)`);
  }
  sf10.quit();
}
if (mode === 'match') {
  sf10 = await new SF10().ready(); const judge = new SF(), N = +(arg2 || 30);
  const lines = C.COURSES.flatMap((c) => c.lines.map((l) => l[1].trim().split(/\s+/))).filter((t) => t.length >= 8);
  let score = 0; const res = [];
  for (let g = 0; g < N; g++) { // each opening twice, colours swapped; adjudicated by Stockfish 16 at ±7 pawns, or at move 120
    let P = C.parseFrom(C.startPos(), lines[(g >> 1) * 7919 % lines.length].slice(0, 8).join(' ')).pos.at(-1); const aWhite = g % 2 === 0, seen = {}; let r = null;
    for (let ply = 0; ply < 240 && r === null; ply++) { const L = C.legal(P); if (!L.length) { r = C.inCheck(P, P.t) ? (P.t === 'w' ? 0 : 1) : 0.5; break; }
      const k = C.toFen(P); seen[k] = (seen[k] || 0) + 1; if (seen[k] >= 3 || !P.b.some((p) => p && !'Kk'.includes(p))) { r = 0.5; break; }
      if (ply % 12 === 11) { const e = (await judge.top(P, { multipv: 1, depth: 10 }))[0], w = P.t === 'w' ? e.s : -e.s; if (Math.abs(w) > 700) { r = w > 0 ? 1 : 0; break; } }
      P = C.make(P, await botMove((P.t === 'w') === aWhite ? inp : arg, P)); }
    if (r === null) { const e = (await judge.top(P, { multipv: 1, depth: 12 }))[0], w = P.t === 'w' ? e.s : -e.s; r = w > 200 ? 1 : w < -200 ? 0 : 0.5; }
    const sa = aWhite ? r : 1 - r; score += sa; res.push(sa === 0.5 ? '½' : sa); }
  const p = Math.min(0.97, Math.max(0.03, score / N));
  console.log(`${inp} vs ${arg}: ${score}/${N} for the first → ${Math.round(-400 * Math.log10(1 / p - 1))} Elo  [${res.join('')}]`);
  sf10.quit(); judge.quit();
}
