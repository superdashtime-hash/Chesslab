# ♞ Chess Lab

A Chessly-style chess trainer that runs entirely in the browser. **Learn the game from scratch, drill 500+ opening lines with spaced repetition, and solve engine-verified puzzles** — all in one static HTML file with no build step required to use it and no server.

![Openings](docs/screenshots/openings.png)

## Features

### 🎓 Learn
57 interactive lessons in three tracks, built around remembering, not just reading.
- **How a lesson teaches:** theory lessons open with a question on the board *before* the explanation, then you practise the idea. Every lesson ends with questions from memory and one rule to remember. A missed question comes back once before the lesson ends. **I know this. Quiz me** skips straight to the questions.
- **Spaced review:** finished lessons come back as mixed questions after about 1, 3, 7, 16, 35 and 90 days; a miss brings them back sooner. New lessons also start with one warm-up question from an older one that is due. The dots beside a lesson show how well it has stuck.
- **Basics (21 lessons):** how every piece moves, capturing and values, check / checkmate / stalemate, castling, promotion, en passant, basic checkmates against a defending computer, opening principles and first tactics.
- **Chess theory (24 lessons):**
  - *What makes a position good:* a routine for every move, activity, the centre, tempo, king safety, judging a position.
  - *Pawn structure:* weak pawns, passed pawns, chains, pawn breaks.
  - *Pieces and trades:* good and bad bishops, bishop or knight, outposts, open files and the 7th rank, when to trade.
  - *Making a plan:* the worst piece, prophylaxis, two weaknesses.
  - *Plans from real openings:* Italian, Carlsbad, French, King's Indian, opposite-side castling, isolated queen pawn.
- **Tactics & endgames (12 lessons):** double check, removing the defender, decoys, the Greek gift, overload; the rule of the square, the active king, opposition, rooks behind passed pawns, breakthrough, Lucena, Philidor.
- Every "find the move" step was checked with Stockfish 16 (`tools/check-lessons.mjs`).

### 📖 Openings
- **85 openings, 657 lines:** White repertoires, Black vs 1.e4, Black vs 1.d4 and flank openings, plus traps. White now also has answers to the Scandinavian, the Petrov, and the King's Indian & Grünfeld.
- **Checked against real games:** the courses were compared with 1.5 million club games (players rated 1000–2200). Every opponent reply played at least 8% of the time, in 1,000+ games, has an answer line: 138 lines were added this way (`tools/fill-gaps.mjs`, checked with Stockfish).
- **Checked with Stockfish:** every move you're taught was audited (`tools/audit-openings.mjs`), and 21 lines that taught a real mistake were corrected.
- **When they deviate:** every major course includes the common sidelines and inferior moves real opponents play, with the best way to respond or punish them. The coach flags the moment the opponent leaves the main line.
- **Top 5 replies from real games:** each course shows the opponent's five most played moves at its key branch point, with percentages and White/draw/Black results from the **Lichess masters database**, and every reply played in at least 1% of games has a line answering it.
- Every line and course is **ranked by difficulty** (suggested Elo, Beginner → Expert) and lines are ordered easiest first.
- **Learn** (guided with arrows), **Drill** (from memory) and **Explore** (step through) modes.
- **Learning that sticks** (built on retrieval practice and spacing):
  - **in chunks:** Learn shows about four of your moves with arrows, then you replay the line from the start *without* arrows before the next four are added;
  - **recall right away:** after learning, you play the whole line once from memory. Only then is it scheduled;
  - **trouble moves:** moves you've missed in drills are remembered; next time you get a “tricky one” reminder before them, and after you correct a mistake the coach explains why the move is played.
