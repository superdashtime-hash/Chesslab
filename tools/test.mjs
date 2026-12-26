// Chess Lab test suite — run with `npm test` (Node 18+, no dependencies).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { load, ROOT } from './lib/load.mjs';

const C = load();

test('move generator: perft from the start position', () => {
  const perft = (P, d) => (d ? C.legal(P).reduce((s, m) => s + perft(C.make(P, m), d - 1), 0) : 1);
  assert.equal(perft(C.startPos(), 3), 8902);
  assert.equal(perft(C.startPos(), 4), 197281);
});

test('move generator: tricky positions (castling, en passant, promotion)', () => {
  // "Kiwipete" — standard perft test position
  const P = C.fromFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -');
  const perft = (Q, d) => (d ? C.legal(Q).reduce((s, m) => s + perft(C.make(Q, m), d - 1), 0) : 1);
  assert.equal(perft(P, 1), 48);
  assert.equal(perft(P, 2), 2039);
});

test('opening database: unique ids, ratings, and every line is legal', () => {
  const ids = new Set();
  let lines = 0;
  for (const c of C.COURSES) {
    assert.ok(!ids.has(c.id), `duplicate course id ${c.id}`);
    ids.add(c.id);
    assert.ok(['w', 'b'].includes(c.side), `${c.id}: side`);
    assert.ok(['w', 'e4', 'd4', 'tr'].includes(c.grp), `${c.id}: group`);
    assert.equal(c.ord.length, c.lines.length);
    for (const [name, moves, , elo] of c.lines) {
      lines++;
      assert.equal(typeof elo, 'number', `${c.id} / ${name}: missing rating`);
      const L = C.parseLine(moves); // throws on an illegal or ambiguous move
      if (moves.trim().endsWith('#')) {
        const P = L.pos.at(-1);
        assert.ok(C.inCheck(P, P.t) && !C.legal(P).length, `${c.id} / ${name}: claims mate but isn't`);
      }
    }
  }
  assert.ok(lines >= 390, `expected 390+ lines, got ${lines}`);
});

test('deviation lines leave the main line on the opponent\'s move', () => {
  let n = 0;
  for (const c of C.COURSES) for (const [name, moves, , , flag, dev, main] of c.lines) {
    if (flag !== 's') continue;
    n++;
    const L = C.parseLine(moves);
    assert.ok(dev >= 1 && dev < L.mv.length - 1, `${c.id} / ${name}: no moves after the deviation`);
    assert.notEqual(L.pos[dev].t, c.side, `${c.id} / ${name}: deviates on your own move`);
    assert.notEqual(L.mv[dev].san, main, `${c.id} / ${name}: not actually a deviation`);
  }
  assert.ok(n >= 90, `expected 90+ deviation lines, got ${n}`);
});

test('master stats: top replies are legal and every reply over 1% has a line', () => {
  let courses = 0;
  for (const [id, st] of Object.entries(C.MASTER_STATS)) {
    const c = C.COURSES.find((x) => x.id === id);
    assert.ok(c, `stats for unknown course ${id}`);
    courses++;
    const pre = st.prefix ? st.prefix.split(' ') : [];
    const P = C.parseLine(st.prefix || '').pos.at(-1);
    assert.equal(pre.length, st.ply, `${id}: prefix length`);
    assert.notEqual(P.t, c.side, `${id}: branch point must be the opponent's move`);
    for (const [san, w, d, b] of st.top) {
      assert.ok(C.parseSan(P, san), `${id}: ${san} is not legal at the branch point`);
      if ((w + d + b) / st.total < 0.01) continue;
      const covered = c.lines.some((l) => { const m = l[1].trim().split(/\s+/); return pre.every((x, j) => m[j] === x) && m[st.ply] === san; });
      assert.ok(covered, `${id}: no line answers ${san}`);
    }
  }
  assert.ok(courses >= 70);
});

test('puzzles: replay legally; mate puzzles end in mate', () => {
  assert.ok(C.PUZZLES.length > 300);
  for (const [i, z] of C.PUZZLES.entries()) {
    const L = C.parseFrom(C.fromFen(z.fen), z.moves);
    assert.ok(L.mv.length >= (z.u ? 1 : 2), `puzzle ${i}: too short`);
    assert.ok(z.r >= 400 && z.r <= 2500, `puzzle ${i}: rating`);
    if (/^Mate/.test(z.th)) {
      const P = L.pos.at(-1);
      assert.ok(C.inCheck(P, P.t) && !C.legal(P).length, `puzzle ${i}: not mate at the end`);
    }
  }
});

test('explanations: every opening and puzzle move gets one', () => {
  let n = 0;
  const run = (L) => L.mv.forEach((x, i) => {
    const e = C.explain(L.pos[i], x.m, L.mv[i - 1]);
    assert.ok(typeof e === 'string' && e.length > 3);
    n++;
  });
  for (const c of C.COURSES) for (const l of c.lines) run(C.parseLine(l[1]));
  for (const z of C.PUZZLES) run(C.parseFrom(C.fromFen(z.fen), z.moves));
  assert.ok(n > 6000);
});

