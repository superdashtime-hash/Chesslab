// Pick a balanced, realistic set of Lichess puzzles (CC0) and convert them to Chess Lab's format.
import { SF, C } from './sf.mjs'; import { readFileSync, writeFileSync } from 'node:fs';
const [inp, outp] = process.argv.slice(2);
const FAM = new Set(('Sicilian_Defense French_Defense Queens_Pawn_Game Italian_Game Caro-Kann_Defense Scandinavian_Defense Queens_Gambit_Declined English_Opening Ruy_Lopez Scotch_Game Indian_Defense Philidor_Defense Russian_Game Four_Knights_Game Zukertort_Opening Modern_Defense Pirc_Defense Kings_Pawn_Game Kings_Gambit_Accepted Vienna_Game Bishops_Opening Slav_Defense Kings_Indian_Defense Queens_Gambit_Accepted Nimzo-Larsen_Attack Benoni_Defense Nimzowitsch_Defense Alekhine_Defense Bird_Opening Kings_Gambit_Declined Owen_Defense Dutch_Defense Englund_Gambit Nimzo-Indian_Defense Center_Game Semi-Slav_Defense Ponziani_Opening Petrovs_Defense Elephant_Gambit Kings_Indian_Attack Englund_Gambit_Complex Rapport-Jobava_System Polish_Opening Grunfeld_Defense Kings_Gambit Blackmar-Diemer_Gambit Trompowsky_Attack Danish_Gambit Grob_Opening Danish_Gambit_Accepted Kings_Knight_Opening London_System Catalan_Opening Old_Indian_Defense Tarrasch_Defense Englund_Gambit_Declined Reti_Opening Queens_Indian_Defense Latvian_Gambit Blackmar-Diemer_Gambit_Accepted Bogo-Indian_Defense Budapest_Defense Albin_Countergambit Hippopotamus_Defense Kings_Gambit_Declined Richter-Veresov_Attack Torre_Attack Colle_System Stonewall_Attack Queens_Gambit').split(' '));
const MATE_NAMES = { smotheredMate: 'Smothered mate', anastasiaMate: 'Anastasia’s mate', arabianMate: 'Arabian mate', hookMate: 'Hook mate', bodenMate: 'Boden’s mate', doubleBishopMate: 'Double-bishop mate', dovetailMate: 'Dovetail mate', backRankMate: 'Back-rank mate', killBoxMate: 'Kill-box mate', vukovicMate: 'Vuković mate' };
const MOTIF = [['fork', 'Fork'], ['pin', 'Pin'], ['skewer', 'Skewer'], ['discoveredAttack', 'Discovered attack'], ['doubleCheck', 'Double check'], ['deflection', 'Deflection'], ['attraction', 'Decoy'], ['capturingDefender', 'Removing the defender'], ['interference', 'Interference'], ['clearance', 'Clearance'], ['xRayAttack', 'X-ray'], ['trappedPiece', 'Trapped piece'], ['promotion', 'Promotion'], ['hangingPiece', 'Hanging piece']];
const human = (tag) => { const [fam, ...rest] = tag.split(' '); const last = rest.at(-1) || fam; const f = fam.replace(/_/g, ' ').replace(/^Kings /, 'King’s ').replace(/^Queens /, 'Queen’s ').replace(/^Bishops /, 'Bishop’s ').replace(/^Petrovs /, 'Petrov’s ');
  if (last === fam) return f; const v = last.slice(fam.length).replace(/^_/, '').replace(/_/g, ' '); return v ? `${f}: ${v}` : f; };
const tier = (r) => (r < 1200 ? 0 : r < 1600 ? 1 : r < 2000 ? 2 : 3), QUOTA = [110, 100, 80, 40];
const V = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
let seed = 20261203; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
// 1. convert + label
const pool = [];
for (const line of readFileSync(inp, 'utf8').split('\n')) { if (!line) continue; const d = JSON.parse(line); const fam = d.op.split(' ')[0]; if (!FAM.has(fam)) continue;
  const th = d.th.split(' '); const [pl, t, c, ep, , full] = d.fen.split(' ');
  let P = C.fromFen(`${pl} ${t} ${c} ${ep}`); const sans = [];
  for (const u of d.moves.split(' ')) { const m = C.legal(P).find((x) => C.sqName(x.from) + C.sqName(x.to) + (x.promo ? x.promo.toLowerCase() : '') === u); if (!m) { sans.length = 0; break; } sans.push(C.toSan(P, m)); P = C.make(P, m); }
  if (!sans.length || sans.length % 2) continue;
  const mate = th.find((x) => /^mateIn\d$/.test(x)), special = th.find((x) => MATE_NAMES[x]);
  let theme = mate ? 'Mate in ' + mate.slice(6) : (MOTIF.find(([k]) => th.includes(k)) || [, 'Win material'])[1];
  if (th.includes('backRankMate')) theme = 'Back rank';
  const ph = th.includes('opening') ? 'open' : th.includes('endgame') ? 'end' : 'mid';
  pool.push({ fen: `${pl} ${t} ${c} ${ep}`, moves: sans.join(' '), r: d.r, th: theme, src: human(d.op), ph, mv: +full, id: 'l' + d.id, ...(special ? { name: MATE_NAMES[special] } : {}), _w: Math.log(d.plays) + d.pop / 20 + rnd() * 3 }); }
console.log('converted', pool.length);
// 2. per tier: round-robin over themes (rarest first), best-weighted first, with a realism check by Stockfish
const sf = new SF(); const chosen = []; const fams = {};
for (let k = 0; k < 4; k++) {
  const byTh = {}; for (const z of pool.filter((z) => tier(z.r) === k)) (byTh[z.th] = byTh[z.th] || []).push(z);
  for (const l of Object.values(byTh)) l.sort((a, b) => b._w - a._w);
  const order = Object.keys(byTh).sort((a, b) => byTh[a].length - byTh[b].length); let n = 0, guard = 0;
  while (n < QUOTA[k] && guard++ < 5000) { for (const th of order) { if (n >= QUOTA[k]) break; const l = byTh[th];
      while (l.length) { const z = l.shift(); const fam = z.src.split(':')[0]; if ((fams[fam] || 0) >= 30) continue;
        const G = C.parseFrom(C.fromFen(z.fen), z.moves), P0 = G.pos[0], solver = G.pos[1].t;
        const mat = (s) => P0.b.reduce((a, p) => a + (p && (p < 'a' ? 'w' : 'b') === s ? V[p.toUpperCase()] : 0), 0);
        if (Math.abs(mat('w') - mat('b')) > 3) continue;
        const t0 = (await sf.top(P0, { multipv: 1, depth: 14 }))[0], before = P0.t === solver ? t0.s : -t0.s;
        if (Math.abs(before) > 250) continue;
        fams[fam] = (fams[fam] || 0) + 1; delete z._w; chosen.push(z); n++; break; } } }
  console.log('tier', k, 'picked', n); }
sf.quit(); writeFileSync(outp, JSON.stringify(chosen));
const c = {}; for (const z of chosen) c[z.th] = (c[z.th] || 0) + 1; console.log(c); const p = {}; for (const z of chosen) p[z.ph] = (p[z.ph] || 0) + 1; console.log(p);
