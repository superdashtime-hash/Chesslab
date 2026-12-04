// Picks motif collections from Lichess puzzles (CC0) — sacrifices, attacks, defence, quiet moves, endgames,
// mating patterns… — whatever the opening, and tags every puzzle with categories.
// Usage: node tools/lichess/pick-motifs.mjs motifs.jsonl picked-motifs.json [existing ids file]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { SF, C } from './sf.mjs';
const [inp, outp, have] = process.argv.slice(2);
const skip = new Set(have && existsSync(have) ? JSON.parse(readFileSync(have, 'utf8')) : []);
// category → Lichess themes (a puzzle can be in several)
export const CATS = {
  'Sacrifices': ['sacrifice'], 'Attack on the king': ['kingsideAttack', 'queensideAttack', 'exposedKing'],
  'Defence': ['defensiveMove', 'equality'], 'Quiet moves': ['quietMove'], 'In-between moves': ['intermezzo'], 'Zugzwang': ['zugzwang'],
  'Endgames': ['pawnEndgame', 'rookEndgame', 'queenEndgame', 'bishopEndgame', 'knightEndgame', 'queenRookEndgame'],
  'Promotion': ['promotion', 'underPromotion', 'advancedPawn'],
  'Mating patterns': ['smotheredMate', 'arabianMate', 'anastasiaMate', 'hookMate', 'bodenMate', 'doubleBishopMate', 'dovetailMate', 'backRankMate', 'killBoxMate'],
  'Special moves': ['enPassant', 'castling', 'underPromotion'] };
// how many new puzzles per motif (spread over the four levels)
const QUOTA = { sacrifice: 40, kingsideAttack: 20, exposedKing: 12, queensideAttack: 4, defensiveMove: 22, equality: 10, quietMove: 25, intermezzo: 20, zugzwang: 15,
  pawnEndgame: 16, rookEndgame: 16, queenEndgame: 8, bishopEndgame: 6, knightEndgame: 6, queenRookEndgame: 6, promotion: 12, underPromotion: 4, advancedPawn: 8,
  smotheredMate: 7, arabianMate: 6, anastasiaMate: 6, hookMate: 6, bodenMate: 5, doubleBishopMate: 5, dovetailMate: 5, backRankMate: 6, killBoxMate: 4, enPassant: 5, castling: 3 };
const MATE_NAMES = { smotheredMate: 'Smothered mate', anastasiaMate: 'Anastasia’s mate', arabianMate: 'Arabian mate', hookMate: 'Hook mate', bodenMate: 'Boden’s mate', doubleBishopMate: 'Double-bishop mate', dovetailMate: 'Dovetail mate', backRankMate: 'Back-rank mate', killBoxMate: 'Kill-box mate' };
const MOTIF = [['fork', 'Fork'], ['pin', 'Pin'], ['skewer', 'Skewer'], ['discoveredAttack', 'Discovered attack'], ['doubleCheck', 'Double check'], ['deflection', 'Deflection'], ['attraction', 'Decoy'], ['capturingDefender', 'Removing the defender'], ['interference', 'Interference'], ['clearance', 'Clearance'], ['xRayAttack', 'X-ray'], ['trappedPiece', 'Trapped piece'], ['promotion', 'Promotion'], ['hangingPiece', 'Hanging piece']];
const ENDNAME = { pawnEndgame: 'Pawn endgame', rookEndgame: 'Rook endgame', queenEndgame: 'Queen endgame', bishopEndgame: 'Bishop endgame', knightEndgame: 'Knight endgame', queenRookEndgame: 'Queen & rook endgame' };
export const catsOf = (th) => Object.entries(CATS).filter(([, ts]) => ts.some((t) => th.includes(t))).map(([c]) => c);
export const human = (tag) => { if (!tag) return ''; const [fam, ...rest] = tag.split(' '); const last = rest.at(-1) || fam; const f = fam.replace(/_/g, ' ').replace(/^Kings /, 'King’s ').replace(/^Queens /, 'Queen’s ').replace(/^Bishops /, 'Bishop’s ').replace(/^Petrovs /, 'Petrov’s ');
  if (last === fam) return f; const v = last.slice(fam.length).replace(/^_/, '').replace(/_/g, ' '); return (v ? `${f}: ${v}` : f).replace(/: Other variations$/, ''); };