test('learn: every lesson step is valid and solvable', () => {
  const X = load({ learn: true });
  assert.ok(X.LFLAT.length >= 20);
  for (const l of X.LFLAT) l.steps.forEach((st, i) => {
    const P = X.fromFen(st.fen);
    assert.equal(P.b.length, 64, `${l.id}#${i}: bad FEN`);
    if (st.t === 'task') {
      const ok = X.legal(P).filter((m) => X.goalOk(st, P, m) === null);
      assert.ok(ok.length, `${l.id}#${i}: task has no solution`);
    }
    if (st.t === 'stars') {
      // breadth-first search over our own moves (the turn never passes in star levels)
      const reach = new Set(), seen = new Set([P.b.join()]);
      let frontier = [P];
      for (let d = 0; d < 8 && frontier.length; d++) {
        const next = [];
        for (const Q of frontier) for (const m of X.legal(Q)) {
          reach.add(m.to);
          const R = Object.assign({}, X.make(Q, m), { t: 'w', ep: -1 });
          if (!seen.has(R.b.join()) && seen.size < 20000) { seen.add(R.b.join()); next.push(R); }
        }
        frontier = next;
      }
      for (const s of st.stars) assert.ok(reach.has(X.sqIdx(s)), `${l.id}#${i}: star ${s} unreachable`);
    }
  });
});

test('play engine: finds tactics and plays legal moves at every level', () => {
  const E = load({ play: true });
  const best = (fen) => { const P = E.fromFen(fen); return E.toSan(P, E.think(P, 6, 2000).m); };
  assert.equal(best('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - -'), 'Re8#');
  assert.equal(best('r3k3/8/8/1N6/8/8/8/4K3 w - -'), 'Nc7+');
  assert.equal(best('5r1k/6pp/7N/3Q4/8/8/8/6K1 w - -'), 'Qg8+');
  const P = E.parseLine('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5').pos.at(-1); // out of book soon
  for (const elo of [100, 500, 900, 1300, 1400, 1600, 3000]) {
    const m = E.choose(P, elo, []);
    assert.ok(E.legal(P).some((x) => x.from === m.from && x.to === m.to), `level ${elo} played an illegal move`);
  }
  // weak levels: without noise or random moves, the bounded search still finds the tactic
  for (const [fen, san] of [['6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - -', 'Re8#'], ['r3k3/8/8/1N6/8/8/8/4K3 w - -', 'Nc7+']]) {
    const Q = E.fromFen(fen); assert.equal(E.toSan(Q, E.noisy(Q, E.legal(Q), 0, 3, 0)), san); }
  // the bots follow the opening database early on
  const S0 = E.startPos(), first = E.toSan(S0, E.choose(S0, 1200, []));
  assert.ok(['e4', 'd4', 'c4', 'Nf3', 'f4', 'b3', 'b4', 'g4'].includes(first), `unexpected book move ${first}`);
});

