// Mines "After the opening" puzzles with Stockfish: plays each opening line to its end, continues it as a
// realistic club game (mostly good moves, now and then a mistake), and keeps a position when
//   • the side to move's opponent has just made a real mistake (the eval swings by 1.8+ pawns),
//   • exactly one move wins (the second-best move is at least 1.5 pawns worse, or the win is a forced mate),
//   • the solution wins material or mates within a few moves, and
//   • it happens in the early middlegame (between the end of the line and move 30).
// The solution follows Stockfish's main line for as long as each of your moves stays the only winning one.
//
// Needs a Stockfish binary (dev only — the app itself never uses it):
//   node tools/mine-middlegame.mjs --stockfish /usr/games/stockfish --count 40 --workers 3 --out mined-mg.json
// Then review the file and merge with: node tools/add-puzzles.mjs mined-mg.json
import { writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { load } from './lib/load.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const BIN = arg('stockfish', 'stockfish'), COUNT = +arg('count', 30), WORKERS = +arg('workers', 2), OUT = arg('out', 'mined-mg.json');
const SEED = +arg('seed', Date.now() % 100000), MAXMOVE = 30, DEEP = +arg('depth', 18);
const C = load();

// small seeded RNG so runs can be repeated
let seed = SEED; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

class Engine {
  constructor() { this.p = spawn(BIN); this.buf = ''; this.hooks = [];
    this.p.stdout.on('data', (d) => { this.buf += d; let i; while ((i = this.buf.indexOf('\n')) >= 0) { const l = this.buf.slice(0, i).trim(); this.buf = this.buf.slice(i + 1); for (const h of [...this.hooks]) h(l); } });
    this.send('uci'); this.send('setoption name Hash value 128'); }
  send(s) { this.p.stdin.write(s + '\n'); }
  until(pred) { return new Promise((ok) => { const h = (l) => { if (pred(l)) { this.hooks.splice(this.hooks.indexOf(h), 1); ok(l); } }; this.hooks.push(h); }); }
  // top moves for the side to move: [{m, s (centipawns, mate = ±100000-n), mate, pv}]
  async top(P, n, depth) {
    const L = C.legal(P); n = Math.min(n, L.length); if (!n) return [];
    this.send('setoption name MultiPV value ' + n); this.send('isready'); await this.until((l) => l === 'readyok');
    const got = {}; const h = (l) => { const m = l.match(/ depth (\d+) .*multipv (\d+) score (cp|mate) (-?\d+).* pv (.+)$/); if (m && +m[1] === depth) got[m[2]] = { s: m[3] === 'mate' ? (+m[4] > 0 ? 1e5 - +m[4] : -1e5 - +m[4]) : +m[4], mate: m[3] === 'mate' ? +m[4] : 0, pv: m[5].split(' ') }; };
    this.hooks.push(h); this.send('position fen ' + C.toFen(P) + ' 0 1'); this.send('go depth ' + depth); await this.until((l) => l.startsWith('bestmove'));
    this.hooks.splice(this.hooks.indexOf(h), 1);
    return Object.values(got).map((x) => ({ ...x, m: uci(P, x.pv[0]) })).filter((x) => x.m).sort((a, b) => b.s - a.s);
  }
  quit() { this.p.kill(); }
}
const uci = (P, u) => C.legal(P).find((m) => C.sqName(m.from) + C.sqName(m.to) + (m.promo ? m.promo.toLowerCase() : '') === u);
const mat = (P, side) => P.b.reduce((t, p) => t + (p ? ({ P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 })[p.toUpperCase()] * ((p < 'a' ? 'w' : 'b') === side ? 1 : -1) : 0), 0);
const unique = (t) => t.length && (t.length === 1 || (t[0].mate > 0 && !(t[1].mate > 0)) || t[0].s - t[1].s >= 150);

// Follow the main line while each of our moves stays the only winning one; stop once the gain is banked.
async function solution(E, P0) {
  const me = P0.t, line = [], start = mat(P0, me); let P = P0, mate = 0;
  for (let k = 0; k < 4; k++) {
    const t = await E.top(P, 2, DEEP); if (!unique(t) || t[0].s < 150) return null;
    if (t[0].mate > 0) mate = mate || t[0].mate;
    line.push(t[0].m); P = C.make(P, t[0].m);
    if (!C.legal(P).length) return C.inCheck(P, P.t) ? { line, mate, P } : null;
    const r = (await E.top(P, 1, DEEP - 4))[0]; line.push(r.m); P = C.make(P, r.m);
    if (!mate && mat(P, me) - start >= 2) {
      // banked: material is up and stays up (no immediate recapture tactic)
      const after = (await E.top(P, 1, DEEP - 4))[0]; if (after && after.s >= 150) return { line, mate: 0, P };
    }
  }
  return null;
}

// Difficulty: how deep a search must look before it settles on the first move, how many moves you
// must find, and whether the first move is quiet or a sacrifice. One-move grabs of a loose piece are skipped.
const VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }, MINR = +arg('min', 1200);
async function rate(E, Q, sol, th) {
  const m = sol.line[0], mine = Math.ceil(sol.line.length / 2), reply = sol.line[1];
  const quiet = !m.cap && !m.promo && !(() => { const n = C.make(Q, m); return C.inCheck(n, n.t); })();
  const sac = reply && reply.to === m.to && VAL[m.p] > (m.cap ? VAL[m.cap.toUpperCase()] : 0);
  if (mine === 1 && m.cap && !sac && th !== 'Fork' && !sol.mate) return 0;
  let kd = 12; for (const d of [1, 2, 3, 4, 5, 6, 8, 10]) { const b = (await E.top(Q, 1, d))[0]; if (b && b.m.from === m.from && b.m.to === m.to) { kd = d; let stays = true;
    for (const d2 of [d + 1, d + 2]) { const b2 = (await E.top(Q, 1, d2))[0]; if (!(b2 && b2.m.from === m.from && b2.m.to === m.to)) stays = false; } if (stays) break; kd = 12; } }
  const r = 800 + 110 * kd + 170 * (mine - 1) + (quiet ? 250 : 0) + (sac ? 200 : 0);
  return Math.max(800, Math.min(2300, Math.round(r / 50) * 50));
}

