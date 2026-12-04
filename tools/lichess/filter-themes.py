# Stream the Lichess puzzle database (CC0) and keep well-tested puzzles for motif collections, whatever the opening:
# popular (>= 85), played >= 1500 times, stable rating (RD <= 80), solution <= 5 of your moves,
# with at least one of the motif themes below. At most CAP rows per motif keep the file small.
import sys, io, csv, json, urllib.request, zstandard
URL = 'https://database.lichess.org/lichess_db_puzzle.csv.zst'
MOTIFS = ('sacrifice kingsideAttack queensideAttack exposedKing defensiveMove equality quietMove intermezzo zugzwang '
          'pawnEndgame rookEndgame queenEndgame bishopEndgame knightEndgame queenRookEndgame promotion underPromotion advancedPawn '
          'smotheredMate arabianMate anastasiaMate hookMate bodenMate doubleBishopMate dovetailMate backRankMate killBoxMate '
          'enPassant castling attraction capturingDefender trappedPiece xRayAttack').split()
CAP = int(sys.argv[2]) if len(sys.argv) > 2 else 2500
out = open(sys.argv[1], 'w'); per = {m: 0 for m in MOTIFS}; kept = seen = 0
with urllib.request.urlopen(URL) as resp:
    for row in csv.DictReader(io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(resp), encoding='utf-8')):
        seen += 1
        try: pop, plays, rd, r = int(row['Popularity']), int(row['NbPlays']), int(row['RatingDeviation']), int(row['Rating'])
        except ValueError: continue
        if pop < 85 or plays < 1500 or rd > 80 or len(row['Moves'].split()) > 10 or not (500 <= r <= 2600): continue
        th = row['Themes'].split(); hit = [m for m in th if m in per and per[m] < CAP]
        if not hit: continue
        for m in hit: per[m] += 1
        out.write(json.dumps({'id': row['PuzzleId'], 'fen': row['FEN'], 'moves': row['Moves'], 'r': r, 'th': row['Themes'], 'op': row['OpeningTags'], 'plays': plays, 'pop': pop}) + '\n'); kept += 1
print(f'read {seen}, kept {kept}', file=sys.stderr); print(json.dumps(per), file=sys.stderr)