- **Opening coach:**
  - a **guided tour** of each opening walks through its first moves in plain language, explains its plans, then lets you play the moves yourself;
  - when you play a different move, the coach says whether it's *also good*, *playable but less accurate*, *clearly worse*, or *loses something* (with the opponent's punishing reply);
  - **Why?** explains a move: what it does, what it stops, the plan, and what comes next.
  - **After the book** — for every course, a lesson on what to do once the main line runs out: what the position is about (king safety, open files, pawn weaknesses, majorities, development), a task to find a good move (any of Stockfish's top choices within 0.3 pawns counts), Stockfish's plan for the next moves to play yourself, and where it leads.
- **Play it vs a bot:** practise any course in a real game. The bot answers with that course's lines, then plays on at your chosen strength.
- **Spaced repetition** — perfect drills push a line further into the future (1 → 3 → 7 → 16 → 35 → 80 days). One slip drops it one step, more slips send it back to the start; either way it returns after 10 minutes, and getting it right then restores the gap. One-tap "Review due" mixes the due lines from all openings (interleaving).
- **Shuffle** — random variations from whatever your filters show, or from one course.
- **Move-by-move explanations** generated from the position (development, centre, pins, forks, discovered attacks, sacrifices, mate threats…).

![Study](docs/screenshots/study.png)

### 🧩 Puzzles
- **663 puzzles, almost all from real games** in the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0), with their real Lichess ratings. They come in **categories**, not just openings:
  - sacrifices, attack on the king, defence (find the save), quiet moves, in-between moves, zugzwang;
  - endgames (pawn, rook, queen, minor pieces), promotion;
  - named mating patterns (smothered, Arabian, Anastasia, hook, Boden, back rank…), special moves (en passant, castling);
  - *From your openings*: positions from games that began with the openings in the courses.

  All were chosen from popular, well-tested puzzles, and Stockfish checked each one for realism. In the middlegame the game must still be competitive before the blunder; endgame puzzles may already be winning, since converting is the skill; defence puzzles may start worse. After solving one, you can open the original game on Lichess.
- **Phase filter:** *Opening*, *After the opening* (middlegame) or *Endgame*. The middlegame set also includes 36 puzzles mined with Stockfish from games continued out of the course lines (`tools/mine-middlegame.mjs`).
- Puzzle rating (Elo-style), streaks, level and theme filters (mate in 1–5, forks, skewers, back rank, win material…).
- Wrong move? The board **plays the opponent's best reply with an arrow and explains why it works**, then lets you try again.
- "Why it works" summary after each puzzle, with material count and mating-pattern names, plus **the pattern** behind it (fork, pin, deflection…) in one sentence you can reuse in your own games.
- **Hints in three steps:** first what to look for (the pattern's question, e.g. "which enemy piece has an important job?"), then which piece to move, then the arrow — so you still find most of it yourself.
- **Missed puzzles come back** after 1 day, then 3 and 7 days, until you solve them cleanly; "Review missed" on the Puzzles page, and every third puzzle of a run is a due review.
- **Weakest themes:** your solve rate per theme; the weakest ones are one tap away.
- **Puzzle generator (experimental):** creates brand-new puzzles on your device, in Web Workers. You choose:
  - difficulty (Easy / Medium / Hard);
  - theme (mate in 1, mate in 2+, fork, hanging piece, win material);
  - solution length (1, 2 or 3+ moves);
  - when it happens (by move 15, or later);
  - your side, and an opening or a whole group (any White opening, Black vs 1.e4, Black vs 1.d4);
  - **Realistic only** (on by default): the game was still competitive before the blunder;
  - how many to make at once (1, 3 or 5).

  Settings are remembered. Combinations that can't produce a puzzle (an Easy mate in 2, for example) are flagged instead of searching forever.

![Puzzle](docs/screenshots/puzzle.png)

### ♟️ Play
- Full games against **bots rated 100–3000**, picked with a slider. Weak bots play shallow and noisy and blunder like real beginners; stronger bots search deeper.
- **Stockfish 10** (bundled in `vendor/stockfish`, WebAssembly where supported, run as a Web Worker) plays the levels from 700 up, mapped to its *Skill Level* and a think-time limit; the built-in engine plays 100–600. If Stockfish can't load, the built-in engine takes over automatically, though it tops out at around 1500.
- **Calibrated ratings** (Lichess rapid/classical scale, `tools/calibrate-bots.mjs`): Stockfish's lowest skill levels (0–4, about 630–1290) answered 500 positions from rated Lichess games and were rated against how 26,000 real moves by players of every rating went (the Rating check's calibration); bot-vs-bot games between those levels agree. Higher skills look much stronger move by move than they play, so they were placed by games: skill 8 ≈ 1530, 12 ≈ 1830, 16 ≈ 2450, 20 ≈ 3000; ratings in between mix two neighbouring skills move by move. The built-in engine's levels were placed the same way, by hundreds of games against those Stockfish levels, and neighbouring levels were checked against each other (200 points apart → the stronger bot scores ~75%). Bots think a little less deeply on slow phones.
- Bots open with real lines from the opening database. You get takebacks, hints, resign, resume an unfinished game and opening names. Records and recent games are saved.