async function game(E, c, i) {
  const ln = c.lines[i]; let P = C.parseLine(ln[1]).pos.at(-1); const start = C.parseLine(ln[1]).mv.length;
  for (let ply = start; ply < MAXMOVE * 2; ply++) {
    const t = await E.top(P, 5, 10); if (!t.length) return null;
    // the side to move errs now and then: a move that drops 1.8+ pawns but isn't absurd (keeps ≥ -6)
    const errs = t.filter((x) => t[0].s - x.s >= 180 && x.s > -600 && !x.mate);
    if (ply > start && errs.length && rnd() < 0.35) {
      const bad = errs[Math.floor(rnd() * errs.length)], Q = C.make(P, bad.m);
      const sol = await solution(E, Q);
      if (sol) {
        const fen = C.toFen(P), moves = [C.toSan(P, bad.m)]; let R = Q;
        for (const m of sol.line) { moves.push(C.toSan(R, m)); R = C.make(R, m); }
        if (C.legal(R).length === 0 && !C.inCheck(R, R.t)) return null;
        const res = { line: sol.line, mate: sol.mate }, th = sol.mate ? 'Mate in ' + Math.ceil(sol.line.length / 2) : C.gtheme(Q, res);
        const r = await rate(E, Q, sol, th); if (r < MINR) return null;
        return { fen, moves: moves.join(' '), r, th, src: c.name, line: ln[0], ph: 'mid', mv: Math.floor(ply / 2) + 1 };
      }
    }
    // otherwise play a good move: the best, or one within 0.3 pawns of it
    const ok = t.filter((x) => t[0].s - x.s <= 30); const pick = ok[Math.floor(rnd() * ok.length)];
    P = C.make(P, pick.m);
  }
  return null;
}

const jobs = []; for (const c of C.COURSES) c.lines.forEach((l, i) => jobs.push([c, i]));
for (let i = jobs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [jobs[i], jobs[j]] = [jobs[j], jobs[i]]; }
const found = [], seen = new Set(C.PUZZLES.map((z) => z.fen)), perLine = new Set(); let next = 0; const t0 = Date.now();
async function worker() {
  const E = new Engine();
  while (found.length < COUNT && next < jobs.length) {
    const [c, i] = jobs[next++]; const key = c.id + ':' + i; if (perLine.has(key)) continue;
    const z = await game(E, c, i);
    if (z && !seen.has(z.fen) && found.length < COUNT) { seen.add(z.fen); perLine.add(key); found.push(z);
      writeFileSync(OUT, JSON.stringify(found, null, 1)); // save as we go
      console.log(`[${found.length}/${COUNT}] ${z.th.padEnd(13)} ~${z.r}  move ${z.mv}  ${z.src}: ${z.line} — ${z.moves}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`); }
  }
  E.quit();
}
await Promise.all(Array.from({ length: WORKERS }, worker));
writeFileSync(OUT, JSON.stringify(found, null, 1));
console.log(`\nWrote ${found.length} puzzles to ${OUT} (seed ${SEED}).`);
