# ♞ Chess Lab

A Chessly-style chess trainer that runs entirely in the browser. **Learn the game from scratch, drill 300+ opening lines with spaced repetition, and solve engine-verified puzzles** — all in one static HTML file with no build step required to use it and no server.

![Openings](docs/screenshots/openings.png)

## Features

### 🎓 Learn
21 interactive lessons in 6 chapters for complete beginners: how every piece moves (collect-the-stars levels), capturing and piece values, check / checkmate / stalemate, castling, promotion and en passant, basic checkmates against a defending computer (K+Q, K+R, two rooks), opening principles and first tactics.

### 📖 Openings
- **82 openings, 302 lines** — White repertoires, Black vs 1.e4, Black vs 1.d4 and flank openings, plus traps.
- Every line and course is **ranked by difficulty** (suggested Elo, Beginner → Expert) and lines are ordered easiest first.
- **Learn** (guided with arrows), **Drill** (from memory) and **Explore** (step through) modes.
- **Spaced repetition** — perfect drills push a line further into the future (1 → 3 → 7 → 16 → 35 → 80 days); mistakes bring it back within minutes. One-tap "Review due".
- **Shuffle** — random variations from whatever your filters show, or from one course.
- **Move-by-move explanations** generated from the position (development, centre, pins, forks, discovered attacks, sacrifices, mate threats…).

![Study](docs/screenshots/study.png)

### 🧩 Puzzles
- **284 puzzles** mined from games played out of the app's own opening lines, plus classic mating patterns. Each one is verified by search to have a **single winning first move**.
- Puzzle rating (Elo-style), streaks, level and theme filters (mate in 1–5, forks, skewers, back rank, win material…).
- Wrong move? The board **plays the opponent's best reply with an arrow and explains why it works**, then lets you try again.
- "Why it works" summary after each puzzle, with material count and mating-pattern names.
- **Experimental puzzle generator** — creates brand-new puzzles on your device in Web Workers (Easy / Medium / Hard, choose side and opening).

![Puzzle](docs/screenshots/puzzle.png)

### 🖊️ Board
Lichess-style annotations: **right-click and drag for arrows, right-click a square for a circle** (Shift/Alt/Ctrl change colour). On touch devices use the **Draw** toggle. Smooth piece animations, tap-or-drag moves, light/dark theme, works great on phones.

<p align="center"><img src="docs/screenshots/learn.png" width="62%"> <img src="docs/screenshots/mobile-puzzles.png" width="22%"></p>

## Quick start

**Just use it:** open `index.html` in any modern browser. That's it — progress is saved in the browser's `localStorage`.

**Develop:**

```bash
git clone https://github.com/<you>/chess-lab.git
cd chess-lab
npm test          # builds index.html, then runs the test suite (Node 18+, no dependencies)
npm run serve     # optional: serve the folder locally
```

Edit files in `src/` or `data/`, then run `npm run build` (or `npm test`) to regenerate `index.html`. **Commit the rebuilt `index.html`** — CI checks that it's up to date.

## Deploy to GitHub Pages

The included workflow (`.github/workflows/ci.yml`) runs the tests on every push and pull request, and deploys `index.html` to GitHub Pages on pushes to `main`.

1. Push the repo to GitHub.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` — the site appears at `https://<you>.github.io/chess-lab/`.

## Project structure

```
index.html                 ← the built app (single self-contained file)
src/
  app.html                 ← page template: markup, styles, UI logic; pulls in the files below via /*@include*/
  rules.js                 ← board, legal move generation, SAN, FEN
  openings-1.js            ← opening database (core repertoire)
  openings-2.js            ← difficulty ratings + more courses
  openings-3.js            ← expansion courses; computes course ratings/order
  engine.js                ← alpha-beta search, quiescence, puzzle analysis & rating
  explain.js               ← rule-based move explanations and puzzle refutations
  learn.js                 ← Learn tab lessons and UI
  generator-worker.js      ← Web Worker body for the in-browser puzzle generator
data/
  puzzles.js               ← the puzzle set
tools/
  build.mjs                ← resolves includes → index.html
  test.mjs                 ← test suite (node:test)
  mine-puzzles.mjs         ← mine new puzzles from the opening lines
  add-puzzles.mjs          ← merge mined puzzles into data/puzzles.js
  lib/load.mjs             ← loads the browser sources into Node for tools/tests
docs/screenshots/          ← README images
```

## How it works

- **Rules:** a compact mailbox move generator (`src/rules.js`) with full legality, castling, en passant and promotion. Verified by perft (start position and "Kiwipete").
- **Openings:** each line is a SAN string with a name, a short idea, and a suggested Elo. Lines are parsed and validated at build/test time.
- **Puzzles:** `tools/mine-puzzles.mjs` plays games from the end of each opening line with a slightly noisy engine. When a position appears where one side has a tactic, it's kept only if the best move is clearly better than every alternative (or is the only forced mate). Difficulty comes from the shape of the solution and from how deep the search must go before the key move is found.
- **Explanations:** computed from the board — checks, captures, forks, pins and skewers along lines, discovered attacks, mate threats, defended/attacked pieces, and opening heuristics.

### Add more puzzles

```bash
node tools/mine-puzzles.mjs --mode hard --count 20 --out mined.json   # easy | medium | hard
node tools/add-puzzles.mjs mined.json
npm test
```

### Add an opening line

Add `['Line name', 'e4 e5 Nf3 …', 'One-sentence idea.', 1400]` to a course in `src/openings-*.js` (or a new course object), then run `npm test` — illegal or ambiguous moves fail the build.

## Contributing

Issues and pull requests are welcome — especially opening-theory corrections, new lessons, and better explanations. Please run `npm test` before opening a PR.

## Notes & limitations

- Opening coverage is broad but not exhaustive: each course contains the important main lines, not every sideline.
- Difficulty ratings and puzzle ratings are heuristic estimates, not calibrated against player data.
- Explanations describe what a move *does* on the board; they don't capture long-term strategy.
- Fonts load from Google Fonts; the app works offline with system fallbacks.

## License

[MIT](LICENSE)
