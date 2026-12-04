# Lichess data tools (dev only)

Chess Lab's real-game puzzles and its “played like” rating estimate are built from Lichess's open database
(https://database.lichess.org, CC0). None of this runs in the app. Needs Python 3 with `zstandard`, and a Stockfish
binary (set `STOCKFISH=/path/to/stockfish` if it isn't on your PATH).

**Puzzles**
```bash
python3 tools/lichess/filter-puzzles.py cand.jsonl          # stream the puzzle DB, keep popular, well-tested ones
node tools/lichess/pick-puzzles.mjs cand.jsonl picked.json  # balanced by level and theme; Stockfish realism check
```
Motif collections (sacrifices, endgames, mating patterns… whatever the opening) and their category tags:
```bash
python3 tools/lichess/filter-themes.py motifs.jsonl         # stream the puzzle DB by theme
node tools/lichess/pick-motifs.mjs motifs.jsonl picked-motifs.json have-ids.json   # quotas per motif and level
```
The realism check keeps a puzzle only if, before the opponent's mistake, the game was still competitive
(|eval| ≤ 2.5 pawns for the solver, material within 3 points). Then merge `picked.json` into `data/puzzles.js`
(each puzzle keeps its Lichess id as `"l<id>"`).

**Rating estimate**
```bash
python3 tools/lichess/stream-games.py https://database.lichess.org/standard/lichess_db_standard_rated_2025-10.pgn.zst 30000 games.jsonl
node tools/calibrate-elo.mjs games.jsonl                    # prints ELO_CAL for src/review.js
```
`APP_FIX` in `src/review.js` (mapping Game review's quick Stockfish analysis onto Lichess's evaluation scale) was
fitted by running 160 of those games through the app's own Game review and comparing.
