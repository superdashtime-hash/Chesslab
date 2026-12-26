// Dev only: checks every "find the move" step of the Learn tab with Stockfish.
//   STOCKFISH=/path/to/stockfish node tools/check-lessons.mjs [depth=18] [lesson,lesson]
// Reports accepted moves that lose more than 0.6 pawns against the best move, and better moves the lesson would reject.
import { load } from './lib/load.mjs';
import { SF, fmt } from './lichess/sf.mjs';
const L = load({ learn: true }), depth = +(process.argv[2] || 18), jobs = [], seen = new Set();
for (const l of L.LFLAT) for (const [k, st] of [...l.steps, ...(l.cards || [])].entries()) {
  if (st.t !== 'task' || st.goal !== 'san') continue;
  const key = st.fen + st.san; if (seen.has(key)) continue; seen.add(key); jobs.push({ l, k, st });
}
const N = 4; process.env.SF_THREADS = '1'; let bad = 0;
const only = process.argv[3]; if (only) jobs.splice(0, jobs.length, ...jobs.filter((j) => only.split(',').includes(j.l.id)));
const flat = (s) => Math.max(-1500, Math.min(1500, s)); // a win is a win: don't compare +15 with +40
await Promise.all([...Array(N)].map(async () => { const sf = new SF();
  for (let j; (j = jobs.shift());) { const { l, k, st } = j, r = await sf.top(L.fromFen(st.fen), { multipv: 40, depth });
    const clean = (s) => s.replace(/[+#]/g, ''), ok = st.san.map(clean), best = flat(r[0].s);
    const low = r.filter((x) => ok.includes(clean(x.san[0])) && best - flat(x.s) > 60), miss = r.filter((x) => !ok.includes(clean(x.san[0])) && flat(x.s) > flat(Math.max(...r.filter((y) => ok.includes(clean(y.san[0]))).map((y) => y.s))) + 30);
    if (low.length || miss.length) { bad++; console.log(`${l.id} #${k + 1} [${st.san}] best: ${r.slice(0, 4).map((x) => x.san[0] + ' ' + fmt(x)).join(', ')} | accepted: ${r.filter((x) => ok.includes(clean(x.san[0]))).map((x) => x.san[0] + ' ' + fmt(x)).join(', ')}`); } }
  sf.quit(); }));
console.log(`${seen.size} steps checked, ${bad} to look at`);
