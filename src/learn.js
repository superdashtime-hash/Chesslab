// Chess Lab — Learn tab: beginner lessons and their UI.
// ===================== LEARN: chess for beginners =====================
const START_FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
const LESSONS=[
{ch:'Meet the pieces',items:[
 {id:'board',title:'The board',desc:'Squares, files, ranks and who moves first.',steps:[
  {t:'info',fen:START_FEN,text:'Chess is played on an 8×8 board. Each player starts with 16 pieces. White always moves first, then the players take turns.'},
  {t:'info',fen:START_FEN,text:'Columns are called files (a–h) and rows are called ranks (1–8). Every square has a name, like e4. Always set up the board with a light square in the bottom-right corner.',marks:[['c','e4','g'],['c','h1','y']]},
  {t:'info',fen:START_FEN,text:'Back row, from the corners in: rook, knight, bishop, then the queen on her own colour (white queen on a light square) and the king. Pawns fill the row in front. Let’s learn how each piece moves!'}]},
 {id:'rook',title:'The rook',desc:'Straight lines, as far as it likes.',steps:[
  {t:'info',fen:'8/8/8/8/3R4/8/8/8 w - -',text:'The rook moves in straight lines — up, down, left or right — any number of squares, but it can’t jump over pieces.',marks:[['a','d4','d8','g'],['a','d4','d1','g'],['a','d4','a4','g'],['a','d4','h4','g']]},
  {t:'stars',fen:'8/8/8/8/8/8/8/R7 w - -',stars:['a5','e5','e8','h8','h1'],text:'Collect all the stars with your rook.'}]},
 {id:'bishop',title:'The bishop',desc:'Diagonals only — it stays on one colour.',steps:[
  {t:'info',fen:'8/8/8/8/3B4/8/8/8 w - -',text:'The bishop moves diagonally, any number of squares. A bishop that starts on a dark square stays on dark squares forever.',marks:[['a','d4','h8','g'],['a','d4','a7','g'],['a','d4','a1','g'],['a','d4','g1','g']]},
  {t:'stars',fen:'8/8/8/8/8/8/8/2B5 w - -',stars:['e3','g5','d8','a5','c3'],text:'Collect the stars with your bishop.'}]},
 {id:'queen',title:'The queen',desc:'Rook + bishop: the strongest piece.',steps:[
  {t:'info',fen:'8/8/8/8/3Q4/8/8/8 w - -',text:'The queen moves like a rook and a bishop combined: straight or diagonal, any distance. She’s your most powerful piece.',marks:[['a','d4','d8','g'],['a','d4','h8','g'],['a','d4','h4','g'],['a','d4','g1','g'],['a','d4','d1','g'],['a','d4','a1','g'],['a','d4','a4','g'],['a','d4','a7','g']]},
  {t:'stars',fen:'8/8/8/8/8/8/8/3Q4 w - -',stars:['d5','h5','e8','a4','a1'],text:'Collect the stars with your queen.'}]},
 {id:'knight',title:'The knight',desc:'The L-shaped jumper.',steps:[
  {t:'info',fen:'8/8/8/8/3N4/8/8/8 w - -',text:'The knight moves in an L: two squares one way, then one square to the side. It’s the only piece that can jump over others.',marks:[['c','c6','g'],['c','e6','g'],['c','f5','g'],['c','f3','g'],['c','e2','g'],['c','c2','g'],['c','b3','g'],['c','b5','g']]},
  {t:'stars',fen:'8/8/8/8/8/8/8/1N6 w - -',stars:['c3','e4','f6','d7','b8'],text:'Collect the stars with your knight.'},
  {t:'stars',fen:'8/8/8/8/8/2PPP3/2PNP3/2PPP3 w - -',stars:['f3','g5','e6'],text:'Knights jump over pieces. Hop out of the box and collect the stars.'}]},
 {id:'king',title:'The king',desc:'One step at a time — keep him safe.',steps:[
  {t:'info',fen:'8/8/8/8/3K4/8/8/8 w - -',text:'The king moves one square in any direction. He’s slow, but he’s the piece the whole game is about.',marks:[['c','c5','g'],['c','d5','g'],['c','e5','g'],['c','c4','g'],['c','e4','g'],['c','c3','g'],['c','d3','g'],['c','e3','g']]},
  {t:'stars',fen:'8/8/8/8/8/8/8/4K3 w - -',stars:['e2','f3','f4','e5','d6'],text:'Walk your king to every star.'}]},
 {id:'pawn',title:'The pawn',desc:'Forward to move, diagonal to capture.',steps:[
  {t:'info',fen:'8/8/8/3p4/8/8/4P3/8 w - -',text:'Pawns move straight forward one square. On their first move they may go two. They capture one square diagonally forward — never backwards.',marks:[['a','e2','e4','g'],['c','d5','r']]},
  {t:'stars',fen:'8/8/3p4/8/8/8/4P3/8 w - -',stars:['e4','d6','d8'],text:'Push the pawn, capture the black pawn on d6, and reach the last rank — the pawn turns into a queen!'}]}]},
{ch:'Capturing',items:[
 {id:'capture',title:'Capturing pieces',desc:'Land on an enemy piece to take it.',steps:[
  {t:'info',fen:'8/8/8/3p4/8/8/8/3R4 w - -',text:'To capture, move onto the square of an enemy piece. It’s removed from the board. Pieces capture the same way they move (except pawns).',marks:[['a','d1','d5','r']]},
  {t:'stars',fen:'8/1p5p/8/3p4/8/8/8/3Q4 w - -',stars:['d5','b7','h7'],text:'Capture all the black pawns with your queen.'},
  {t:'stars',fen:'8/8/2p5/8/3p4/8/4N3/8 w - -',stars:['d4','c6'],text:'Now capture them with your knight.'}]},
 {id:'values',title:'Piece values',desc:'Which pieces are worth more.',steps:[
  {t:'info',fen:START_FEN,text:'A rough guide to piece values: pawn = 1, knight = 3, bishop = 3, rook = 5, queen = 9. The king is priceless — you can never trade him.'},
  {t:'task',fen:'7k/3r1p2/2b5/4N3/8/8/8/6K1 w - -',goal:'capture',target:'d7',text:'Your knight can capture three different pieces. Take the most valuable one!',hint:'The rook is worth 5 — more than a bishop (3) or a pawn (1).',ok:'Right — the rook (5) is worth the most.'},
  {t:'task',fen:'4k3/8/8/3q4/8/2N5/8/4K3 w - -',goal:'capture',target:'d5',text:'Capture the queen!',hint:'Knights move in an L — look at d5.',ok:'You won the queen — 9 points!'}]}]},
{ch:'Check & checkmate',items:[
 {id:'check',title:'Check',desc:'Attacking the enemy king.',steps:[
  {t:'info',fen:'4k3/8/8/8/8/8/8/4R1K1 b - -',text:'When a king is attacked, it’s in check. Here the white rook checks the black king. A player in check must get out of it on their very next move.',marks:[['a','e1','e8','r']]},
  {t:'task',fen:'4k3/8/8/8/8/8/8/3QK3 w - -',goal:'check',text:'Give check with your queen.',hint:'Line the queen up with the king on a file, rank or diagonal.',ok:'Check!'}]},
 {id:'escape',title:'Getting out of check',desc:'Move, block or capture.',steps:[
  {t:'info',fen:'4r1k1/8/8/8/8/8/8/4K3 w - -',text:'There are three ways out of check: move the king, block the attack, or capture the attacking piece.',marks:[['a','e8','e1','r']]},
  {t:'task',fen:'4r1k1/8/8/8/8/8/8/4K3 w - -',goal:'kingmove',text:'Your king is in check. Move it to safety.',hint:'Step off the e-file.',ok:'Safe!'},
  {t:'task',fen:'4r1k1/8/8/8/8/8/8/4KB2 w - -',goal:'block',text:'Block the check with your bishop.',hint:'Put the bishop between the rook and your king.',ok:'Blocked!'},
  {t:'task',fen:'4k3/8/8/8/4r3/8/2B5/4K3 w - -',goal:'capcheck',text:'Capture the piece that’s giving check.',hint:'Your bishop can reach e4.',ok:'Attacker removed!'}]},
 {id:'mate',title:'Checkmate',desc:'Check with no escape wins the game.',steps:[
  {t:'info',fen:'4R1k1/5ppp/8/8/8/8/8/6K1 b - -',text:'Checkmate: the king is in check and there is no way out. The game is over — whoever delivers checkmate wins! Here Black’s own pawns trap the king.',marks:[['a','e8','g8','r'],['c','g8','r']]},
  {t:'task',fen:'6k1/5ppp/8/8/8/8/8/4R1K1 w - -',goal:'mate',text:'Checkmate in one move.',hint:'The black king is stuck behind its pawns. Attack the back rank.',ok:'Checkmate — a back-rank mate!'},
  {t:'task',fen:'7k/Q7/6K1/8/8/8/8/8 w - -',goal:'mate',text:'Checkmate in one with your queen.',hint:'Your king protects g7 and h7.',ok:'Checkmate!'}]},
 {id:'stalemate',title:'Stalemate',desc:'No legal moves, not in check — a draw.',steps:[
  {t:'info',fen:'7k/5Q2/6K1/8/8/8/8/8 b - -',text:'Black to move: the king isn’t in check but has no legal move. That’s stalemate — the game is a draw. Be careful not to stalemate when you’re winning!',marks:[['c','g8','r'],['c','h7','r'],['c','g7','r']]},
  {t:'task',fen:'7k/8/6K1/8/8/8/5Q2/8 w - -',goal:'mate',text:'Find checkmate — but don’t stalemate!',hint:'Check along the 8th rank.',ok:'Checkmate, not stalemate. Well done!'}]}]},
{ch:'Special moves',items:[
 {id:'castle',title:'Castling',desc:'King safety and rook activity in one move.',steps:[
  {t:'info',fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq -',text:'Castling moves the king two squares toward a rook, and the rook jumps to the other side of the king. To castle, drag your king two squares.',marks:[['a','e1','g1','g'],['a','h1','f1','b']]},
  {t:'task',fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq -',goal:'castleK',text:'Castle kingside (short).',hint:'Move the king from e1 to g1.',ok:'Castled! The king is tucked away and the rook is active.'},
  {t:'task',fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq -',goal:'castleQ',text:'Now castle queenside (long).',hint:'Move the king from e1 to c1.',ok:'Long castling done!'},
  {t:'info',fen:'r3kr2/8/8/8/8/8/8/R3K2R w KQq -',text:'Rules: neither piece may have moved, the squares between must be empty, and the king can’t castle out of, through, or into check. Here the black rook covers f1, so kingside castling is not allowed.',marks:[['a','f8','f1','r']]},
  {t:'task',fen:'r3kr2/8/8/8/8/8/8/R3K2R w KQq -',goal:'castle',text:'Castle on the side that’s allowed.',hint:'Kingside is blocked — try queenside.',ok:'Correct — only queenside castling was legal.'}]},
 {id:'promo',title:'Promotion',desc:'Pawns become queens.',steps:[
  {t:'info',fen:'8/4P3/8/8/8/8/k7/4K3 w - -',text:'When a pawn reaches the last rank it must be promoted — usually to a queen, though a rook, bishop or knight is allowed too.',marks:[['a','e7','e8','g']]},
  {t:'task',fen:'8/4P3/8/8/8/8/k7/4K3 w - -',goal:'promote',text:'Promote your pawn.',hint:'Push it to e8.',ok:'A new queen!'}]},
 {id:'ep',title:'En passant',desc:'The special pawn capture.',steps:[
  {t:'info',fen:'4k3/8/8/3pP3/8/8/8/4K3 w - d6',text:'Black just played d7–d5, jumping two squares past your e5 pawn. Right now — and only right now — you may capture it as if it had moved one square: exd6. This is called en passant.',marks:[['a','e5','d6','g'],['c','d5','r']]},
  {t:'task',fen:'4k3/8/8/3pP3/8/8/8/4K3 w - d6',goal:'ep',text:'Capture en passant.',hint:'Move your e5 pawn diagonally to d6.',ok:'En passant! The d5 pawn is gone.'}]}]},
{ch:'Basic checkmates',items:[
 {id:'kqk',title:'Queen and king',desc:'Mate a lone king with your queen.',steps:[
  {t:'info',fen:'8/8/8/4k3/8/8/8/3QK3 w - -',text:'Technique: use the queen to cut the king off and push it to the edge (stay a knight’s move away so you never stalemate). Then bring your own king up and mate together.'},
  {t:'play',fen:'8/8/8/4k3/8/8/8/3QK3 w - -',text:'Checkmate the black king. The computer will defend.',hint:'Box the king in with the queen, walk your king closer, then deliver mate on the edge.'}]},
 {id:'krk',title:'Rook and king',desc:'A key technique every player needs.',steps:[
  {t:'info',fen:'8/8/8/4k3/8/8/8/R3K3 w - -',text:'With a rook you must use your king more. Use the rook to cut off the king, bring your king opposite theirs, then check along the edge.'},
  {t:'play',fen:'8/8/8/4k3/8/8/8/R3K3 w - -',text:'Checkmate with king and rook.',hint:'Cut the king off with the rook, walk your king up so the kings face each other, then check from the side.'}]},
 {id:'ladder',title:'The ladder mate',desc:'Two rooks walk the king to the edge.',steps:[
  {t:'info',fen:'8/8/8/4k3/8/8/8/R3K2R w - -',text:'Two rooks take turns checking, one rank at a time, like climbing a ladder. If the king attacks a rook, move it to the far side of the board.'},
  {t:'play',fen:'8/8/8/4k3/8/8/8/R3K2R w - -',text:'Checkmate with two rooks.',hint:'One rook guards a rank, the other checks on the next rank. Repeat until the edge.'}]}]},
{ch:'Playing well',items:[
 {id:'principles',title:'Opening principles',desc:'Centre, develop, castle.',steps:[
  {t:'info',fen:START_FEN,text:'Three golden rules for the opening: 1) fight for the centre, 2) develop your knights and bishops, 3) castle early to keep your king safe.',marks:[['c','d4','g'],['c','e4','g'],['c','d5','g'],['c','e5','g']]},
  {t:'task',fen:START_FEN,goal:'san',san:['e4','d4'],text:'Play a first move that grabs the centre with a pawn.',hint:'Push the e-pawn or d-pawn two squares.',ok:'Great — you control central squares.'},
  {t:'task',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -',goal:'san',san:['Nf3','Nc3'],text:'Now develop a knight toward the centre.',hint:'Knights belong on f3 or c3.',ok:'Developed! Next would be the bishops, then castling.'},
  {t:'info',fen:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -',text:'Avoid moving the same piece twice and bringing your queen out early — she can be chased around while you lose time. Ready for real openings?',link:'open'}]},
 {id:'tactics',title:'First tactics',desc:'Forks, pins and skewers.',steps:[
  {t:'info',fen:'r3k3/8/8/1N6/8/8/8/4K3 w - -',text:'A fork is one piece attacking two at once. Knights are great at forking.'},
  {t:'task',fen:'r3k3/8/8/1N6/8/8/8/4K3 w - -',goal:'san',san:['Nc7+'],text:'Fork the king and the rook.',hint:'Find the square where the knight attacks both e8 and a8.',ok:'Fork! The king must move and you take the rook.'},
  {t:'task',fen:'4k3/8/2n5/8/8/8/8/4KB2 w - -',goal:'san',san:['Bb5'],text:'Pin the knight to the king — it won’t be allowed to move.',hint:'Line your bishop up with the knight and the king behind it.',ok:'Pinned! Moving the knight would expose the king.'},
  {t:'task',fen:'4q3/8/8/4k3/8/8/7K/R7 w - -',goal:'san',san:['Re1+'],text:'Skewer: check the king so that the queen behind it is exposed.',hint:'Use the e-file.',ok:'Skewer! The king moves and you capture the queen.'},
  {t:'info',fen:'r3k3/8/8/1N6/8/8/8/4K3 w - -',text:'You know the basics! Practise tactics in Puzzles and learn real openings in the Openings tab.',link:'pz'}]}]},
// ---- 1200+: what to do after the opening. Each position is the end of a line from the opening courses;
// the plan moves are Stockfish 16's top choices there (or within 0.2 pawns of them).
{ch:'After the opening: plans',lv:1200,items:[
 {id:'plan-italian',title:'Italian: the slow manoeuvring game',desc:'What to do once the Giuoco Pianissimo is over.',side:'b',steps:[
  {t:'info',fen:'r1bq1rk1/bpp2ppp/p1np1n2/4p3/P1B1P3/2PP1N1P/1P3PP1/RNBQR1K1 b - -',text:'The end of the Giuoco Pianissimo line from the Italian course, Black to move. The centre is closed, so nobody can break through quickly — the game is about placing pieces well. White’s usual plan is the knight trip Nbd2–f1–g3 and, later, the d3–d4 or b2–b4 breaks. White’s best piece is the bishop on c4, aimed at f7.',marks:[['a','c4','f7','r'],['a','b1','d2','b'],['a','d2','f1','b'],['a','f1','g3','b']]},
  {t:'task',fen:'r1bq1rk1/bpp2ppp/p1np1n2/4p3/P1B1P3/2PP1N1P/1P3PP1/RNBQR1K1 b - -',goal:'san',san:['Be6'],text:'Black to move. Neutralise White’s strongest piece.',hint:'Challenge the c4 bishop with your own light-squared bishop.',ok:'…Be6 offers a trade. After Bxe6 fxe6 Black gets the half-open f-file and more control of d5; if White retreats with Bb3, Black can trade on b3.'},
  {t:'info',fen:'r2q1rk1/bpp2ppp/p1npbn2/4p3/P1B1P3/2PP1N1P/1P3PP1/RNBQR1K1 w - -',text:'Other useful moves here are …h6 (no more Bg5 pins) and …Re8 (preparing …d5). Quiet positions reward small improvements: don’t force things — make your pieces a little better every move.',marks:[['a','c4','e6','y']]}]},
 {id:'plan-carlsbad',title:'QGD Exchange: the Carlsbad structure',desc:'Minority attack or central break?',steps:[
  {t:'info',fen:'r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBP3/PPQ1NPPP/R4RK1 w - -',text:'The Carlsbad structure, from the Queen’s Gambit Exchange. White has two classic plans: the minority attack (b2–b4–b5, two pawns against Black’s three to leave a weak pawn on c6 or d5), or the central break f2–f3 and e3–e4. With the knight on e2 instead of f3, the f-pawn is free — so the central plan fits best.',marks:[['a','f2','f3','g'],['a','e3','e4','g'],['a','b2','b4','b']]},
  {t:'task',fen:'r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBP3/PPQ1NPPP/R4RK1 w - -',goal:'san',san:['f3'],text:'Start the central plan.',hint:'Support the coming e3–e4 with the f-pawn.',ok:'f3 prepares e3–e4, gaining space in the centre. With the knight on f3 instead, the minority attack (Rab1, b4, b5) would be the usual plan.'}]},
 {id:'plan-french',title:'French Advance: around a locked chain',desc:'When the centre is locked, play on the wings.',steps:[
  {t:'info',fen:'r1b1kbnr/pp3ppp/1q2p3/n2pP3/2pP4/P1P2N2/1P1N1PPP/R1BQKB1R w KQkq -',text:'Black has locked the queenside with …c4 and brought a knight to a5, eyeing b3. With the centre blocked, play moves to the wings: White prepares b2–b3 to challenge the c4 pawn, and can gain space on the kingside with h2–h4.',marks:[['a','b2','b3','g'],['a','h2','h4','g'],['c','c4','r']]},
  {t:'task',fen:'r1b1kbnr/pp3ppp/1q2p3/n2pP3/2pP4/P1P2N2/1P1N1PPP/R1BQKB1R w KQkq -',goal:'san',san:['Rb1'],text:'Prepare b2–b3 to challenge the c4 pawn.',hint:'Your rook on a1 isn’t doing much — and the b-pawn needs support.',ok:'Rb1 supports b3 and steps off the a1–h8 diagonal. Engines also like h4 here: in locked positions, you play on the wings.'}]},
 {id:'plan-kid',title:'King’s Indian: the race on opposite wings',desc:'Pawns attack the way they point.',steps:[
  {t:'info',fen:'r1bq1rk1/ppp1n1bp/3p1np1/3Pp3/2P1Pp2/2NN1P2/PP1BB1PP/R2Q1RK1 w - -',text:'The Mar del Plata, from the King’s Indian course. The centre is locked (d5 against e5), and pawns attack in the direction they point: White’s chain points at the queenside, Black’s at the kingside. Black will storm with …g5–g4; White must break through first with c4–c5.',marks:[['a','c4','c5','g'],['a','g6','g5','r'],['a','g5','g4','r']]},
  {t:'task',fen:'r1bq1rk1/ppp1n1bp/3p1np1/3Pp3/2P1Pp2/2NN1P2/PP1BB1PP/R2Q1RK1 w - -',goal:'san',san:['a4','b4'],text:'Start your queenside play.',hint:'Gain space on the queenside to prepare c4–c5.',ok:'Queenside space first, c4–c5 next. Keep an eye on Black’s …g5–g4: in this race, engines sometimes even play g2–g4 to stop Black’s storm in its tracks.'}]},
 {id:'plan-sicilian',title:'Opposite-side castling: every tempo counts',desc:'Pawn storms and counter-attack.',side:'b',steps:[
  {t:'info',fen:'r2q1rk1/3nbppp/p2pbn2/1p2p1P1/4P3/1NN1BP2/PPPQ3P/2KR1B1R b - -',text:'English Attack against the Najdorf: the kings are castled on opposite sides, so both players throw pawns at the enemy king. White has just played g5, attacking your knight on f6. In a race like this a slow move loses — answer the threat and keep your own attack moving.',marks:[['a','g5','f6','r'],['a','b5','b4','g']]},
  {t:'task',fen:'r2q1rk1/3nbppp/p2pbn2/1p2p1P1/4P3/1NN1BP2/PPPQ3P/2KR1B1R b - -',goal:'san',san:['Nh5','b4'],text:'Black to move. Keep your game alive.',hint:'Move the attacked knight — or hit White’s c3 knight straight away.',ok:'Right: …Nh5 saves the knight, while …b4 hits the c3 knight so that gxf6 can be met by …bxc3. A “safe” move like …Qc7 would simply lose the knight to gxf6.'}]},
 {id:'plan-iqp',title:'The isolated queen pawn',desc:'Activity now, weakness later.',steps:[
  {t:'info',fen:'r1bq1rk1/pp3ppp/2n1pb2/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 w - -',text:'From the Caro-Kann Panov: White has an isolated d-pawn. In an endgame it can become a weakness, but in the middlegame it gives space, the e5 square for a knight and open lines for an attack. So keep pieces on the board and play actively: aim at the black king and look for the d4–d5 break.',marks:[['c','e5','g'],['a','d4','d5','g']]},
  {t:'task',fen:'r1bq1rk1/pp3ppp/2n1pb2/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 w - -',goal:'san',san:['Bb1','Be4'],text:'Give your bishop an active job.',hint:'Find a square where the bishop eyes h7 or presses on d5.',ok:'Bb1 prepares Qd3, lining up queen and bishop at h7; Be4 presses on d5. Both keep the pieces active — exactly what the isolated pawn needs.'}]}]},
// ---- 1600+ chapters. Every position and line was checked with Stockfish 16 (see tools/test.mjs for the legality checks). ----
// Step type 'line': you play your side of a forcing sequence; the other side's moves are played for you.
//   line: all moves in SAN, starting with yours · hints: one per move of yours · notes: {ply: text shown after that ply}
{ch:'Advanced tactics',lv:1600,items:[
 {id:'doublecheck',title:'Discovered & double check',desc:'Uncover an attack — or two at once.',steps:[
  {t:'info',fen:'4k3/8/8/8/q7/8/4B3/4R1K1 w - -',text:'A discovered attack happens when one piece moves out of the way and uncovers an attack by the piece behind it. Here your bishop blocks the rook’s check on the e-file. Wherever the bishop goes, Black is in check — so the bishop is free to attack something at the same time.',marks:[['a','e1','e8','r'],['c','a4','r']]},
  {t:'task',fen:'4k3/8/8/8/q7/8/4B3/4R1K1 w - -',goal:'san',san:['Bb5+','Bd1+'],text:'Move the bishop with check and win the black queen.',hint:'The bishop can uncover the rook’s check and attack a4 in the same move.',ok:'Black must answer the check, and the queen falls next move. Bb5+ is the strongest: a double check.'},
  {t:'info',fen:'4k3/8/8/1B6/q7/8/8/4R1K1 b - -',text:'After Bb5+ both the rook and the bishop give check. You can’t block two lines or capture two pieces in one move, so against a double check the king must move. That makes it the most forcing move in chess — worth even a queen to set up.',marks:[['a','e1','e8','r'],['a','b5','e8','r']]},
  {t:'line',fen:'rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq -',line:'Qd8+ Kxd8 Bg5+ Kc7 Bd8#',text:'Réti–Tartakower, Vienna 1910. Black has just grabbed your knight on e4. Your queen and the rook on d1 share the d-file. Find the famous mate in three.',
   hints:['Sacrifice your queen to drag the king onto the d-file.','Move the bishop: it gives check, and the rook behind it does too.','One escape square is left — cover it with a bishop check.'],
   notes:{1:'The king had to take. Now it stands on the d-file, in line with your rook.',3:'After 2…Ke8, Rd8 would also be mate.'},ok:'Checkmate! 1.Qd8+ Kxd8 2.Bg5++ Kc7 3.Bd8#. The queen sacrifice set up a double check the king couldn’t survive.'}]},
 {id:'removedef',title:'Removing the defender',desc:'Take away the piece that guards the key square.',steps:[
  {t:'info',fen:'r1bq1rk1/pp2bppp/2n2n2/3p2B1/3P4/2PQ1N2/PPB2PPP/R4RK1 w - -',text:'Your queen and bishop are lined up on h7 — a battery. Only one black piece defends h7: the knight on f6. Take it away, and Qxh7 is checkmate.',marks:[['a','c2','h7','g'],['a','f6','h7','r'],['c','h7','r']]},
  {t:'task',fen:'r1bq1rk1/pp2bppp/2n2n2/3p2B1/3P4/2PQ1N2/PPB2PPP/R4RK1 w - -',goal:'san',san:['Bxf6'],text:'Remove the defender.',hint:'Capture the knight that protects h7.',ok:'The knight is gone and h7 is undefended.'},
  {t:'task',fen:'r1bq1rk1/pp3ppp/2n2b2/3p4/3P4/2PQ1N2/PPB2PPP/R4RK1 w - -',goal:'mate',text:'Black recaptured with the bishop. Finish the game.',hint:'Nothing defends h7 any more.',ok:'Checkmate! Black’s best was 1…g6, blocking the diagonal — but after 2.Bxe7 Nxe7 you are a piece up.'}]},
 {id:'decoy',title:'Decoys: Anastasia & smothered mate',desc:'Lure a piece onto a fatal square.',steps:[
  {t:'info',fen:'5r1k/4Nppp/8/7Q/8/5R2/5PPP/6K1 w - -',text:'A decoy sacrifice lures a piece — often the king — onto a square where it can be mated. Your knight on e7 covers g8 and g6. If the black king stood on h7, a rook check on the h-file would be mate.',marks:[['c','g8','g'],['c','g6','g'],['a','f3','h3','g']]},
  {t:'line',fen:'5r1k/4Nppp/8/7Q/8/5R2/5PPP/6K1 w - -',line:'Qxh7+ Kxh7 Rh3#',text:'White to play and mate in two.',hints:['Sacrifice your queen to drag the king onto h7.','Now check on the h-file.'],notes:{1:'The king had to take.'},ok:'Checkmate — this pattern is called Anastasia’s mate.'},
  {t:'info',fen:'5rk1/5Npp/8/q7/2Q5/8/5PPP/6K1 w - -',text:'The smothered mate: a knight checks a king that is boxed in by its own pieces. To get there, you first lure a black piece onto the king’s last free square.',marks:[['a','c4','g8','b']]},
  {t:'line',fen:'5rk1/5Npp/8/q7/2Q5/8/5PPP/6K1 w - -',line:'Nh6+ Kh8 Qg8+ Rxg8 Nf7#',text:'White to play and mate in three.',hints:['Move the knight with double check — your queen on c4 checks too.','Sacrifice the queen on g8: the rook has to take.','Smother the king.'],notes:{1:'Kf8 was impossible — the rook stands there.',3:'The rook now blocks g8, the king’s last square.'},ok:'Smothered mate! This combination is known as Philidor’s legacy.'}]},
 {id:'greek',title:'The Greek gift',desc:'The classic bishop sacrifice on h7.',steps:[
  {t:'info',fen:'r1bq1rk1/pppn1ppp/2n1p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ -',text:'The Greek gift: Bxh7+, Kxh7, Ng5+ and Qh5. Check the conditions first: a bishop aimed at h7, a knight ready for g5, a clear path for the queen to h5, and no black knight on f6 to defend — your e5 pawn keeps it away. Also make sure Black can’t simply capture your knight on g5.',marks:[['a','d3','h7','r'],['a','f3','g5','g'],['a','d1','h5','b']]},
  {t:'line',fen:'r1bq1rk1/pppn1ppp/2n1p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ -',line:'Bxh7+ Kxh7 Ng5+ Kg8 Qh5 Qxg5 Bxg5',text:'Play the Greek gift.',hints:['Sacrifice the bishop on h7 with check.','Bring the knight in with check.','Queen to h5 — threatening Qh7 mate.','Take back the queen.'],notes:{1:'The king takes the bishop.',3:'The king goes back.',5:'Black had to give up the queen to stop Qh7#.'},ok:'You’ve won the queen for a bishop and a knight — a winning advantage.'}]},
 {id:'overload',title:'Overloaded defenders',desc:'One piece can’t guard two things.',steps:[
  {t:'info',fen:'3r2k1/3q1ppp/8/8/8/8/3Q1PPP/4R1K1 w - -',text:'Black’s rook on d8 has two jobs: it protects the queen on d7 and it guards the back rank against Re8#. A piece with two jobs is overloaded — make it choose.',marks:[['a','d8','d7','b'],['a','e1','e8','r']]},
  {t:'line',fen:'3r2k1/3q1ppp/8/8/8/8/3Q1PPP/4R1K1 w - -',line:'Qxd7 Rxd7 Re8#',text:'Exploit the overloaded rook.',hints:['Take the queen — the rook must choose a job.','The rook has left the back rank.'],notes:{1:'The rook recaptured and abandoned the back rank.'},ok:'Checkmate! Had Black not recaptured, you would simply be a queen up.'}]}]},
{ch:'Endgame technique',lv:1600,items:[
 {id:'opposition',title:'Opposition & key squares',desc:'How kings win pawn endings.',steps:[
  {t:'info',fen:'8/8/3k4/8/8/3K4/3P4/8 w - -',text:'In king-and-pawn endings the attacking king belongs in front of its pawn. For a pawn on d2 the key squares are c4, d4 and e4: once White’s king reaches one of them, the pawn queens whatever Black does.',marks:[['c','c4','g'],['c','d4','g'],['c','e4','g']]},
  {t:'task',fen:'8/8/3k4/8/8/3K4/3P4/8 w - -',goal:'san',san:['Kc4','Kd4','Ke4'],text:'White to move. Step onto a key square.',hint:'Move your king up to the 4th rank, in front of the pawn.',ok:'You’re on a key square — this is a win. Any other move lets Black draw.'},
  {t:'info',fen:'8/8/3k4/8/3K4/8/3P4/8 b - -',text:'Kings facing each other with one square between them are in opposition. Whoever does not have to move holds it: here Black must step aside and let White’s king forward.',marks:[['c','d5','y']]},
  {t:'line',fen:'8/8/4k3/8/3K4/8/3P4/8 w - -',line:'Kc5 Ke5 d3',text:'Black stepped aside with …Ke6. Outflank: go forward on the other side.',hints:['Advance your king on the side away from the black king.','Now the pawn can move — your king guards its path.'],notes:{1:'Black attacks from the other side, but your king controls the squares in front of the pawn.'},ok:'Your king leads the pawn home. Remember: king in front, take the opposition, outflank.'}]},
 {id:'breakthrough',title:'Pawn breakthrough',desc:'Three pawns against three — one gets through.',steps:[
  {t:'info',fen:'8/ppp5/8/PPP5/8/7k/8/7K w - -',text:'Both kings are far away, so this is a pure pawn race. It looks blocked, but White has a famous breakthrough: give up two pawns to create a passed pawn nobody can catch.'},
  {t:'line',fen:'8/ppp5/8/PPP5/8/7k/8/7K w - -',line:'b6 axb6 c6 bxc6 a6',text:'Find the breakthrough.',hints:['Push the middle pawn.','Push the c-pawn.','The a-pawn is free — run!'],notes:{1:'After 1…cxb6 instead, 2.a6! bxa6 3.c6 wins the same way.'},ok:'Nothing can stop the a-pawn from queening.'}]},
 {id:'lucena',title:'Lucena: building a bridge',desc:'The key winning rook ending.',steps:[
  {t:'info',fen:'1K1k4/1P6/8/8/8/8/r7/2R5 w - -',text:'The Lucena position: your pawn is on the 7th rank, your king is in front of it, and the enemy king is cut off. The winning method is “building a bridge”: rook to the 4th rank, walk the king out, then block the checks with the rook.',marks:[['a','c1','c8','b']]},
  {t:'line',fen:'1K1k4/1P6/8/8/8/8/r7/2R5 w - -',line:'Rd1+ Ke7 Rd4 Ra1 Kc7 Rc1+ Kb6 Rb1+ Kc6 Rc1+ Kb5 Rb1+ Rb4',text:'Build the bridge.',hints:['First drive the black king one more file away with a check.','Rook to the 4th rank — this is the bridge.','Now step out of the corner.','Walk towards your rook.','Keep approaching your rook.','One more step.','Block the check: the bridge is complete.'],notes:{1:'The king is now cut off two files away.',3:'Black waits.',5:'Black starts checking from the side.'},ok:'No more checks — the pawn queens. Every rook-ending player needs the Lucena.'}]},
 {id:'philidor',title:'Philidor: the defence',desc:'Draw a rook ending a pawn down.',side:'b',steps:[
  {t:'info',fen:'4k3/1R6/8/3KP3/8/8/8/r7 b - -',text:'Now you defend with Black, a pawn down. The Philidor method: keep your king in front of the pawn and your rook on the 6th rank, so the white king can’t come forward. Once the pawn advances to e6, the white king has nowhere to hide — so your rook goes to the back and checks from behind.',marks:[['c','e8','g'],['a','a1','a6','g']]},
  {t:'line',fen:'4k3/1R6/8/3KP3/8/8/8/r7 b - -',line:'Ra6 e6 Ra1 Kd6 Rd1+',text:'Hold the draw with the Philidor method.',hints:['Put your rook on the 6th rank.','The pawn is on e6: drop your rook to the back.','Check from behind.'],notes:{1:'The pawn advanced, so the white king no longer has shelter in front of it.'},ok:'Draw: the white king can’t escape the checks from behind. Remember: 6th rank first, then checks from behind.'}]}]},
{ch:'Strategy',lv:1600,items:[
 {id:'outpost',title:'Knight outposts',desc:'A square enemy pawns can never attack.',steps:[
  {t:'info',fen:'r4rk1/pp2bppp/3p4/4p3/4P3/2N5/PPP2PPP/R4RK1 w - -',text:'An outpost is a square in the enemy half that enemy pawns can no longer attack. Black has no c-pawn and the e-pawn has moved to e5, so no black pawn can ever attack d5. A knight there is a monster.',marks:[['c','d5','g'],['a','c3','d5','g']]},
  {t:'task',fen:'r4rk1/pp2bppp/3p4/4p3/4P3/2N5/PPP2PPP/R4RK1 w - -',goal:'san',san:['Nd5'],text:'Occupy the outpost.',hint:'Your knight can jump to the square we just marked.',ok:'From d5 the knight hits e7 and c7, and no pawn can chase it away. Black’s only way to remove it is to trade a piece for it.'}]},
 {id:'seventh',title:'Rooks: open files & the 7th rank',desc:'Take the open file, then invade.',steps:[
  {t:'info',fen:'2r3k1/pp3ppp/4p3/8/8/7P/PP3PP1/3R2K1 w - -',text:'Rooks need open files. Yours already holds the open d-file, and the 7th rank is the target: there it attacks pawns still on their starting squares and hems in the enemy king. Notice h3 — a little “luft”, so your own king can never be mated on the back rank.',marks:[['a','d1','d7','g'],['c','b7','r'],['c','a7','r'],['c','f7','r']]},
  {t:'task',fen:'2r3k1/pp3ppp/4p3/8/8/7P/PP3PP1/3R2K1 w - -',goal:'san',san:['Rd7'],text:'Invade the 7th rank.',hint:'Your rook can go all the way up the d-file.',ok:'The rook on d7 attacks b7 and ties Black’s pieces to defence — the most active square on the board.'}]}]}
];
const LFLAT=[];LESSONS.forEach((c,ci)=>c.items.forEach(l=>{l.ch=ci;LFLAT.push(l)}));
if(!store.learn||typeof store.learn!=='object')store.learn={};
const LS={l:null,si:0,stars:null,moves:0,done:false,fails:0};
const lfen=f=>fromFen(f);
function learnHome(){tab='learn';setTabs();for(const id of['study','home','pzhome','playhome'])$(id).classList.add('hide');$('learnhome').classList.remove('hide');
  const done=LFLAT.filter(l=>store.learn[l.id]).length,next=LFLAT.find(l=>!store.learn[l.id]);
  $('lstats').innerHTML=`<div class="stat"><b>${done}/${LFLAT.length}</b><span>lessons done</span></div>`+(next?`<button class="btn pri" id="lgo">${done?'Continue':'Start'}: ${next.title}</button>`:'<button class="btn pri" id="lgo">Review from the start</button>');
  $('lgo').onclick=()=>openLesson(next||LFLAT[0]);
  const adv=LESSONS.findIndex(c=>c.lv);if(adv>=0){$('lstats').insertAdjacentHTML('beforeend','<button class="btn" id="ladv">Intermediate & advanced (1200+)</button>');$('ladv').onclick=()=>document.getElementById('lch'+adv).scrollIntoView({behavior:'smooth',block:'start'})}
  let h='',ci=0;
  LESSONS.forEach((c,k)=>{h+=`<h2 class="grp" id="lch${k}">${k+1}. ${c.ch}${c.lv?` <span class="lvb">${c.lv}+</span>`:''}</h2><div class="grid">`+c.items.map(l=>{const P=lfen(l.steps.find(s=>s.t!=='info')?.fen||l.steps[0].fen);
      const sqs=miniSqs(P.b,false);
      return `<button class="card" data-ls="${l.id}" style="animation-delay:${Math.min(ci++,16)*30}ms"><div class="mini">${sqs}</div><div><h3>${l.title}</h3><small>${l.desc}</small>${store.learn[l.id]?'<span class="res ok">✓ Done</span>':`<span class="tag">${l.steps.length} step${l.steps.length>1?'s':''}</span>`}</div></button>`}).join('')+'</div>'});
  $('lshelf').innerHTML=h}
$('lshelf').addEventListener('click',e=>{const b=e.target.closest('[data-ls]');if(b)openLesson(LFLAT.find(l=>l.id===b.dataset.ls))});
function openLesson(l){genStop&&genStop();endShuffle();clearTimeout(S.timer);S.kind='lesson';S.mode='lesson';LS.l=l;
  S.c={id:'lesson',name:l.title,side:l.side||'w',ord:[0],lines:[[l.title,'','',0]]};S.i=0;
  for(const id of['home','pzhome','learnhome'])$(id).classList.add('hide');$('study').classList.remove('hide');window.scrollTo(0,0);setStudy();
  const ch=l.guide?{ch:'Opening guide'}:l.def?{ch:'Defence'}:LESSONS[l.ch];$('cname').textContent=l.title;$('cdesc').textContent=`${ch.ch}${ch.lv?' ('+ch.lv+'+)':''} · ${l.desc}`;startStep(0)}
function startStep(i){clearTimeout(S.timer);clearFx();const st=LS.l.steps[i];LS.si=i;LS.done=false;LS.fails=0;LS.moves=0;
  S.L={pos:[lfen(st.fen)],mv:[]};S.ply=0;S.view=0;S.sel=-1;S.done=st.t==='info';S.lock=false;S.preview=null;S.showHint=false;
  LS.stars=st.t==='stars'?new Set(st.stars.map(sqIdx)):null;LS.seq=st.t==='line'?st.line.split(' '):null;
  coach(st.t==='info'?LS.l.title:'Your task',st.text);ui();setMarks(st.marks);
  const r=board.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)board.scrollIntoView({block:'start'})}
function setMarks(marks){annSync();ANN.arrows.clear();ANN.circles.clear();
  for(const mk of marks||[]){if(mk[0]==='a')ANN.arrows.set(sqIdx(mk[1])+'-'+sqIdx(mk[2]),mk[3]||'g');else ANN.circles.set(sqIdx(mk[1]),mk[2]||'g')}annDraw()}
function pushMove(m,keepTurn,dragged){const P=S.L.pos[S.ply];let Q=make(P,m);if(keepTurn)Q=Object.assign({},Q,{t:P.t,ep:-1});
  animMove(m,P,{noSlide:dragged});S.L.pos.push(Q);S.L.mv.push({m,san:toSan(P,m)});S.ply++;return Q}
function goalOk(st,P,m){const Q=make(P,m),chk=inCheck(Q,Q.t),mate=chk&&!legal(Q).length,san=toSan(P,m).replace(/[+#]/g,'');
  switch(st.goal){
    case'mate':return mate?null:(!chk&&!legal(Q).length?'That’s stalemate — a draw! Find a move that gives check.':'That’s not checkmate.');
    case'check':return chk?null:'That doesn’t give check.';
    case'kingmove':return m.p==='K'?null:'Move the king itself.';
    case'block':return m.p!=='K'&&!m.cap?null:'Block the line instead.';
    case'capcheck':return m.cap?null:'Capture the checking piece.';
    case'capture':return m.cap&&sqName(m.to)===st.target?null:m.cap?'That piece is worth less — look for a bigger prize.':'Capture something!';
    case'castleK':return m.castle==='K'?null:'Drag the king two squares to the right.';
    case'castleQ':return m.castle==='Q'?null:'Drag the king two squares to the left.';
    case'castle':return m.castle?null:'Castle by moving the king two squares.';
    case'promote':return m.promo?null:'Push the pawn to the last rank.';
    case'ep':return m.ep?null:'Capture the d5 pawn en passant — move to d6.';
    case'san':return st.san.map(x=>x.replace(/[+#]/g,'')).includes(san)?null:'Not quite — '+(st.hint||'try again.')}
  return null}
function lessonMove(m,dragged){const st=LS.l.steps[LS.si];if(LS.done||S.lock)return;const P=S.L.pos[S.ply];S.sel=-1;
  if(st.t==='stars'){pushMove(m,true,dragged);LS.moves++;if(LS.stars.has(m.to)){LS.stars.delete(m.to);badge(m.to,1)}
    if(!LS.stars.size){stepDone(`All stars collected in ${LS.moves} move${LS.moves>1?'s':''}!`)}else{coach('Your task',`${st.text} ${LS.stars.size} to go.`);ui()}return}
  if(st.t==='task'){const err=goalOk(st,P,m);
    if(err){LS.fails++;flash(m.from,'bad');badge(m.from,0);board.classList.remove('shake');void board.offsetWidth;board.classList.add('shake');coach('Try again',err+(LS.fails>=2&&st.hint?' Hint: '+st.hint:''));ui();return}
    pushMove(m,false,dragged);flash(m.to,'good');badge(m.to,1);stepDone(st.ok||'Correct!');return}
  if(st.t==='line'){lineMove(st,P,m,dragged);return}
  if(st.t==='play'){const Q=pushMove(m,false,dragged);LS.moves++;
    if(!legal(Q).length){if(inCheck(Q,Q.t)){badge(m.to,1);stepDone(`Checkmate in ${LS.moves} moves!`)}else{coach('Stalemate — it’s a draw','The king had no legal moves but wasn’t in check. Restart and leave the king a square to move to.');S.lock=true;ui()}return}
    S.lock=true;coach('Your task',`${st.text} Moves: ${LS.moves}.`);ui();
    S.timer=setTimeout(()=>{const R=S.L.pos[S.ply],d=defend(R);const before=R.b.filter(p=>p&&p<'a').length;const T=pushMove(d,false);S.lock=false;
      const lost=T.b.filter(p=>p&&p<'a').length<before;
      if(lost){coach('Oops — piece lost','The king captured an undefended piece. Restart and keep your pieces protected or far away.');S.lock=true}
      else if(!legal(T).length){coach('Stalemate','No legal moves for you? Restart.');S.lock=true}
      ui()},420)}}
// 'line' steps: you play your side of a scripted sequence; the other side's moves are played for you
const lkey=s=>s.replace(/[+#!?]/g,'');
const lnum=k=>{const b=S.L.pos[0].t==='b',p=k+(b?1:0);return Math.floor(p/2)+1+(p%2?'… ':'. ')};
const lineHint=st=>(st.hints&&st.hints[Math.floor(S.ply/2)])||st.hint||'Look for the most forcing move: checks, captures and threats.';
function lineMove(st,P,m,dragged){const k=S.ply,want=LS.seq[k];
  if(lkey(toSan(P,m))!==lkey(want)){LS.fails++;flash(m.from,'bad');badge(m.from,0);board.classList.remove('shake');void board.offsetWidth;board.classList.add('shake');
    coach('Try again',(LS.fails>=2?'Hint: '+lineHint(st):'That’s not the move here.')+(LS.fails===1?' Tap Hint if you’re stuck.':''));ui();return}
  pushMove(m,false,dragged);flash(m.to,'good');badge(m.to,1);LS.fails=0;
  if(k+1>=LS.seq.length){stepDone(st.ok||'Correct!');return}
  S.lock=true;coach('Good move!',(st.notes&&st.notes[k])||'Now watch the reply…');ui();
  S.timer=setTimeout(()=>{const R=S.L.pos[S.ply],r=parseSan(R,LS.seq[k+1]);if(!r)return;pushMove(r,false);S.lock=false;
    if(k+2>=LS.seq.length){stepDone(st.ok||'Correct!');return}
    coach('Your move',`${COL(R.t)} played ${lnum(k+1)}${toSan(R,r)}. ${(st.notes&&st.notes[k+1])||''}`);ui()},650)}
// lone-king defender: grab free pieces, avoid mate-in-1, stay central and mobile
function defend(P){const L=legal(P);let best=null,bs=-1e9;
  for(const m of L){const Q=make(P,m);let s=Math.random()*.5;
    if(m.cap)s+=1000;if(mateIn1(Q))s-=5000;
    const k=Q.b.indexOf('k'),f=k&7,r=k>>3;s-=(Math.abs(3.5-f)+Math.abs(3.5-r))*2;
    const N=Object.assign({},Q,{t:'b',ep:-1});s+=legal(N).length*.6;if(s>bs){bs=s;best=m}}return best}
function stepDone(msg){LS.done=true;S.done=true;const last=LS.si===LS.l.steps.length-1;
  if(last){store.learn[LS.l.id]=1;save();setTimeout(()=>confetti(70),200)}else setTimeout(()=>confetti(24),150);
  coach(last?'Lesson complete!':'Nice!',msg+(last?' ':''),1);ui()}
function lessonUI(){drawBoard();const st=LS.l.steps[LS.si],n=LS.l.steps.length;
  $('pl').textContent=`Step ${LS.si+1} of ${n}`;$('pr').textContent=st.t==='stars'?`Moves: ${LS.moves}`:st.t==='play'?`Moves: ${LS.moves}`:st.t==='line'?`Move ${Math.floor(S.ply/2)+1} of ${Math.ceil(LS.seq.length/2)}`:'';
  $('pbar').style.width=((LS.si+(LS.done||st.t==='info'?1:0))/n*100)+'%';
  const last=LS.si===n-1,nextL=LS.l.guide?null:LFLAT[LFLAT.indexOf(LS.l)+1];let a='';
  if(st.t==='info'){a=last?(st.link?`<button class="btn pri" id="l-link">${st.link==='pz'?'Go to Puzzles':'Go to Openings'}</button>`:'')+(nextL?`<button class="btn${st.link?'':' pri'}" id="l-nextl">Next lesson →</button>`:'')+'<button class="btn" id="l-home">All lessons</button>':(st.link?`<button class="btn" id="l-link">${st.link==='pz'?'Go to Puzzles':'Go to Openings'}</button>`:'')+'<button class="btn pri" id="l-next">Next →</button>';
    if(last&&!store.learn[LS.l.id]){store.learn[LS.l.id]=1;save()}}
  else if(LS.done)a=last?(nextL?`<button class="btn pri" id="l-nextl">Next lesson →</button>`:'')+'<button class="btn" id="l-home">All lessons</button>':'<button class="btn pri" id="l-next">Next →</button>';
  else a=`<button class="btn" id="l-hint">Hint</button><button class="btn" id="l-redo">Restart</button>`;
  if(LS.l.guide&&last&&(st.t==='info'||LS.done))a=LS.l.after?'<button class="btn pri" id="l-after-play">Play it vs a bot</button><button class="btn" id="l-guide-go">Back to the lines</button>':'<button class="btn pri" id="l-guide-go">Start learning the lines →</button>';
  if(LS.si>0)a=`<button class="btn" id="l-prev">←</button>`+a;
  $('acts').innerHTML=a;$('why').classList.add('hide');}
$('acts').addEventListener('click',e=>{if(S.kind!=='lesson')return;const id=e.target.id,st=LS.l.steps[LS.si];
  if(id==='l-next')startStep(LS.si+1);if(id==='l-prev')startStep(LS.si-1);if(id==='l-redo')startStep(LS.si);
  if(id==='l-after-play'){const c=COURSES.find(x=>x.id===LS.l.guide);if(c){tab='play';setTabs();startGame({elo:PL.elo,col:c.side,sans:[],course:c.id})}return}
  if(id==='l-guide-go'){const c=COURSES.find(x=>x.id===LS.l.guide);if(c){tab='open';setTabs();open(c,c.ord[0],stat(c,c.ord[0])==='new'?'learn':'drill')}return}
  if(id==='l-home')learnHome();if(id==='l-nextl')openLesson(LFLAT[LFLAT.indexOf(LS.l)+1]);
  if(id==='l-link'){if(st.link==='pz')pzHome();else home()}
  if(id==='l-hint'){coach('Hint',st.t==='line'?lineHint(st):st.hint||(st.t==='stars'?'Plan a route: which star can you reach in one move?':'Look carefully at every piece.'))}});
