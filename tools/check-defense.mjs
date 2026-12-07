// Checks the Defence tab's content with Stockfish, and counts how often club players meet each opening. Dev only.
//   node tools/check-defense.mjs probe "e4 e5 Bc4 Nc6 Qh5"   — top moves (side to move) after a move sequence
//   node tools/check-defense.mjs check                      — verifies every entry and skill lesson (see below)
//   node tools/check-defense.mjs pop games.jsonl            — writes data/defense-pop.js (share of club games)
// check: every move sequence is legal; at each critical moment every accepted move is within 50 cp of Stockfish's best
// and the tempting mistake loses at least 1.2 pawns; in each line you play, every move of yours is within 70 cp of the
// best, and you're not worse than −0.9 at the end.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { SF, C, fmt } from './lichess/sf.mjs';
import { ROOT } from './lib/load.mjs';
const [mode, arg] = process.argv.slice(2);
const DEPTH = +(process.env.DEPTH || 18);
const pos = (sans, from) => C.parseFrom(from || C.startPos(), sans).pos.at(-1);
export function loadDefense() { const ctx = {}; vm.createContext(ctx); vm.runInContext(readFileSync(join(ROOT, 'src/defense-data.js'), 'utf8') + ';this.D={DEF,DSKILL};', ctx); return ctx.D; }
if (mode === 'probe') {
  const sf = new SF(), P = arg.includes('/') ? C.fromFen(arg) : pos(arg), top = await sf.top(P, { multipv: 8, depth: DEPTH });
  console.log((P.t === 'w' ? 'White' : 'Black') + ' to move'); for (const t of top) console.log(fmt(t).padStart(7), t.san.slice(0, 8).join(' ')); sf.quit();
}
if (mode === 'check') {
  const { DEF, DSKILL } = loadDefense(), sf = new SF(); let bad = 0;
  const fail = (id, msg) => { bad++; console.log('✗', id, msg); };
  const scoreOf = (top, san) => { const t = top.find((x) => x.san[0] === san); return t ? t.s : null; };
  async function crit(id, P, c) {
    const top = await sf.top(P, { multipv: 12, depth: DEPTH }), best = top[0].s;
    for (const m of c.ok) { if (!C.parseSan(P, m)) { fail(id, 'illegal ok move ' + m); continue; } let s = scoreOf(top, m);
      if (s === null) { const t = (await sf.top(C.make(P, C.parseSan(P, m)), { multipv: 1, depth: DEPTH - 1 }))[0]; s = t ? -t.s : -1e5; }
      if (best - s > 50) fail(id, `ok move ${m} is ${best - s} cp worse than ${top[0].san[0]}`); }
    if (!c.ok.includes(top[0].san[0]) && !c.ok.some((m) => C.toSan(P, C.parseSan(P, m)) === top[0].san[0])) console.log('  note', id, 'Stockfish best', top[0].san[0], fmt(top[0]), 'not listed; ok:', c.ok.join(','));
    if (c.bad) { const m = C.parseSan(P, c.bad); if (!m) { fail(id, 'illegal bad move ' + c.bad); return; } const t = (await sf.top(C.make(P, m), { multipv: 1, depth: DEPTH - 1 }))[0], s = t ? -t.s : -1e5;
      if (best - s < 120) fail(id, `tempting move ${c.bad} only loses ${best - s} cp`);
      if (c.punish) try { C.parseFrom(C.make(P, m), c.punish); } catch (e) { fail(id, 'punish line: ' + e.message); } }
    return top; }
  async function line(id, from, sans, me) {
    let G; try { G = C.parseFrom(from, sans); } catch (e) { fail(id, 'line: ' + e.message); return; }
    for (let i = 0; i < G.mv.length; i++) { const P = G.pos[i]; if (P.t !== me) continue; const top = await sf.top(P, { multipv: 1, depth: DEPTH - 2 }), best = top[0].s;
      const t = (await sf.top(G.pos[i + 1], { multipv: 1, depth: DEPTH - 3 }))[0], s = t ? -t.s : -1e5;
      if (best - s > 70) fail(id, `line move ${G.mv[i].san} is ${best - s} cp worse than ${top[0].san[0]}`); }
    const e = (await sf.top(G.pos.at(-1), { multipv: 1, depth: DEPTH }))[0], ev = e ? (G.pos.at(-1).t === me ? e.s : -e.s) : 0;
    if (ev < -90) fail(id, `line ends at ${ev} cp for you`); return ev; }
  for (const d of DEF) {
    try { pos(d.start); } catch (e) { fail(d.id, 'start: ' + e.message); continue; }
    if (d.crit) { let P; try { P = pos(d.crit.at); } catch (e) { fail(d.id, 'crit.at: ' + e.message); continue; }
      if (P.t !== d.you) fail(d.id, 'critical moment is not your move'); else await crit(d.id, P, d.crit); }
    const ev = await line(d.id, C.startPos(), d.line, d.you);
    console.log('✓', d.id.padEnd(14), 'line ends', ev);
  }
  for (const k of DSKILL) { let P; try { P = k.fen ? C.fromFen(k.fen) : pos(k.at); } catch (e) { fail(k.id, e.message); continue; }
    await crit(k.id, P, k); console.log('✓', k.id); }
  sf.quit(); console.log(bad ? `${bad} problems` : 'all good'); process.exitCode = bad ? 1 : 0;
}
if (mode === 'pop') {
  const { DEF } = loadDefense(), n = {}, tot = { w: 0, b: 0 }; let games = 0;
  const pre = DEF.map((d) => [d.id, [].concat(d.pop || d.start).map((x) => x.split(' '))]);
  for (const l of readFileSync(arg, 'utf8').split('\n')) { if (!l) continue; const g = JSON.parse(l), avg = (g.w + g.b) / 2; if (avg < 800 || avg > 2000) continue; games++;
    const s = g.sans.map((x) => x.replace(/[?!+#]+$/, '').replace(/[+#]/g, ''));
    for (const [id, ps] of pre) if (ps.some((p) => p.every((x, i) => s[i] === x.replace(/[+#]/g, '')))) n[id] = (n[id] || 0) + 1; }
  const out = Object.fromEntries(DEF.map((d) => [d.id, +((n[d.id] || 0) / games * 100).toFixed(2)]));
  writeFileSync(join(ROOT, 'data/defense-pop.js'), `// Generated by tools/check-defense.mjs pop: % of ${games} rated Lichess rapid/classical games (players averaging 800–2000)\n// that start with each Defence entry's opening moves.\nconst DEF_POP=${JSON.stringify(out)};\n`);
  console.log(out);
}