test('game review: win-chance and accuracy formulas, engine evals', () => {
  const src = readFileSync(join(ROOT, 'src/review.js'), 'utf8');
  const grab = (n) => new Function(`${src.match(new RegExp(`const ${n}=[^\\n]*?;(?= *//|$)`, "m"))[0]};return ${n}`)();
  const WP = grab('WP'), MACC = grab('MACC');
  assert.equal(WP(0), 50);
  assert.ok(WP(300) > 70 && WP(300) < 80, 'a 3-pawn edge is roughly 75% to win');
  assert.ok(Math.abs(WP(200) + WP(-200) - 100) < 1e-9, 'symmetric');
  assert.ok(MACC(0) > 99.9 && MACC(5) > 75 && MACC(30) < 25, 'accuracy falls with the drop');
  const E = load({ play: true });
  const ev = (fen) => { const P = E.fromFen(fen); const r = E.think(P, 9, 400); return P.t === 'w' ? r.v : -r.v; };
  assert.ok(ev('4k3/8/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ -') > 2000, 'White is completely winning');
  assert.ok(ev('rnbqkbnr/pppppppp/8/8/8/8/8/4K3 b kq -') < -2000, 'Black is completely winning');
  assert.ok(Math.abs(ev('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -')) < 120, 'start position is roughly level');
});

test('build output is up to date and self-contained', () => {
  const f = join(ROOT, 'index.html');
  assert.ok(existsSync(f), 'run `npm run build` first');
  const html = readFileSync(f, 'utf8');
  assert.ok(!html.includes('/*@include'), 'index.html has unresolved includes');
  for (const src of ['src/rules.js', 'src/lessons.js', 'src/theory.js', 'data/puzzles.js']) {
    const firstLine = readFileSync(join(ROOT, src), 'utf8').split('\n')[1];
    assert.ok(html.includes(firstLine), `index.html is stale — re-run \`npm run build\` (${src})`);
  }
});

test('online play: database rules parse and match the app’s game codes', () => {
  const rules = JSON.parse(readFileSync(join(ROOT, 'database.rules.json'), 'utf8'));
  const game = rules.rules.games.$code;
  for (const k of ['host', 'w', 'b', 'status', 'n', 'sans', 'res', 'how', 'draw', 'next', 'on']) assert.ok(game[k], `rules for ${k}`);
  assert.ok(rules.rules.users.$uid.progress, 'rules for synced progress');
  const src = readFileSync(join(ROOT, 'src/online.js'), 'utf8');
  const alphabet = src.match(/CODE_CH='([A-Z0-9]+)'/)[1];
  const re = new RegExp(game['.validate'].match(/\$code\.matches\(\/(.+?)\/\)/)[1]);
  assert.equal(alphabet.length, 32);
  for (const ch of alphabet) assert.ok(re.test(ch.repeat(6)), `code character ${ch} rejected by rules`);
  for (const ch of 'IO01') assert.ok(!re.test(ch.repeat(6)), `ambiguous character ${ch} allowed`);
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('function onHost') && html.includes('const FIREBASE_CONFIG'), 'online module is built into index.html');
});

test('progress sync: merging two devices keeps everything earned on either', async () => {
  const vm = await import('node:vm');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(ROOT, 'src/progress.js'), 'utf8') + ';this.mergeProgress=mergeProgress;', ctx);
  const here = {
    'ruy:0': { s: 2, due: 5, t: 200 }, 'ruy:1': { s: 1, due: 1, t: 100 },
    learn: { pawn: 1 }, lr: { pawn: { n: 2, t: 50 }, rook: { n: 1, t: 10 } }, pz: { r: 900, n: 10, att: { p1: 1 }, ok: { p1: 1 }, streak: 3, best: 4 },
    play: { elo: 1200, col: 'b', games: [{ at: 1, sans: 'e4', r: 1 }, { at: 3, sans: 'd4', r: 0 }] },
    gen: [{ id: 'g1' }], online: { code: 'ABCDEF' },
  };
  const account = {
    'ruy:0': { s: 1, due: 9, t: 150 }, 'ruy:1': { s: 3, due: 9, t: 300 }, 'sic:0': { s: 1, due: 2 },
    learn: { rook: 1 }, lr: { rook: { n: 3, t: 90 } }, pz: { r: 1100, n: 25, att: { p2: 1 }, ok: {}, streak: 0, best: 7 },
    play: { elo: 800, col: 'w', games: [{ at: 1, sans: 'e4', r: 1 }, { at: 2, sans: 'c4', r: 0.5 }], cur: { sans: ['e4'] } },
    gen: [{ id: 'g2' }, { id: 'g1' }],
  };
  const m = JSON.parse(JSON.stringify(ctx.mergeProgress(here, account)));
  assert.deepEqual(m['ruy:0'], here['ruy:0'], 'newer line record wins');
  assert.deepEqual(m['ruy:1'], account['ruy:1'], 'newer line record wins (account)');
  assert.deepEqual(m['sic:0'], account['sic:0'], 'lines only on the account are kept');
  assert.deepEqual(m.learn, { pawn: 1, rook: 1 });
  assert.deepEqual(m.lr, { pawn: { n: 2, t: 50 }, rook: { n: 3, t: 90 } }, 'latest review of each lesson wins');
  assert.equal(m.pz.r, 1100, 'rating from the side with more puzzles');
  assert.deepEqual(Object.keys(m.pz.att).sort(), ['p1', 'p2']);
  assert.deepEqual(m.pz.ok, { p1: 1 });
  assert.equal(m.pz.best, 7);
  assert.deepEqual(m.play.games.map((g) => g.at), [1, 2, 3], 'games combined, deduplicated, in order');
  assert.equal(m.play.elo, 1200, 'settings from this browser');
  assert.deepEqual(m.play.cur, { sans: ['e4'] }, 'unfinished game from the account is kept');
  assert.deepEqual(m.gen.map((g) => g.id).sort(), ['g1', 'g2']);
  assert.deepEqual(m.online, { code: 'ABCDEF' });
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.mergeProgress(here, null))), JSON.parse(JSON.stringify(here)));
});