### 🌐 Play friends online
- **Sign in** with email and password, Google, or Apple (Firebase Authentication). Your display name is what opponents see. In the iOS and Android apps, Google and Apple use the native sign-in sheets. You can **delete your account** and its cloud data from the account menu.
- **Your progress follows your account.** While you're signed in, learned lines, lessons, puzzle rating and played games are saved to Firebase and merged with each device's own progress, so nothing earned on either side is lost.
- **Host a game** (choose White, Black or random) and send your friend the 6-character code or the invite link; they **join** from the Play tab or by opening the link.
- Moves sync live through the Firebase Realtime Database. Draw offers, resigning, rematches (colours swap) and an "opponent offline" notice are built in. Leave a game and pick it up later with **Resume**.
- Finished online games go into *Recent games*, and **Game review** works on them as well.
- Online play needs a Firebase project: see [Accounts & online play](#accounts--online-play). Without one, everything else works as before.

### 🎯 What to work on next
After every game against a bot or a friend, a **What to work on next** panel suggests up to three things to practise, each one tap away:
- **Opening:** if you left the opening courses, it shows where and which course line plays the main move instead. If your opponent left the book while you were following one of your lines, it suggests locking that line in.
- **Tactics:** it flags moves that allowed checkmate, left a piece hanging, or missed free material or a mate in one, and sends you to matching puzzles (Mate in 1, Hanging piece, Win material…). After **Game review**, the puzzle theme comes from the better moves you missed (forks, hanging pieces, mates).
- **Lessons:** for example *Getting out of check* after being mated, *Stalemate* or *Queen and king* after drawing a won ending, or *Piece values* after losing material.

### 📈 Game Review
After a game (or from any game in *Recent games*), **Game review** works like Chess.com's and Lichess's:
- every position is evaluated (Stockfish when it loads, otherwise the built-in engine), shown as an **evaluation bar** beside the board and an **evaluation graph** you can tap to jump to a move;
- **accuracy %** for you and the bot, using Lichess's published win-chance and accuracy formulas;
- **“Played like ~rating”** for both sides. It compares the game with 26,000 rated Lichess rapid and classical games, using the average win chance lost per move in competitive positions. One game is a rough guide (typically within ~450 points), so the Play page also shows your average over your last 20 reviewed games (~300 points after 3 games, ~230 after 8). Ratings are on the Lichess scale. The estimate needs Stockfish; see `tools/lichess/README.md` for how it was calibrated;
- each move is rated **Brilliant, Best, Excellent, Good, Tricky, Book, Inaccuracy, Mistake, Miss or Blunder**, with a badge on the board, the engine's better move drawn as a green arrow and an explanation of both;
- **Tricky (!?)**, like Chess.com's newer label: a Good move or an Inaccuracy that sets a trap. The opponent's natural-looking reply — a capture that seems to win material (an undefended piece, or one worth more than the capturer) — loses at least 15% winning chances, so only an accurate answer holds. Stockfish checks the tempting captures; the review shows the trap as a red arrow, says what it loses to, and whether the opponent fell for it. Not awarded when the game is already decided;
- **◀ Key moment / Key moment ▶** jumps between blunders, mistakes, misses and brilliancies.
- **Double-checked key moves:** after a quick pass (0.35 s per position), every move that seems to lose 5% or more is analysed again for 1.2 s. Tested on 40 rated Lichess games against Lichess's own evaluations, this cut false error flags by 20%, accuracy error from 8.5 to 7.6 points and raised move classes matching Lichess from 50% to 53% — about as precise as a 2.5 s search on every move;
- **a short summary:** accuracy by phase (opening, middlegame, endgame), up to three key takeaways (hanging material, missed chances, a win not converted, weakest phase) and your three biggest mistakes with the better move;
- **Retry:** replay any of your mistakes from that position and find a better move yourself; near-best moves count, with a hint after two tries;
- each mistake explains the opponent's punishing reply (and whether they found it) and shows Stockfish's best line.

### 🛡️ Defence
A tab organised by what your **opponent** plays: 37 popular openings, attacks and traps — as Black against 1.e4 (Scholar's mate attempts, the Fried Liver, Italian, Ruy Lopez, Scotch, Vienna, King's Gambit, centre gambits, Smith-Morra, Grand Prix — and White's attacks on your own defence: Caro-Kann Nd6# trap, Advance with h4 or g4, Fantasy, Panov; French Milner-Barry trap and Winawer Qg4; Dragon Yugoslav Attack; Pirc 150 Attack; Scandinavian Nd5 trick), as Black against 1.d4 and others (London/Jobava, Queen's Gambit, Colle/Stonewall, Blackmar-Diemer), and as White against Black's tricks (Englund, Blackburne Shilling, Albin/Lasker trap, Stafford, Budapest, Latvian, Fishing Pole, Siberian trap), and as White against Black's main defences (Caro-Kann, French, Sicilian Dragon, King's Indian, Pirc/Modern).
- Each one: the opponent's idea, how often club players meet it (counted in 14,000 rated Lichess games), the **critical moment** — find the safe move; the tempting mistake gets its own explanation and the trap is shown — then the set-up to play yourself with hints, plans, a link to the matching course and **Practise it vs a bot** from that opening.
- **Defensive skills:** check the threat first, threats that come back, pins, back-rank “luft”, development before material — plus a link to the Defence puzzles.
- After a game you didn't win, *What to work on next* suggests the Defence lesson for the opening your opponent played.
- Every critical moment and line is checked with Stockfish (`tools/check-defense.mjs`).

### 📏 Rating check
**What rating are you most likely?** On the Play tab, play your move in 24 real positions from rated Lichess games (15 critical ones and 9 calm ones, so you can't tell where the trap is). Stockfish analysed every legal move in them, and 26,000 moves by players of every rating show how often each level finds the best move, slips or blunders in such positions. Your answers give a probability for every rating; you get the most likely one, an 80% range and a chart, plus a review of each position with your move and the best one.
- **Checked on held-out games:** for a single check the typical error is about 250 points, and the 80% range contains the true rating about 79% of the time.
- **It gets steadier:** your last 96 answers (about four checks) are combined, along with your reviewed games' *played like* rating.
- Ratings are on the Lichess rapid scale. A calm test without a clock can read a little high.

### 🖊️ Board
Lichess-style annotations: **right-click and drag for arrows, right-click a square for a circle** (Shift/Alt/Ctrl change colour). On touch devices use the **Draw** toggle. Smooth piece animations, tap-or-drag moves, light/dark theme, works great on phones.

### 📲 Install it as an app
- **Website as an app (PWA):** "Add to Home Screen" on iPhone or "Install app" in Chrome/Edge. Once installed, it works offline: lessons, openings, puzzles, bots and Stockfish game review need no connection.
- **App Store and Google Play:** the repo includes Capacitor iOS and Android projects (`ios/`, `android/`). See **[docs/MOBILE.md](docs/MOBILE.md)** for the step-by-step guide to building and publishing them.
- **[Privacy policy](privacy.html):** what is stored, where, and how to delete it.

### 📱 Works on every device
- **Phones, tablets and desktops:** tested from 320px-wide phones up to 2560px monitors. Tabs get their own row on phones. When a phone is held sideways, the board sits beside the panel, sized to the screen height, and stays in view while you scroll. Safe areas around notches are respected.
- **Older browsers too:** colours use plain CSS variables rather than `light-dark()`. Board sizing falls back to a script where container units aren't supported, and there are small shims for `<dialog>` and `Array.prototype.at`. Supported: Safari/iOS 15+, Chrome/Edge 90+, Firefox 90+ and Samsung Internet 15+.

<p align="center"><img src="docs/screenshots/learn.png" width="62%"> <img src="docs/screenshots/mobile-puzzles.png" width="22%"></p>

## Quick start

**Just use it:** open `index.html` in any modern browser. That's it — progress is saved in the browser's `localStorage`, and to your account when you sign in.

**Develop:**

```bash
git clone https://github.com/<you>/chess-lab.git
cd chess-lab
npm test          # builds index.html, then runs the test suite (Node 18+, no dependencies)
npm run serve     # optional: serve the folder locally
```

Edit files in `src/` or `data/`, then run `npm run build` (or `npm test`) to regenerate `index.html`. **Commit the rebuilt `index.html`** — CI checks that it's up to date.

## Accounts & online play

Sign-in and online games use [Firebase](https://firebase.google.com) (the free Spark plan is enough). The Firebase SDK loads from `www.gstatic.com` only when a config is present.

1. Create a project in the [Firebase console](https://console.firebase.google.com) and add a **Web app**. Copy its config object into `src/firebase-config.js`. The config identifies the project and isn't a secret; access is controlled by the database rules.
2. **Authentication → Sign-in method:** enable **Google** and **Email/Password**.
3. **Authentication → Settings → Authorized domains:** add the domain that serves Chess Lab, such as `<you>.github.io`. `localhost` is already there. Google sign-in needs the page served over http(s); it won't work when `index.html` is opened as a file.
4. **Realtime Database:** create a database, then publish the rules from this repo:
   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only database --project <your-project-id>
   ```
   Or paste `database.rules.json` into the console's **Rules** tab.
5. Run `npm run build` and commit `index.html`.

**Local development with the emulators** (needs Java 11+):

```bash
npx firebase-tools emulators:start --project demo-chesslab
```

Set `FIREBASE_EMULATORS` in `src/firebase-config.js` as described there, use `apiKey: 'demo-key'`, `projectId: 'demo-chesslab'` and `databaseURL: 'http://127.0.0.1:9000?ns=demo-chesslab-default-rtdb'`, then serve the folder (`npm run serve`). Don't commit emulator settings.

**How progress is stored:** signed-in progress lives in `users/<uid>/progress`, readable and writable only by that user. Signed out, progress stays in this browser only, as before.

**How games are stored:** each game is `games/<CODE>` in the Realtime Database. The rules only let signed-in players read games. Only the host can create or cancel a game, and a free seat can be claimed only while the game is waiting. Each move must come from the player whose turn it is and must extend the move list. Both apps check every move with the same rules engine and ignore illegal ones.

## Native apps (Capacitor)

```bash
npm install              # Capacitor 9 + the Firebase sign-in plugin (needs Node 24+)
npm run cap:sync         # build, copy the app into www/, update ios/ and android/
npm run cap:ios          # open in Xcode (Mac only)
npm run cap:android      # open in Android Studio
```

Everything else — Firebase app registration, Sign in with Apple, signing, store listings — is in [docs/MOBILE.md](docs/MOBILE.md).

## Deploy to GitHub Pages

The included workflow (`.github/workflows/ci.yml`) runs the tests on every push and pull request, and deploys `index.html` to GitHub Pages on pushes to `main`.

1. Push the repo to GitHub.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` — the site appears at `https://<you>.github.io/chess-lab/`.

## Project structure

```
index.html                 ← the built app (single self-contained file)
sw.js                      ← service worker (built from src/sw.js), manifest.webmanifest, icons/ → installable PWA
privacy.html               ← privacy policy (linked from the app and the store listings)
vendor/stockfish/          ← Stockfish 10 (GPL-3.0), bundled unmodified, with licence and source note
capacitor.config.json      ← native app config; ios/ and android/ are the Capacitor projects (see docs/MOBILE.md)
resources/                 ← app icon and splash artwork for the native apps (npm run app:assets)
src/
  app.html                 ← page template: markup, styles, UI logic; pulls in the files below via /*@include*/
  rules.js                 ← board, legal move generation, SAN, FEN
  openings-1.js            ← opening database (core repertoire)
  openings-2.js            ← difficulty ratings + more courses
  openings-3.js            ← expansion courses
  openings-4.js            ← "When they deviate" lines
  openings-5.js            ← answers to the top-5 master replies; computes course ratings/order
  openings-6.js            ← White courses vs Scandinavian, Petrov, KID/Grünfeld; merges data/opening-gaps.js
  coach.js                 ← opening coach: guided tours, feedback on your moves, “Why?”, practice vs bot
  rating.js                ← Rating check: "what rating am I most likely?" test on the Play tab
  defense-data.js          ← Defence tab content (openings, traps, skills)
  defense.js               ← Defence tab: lessons built from that content, the tab page, hooks
  engine.js                ← alpha-beta search, quiescence, puzzle analysis & rating
  explain.js               ← rule-based move explanations and puzzle refutations
  lessons.js               ← lesson content: basics, opening plans, tactics, endgames
  theory.js                ← chess theory lessons, recall questions for every lesson, course order
  learn.js                 ← Learn tab: lesson player, spaced review, Learn page
  generator-worker.js      ← Web Worker body for the in-browser puzzle generator
  play.js                  ← Play tab: game flow, bots, Stockfish bridge
  play-worker.js           ← built-in engine for the Play tab (iterative deepening, TT, PST eval)
  review.js                ← Game Review: eval bar, graph, accuracy, move classification
  firebase-config.js       ← your Firebase project config (null = online play off)
  progress.js              ← merges this browser's progress with the account's copy
  online.js                ← sign-in dialog, host/join, live online games and progress sync via Firebase
  recommend.js             ← after-game "What to work on next" suggestions
data/
  puzzles.js               ← the puzzle set
  master-stats.js          ← top replies at each course's branch point (Lichess masters database)
  after-book.js            ← "After the book" lessons (tools/after-book.mjs, Stockfish)
  rating-check.js          ← Rating check positions and calibration (tools/rating-check.mjs)
  defense-pop.js           ← how often club players meet each Defence entry (tools/check-defense.mjs pop)
tools/
  build.mjs                ← resolves includes → index.html, and builds sw.js
  build-app.mjs            ← copies the app into www/ for Capacitor
  make-icons.cjs           ← renders the icons and splash artwork
  test.mjs                 ← test suite (node:test)
  check-lessons.mjs        ← checks the lessons' moves with Stockfish (dev only)
  mine-puzzles.mjs         ← mine new puzzles from the opening lines
  mine-middlegame.mjs      ← mine "After the opening" puzzles with Stockfish (dev only)
  calibrate-elo.mjs        ← calibrates the “played like” rating estimate on rated games
  calibrate-bots.mjs       ← measures and calibrates the Play bots' ratings (dev only, Stockfish 16 + the bundled Stockfish 10)
  audit-openings.mjs       ← Stockfish audit of every move the courses teach (dev only)
  fill-gaps.mjs            ← finds popular replies no course answers and writes data/opening-gaps.js (dev only)
  after-book.mjs           ← writes data/after-book.js: positions, plans and verdicts after each course's main line (dev only, Stockfish)
  rating-check.mjs         ← samples real rated games, calibrates the Rating check and picks its positions (dev only, Stockfish)
  check-defense.mjs        ← Stockfish check of the Defence content; counts popularity (dev only)
  lichess/                 ← import real-game puzzles and rated games from database.lichess.org (dev only)
  add-puzzles.mjs          ← merge mined puzzles into data/puzzles.js
  lib/load.mjs             ← loads the browser sources into Node for tools/tests
  lib/sf10.mjs             ← runs the bundled Stockfish 10 in Node (for calibrate-bots.mjs)
docs/screenshots/          ← README images
database.rules.json        ← Realtime Database security rules for online games and synced progress
firebase.json              ← Firebase CLI config (rules deploy + local emulators)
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

### Add "After the opening" puzzles (needs a Stockfish binary)

```bash
node tools/mine-middlegame.mjs --stockfish /usr/games/stockfish --count 40 --workers 3 --out mined-mg.json
node tools/add-puzzles.mjs mined-mg.json
npm test
```

### Add an opening line

Add `['Line name', 'e4 e5 Nf3 …', 'One-sentence idea.', 1400]` to a course in `src/openings-*.js` (or a new course object), then run `npm test` — illegal or ambiguous moves fail the build.

For a line where the opponent leaves the main line, add it to `DEVIATIONS` in `src/openings-4.js` instead. The deviation move is detected automatically, and the tests check that it's the opponent (not you) who deviates.

## Contributing

Issues and pull requests are welcome — especially opening-theory corrections, new lessons, and better explanations. Please run `npm test` before opening a PR.

## Notes & limitations

- Bot ratings are approximate. Levels below ~1400 come from the built-in engine with tuned noise and blunder rates. Above that, the Elo → Stockfish skill mapping is an estimate, not calibrated against rated players. Stockfish is © the Stockfish authors and licensed under GPL-3.0. It's bundled unmodified in `vendor/stockfish/` with its licence and a link to its source, and runs as a separate Web Worker. The rest of Chess Lab is MIT.

- Game Review classifications use win-chance thresholds similar to Chess.com's but aren't identical to them; a quick engine search per position (about 0.35 s, with a 1.2 s re-check of likely errors) can still disagree with a deep one. Without Stockfish, the built-in engine's evaluations are noticeably weaker.

- Popularity stats come from the Lichess **masters** database (strong over-the-board games), fetched on 2026-11-30. Percentages are of the games covered by the eight most played replies. Club-level popularity can differ.

- Opening coverage is broad but not exhaustive: each course contains the important main lines, not every sideline.
- Difficulty ratings and puzzle ratings are heuristic estimates, not calibrated against player data.
- Explanations describe what a move *does* on the board; they don't capture long-term strategy.
- Online play trusts the players' apps to report checkmate, resignation and draws honestly. The database rules enforce turn order and seats, but a modified client could still write an illegal move (which the other app ignores, stalling the game) or claim a false result. There are no clocks and no rating for online games. Finished games stay in the database until you delete them.
- Fonts load from Google Fonts; the app works offline with system fallbacks.

## License

[MIT](LICENSE)
