// Rating check — builds data/rating-check.js: test positions from real rated games, and a calibration of how players
// of each rating actually moved in such positions. Dev only (needs Stockfish and a games file).
//
//   1) node tools/rating-check.mjs sample games.jsonl samples.json   — picks positions from real games and analyses them
//   2) node tools/rating-check.mjs build samples.json                — fits the calibration, picks the test pool,
//                                                                       analyses every legal move there → data/rating-check.js
//
// games.jsonl: rated Lichess rapid/classical games {w, b, sans[], ev[]} (tools/lichess/stream-games.py).
// Each sample is one real move: the position (outside the opening book, move 8+, |eval| ≤ 3 pawns for the mover),
// the mover's rating and how much winning chance (Lichess's formula) the move lost against Stockfish's best.
// Only "critical" positions are used — where the second-best move already loses ≥ 8% winning chance — because
// those are the positions where stronger players choose better; in quiet positions almost everyone finds a fine move.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SF, C } from './lichess/sf.mjs';
import { ROOT } from './lib/load.mjs';
const WP = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
const uci = (m) => C.sqName(m.from) + C.sqName(m.to) + (m.promo ? m.promo.toLowerCase() : '');
const toks = C.COURSES.flatMap((c) => c.lines.map((l) => l[1].trim().split(/\s+/).map((s) => s.replace(/[+#]/g, ''))));
const bookLen = (sans) => { let n = 0; for (const t of toks) { let k = 0; while (k < t.length && k < sans.length && t[k] === sans[k]) k++; if (k > n) n = k; } return n; };
const cpOf = (e) => (e == null ? null : e[0] === '#' ? (+e.slice(1) > 0 ? 1 : -1) * 10000 : Math.round(parseFloat(e) * 100));
let seed = 20261207; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // mulberry32
export const BINS = [2, 5, 10, 20, 40]; // win-chance lost: <2, 2–5, 5–10, 10–20, 20–40, 40+
export const binOf = (w) => { let k = 0; while (k < BINS.length && w >= BINS[k]) k++; return k; };
const GAP = 8, DEPTH = +(process.env.DEPTH || 12), N_SF = +(process.env.ENGINES || 4);
// a pool of engines working through a queue
async function pool(items, fn) { const sfs = Array.from({ length: N_SF }, () => new SF()); let i = 0, done = 0; const t0 = Date.now();
  await Promise.all(sfs.map(async (sf) => { while (i < items.length) { const k = i++; items[k] = await fn(sf, items[k]); if (++done % 250 === 0) console.error(`${done}/${items.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`); } }));
  sfs.forEach((s) => s.quit()); return items; }
const [mode, inp, outp] = process.argv.slice(2);
if (mode === 'sample') {
  const PER_BAND = +(process.env.PER_BAND || 700), band = (r) => Math.max(600, Math.min(2500, Math.floor(r / 100) * 100)), cnt = {}, cand = [];
  for (const line of readFileSync(inp, 'utf8').split('\n')) { if (!line) continue; const g = JSON.parse(line);
    let P = C.startPos(); const pos = [], sans = []; let ok = true;
    for (const s of g.sans) { const m = C.parseSan(P, s.replace(/[?!]+$/, '')); if (!m) { ok = false; break; } pos.push(P); sans.push(C.toSan(P, m).replace(/[+#]/g, '')); P = C.make(P, m); }
    if (!ok) continue; const book = bookLen(sans), ev = [20, ...g.ev.map(cpOf)];
    for (const side of ['w', 'b']) { const rating = side === 'w' ? g.w : g.b, bd = band(rating); if ((cnt[bd] || 0) >= PER_BAND) continue;
      const idx = []; for (let i = Math.max(book, 14); i < Math.min(sans.length, 90); i++) { if (pos[i].t !== side || ev[i] == null) continue; const sg = side === 'w' ? 1 : -1;
        if (Math.abs(sg * ev[i]) <= 300 && C.legal(pos[i]).length >= 5) idx.push(i); }
      for (let k = 0; k < +(process.env.PICKS || 2) && idx.length; k++) { const i = idx.splice(Math.floor(rnd() * idx.length), 1)[0];
        cand.push({ fen: C.toFen(pos[i]), san: C.toSan(pos[i], C.parseSan(pos[i], sans[i])), r: rating }); cnt[bd] = (cnt[bd] || 0) + 1; } } }
  console.error('candidates', cand.length, JSON.stringify(cnt));
  await pool(cand, async (sf, x) => { const P = C.fromFen(x.fen), top = await sf.top(P, { multipv: 5, depth: DEPTH }); if (top.length < 2) return null;
    const best = WP(top[0].s), gap = best - WP(top[1].s), mine = top.find((t) => t.san[0] === x.san);
    let s; if (mine) s = mine.s; else { const Q = C.make(P, C.parseSan(P, x.san)); const t = (await sf.top(Q, { multipv: 1, depth: DEPTH - 1 }))[0]; s = t ? -t.s : -1e5; }
    return { ...x, gap: +gap.toFixed(1), w: +Math.max(0, best - WP(s)).toFixed(1) }; });
  writeFileSync(outp, JSON.stringify(cand.filter(Boolean))); console.error('wrote', cand.filter(Boolean).length);
}
if (mode === 'build') {
  const all = JSON.parse(readFileSync(inp, 'utf8')).map((x) => ({ ...x, t: x.gap >= GAP ? 'c' : 'q' }));
  const GRID = []; for (let r = 600; r <= 2500; r += 50) GRID.push(r);
  const clamp = (r) => Math.min(2500, Math.max(600, r));
  // calibration: P(bin | rating) for critical (c) and calm (q) positions on a 50-point grid, kernel-smoothed (σ = 120)
  const fit = (xs) => GRID.map((g) => { const p = Array(BINS.length + 1).fill(0.5);
    for (const x of xs) { const d = (clamp(x.r) - g) / 120, w = Math.exp(-d * d / 2); if (w > 1e-3) p[binOf(x.w)] += w; }
    const t = p.reduce((a, b) => a + b, 0); return p.map((v) => +(v / t).toFixed(4)); });
  const cal = (xs) => ({ c: fit(xs.filter((x) => x.t === 'c')), q: fit(xs.filter((x) => x.t === 'q')) });
  const NC = +(process.env.NC || 15), NQ = +(process.env.NQ || 9), PSD = +(process.env.PRIOR_SD || 550); // test size (as in the app) and prior spread
  const post = (CAL, ans) => { let lp = GRID.map((r) => -(((r - 1400) / PSD) ** 2) / 2); for (const a of ans) lp = lp.map((v, g) => v + Math.log(CAL[a.t][g][binOf(a.w)]));
    const mx = Math.max(...lp), p = lp.map((v) => Math.exp(v - mx)), s = p.reduce((a, b) => a + b, 0); return p.map((v) => v / s); };
  const summ = (p) => { let m = 0; p.forEach((v, g) => (m += v * GRID[g])); const q = (t) => { let c = 0; for (let g = 0; g < GRID.length; g++) { c += p[g]; if (c >= t) return GRID[g]; } return GRID.at(-1); }; return { est: m, lo: q(0.1), hi: q(0.9) }; };
  // validation: calibrate on 75%, simulate tests for players of known rating from the other 25% (real in-game moves)
  const train = [], test = []; for (const x of all) (rnd() < 0.75 ? train : test).push(x);
  const CV = cal(train); console.log('critical', all.filter((x) => x.t === 'c').length, 'calm', all.filter((x) => x.t === 'q').length, 'of', all.length);
  let tot = 0, totN = 0, cover = 0;
  for (const R of [700, 900, 1100, 1300, 1500, 1700, 1900, 2100, 2300]) {
    const near = test.filter((x) => Math.abs(x.r - R) <= 50), c = near.filter((x) => x.t === 'c'), q = near.filter((x) => x.t === 'q'); const errs = [];
    for (let k = 0; k < 400; k++) { const ans = [...Array(NC)].map(() => c[Math.floor(rnd() * c.length)]).concat([...Array(NQ)].map(() => q[Math.floor(rnd() * q.length)]));
      const s = summ(post(CV, ans)); errs.push(s.est - R); if (R >= s.lo && R <= s.hi) cover++; }
    const mae = errs.reduce((a, e) => a + Math.abs(e), 0) / errs.length, bias = errs.reduce((a, e) => a + e, 0) / errs.length; tot += mae; totN++;
    console.log(`true ${R}: typical error ${mae.toFixed(0)}, bias ${bias.toFixed(0)} (n ${c.length}c/${q.length}q)`); }
  console.log(`average error ${(tot / totN).toFixed(0)}; 80% range covers the true rating ${(cover / totN / 4).toFixed(0)}%`);
  if (process.env.VALIDATE_ONLY) process.exit(0);
  const CAL = cal(all);
  // the test pool: critical and calm positions, spread over the original players' ratings, every legal move analysed
  const POOL = +(process.env.POOL || 160), pickT = (t, n) => { const xs = all.filter((x) => x.t === t).sort((a, b) => a.r - b.r), out = []; for (let k = 0; k < n; k++) out.push(xs[Math.floor((k + 0.5) / n * xs.length)]); return out; };
  const picked = [...pickT('c', Math.round(POOL * 0.65)), ...pickT('q', Math.round(POOL * 0.35))];
  const pos = await pool(picked.map((x) => ({ fen: x.fen })), async (sf, x) => { const P = C.fromFen(x.fen), n = C.legal(P).length, top = await sf.top(P, { multipv: n, depth: DEPTH });
    if (top.length < n) return null; const best = WP(top[0].s), mv = {}; for (const t of top) mv[t.san[0]] = Math.round(Math.max(0, best - WP(t.s)));
    return { fen: x.fen, mv, t: best - WP(top[1].s) >= GAP ? 'c' : 'q' }; });
  const P = pos.filter(Boolean);
  writeFileSync(join(ROOT, 'data/rating-check.js'), `// Generated by tools/rating-check.mjs from ${all.length} moves in rated Lichess rapid/classical games (CC0), analysed with
// Stockfish. RC_CAL.c / .q: for each rating in RC_GRID, how likely a move in a critical (c) or calm (q) position loses <2,
// 2–5, 5–10, 10–20, 20–40 or 40+ % winning chance. RC_POS: test positions, with the winning chance each legal move loses.
const RC_BINS=${JSON.stringify(BINS)},RC_GRID=${JSON.stringify(GRID)},RC_CAL=${JSON.stringify(CAL)};
const RC_POS=${JSON.stringify(P)};\n`);
  console.log('wrote', P.length, 'test positions', P.filter((x) => x.t === 'c').length, 'critical');
}
