// "After the book" lessons: for every course, what to do once its main line ends. Dev only (needs Stockfish):
//   STOCKFISH=/usr/games/stockfish node tools/after-book.mjs   → writes data/after-book.js
// For the course's first main line: the end position (plus the usual reply when the line ends on your move), facts about
// the position read from the board, the moves Stockfish rates within 0.3 pawns of its best (all accepted in the task),
// a three-move plan from Stockfish, and its verdict.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SF, C } from './lichess/sf.mjs';
import { ROOT } from './lib/load.mjs';
const FILES = 'abcdefgh', sq = (f, r) => (7 - r) * 8 + f; // r: 0 = rank 1
const at = (P, f, r) => P.b[sq(f, r)];
const pawnsOf = (P, s) => { const out = []; for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) if (at(P, f, r) === (s === 'w' ? 'P' : 'p')) out.push({ f, r }); return out; };
const nameSq = (f, r) => FILES[f] + (r + 1);
// ---- facts about the position, from your point of view ----
function facts(P, me, ev) {
  const op = me === 'w' ? 'b' : 'w', out = [], mine = pawnsOf(P, me), theirs = pawnsOf(P, op);
  const king = (s) => { const i = P.b.indexOf(s === 'w' ? 'K' : 'k'); return { f: i & 7, r: 7 - (i >> 3) }; };
  const side = (s) => { const k = king(s), home = s === 'w' ? 0 : 7; if (k.r !== home) return 'centre'; return k.f >= 6 ? 'kingside' : k.f <= 2 ? 'queenside' : 'centre'; };
  const ks = side(me), ko = side(op);
  if (ks !== 'centre' && ko !== 'centre' && ks !== ko) out.push([9, `The kings are castled on opposite sides (you ${ks}, your opponent ${ko}): it’s a race — attack with your pawns where the enemy king lives.`]);
  else if (ks === 'centre' && ko === 'centre') out.push([6, 'Both kings are still in the centre, so getting yours to safety comes first.']);
  else if (ks === 'centre') out.push([7, 'Your king is still in the centre — castle soon.']);
  else if (ko === 'centre') out.push([7, 'Your opponent’s king is still in the centre: open lines quickly before it escapes.']);
  // material
  const V = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }, mat = (s) => P.b.reduce((a, p) => a + (p && (p < 'a' ? 'w' : 'b') === s ? V[p.toUpperCase()] : 0), 0), d = mat(me) - mat(op);
  const amt = (x) => (x === 1 ? 'a pawn' : x + ' points');
  if (d <= -1) out.push([8, ev >= -30 ? `You’re ${amt(-d)} down, but you have full compensation in activity — keep the initiative.` : `You’re ${amt(-d)} down: you need activity to make up for it, so keep the initiative.`]);
  if (d >= 1) out.push([8, ev >= 30 ? `You’re ${amt(d)} up — consolidate, trade pieces and keep your king safe.` : `You’re ${amt(d)} up, but your opponent has compensation in activity — consolidate carefully before grabbing more.`]);
  // files
  const onFile = (ps, f) => ps.some((p) => p.f === f);
  const open = [], half = [];
  for (let f = 0; f < 8; f++) { if (!onFile(mine, f) && !onFile(theirs, f)) open.push(FILES[f]); else if (!onFile(mine, f) && onFile(theirs, f)) half.push(FILES[f]); }
  if (open.length) out.push([5, `The ${open.join('- and ')}-file${open.length > 1 ? 's are' : ' is'} open — a highway for your rooks.`]);
  if (half.length && half.length <= 2) out.push([4, `The ${half.join('- and ')}-file${half.length > 1 ? 's are' : ' is'} half-open for you: put a rook there and press on the pawn at the end of it.`]);
  // pawn weaknesses
  const isolated = (ps) => ps.filter((p) => !ps.some((q) => Math.abs(q.f - p.f) === 1));
  const doubled = (ps) => [...new Set(ps.filter((p) => ps.filter((q) => q.f === p.f).length > 1).map((p) => FILES[p.f]))];
  const passed = (ps, en, s) => ps.filter((p) => !en.some((q) => Math.abs(q.f - p.f) <= 1 && (s === 'w' ? q.r > p.r : q.r < p.r)));
  const iso = isolated(theirs), myIso = isolated(mine);
  if (iso.length) out.push([7, `Your opponent has an isolated pawn on ${iso.map((p) => nameSq(p.f, p.r)).join(' and ')} — a long-term target: block it and attack it.`]);
  if (myIso.length) out.push([6, `You have an isolated pawn on ${myIso.map((p) => nameSq(p.f, p.r)).join(' and ')}: keep your pieces active, and avoid an endgame where it’s just weak.`]);
  const dbl = doubled(theirs); if (dbl.length) out.push([5, `Your opponent’s ${dbl.join(' and ')}-pawns are doubled — a weakness, especially in the endgame.`]);
  const pp = passed(mine, theirs, me), pt = passed(theirs, mine, op);
  if (pp.length) out.push([8, `You have a passed pawn on ${pp.map((p) => nameSq(p.f, p.r)).join(' and ')} — support it and push it when you can.`]);
  if (pt.length) out.push([8, `Watch your opponent’s passed pawn on ${pt.map((p) => nameSq(p.f, p.r)).join(' and ')}: blockade it with a piece.`]);
  // wings
  const wing = (ps, a, b) => ps.filter((p) => p.f >= a && p.f <= b).length;
  if (wing(mine, 0, 2) > wing(theirs, 0, 2)) out.push([4, 'You have a queenside pawn majority: in the long run it can make a passed pawn.']);
  if (wing(mine, 5, 7) > wing(theirs, 5, 7)) out.push([4, 'You have a kingside pawn majority — it can roll forward.']);
  // locked centre
  for (const f of [3, 4]) { const w = pawnsOf(P, 'w').find((p) => p.f === f), b = pawnsOf(P, 'b').find((p) => p.f === f);
    if (w && b && b.r === w.r + 1) { out.push([6, `The centre is locked (${nameSq(f, w.r)} against ${nameSq(f, b.r)}): the play is on the wings, with pawn breaks.`]); break; } }
  // development
  const home = (s) => { const r = s === 'w' ? 0 : 7, pcs = s === 'w' ? 'NB' : 'nb'; return [1, 2, 5, 6].filter((f) => pcs.includes(at(P, f, r))).length; };
  if (home(op) >= 2 && home(me) <= 1) out.push([6, 'Your opponent still has pieces at home — you lead in development, so open the position.']);
  if (home(me) >= 2) out.push([6, 'You still have minor pieces at home: finish developing before anything else.']);
  if (!out.length) out.push([1, 'Both kings are safe and development is nearly complete, so the fight is about piece activity and pawn breaks: put each piece on its best square.']);
  return out.sort((a, b) => b[0] - a[0]).slice(0, 4).map((x) => x[1]);
}
// ---- what kind of plan is the best move? (a hint that doesn't give the move away) ----
function planHint(P, m, me) {
  const f = m.to & 7, r = 7 - (m.to >> 3), rel = me === 'w' ? r : 7 - r;
  if (m.castle) return 'Make your king safe and connect your rooks.';
  if (m.cap) return 'Look at the captures: one of them improves your position.';
  if (m.p === 'P') return rel >= 3 ? 'Look for a pawn break that challenges your opponent’s pawns.' : 'A pawn move prepares the next stage of the plan.';
  if (m.p === 'R') return 'Bring a rook to where the action is — an open or half-open file.';
  if ((m.p === 'N' || m.p === 'B') && (me === 'w' ? 7 - (m.from >> 3) === 0 : (m.from >> 3) === 0)) return 'Develop a piece that hasn’t moved yet.';
  if (m.p === 'Q') return 'Find a better square for your queen.';
  return `Improve your worst-placed piece — which one does least right now?`;
}
const verdict = (s) => s >= 150 ? 'you’re clearly better' : s >= 50 ? 'you’re a little better' : s > -50 ? 'the position is balanced' : s > -150 ? 'your opponent is slightly better, but you have a solid game' : 'your opponent has the edge — play actively';
const uci = (m) => C.sqName(m.from) + C.sqName(m.to) + (m.promo ? m.promo.toLowerCase() : '');
const sf = new SF(), out = {};
for (const c of C.COURSES) {
  const li = 0, L = C.parseLine(c.lines[li][1]); let P = L.pos.at(-1); let bridge = null;
  if (P.t !== c.side) { const t = (await sf.top(P, { multipv: 1, depth: 16 }))[0]; if (!t) continue; const m = C.legal(P).find((x) => uci(x) === t.pv[0]); bridge = C.toSan(P, m); P = C.make(P, m); }
  const top = await sf.top(P, { multipv: 5, depth: 18 }); if (!top.length) continue;
  const accept = top.filter((x) => x.s >= top[0].s - 30).slice(0, 4).map((x) => x.san[0]);
  const bestM = C.legal(P).find((x) => uci(x) === top[0].pv[0]);
  // three-move plan: the principal variation of the best move (extended move by move if it's short)
  const plan = top[0].san.slice(0, 5); let Q = C.parseFrom(P, plan.join(' ')).pos.at(-1);
  for (let k = plan.length; k < 5 && C.legal(Q).length; k++) { const t = (await sf.top(Q, { multipv: 1, depth: 16 }))[0]; if (!t) break; const m = C.legal(Q).find((x) => uci(x) === t.pv[0]); plan.push(C.toSan(Q, m)); Q = C.make(Q, m); }
  if (plan.length % 2 === 0) plan.pop(); // end on your move
  const end = (await sf.top(C.parseFrom(P, plan.join(' ')).pos.at(-1), { multipv: 1, depth: 17 }))[0], endS = end ? -end.s : 0; // side to move after your last move is the opponent
  out[c.id] = { line: li, bridge, fen: C.toFen(P), accept, hint: planHint(P, bestM, c.side), plan: plan.join(' '), start: top[0].s, end: endS, facts: facts(P, c.side, top[0].s), verdict: verdict(endS) };
  console.log(`${c.id.padEnd(13)} ${(top[0].s / 100).toFixed(2).padStart(6)} accept ${accept.join(',').padEnd(22)} plan ${plan.join(' ')}`);
}
sf.quit();
writeFileSync(join(ROOT, 'data/after-book.js'), `// Generated by tools/after-book.mjs (Stockfish) — "After the book" lessons: where each course's main line ends, facts about
// the position, the moves within 0.3 pawns of Stockfish's best (accepted), a three-move plan and the verdict. Re-run the tool to rebuild.
const AFTER_BOOK=${JSON.stringify(out)};\n`);
console.log('wrote', Object.keys(out).length, 'courses');