test('app script: no two top-level functions share a name (a later one would silently replace the first)', () => {
  const html = readFileSync(join(ROOT, 'src/app.html'), 'utf8');
  const main = html.slice(html.lastIndexOf('<script>'));
  const files = [...main.matchAll(/\/\*@include ([\w./-]+)\*\//g)].map((m) => m[1]);
  const seen = new Map();
  for (const [name, src] of [['src/app.html', main], ...files.map((f) => [f, readFileSync(join(ROOT, f), 'utf8')])]) {
    for (const m of src.matchAll(/^function\s+([\w$]+)\s*\(/gm)) {
      assert.ok(!seen.has(m[1]), `function ${m[1]} is declared in both ${seen.get(m[1])} and ${name}`);
      seen.set(m[1], name);
    }
  }
  assert.ok(seen.size > 50, 'found the app functions');
});

test('after-game recommendations: opening, tactics and endings', async () => {
  const vm = await import('node:vm');
  const { CORE_FILES } = await import('./lib/load.mjs');
  const stub = new Proxy(function () {}, { get: () => stub, apply: () => stub, set: () => true });
  const ctx = { console, Math, Date, JSON, Object, Array, Map, Set, String, Number, Error, store: { learn: {} }, board: stub, $: () => stub, save() {}, glyph: () => '',
    RV: { done: false }, ui() {}, num: (p) => Math.floor(p / 2) + 1 + (p % 2 ? '… ' : '. ') };
  vm.createContext(ctx);
  const src = [...CORE_FILES, 'src/lessons.js', 'src/theory.js', 'src/learn.js', 'src/recommend.js'].map((f) => readFileSync(join(ROOT, f), 'utf8')).join('\n;\n');
  vm.runInContext(src + `
    ;const PZ=PUZZLES.map(z=>Object.assign({},z));const stat=(c,i)=>'new';
    const game=(s,fen)=>{let P=fen?fromFen(fen):startPos();const G={pos:[P],mv:[]};for(const t of s.split(' ')){const m=parseSan(P,t);if(!m)throw new Error('bad '+t);G.mv.push({m,san:toSan(P,m)});P=make(P,m);G.pos.push(P)}return G};
    this.rec=(s,user,r,how,fen)=>JSON.parse(JSON.stringify(recCompute(game(s,fen),user,r,how).map(x=>({line:x.line&&x.line.c.id+':'+x.line.c.lines[x.line.i][1].split(' ')[x.line.k??0],lesson:x.lesson,pz:x.pz,why:x.why}))));`, ctx);
  // Black walks into Scholar's mate: 2…Nc6 is theory (no opening complaint), 3…Nf6 allowed mate
  let r = ctx.rec('e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#', 'b', 0, 'Checkmate');
  assert.equal(r[0].pz, 'Mate in 1');
  assert.match(r[0].why, /3… Nf6 allowed checkmate in one \(Qxf7#\)/);
  assert.ok(!r.some((x) => x.line), 'no opening recommendation for a theory move');
  // White leaves theory with 3.Na3: point to the course move
  r = ctx.rec('e4 e5 Nf3 Nc6 Na3 Nf6', 'w', 0.5, 'Draw agreed');
  assert.ok(r[0].line, 'opening recommendation first');
  assert.match(r[0].why, /3\. Na3, which isn’t in the opening courses\. The .+ course plays 3\. B[bc][45] here/);
  // White misses mate in one
  r = ctx.rec('e4 e5 Bc4 Nc6 Qh5 Nf6 Qf3', 'w', 0, 'Resigned');
  assert.ok(r.some((x) => x.pz === 'Mate in 1' && /checkmate in one on move 4/.test(x.why)));
  // Mated on the back rank
  r = ctx.rec('Re8#', 'b', 0, 'Checkmate', '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - -');
  assert.equal(r[0].pz, 'Back rank');
  // Stalemated a lone king while a queen up (and Qf8# was available)
  r = ctx.rec('Qf7', 'w', 0.5, 'Stalemate', '7k/8/6K1/8/8/8/8/5Q2 w - -');
  assert.deepEqual(r.map((x) => x.pz || x.lesson), ['Mate in 1', 'stalemate', 'kqk']);
  // Drew a king-and-pawn ending a pawn up / a rook ending a pawn up
  r = ctx.rec('Kd3', 'w', 0.5, 'Draw agreed', '8/8/3k4/8/8/4K3/3P4/8 w - -');
  assert.ok(r.some((x) => x.lesson === 'opposition'));
  r = ctx.rec('Rc2', 'w', 0.5, 'Draw agreed', '4k3/8/8/4K3/4P3/8/8/r1R5 w - -');
  assert.ok(r.some((x) => x.lesson === 'lucena'));
});

test('lessons: every scripted line and task is legal, with a hint for each of your moves', () => {
  const L = load({ learn: true });
  let lines = 0, advanced = 0;
  for (const ch of L.LESSONS) for (const l of ch.items) {
    if (ch.lv) advanced++;
    for (const [k, st] of l.steps.entries()) {
      const where = `${l.id} step ${k + 1}`, P = L.fromFen(st.fen);
      if (ch.lv) assert.ok(P.b.filter((p) => p === 'K').length === 1 && P.b.filter((p) => p === 'k').length === 1, `${where}: one king each`);
      if (st.t === 'line') {
        lines++;
        const G = L.parseFrom(P, st.line); // throws on an illegal move
        const mine = Math.ceil(G.mv.length / 2);
        assert.equal(st.hints.length, mine, `${where}: one hint per move of yours`);
        assert.equal(P.t, l.side || 'w', `${where}: you move first, from your side of the board`);
        for (const n of Object.keys(st.notes || {})) assert.ok(+n < G.mv.length, `${where}: note after ply ${n}`);
        if (st.line.endsWith('#')) { const Q = G.pos.at(-1); assert.ok(L.inCheck(Q, Q.t) && !L.legal(Q).length, `${where}: ends in mate`); }
      }
      if (st.t === 'task' && st.goal === 'san') for (const s of st.san) assert.ok(L.parseSan(P, s), `${where}: ${s} is legal`);
      if (st.t === 'task' && st.goal === 'mate') assert.ok(L.legal(P).some((m) => { const Q = L.make(P, m); return L.inCheck(Q, Q.t) && !L.legal(Q).length; }), `${where}: has a mate`);
    }
  }
  // questions and course structure
  const ids = new Set();
  const pawns = (P, w) => P.b.flatMap((p, i) => (p === (w ? 'P' : 'p') ? [[i & 7, i >> 3]] : [])); // row 0 = 8th rank
  let theory = 0, questions = 0;
  for (const ch of L.LESSONS) {
    assert.ok(['basics', 'theory', 'technique'].includes(ch.track) && ch.goal, `${ch.ch}: track and goal`);
    for (const l of ch.items) {
      assert.ok(!ids.has(l.id), `${l.id} appears once`); ids.add(l.id); if (ch.track === 'theory') theory++;
      assert.ok(l.key && l.cards?.length, `${l.id}: has a rule and recall questions`);
      for (const [k, st] of [...l.steps, ...l.cards].entries()) {
        const where = `${l.id} #${k + 1}`, P = L.fromFen(st.fen);
        if (P.b.includes('k') && P.b.includes('K')) assert.ok(!L.inCheck({ ...P, t: P.t === 'w' ? 'b' : 'w' }, P.t === 'w' ? 'b' : 'w'), `${where}: side not to move is not in check`);
        if (st.t === 'ask') { questions++; assert.ok(st.opts.length >= 2 && st.opts.length <= 3 && new Set(st.opts).size === st.opts.length && st.why, `${where}: options and an explanation`); }
        if (st.t === 'spot') { questions++; assert.ok(st.why && st.sq.length && st.sq.every((s) => /^[a-h][1-8]$/.test(s)), `${where}: squares`); }
        if (st.t === 'task') { const ok = L.legal(P).filter((m) => L.goalOk(st, P, m) === null); assert.ok(ok.length, `${where}: solvable`); assert.ok(st.hint && st.ok, `${where}: hint and feedback`); if (st.goal === 'san') { assert.equal(ok.length, st.san.length, `${where}: every accepted move is legal`); } }
        if (st.chk) { const at = L.sqIdx(st.sq[0]), w = P.b[at] === 'P', f = at & 7, r = at >> 3, own = pawns(P, w), foe = pawns(P, !w);
          assert.ok('Pp'.includes(P.b[at]), `${where}: a pawn stands there`);
          const isolated = ([a]) => !own.some(([b]) => Math.abs(a - b) === 1), passed = ([a, b]) => !foe.some(([c, d]) => Math.abs(a - c) <= 1 && (w ? d < b : d > b));
          const fn = { isolated, passed }[st.chk]; assert.equal(JSON.stringify(own.filter(fn)), JSON.stringify([[f, r]]), `${where}: the only ${st.chk} pawn`); }
      }
    }
  }
  assert.ok(theory >= 20 && questions >= 100, `theory lessons ${theory}, questions ${questions}`);
  assert.ok(lines >= 9 && advanced >= 11, `advanced lessons present (${advanced} lessons, ${lines} lines)`);
});

test('lessons: spaced review grows on success, shrinks on a miss, ignores early practice', () => {
  const L = load({ learn: true }), D = 864e5, t0 = 1e12;
  L.store.learn.rook = 1;
  assert.deepEqual(L.lrDue(t0).map((l) => l.id).join(), 'rook', 'lessons finished before reviews existed are due');
  L.lrGrade('rook', true, t0); const a = { ...L.store.lr.rook };
  assert.ok(a.n === 1 && a.due > t0 + 2 * D && a.due < t0 + 3 * D); assert.equal(L.lrDue(t0 + D).length, 0);
  L.lrGrade('rook', true, t0 + D); assert.equal(L.store.lr.rook.due, a.due, 'early practice changes nothing');
  L.lrGrade('rook', true, t0 + 3 * D); assert.equal(L.store.lr.rook.n, 2);
  L.lrGrade('rook', false, t0 + 10 * D); assert.equal(L.store.lr.rook.n, 0); assert.equal(L.lrDue(t0 + 11 * D).length, 1);
});

test('puzzles: real-game (Lichess) and course-mined sets are well formed', () => {
  const ids = new Set();
  for (const z of C.PUZZLES) { assert.ok(z.id && !ids.has(z.id), `unique id ${z.id}`); ids.add(z.id); assert.ok(['open', 'mid', 'end'].includes(z.ph), `${z.id}: phase`); }
  const real = C.PUZZLES.filter((z) => z.id.startsWith('l'));
  assert.ok(real.length >= 300, `${real.length} real-game puzzles`);
  for (const t of ['Mate in 1', 'Mate in 2', 'Fork', 'Hanging piece', 'Back rank', 'Win material']) assert.ok(C.PUZZLES.some((z) => z.th === t), `theme ${t} present`);
  const tiers = [0, 0, 0, 0]; for (const z of C.PUZZLES) tiers[z.r < 1200 ? 0 : z.r < 1600 ? 1 : z.r < 2000 ? 2 : 3]++;
  assert.ok(tiers.every((n) => n >= 30), `every level has puzzles (${tiers})`);
  const mined = C.PUZZLES.filter((z) => z.ph === 'mid' && !z.id.startsWith('l'));
  assert.ok(mined.length >= 30, `${mined.length} course-mined puzzles`);
  const names = new Set(C.COURSES.flatMap((c) => c.lines.map((l) => c.name + '|' + l[0])));
  for (const z of mined) {
    assert.ok(names.has(z.src + '|' + z.line), `${z.src}: ${z.line} is a course line`);
    assert.ok(z.mv >= 5 && z.mv <= 30, `${z.fen}: move ${z.mv}`);
    assert.ok(z.r >= 1200 && z.r <= 2300, `${z.fen}: rating ${z.r}`);
    assert.equal(z.moves.split(' ').length % 2, 0, `${z.fen}: ends on your move`);
  }
});

test('app packaging: PWA manifest, icons, service worker, privacy policy, bundled Stockfish, Capacitor', () => {
  const read = (f) => readFileSync(join(ROOT, f));
  const png = (f) => { const b = read(f); return [b.readUInt32BE(16), b.readUInt32BE(20), b[25]]; }; // width, height, colour type
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, './');
  for (const i of [...m.icons, ...m.screenshots]) { const [w, h] = png(i.src); assert.equal(`${w}x${h}`, i.sizes, `${i.src} size`); }
  assert.ok(m.icons.some((i) => i.purpose === 'maskable') && m.icons.some((i) => i.sizes === '512x512'));
  const [aw, ah, act] = png('icons/apple-touch-icon.png'); assert.ok(aw === 180 && ah === 180 && act === 2, 'apple-touch-icon 180px, no alpha');
  const [iw, , ict] = png('resources/icon.png'); assert.ok(iw === 1024 && ict === 2, 'store icon 1024px, no alpha (App Store rule)');
  // service worker: built from src/sw.js, caches files that exist
  const sw = read('sw.js').toString();
  assert.match(sw, /const VERSION = '[0-9a-f]{12}'/, 'sw.js is built (run npm run build)');
  for (const f of JSON.parse(sw.match(/const CORE = (\[[^\]]+\])/)[1].replace(/'/g, '"'))) if (f !== './') assert.ok(existsSync(join(ROOT, f)), `sw caches missing file ${f}`);
  const html = read('index.html').toString();
  for (const s of ['rel="manifest"', 'apple-touch-icon', "register('sw.js')", 'privacy.html']) assert.ok(html.includes(s), `index.html: ${s}`);
  // privacy policy and account deletion
  const pp = read('privacy.html').toString();
  for (const s of ['Delete account', 'Firebase', 'no analytics']) assert.ok(pp.includes(s), `privacy.html mentions ${s}`);
  for (const id of ['ldelopen', 'ldelyes', 'lapple', 'lgoogle']) assert.ok(html.includes(`id="${id}"`), `account dialog has #${id}`);
  // bundled Stockfish (GPL-3.0) with its license and source note
  for (const f of ['stockfish.js', 'stockfish.wasm.js', 'stockfish.wasm', 'Copying.txt', 'README.md']) assert.ok(existsSync(join(ROOT, 'vendor/stockfish', f)), f);
  assert.match(read('vendor/stockfish/Copying.txt').toString(), /GNU GENERAL PUBLIC LICENSE\s+Version 3/);
  // Capacitor + modular Firebase SDK
  const cap = JSON.parse(read('capacitor.config.json'));
  assert.equal(cap.webDir, 'www');
  assert.deepEqual(cap.plugins.FirebaseAuthentication.providers.sort(), ['apple.com', 'google.com']);
  const on = read('src/online.js').toString();
  assert.ok(!/firebase\.(auth|database|initializeApp)\b|compat\.js/.test(on), 'online.js uses the modular SDK only');
});

test('game review: "played like" estimate follows the calibration table', async () => {
  const vm = await import('node:vm');
  const src = readFileSync(join(ROOT, 'src/review.js'), 'utf8');
  const code = src.match(/const ELO_CAL=[\s\S]*?\n(?=const CORDER)/)[0];
  const ctx = {}; vm.createContext(ctx); vm.runInContext(code + ';this.eloFrom=eloFrom;this.T=ELO_CAL;', ctx);
  const T = ctx.T;
  for (let i = 1; i < T.length; i++) for (const k of [1, 2, 3]) assert.ok(T[i][k] <= T[i - 1][k], 'win%-loss falls as rating rises');
  let prev = Infinity;
  for (let x = 0.5; x <= 12; x += 0.25) { const e = ctx.eloFrom(x); assert.ok(e.est <= prev, 'more loss → lower estimate'); assert.ok(e.lo <= e.est && e.est <= e.hi, 'estimate inside its range'); prev = e.est; }
  const mid = T[Math.floor(T.length / 2)]; assert.ok(Math.abs(ctx.eloFrom(mid[2]).est - mid[0]) <= 50, 'a band’s median maps back to that band');
  assert.ok(ctx.eloFrom(20).below && ctx.eloFrom(0.1).above);
});

test('openings: new White courses, generated gap answers, and course practice against the bot', () => {
  const P = load({ play: true });
  for (const id of ['vsscandi', 'vspetrov', 'vskid']) { const c = P.COURSES.find((x) => x.id === id); assert.ok(c && c.side === 'w' && c.lines.length >= 2, id); }
  const gap = P.COURSES.flatMap((c) => c.lines.filter((l) => /of club games here/.test(l[2]))); assert.ok(gap.length >= 100, `${gap.length} generated answer lines`);
  // practising a course: the bot's book moves come from that course's lines
  const it = P.COURSES.find((c) => c.id === 'italian'), line = it.lines[0][1].split(' ');
  for (let k = 1; k < 9; k += 2) { const sans = line.slice(0, k); let Q = P.startPos(); for (const s of sans) Q = P.make(Q, P.parseSan(Q, s));
    const m = P.bookMove(sans, Q, 1500, 'italian'), san = P.toSan(Q, m).replace(/[+#]/g, '');
    assert.ok(it.lines.some((l) => { const t = l[1].split(' '); return sans.every((x, i) => t[i] === x) && t[k] && t[k].replace(/[+#]/g, '') === san; }), `bot plays a course move after ${sans.join(' ')}`); }
});

test('opening coach: a guided tour can be built for every course', async () => {
  const vm = await import('node:vm');
  const { CORE_FILES } = await import('./lib/load.mjs');
  const stub = new Proxy(function () {}, { get: () => stub, apply: () => stub, set: () => true });
  const ctx = { console, Math, Date, JSON, Object, Array, Map, Set, String, Number, Error, store: { learn: {} }, board: stub, $: () => stub, save() {}, glyph: () => '',
    ui() {}, step() {}, tryMove() {}, num: (p) => Math.floor(p / 2) + 1 + (p % 2 ? '… ' : '. '), lc: (s) => s };
  vm.createContext(ctx);
  vm.runInContext([...CORE_FILES, 'src/lessons.js', 'src/theory.js', 'src/learn.js', 'src/coach.js'].map((f) => readFileSync(join(ROOT, f), 'utf8')).join('\n;\n') + ';this.guideFor=guideFor;this.COURSES=COURSES;this.parseFrom=parseFrom;this.fromFen=fromFen;', ctx);
  for (const c of ctx.COURSES) {
    const g = ctx.guideFor(c), info = g.steps.filter((s) => s.t === 'info'), play = g.steps.find((s) => s.t === 'line');
    assert.ok(info.length >= 4, `${c.id}: tour has steps`);
    assert.ok(info.every((s) => s.text && s.text.length > 10 && ctx.fromFen(s.fen).b.length === 64), `${c.id}: tour text and positions`);
    if (play) { const P0 = ctx.fromFen(play.fen), G = ctx.parseFrom(P0, play.line);
      assert.equal(P0.t, c.side, `${c.id}: you move first in the tour`); assert.equal(play.hints.length, Math.ceil(G.mv.length / 2), `${c.id}: a hint per move`); }
  }
});

test('puzzle generator: options filter puzzles, and a generated puzzle obeys them', () => {
  let found = null; const STOP = new Error('stop');
  const G = load({ generator: (msg) => { if (msg.type === 'done') { found = msg.z; throw STOP; } } });
  const z = { th: 'Mate in 2', moves: 'a b c d', r: 1300, kd: 3, mv: 20 };
  assert.ok(G.genAccept(z, { mode: 'medium', theme: 'mate2', len: '2', phase: 'mid' }));
  assert.ok(!G.genAccept(z, { mode: 'medium', theme: 'fork' }), 'theme');
  assert.ok(!G.genAccept(z, { mode: 'medium', len: '1' }), 'length');
  assert.ok(!G.genAccept(z, { mode: 'medium', phase: 'early' }), 'phase');
  assert.ok(!G.genAccept(z, { mode: 'easy' }), 'mate in 2 is above the easy range');
  assert.ok(G.genPool('grp:e4').length > 5 && G.genPool('grp:e4').every((c) => c.grp === 'e4'));
  assert.equal(G.genPool('italian').map((c) => c.id).join(), 'italian');
  assert.ok(!G.genPool('any').some((c) => c.grp === 'tr'));
  // a real run: easy, from the Italian, realistic only
  try { G.onmessage({ data: { mode: 'easy', side: 'any', course: 'italian', theme: 'any', len: 'any', phase: 'any', realistic: true } }); } catch (e) { if (e !== STOP) throw e; }
  assert.ok(found && found.src === 'Italian Game' && found.r <= 1250, 'found an easy Italian puzzle');
  const L = G.parseFrom(G.fromFen(found.fen), found.moves); assert.ok(L.mv.length >= 2);
  const P0 = L.pos[0], V = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }, mat = (s) => P0.b.reduce((a, p) => a + (p && (p < 'a' ? 'w' : 'b') === s ? V[p.toUpperCase()] : 0), 0);
  assert.ok(Math.abs(mat('w') - mat('b')) <= 3, 'realistic: material was close before the mistake');
});

test('puzzles: motif categories beyond the openings', () => {
  const n = (k) => C.PUZZLES.filter((z) => (z.cat || []).includes(k)).length;
  for (const z of C.PUZZLES) assert.ok(Array.isArray(z.cat) && z.cat.length, `${z.id}: has categories`);
  for (const [k, min] of [['Sacrifices', 40], ['Attack on the king', 30], ['Defence', 20], ['Quiet moves', 20], ['In-between moves', 15], ['Zugzwang', 10],
    ['Endgames', 60], ['Promotion', 20], ['Mating patterns', 40], ['Special moves', 5], ['From your openings', 300]]) assert.ok(n(k) >= min, `${k}: ${n(k)} puzzles`);
  assert.ok(C.PUZZLES.filter((z) => !(z.cat || []).includes('From your openings')).length >= 150, 'plenty of puzzles not tied to the openings');
  for (const nm of ['Smothered mate', 'Arabian mate', 'Anastasia’s mate', 'Boden’s mate']) assert.ok(C.PUZZLES.some((z) => z.name === nm), nm);
});

test('after the book: every course has a legal, explained continuation', () => {
  const src = readFileSync(new URL('../data/after-book.js', import.meta.url), 'utf8');
  const AB = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
  for (const c of C.COURSES.filter((c) => c.grp !== 'tr')) { // trap collections end in won positions
    const d = AB[c.id]; assert.ok(d, `${c.id}: has an after-the-book lesson`);
    let P = C.parseLine(c.lines[d.line][1]).pos.at(-1);
    if (d.bridge) { assert.notEqual(P.t, c.side, `${c.id}: bridge only when the line ends on the opponent's move`); P = C.make(P, C.parseSan(P, d.bridge)); }
    assert.equal(C.toFen(P), d.fen, `${c.id}: fen is the end of the line`); assert.equal(P.t, c.side, `${c.id}: you are to move`);
    assert.ok(d.accept.length >= 1 && d.accept.every((s) => C.parseSan(P, s)), `${c.id}: accepted moves are legal`);
    const G = C.parseFrom(P, d.plan); assert.ok(G.mv.length >= 1 && G.mv.length % 2 === 1, `${c.id}: the plan ends on your move`);
    assert.equal(G.mv[0].san, d.accept[0], `${c.id}: the plan starts with the best move`);
    assert.ok(d.facts.length >= 1 && d.hint && d.verdict, `${c.id}: explained`);
  }
});

test('rating check: test positions and calibration', () => {
  const src = readFileSync(join(ROOT, 'data/rating-check.js'), 'utf8'), ctx = {};
  new Function('ctx', src + ';ctx.BINS=RC_BINS;ctx.GRID=RC_GRID;ctx.CAL=RC_CAL;ctx.POS=RC_POS;')(ctx);
  assert.ok(ctx.POS.filter((z) => z.t === 'c').length >= 60 && ctx.POS.filter((z) => z.t === 'q').length >= 30, 'enough critical and calm positions');
  for (const z of ctx.POS) {
    const P = C.fromFen(z.fen), sans = C.legal(P).map((m) => C.toSan(P, m));
    assert.equal(Object.keys(z.mv).sort().join(), [...sans].sort().join(), `${z.fen}: every legal move is scored`);
    assert.ok(Object.values(z.mv).includes(0), `${z.fen}: has a best move`);
  }
  for (const t of ['c', 'q']) {
    assert.equal(ctx.CAL[t].length, ctx.GRID.length);
    for (const row of ctx.CAL[t]) assert.ok(Math.abs(row.reduce((a, b) => a + b, 0) - 1) < 0.01 && row.length === ctx.BINS.length + 1);
  }
  // stronger players find the best move more often and blunder less in critical positions
  const at = (r) => ctx.CAL.c[ctx.GRID.indexOf(r)];
  assert.ok(at(2000)[0] > at(1000)[0] + 0.05, 'best-move rate rises with rating');
  assert.ok(at(2000).at(-1) < at(1000).at(-1), 'big blunders fall with rating');
});

test('defence tab: every entry and skill is legal and well-formed', () => {
  const ctx = {}; new Function('ctx', readFileSync(join(ROOT, 'src/defense-data.js'), 'utf8') + ';' + readFileSync(join(ROOT, 'data/defense-pop.js'), 'utf8') + ';ctx.DEF=DEF;ctx.DSKILL=DSKILL;ctx.POP=DEF_POP;')(ctx);
  const ids = new Set(), seq = (s, from) => C.parseFrom(from || C.startPos(), s);
  for (const d of ctx.DEF) {
    assert.ok(!ids.has(d.id), `${d.id}: unique`); ids.add(d.id);
    assert.ok(['e4', 'd4', 'w', 'wd'].includes(d.grp) && d.grp.startsWith('w') === (d.you === 'w'), `${d.id}: group matches your colour`);
    seq(d.start); for (const p of [].concat(d.pop || [])) seq(p);
    assert.ok(d.line.startsWith(d.start.split(' ')[0]) && seq(d.line).mv.length > d.start.split(' ').length, `${d.id}: the line continues the opening`);
    if (d.crit) { const P = seq(d.crit.at).pos.at(-1); assert.equal(P.t, d.you, `${d.id}: critical moment is your move`);
      for (const m of d.crit.ok) assert.ok(C.parseSan(P, m), `${d.id}: ${m} legal`);
      if (d.crit.bad) { const m = C.parseSan(P, d.crit.bad); assert.ok(m && d.crit.badWhy, `${d.id}: tempting move legal and explained`); seq(d.crit.punish, C.make(P, m)); } }
    for (const id of d.courses || []) assert.ok(C.COURSES.some((c) => c.id === id), `${d.id}: course ${id} exists`);
    assert.ok(typeof ctx.POP[d.id] === 'number', `${d.id}: has a popularity figure`);
    assert.ok(d.plans.length >= 2 && d.idea && d.short, `${d.id}: explained`);
  }
  for (const k of ctx.DSKILL) { const P = k.fen ? C.fromFen(k.fen) : seq(k.at).pos.at(-1);
    for (const m of k.ok) assert.ok(C.parseSan(P, m), `${k.id}: ${m} legal`);
    if (k.bad) seq(k.punish, C.make(P, C.parseSan(P, k.bad))); assert.ok(k.intro && k.sum && k.short, `${k.id}: explained`); }
  assert.ok(ctx.DEF.length >= 20 && ctx.DSKILL.length >= 5);
});
