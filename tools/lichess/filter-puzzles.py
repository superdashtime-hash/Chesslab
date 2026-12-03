# Stream the Lichess puzzle database (CC0) and keep well-tested puzzles from real games:
# popular (>= 85), played >= 1500 times, stable rating (RD <= 80), opening-tagged, solution <= 4 of your moves.
import sys, io, csv, urllib.request, zstandard, json
URL = 'https://database.lichess.org/lichess_db_puzzle.csv.zst'
out = open(sys.argv[1], 'w'); kept = seen = 0
with urllib.request.urlopen(URL) as resp:
    text = io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(resp), encoding='utf-8')
    for row in csv.DictReader(text):
        seen += 1
        try:
            pop, plays, rd, r = int(row['Popularity']), int(row['NbPlays']), int(row['RatingDeviation']), int(row['Rating'])
        except ValueError: continue
        mv = row['Moves'].split()
        if pop < 85 or plays < 1500 or rd > 80 or not row['OpeningTags'] or len(mv) > 8 or not (500 <= r <= 2500): continue
        out.write(json.dumps({'id': row['PuzzleId'], 'fen': row['FEN'], 'moves': row['Moves'], 'r': r, 'th': row['Themes'], 'op': row['OpeningTags'], 'plays': plays, 'pop': pop}) + '\n'); kept += 1
print(f'read {seen} puzzles, kept {kept}', file=sys.stderr)
