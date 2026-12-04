// Stockfish helper: top moves with scores, converted to SAN with Chess Lab's own rules.
import { load } from '../lib/load.mjs';
import { spawn } from 'node:child_process';
export const C = load();
export class SF {
  constructor() { this.p = spawn(process.env.STOCKFISH || 'stockfish'); this.buf = ''; this.waiters = [];
    this.p.stdout.on('data', (d) => { this.buf += d; let i; while ((i = this.buf.indexOf('\n')) >= 0) { const l = this.buf.slice(0, i).trim(); this.buf = this.buf.slice(i + 1); for (const w of [...this.waiters]) w(l); } });
    this.send('uci'); this.send('setoption name Threads value ' + (process.env.SF_THREADS || 4)); this.send('setoption name Hash value 256'); }
  send(s) { this.p.stdin.write(s + '\n'); }
  wait(pred) { return new Promise((ok) => { const w = (l) => { if (pred(l)) { this.waiters.splice(this.waiters.indexOf(w), 1); ok(l); } }; this.waiters.push(w); }); }
  async top(P, { multipv = 4, depth = 22 } = {}) {
    const n = Math.min(multipv, C.legal(P).length); if (!n) return [];
    this.send('setoption name MultiPV value ' + n); this.send('ucinewgame'); this.send('isready'); await this.wait((l) => l === 'readyok');
    const lines = {}; const h = (l) => { const m = l.match(/ depth (\d+) .*multipv (\d+) score (cp|mate) (-?\d+).* pv (.+)$/); if (m && +m[1] >= depth - 1) lines[m[2]] = { s: m[3] === 'mate' ? (m[4] > 0 ? 1e5 - m[4] : -1e5 - m[4]) : +m[4], mate: m[3] === 'mate' ? +m[4] : 0, pv: m[5].split(' ') }; };
    this.waiters.push(h); this.send('position fen ' + C.toFen(P) + ' 0 1'); this.send('go depth ' + depth); await this.wait((l) => l.startsWith('bestmove'));
    this.waiters.splice(this.waiters.indexOf(h), 1);
    return Object.values(lines).sort((a, b) => b.s - a.s).map((x) => ({ ...x, san: pvSan(P, x.pv) }));
  }
  quit() { this.p.kill(); }
}
export function uciMove(P, u) { return C.legal(P).find((m) => C.sqName(m.from) + C.sqName(m.to) + (m.promo ? m.promo.toLowerCase() : '') === u); }
export function pvSan(P, pv) { const out = []; for (const u of pv) { const m = uciMove(P, u); if (!m) break; out.push(C.toSan(P, m)); P = C.make(P, m); } return out; }
export const fmt = (x) => (x.mate ? '#' + x.mate : (x.s / 100).toFixed(2));
