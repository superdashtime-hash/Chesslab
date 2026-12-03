# Stream a monthly Lichess database file and keep rated Rapid/Classical games that carry engine evals
# ([%eval ...] after every move), with both players' ratings. Stops after N games.
import sys, io, re, json, urllib.request, zstandard
URL, N, out = sys.argv[1], int(sys.argv[2]), open(sys.argv[3], 'w')
tok = re.compile(r'(\d+\.(?:\.\.)?)|\{([^}]*)\}|(\S+)')
ev_re = re.compile(r'\[%eval ([#\-\d.]+)\]')
kept = seen = 0; hdr = {}; body = []
def flush():
    global kept
    ev = hdr.get('Event', '')
    if not ('Rated Rapid' in ev or 'Rated Classical' in ev): return
    text = ' '.join(body)
    if '%eval' not in text: return
    sans, evals = [], []
    for m in tok.finditer(text):
        if m.group(3):
            t = m.group(3)
            if t in ('1-0', '0-1', '1/2-1/2', '*'): continue
            sans.append(t); evals.append(None)
        elif m.group(2) is not None and sans:
            e = ev_re.search(m.group(2))
            if e: evals[-1] = e.group(1)
    try: we, be = int(hdr['WhiteElo']), int(hdr['BlackElo'])
    except (KeyError, ValueError): return
    if len(sans) < 30: return
    out.write(json.dumps({'w': we, 'b': be, 'tc': hdr.get('TimeControl'), 'res': hdr.get('Result'), 'term': hdr.get('Termination'), 'sans': sans, 'ev': evals}) + '\n'); kept += 1
with urllib.request.urlopen(URL) as resp:
    for line in io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(resp), encoding='utf-8', errors='replace'):
        line = line.rstrip('\n')
        if line.startswith('[Event '):
            if hdr: flush(); seen += 1
            if kept >= N: break
            hdr = {}; body = []
        if line.startswith('['):
            m = re.match(r'\[(\w+) "(.*)"\]', line)
            if m: hdr[m.group(1)] = m.group(2)
        elif line: body.append(line)
print(f'scanned {seen} games, kept {kept}', file=sys.stderr)