export function convert(d) {
  const th = d.th.split(' '); const [pl, t, c, ep, , full] = d.fen.split(' ');
  let P = C.fromFen(`${pl} ${t} ${c} ${ep}`); const sans = [];
  for (const u of d.moves.split(' ')) { const m = C.legal(P).find((x) => C.sqName(x.from) + C.sqName(x.to) + (x.promo ? x.promo.toLowerCase() : '') === u); if (!m) return null; sans.push(C.toSan(P, m)); P = C.make(P, m); }
  if (sans.length % 2) return null;
  const mate = th.find((x) => /^mateIn\d$/.test(x)), special = th.find((x) => MATE_NAMES[x]);
  let theme = mate ? 'Mate in ' + mate.slice(6) : (MOTIF.find(([k]) => th.includes(k)) || [, 'Win material'])[1];
  if (th.includes('backRankMate')) theme = 'Back rank';
  const ph = th.includes('opening') ? 'open' : th.includes('endgame') ? 'end' : 'mid', end = th.find((x) => ENDNAME[x]);
  return { fen: `${pl} ${t} ${c} ${ep}`, moves: sans.join(' '), r: d.r, th: theme, src: human(d.op) || (end ? ENDNAME[end] : 'Real game'), ph, mv: +full, id: 'l' + d.id,
    cat: catsOf(th), ...(special ? { name: MATE_NAMES[special] } : {}) };
}
// realism: middlegame — still competitive before the mistake; endgames may already be winning (conversion is the
// skill); defence puzzles may start worse
const V = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
async function realistic(sf, z) {
  const G = C.parseFrom(C.fromFen(z.fen), z.moves), P0 = G.pos[0], solver = G.pos[1].t;
  const t0 = (await sf.top(P0, { multipv: 1, depth: 14 }))[0], before = P0.t === solver ? t0.s : -t0.s;
  const mat = (s) => P0.b.reduce((a, p) => a + (p && (p < 'a' ? 'w' : 'b') === s ? V[p.toUpperCase()] : 0), 0), imb = Math.abs(mat('w') - mat('b'));
  const endish = z.ph === 'end' || z.cat.includes('Endgames') || z.cat.includes('Promotion') || z.cat.includes('Zugzwang');
  if (z.cat.includes('Defence')) return before >= -500 && before <= 300 && imb <= 4;
  if (endish) return before >= -300 && before <= 600 && imb <= 5;
  return Math.abs(before) <= 300 && imb <= 3;
}
if (process.argv[1] && process.argv[1].endsWith('pick-motifs.mjs')) {
  let seed = 20261205; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const rows = readFileSync(inp, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((d) => !skip.has('l' + d.id));
  const sf = new SF(), chosen = [], used = new Set();
  const tier = (r) => (r < 1200 ? 0 : r < 1600 ? 1 : r < 2000 ? 2 : 3), W = [0.3, 0.3, 0.25, 0.15];
  for (const [motif, q] of Object.entries(QUOTA)) {
    const pool = rows.filter((d) => d.th.split(' ').includes(motif) && !used.has(d.id)).map((d) => ({ d, w: Math.log(d.plays) + d.pop / 20 + rnd() * 3 })).sort((a, b) => b.w - a.w);
    const want = W.map((w) => Math.max(1, Math.round(q * w))); let n = 0;
    for (let k = 0; k < 4; k++) { let got = 0;
      for (const { d } of pool) { if (got >= want[k] || n >= q) break; if (used.has(d.id) || tier(d.r) !== k) continue;
        const z = convert(d); if (!z || !(await realistic(sf, z))) continue; used.add(d.id); chosen.push(z); got++; n++; } }
    console.log(`${motif.padEnd(18)} ${n}/${q}`); }
  sf.quit(); writeFileSync(outp, JSON.stringify(chosen)); console.log('picked', chosen.length);
}
