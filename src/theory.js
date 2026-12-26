// Chess Lab — chess theory lessons, recall questions for every lesson, and the course order.
// Every theory move was checked with Stockfish 16 (tools/check-lessons.mjs).
// A lesson: steps (try → learn → practise), key (the rule to remember) and cards. Cards are asked from memory at the
// end of the lesson and come back in the daily review at growing intervals.
// chk on a spot step names a pawn property that tools/test.mjs verifies on the board: isolated, passed, doubled, backward.
const THEORY=[
{ch:'What makes a position good',track:'theory',lv:800,goal:'Look at any position and say who is better, and why.',items:[
 {id:'think',title:'Before every move',desc:'A ten-second routine that prevents most blunders.',
  key:'Ask what your opponent’s last move threatens. Then look at checks, captures and threats — theirs as well as yours.',steps:[
  {t:'spot',pre:1,side:'b',fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq -',sq:['f7'],text:'You are Black. White’s queen and bishop are both aiming at the same square. Tap it.',why:'f7. Only your king defends it, so White threatens Qxf7 checkmate.'},
  {t:'info',side:'b',fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq -',text:'Most games below master level are decided by a threat somebody didn’t see. So before you think about your own plan, ask: what did that last move change, and what does it threaten?',marks:[['a','h5','f7','r'],['a','c4','f7','r']]},
  {t:'task',side:'b',fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq -',goal:'san',san:['g6','Qe7','Qf6','Nh6'],text:'Stop the checkmate threat.',hint:'Block the queen’s path to f7, or give f7 a second defender.',ok:'The threat is gone. …g6 is the most useful way: it also makes the queen move again.'},
  {t:'info',side:'b',fen:'rnbqk1nr/pppp1ppp/8/2b1p1Q1/4P3/8/PPPP1PPP/RNB1KBNR b KQkq -',text:'Then look at your forcing moves in this order: checks, captures, threats. They leave your opponent the fewest answers, so they are the easiest to calculate and the most costly to miss.'},
  {t:'task',side:'b',fen:'rnbqk1nr/pppp1ppp/8/2b1p1Q1/4P3/8/PPPP1PPP/RNB1KBNR b KQkq -',goal:'san',san:['Qxg5'],text:'White has just played Qg5. Run through checks, captures and threats.',hint:'Which of your pieces can capture right now?',ok:'The queen was simply undefended. The routine finds moves like this every time.'}],
  cards:[
  {t:'ask',fen:START_FEN,text:'Your opponent has just moved. What do you ask first?',opts:['What does that move threaten?','How do I continue my plan?','Which piece should I develop?'],why:'Their threat comes first. A good plan is no use if you lose a piece on the next move.'},
  {t:'ask',fen:START_FEN,text:'In which order do you check forcing moves?',opts:['Checks, captures, threats','Threats, captures, checks','Captures, pawn moves, checks'],why:'From most forcing to least forcing: a check must be answered, a capture usually, a threat sometimes.'},
  {t:'task',fen:'r1b2rk1/pppp1ppp/2n5/4p3/2B1P1nq/2NP4/PPP2PPP/R1BQ1RK1 w - -',goal:'san',san:['h3'],text:'You are White. Find Black’s threat, then stop it.',hint:'The queen on h4 and the knight on g4 both aim at h2.',ok:'Black threatened Qxh2 checkmate, and h3 is the only move that holds.'}]},
 {id:'activity',title:'Active pieces',desc:'The same piece can be worth more on a better square.',
  key:'A piece is worth what it does. Count the useful squares it controls, and move the one that controls the fewest.',steps:[
  {t:'ask',pre:1,fen:'4k3/8/8/3N4/8/8/8/N3K3 w - -',text:'Both knights are worth 3 points. How many squares can each one reach?',opts:['8 from d5, 2 from a1','8 from d5, 4 from a1','6 from d5, 3 from a1'],why:'The central knight reaches 8 squares, the corner knight only 2: same points, very different piece.'},
  {t:'info',fen:'4k3/8/8/3N4/8/8/8/N3K3 w - -',text:'Point values assume an average piece. A piece that controls many useful squares is active and plays above its value; one that is stuck plays below it. This difference is called activity.',marks:[['c','b4','g'],['c','b6','g'],['c','c7','g'],['c','e7','g'],['c','f6','g'],['c','f4','g'],['c','e3','g'],['c','c3','g'],['c','b3','r'],['c','c2','r']]},
  {t:'spot',fen:'r4rk1/ppp2ppp/2n1b3/4p3/4P3/2N1B3/PPP2PPP/R4RK1 w - -',sq:['d1','d2','d3','d4','d5','d6','d7','d8'],text:'Rooks become active on files without pawns. Tap the open file.',why:'The d-file: neither side has a pawn on it.'},
  {t:'task',fen:'r4rk1/ppp2ppp/2n1b3/4p3/4P3/2N1B3/PPP2PPP/R4RK1 w - -',goal:'san',san:['Rad1','Rfd1'],text:'Give one of your rooks something to do.',hint:'Put a rook on the open d-file.',ok:'From d1 the rook looks all the way down the board. A moment ago it was staring at its own pawn.'}],
  cards:[
  {t:'spot',fen:'3r2k1/pp3pp1/2p2b1p/5N2/2B5/2P4P/PP3PP1/R2R2K1 w - -',sq:['a1'],text:'Tap White’s least active piece.',why:'The rook on a1 can only shuffle to b1 and c1. The other rook, the bishop and the knight all have real work.'},
  {t:'ask',fen:'4k3/8/8/8/8/8/8/N3K3 w - -',text:'Why do players say “a knight on the rim is dim”?',opts:['It controls far fewer squares there','It can be captured by pawns there','It can’t jump at the edge'],why:'On the edge a knight reaches 2 to 4 squares; in the centre it reaches 8.'},
  {t:'ask',fen:'r4rk1/ppp2ppp/2n1b3/4p3/4P3/2N1B3/PPP2PPP/R4RK1 w - -',text:'You have no tactics and no clear plan. What is a good default?',opts:['Improve your least active piece','Push a pawn in front of your king','Trade the pieces that are active'],why:'It’s almost never wrong: the worst piece has the most to gain.'}]},
 {id:'centre',title:'Why the centre matters',desc:'Four squares that decide who has room.',
  key:'Pieces in the centre reach both sides of the board, and pawns there take squares from the enemy. Occupy it, or attack it.',steps:[
  {t:'spot',pre:1,all:1,fen:START_FEN,sq:['d4','e4','d5','e5'],text:'Tap the four squares of the centre.',why:'d4, e4, d5 and e5. Everything in the opening revolves around them.'},
  {t:'info',fen:'rnbqkbnr/pppppppp/8/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq -',text:'A centre pawn does two jobs. It opens lines for your own pieces, and it takes squares away from the enemy: with pawns on d4 and e4, Black’s pieces can’t safely settle on c5, d5, e5 or f5.',marks:[['c','c5','r'],['c','d5','r'],['c','e5','r'],['c','f5','r']]},
  {t:'task',fen:'rnbqkbnr/1ppppppp/p7/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -',goal:'san',san:['d4'],text:'Black has ignored the centre. Take all of it.',hint:'You already have a pawn on e4. Which one belongs beside it?',ok:'Two pawns side by side in the middle: the ideal centre.'},
  {t:'task',fen:'rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -',goal:'san',san:['d4'],text:'Here Black does hold a centre pawn. Challenge it.',hint:'Attack the e5 pawn with a pawn.',ok:'d4 hits e5 straight away and opens the bishop’s diagonal. When you can’t have the centre for free, fight for it.'}],
  cards:[
  {t:'task',fen:'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -',goal:'san',san:['d4'],text:'Build the ideal pawn centre.',hint:'Two pawns, side by side.',ok:'Pawns on d4 and e4. Black will answer with …d5, attacking the centre.'},
  {t:'ask',fen:'rnbqkbnr/pppppppp/8/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq -',text:'Your opponent has pawns on d4 and e4. What should you do about them?',opts:['Attack them with pawns and pieces','Leave them alone and play on the edge','Copy every move White makes'],why:'A big centre is strong only while it stands. Strike it with …d5, …e5 or …c5.'},
  {t:'ask',fen:START_FEN,text:'Your opponent starts an attack on the side of the board. What is the classic answer?',opts:['Strike back in the centre','Attack on the other edge','Move your king away'],why:'If the centre opens, your pieces reach the action faster than an attacker who has gone to the edge.'}]},
 {id:'tempo',title:'Time: tempo and development',desc:'Every move is money. Don’t waste it.',
  key:'A tempo is one move. Win tempi by developing with a threat; if you are ahead in development, open the position and attack.',steps:[
  {t:'ask',pre:1,fen:'rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq -',text:'Black’s queen has come out early. What is the problem with that?',opts:['White can develop and attack her at once','Queens may not move so early','She will be captured next move'],why:'Each time she is attacked she must move again, and White gets a developing move for free.'},
  {t:'task',fen:'rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq -',goal:'san',san:['Nc3'],text:'Develop a piece with a threat.',hint:'Which knight move attacks d5?',ok:'You developed a piece, and Black must spend a move on the queen. That is “gaining a tempo”.'},
  {t:'info',fen:'r3kb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/R3K2R w KQkq -',text:'Morphy’s “Opera Game”, Paris 1858. White has given a knight for two pawns, but look at the development: Black’s bishop on f8 and rook on h8 are still at home and the king is stuck in the middle. A lead in development is temporary, so use it before the other side catches up.',marks:[['c','f8','r'],['c','h8','r'],['c','e8','r']]},
  {t:'task',fen:'r3kb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/R3K2R w KQkq -',goal:'san',san:['O-O-O'],text:'Bring a new piece into the attack, with gain of time.',hint:'One move can bring your king to safety and a rook to the open d-file.',ok:'Morphy’s move. The rook lands on d1 hitting the pinned knight, and Black never gets out.'}],
  cards:[
  {t:'task',fen:'rnbqkbnr/pppp1ppp/8/8/3QP3/8/PPP2PPP/RNB1KBNR b KQkq -',goal:'san',san:['Nc6'],text:'You are Black. Gain a tempo.',hint:'Develop a knight so that it attacks the queen.',ok:'…Nc6 develops and the queen has to move again.'},
  {t:'ask',fen:START_FEN,text:'You are well ahead in development. What should you do?',opts:['Open the position and attack soon','Close the position and wait','Trade queens straight away'],why:'The lead disappears once the opponent develops. Open lines let your extra pieces count now.'},
  {t:'ask',fen:START_FEN,text:'What does “developing with tempo” mean?',opts:['Developing while making a threat','Developing as fast as possible','Moving a piece twice'],why:'The opponent must answer the threat, so your developing move costs you nothing.'}]},
 {id:'kingsafety',title:'King safety',desc:'What a pawn shield does, and what breaks it.',
  key:'Every pawn move in front of your king leaves holes that can’t be repaired. Don’t make one without a reason.',steps:[
  {t:'spot',pre:1,all:1,fen:'r4rk1/pp3p1p/2p3p1/3q4/8/2P2Q1P/PP3PP1/R1B2RK1 w - -',sq:['f6','h6'],text:'Black has played …g6, and the dark-squared bishop is gone. Which two squares beside the king can no black pawn guard any more? Tap both.',why:'f6 and h6. The pawn on g7 used to guard them, and pawns never move back.'},
  {t:'info',fen:'r4rk1/pp3ppp/2p5/3q4/8/2P2Q1P/PP3PP1/R1B2RK1 w - -',text:'Three pawns on their starting squares cover every square in front of the castled king. Once one moves, the squares it guarded become holes. They matter most when the bishop of that colour has been traded.',marks:[['c','f7','g'],['c','g7','g'],['c','h7','g']]},
  {t:'task',fen:'r1b2rk1/ppq2p1p/2n2BpQ/8/8/8/PP3PPP/R5K1 w - -',goal:'mate',text:'White’s queen and bishop have moved into those holes. Finish it.',hint:'The bishop on f6 supports your queen on g7.',ok:'Checkmate on g7, and Black never got to use the extra material.'},
  {t:'info',fen:'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq -',text:'So: castle early, keep the three pawns at home, and keep a defender or two nearby. The exception is a small escape square such as h3, once the back rank becomes a worry.',marks:[['a','e1','g1','g']]}],
  cards:[
  {t:'ask',fen:'r4rk1/pp3p1p/2p3p1/3q4/8/2P2Q1P/PP3PP1/R1B2RK1 w - -',text:'Which piece matters most for exploiting the holes on f6 and h6?',opts:['White’s dark-squared bishop','White’s light-squared bishop','A white rook on the a-file'],why:'The holes are dark squares, so the bishop that travels on dark squares can use them.'},
  {t:'task',fen:'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq -',goal:'castleK',text:'Make your king safe and bring a rook closer to the centre in one move.',hint:'Castle kingside.',ok:'King tucked away behind three unmoved pawns.'},
  {t:'ask',fen:'r2q1rk1/3nbppp/p2pbn2/1p2p1P1/4P3/1NN1BP2/PPPQ3P/2KR1B1R b - -',text:'Kings are castled on opposite sides. Why can both players throw pawns at the enemy king?',opts:['Those pawns aren’t shielding their own king','Pawns are worthless in the middlegame','The centre is always closed then'],why:'With opposite castling your attacking pawns are far from your own king, so pushing them costs you no shelter.'}]},
 {id:'evaluate',title:'Judging a position',desc:'Four questions that tell you who is better.',
  key:'King safety, material, activity, pawns — in that order. A mating attack beats any amount of material.',steps:[
  {t:'ask',pre:1,fen:'r1b2rk1/ppq2p1p/2n2BpQ/8/8/8/PP3PPP/R5K1 w - -',text:'Black has an extra rook and knight. White is to move. Who is winning?',opts:['White','Black','It’s equal'],why:'White plays Qg7 checkmate. Material only counts if both kings survive.'},
  {t:'info',fen:'r4rk1/pp1b1ppp/4p3/3pP3/3N4/8/PPP2PPP/R3R1K1 w - -',text:'Ask in this order. 1) Kings: is either one in danger? 2) Material: count it. 3) Activity: whose pieces do more? 4) Pawns: who has weak pawns or a passed one? Here the kings are safe and material is level, so activity decides.'},
  {t:'spot',fen:'r4rk1/pp1b1ppp/4p3/3pP3/3N4/8/PPP2PPP/R3R1K1 w - -',sq:['d7'],text:'Compare the minor pieces. Tap the one that is doing the worse job.',why:'The bishop on d7 stands behind its own pawns on d5 and e6. White’s knight sits on d4, and no black pawn can chase it away.'},
  {t:'ask',fen:'r4rk1/pp1b1ppp/4p3/3pP3/3N4/8/PPP2PPP/R3R1K1 w - -',text:'So what is your verdict?',opts:['White is slightly better','Black is slightly better','White is winning easily'],why:'Better minor piece, everything else level: a small, lasting edge. Stockfish says about +0.6.'}],
  cards:[
  {t:'ask',fen:START_FEN,text:'What do you check first when you judge a position?',opts:['King safety','Material','Pawn structure'],why:'Kings first: checkmate ends the game whatever the material count.'},
  {t:'ask',fen:START_FEN,text:'An engine shows +1.0. What does that mean?',opts:['White is better by about one pawn','White has one extra piece','White wins in one move'],why:'Evaluations are measured in pawns, from White’s side. −1.0 would favour Black.'},
  {t:'ask',fen:START_FEN,text:'Kings are safe and material is equal. What do you compare next?',opts:['How active the pieces are','Who moved last','The number of pawn moves made'],why:'Activity, and then pawn structure.'}]}]},
{ch:'Pawn structure',track:'theory',lv:1000,goal:'Read the pawns and know which ones to attack, defend or push.',items:[
 {id:'weakpawns',title:'Weak pawns',desc:'Isolated, doubled and backward.',
  key:'A pawn is weak when no other pawn can protect it, because then pieces must. Block it first, then attack it.',steps:[
  {t:'spot',pre:1,chk:'isolated',fen:'4k3/pp3ppp/8/3p4/8/4P3/PP3PPP/4K3 w - -',sq:['d5'],text:'One black pawn can never be protected by another pawn. Tap it.',why:'The pawn on d5: Black has no pawn left on the c-file or the e-file. It is isolated.'},
  {t:'info',fen:'4k3/pp3p2/3p1p2/4p3/2P1P3/8/P1P2PPP/4K3 w - -',text:'Three kinds to know. Isolated: no friendly pawn on either neighbouring file (White’s a-pawn). Doubled: two on the same file (c2 and c4, f6 and f7). Backward: it has fallen behind its neighbours and can’t safely advance (d6, because d5 is covered by white pawns).',marks:[['c','a2','y'],['c','c2','b'],['c','c4','b'],['c','f6','b'],['c','f7','b'],['c','d6','r']]},
  {t:'ask',fen:'3r2k1/pp3ppp/4b3/3p4/8/2P2N2/PP3PPP/3R2K1 w - -',text:'You want to attack the isolated pawn on d5. What comes first?',opts:['Block it by putting a piece on d4','Trade it off with a pawn','Move your pieces away from it'],why:'A blocked pawn can’t advance or be exchanged, so it stays a target. No black pawn can drive your piece off d4 either.'},
  {t:'task',fen:'3r2k1/pp3ppp/4b3/3p4/8/2P2N2/PP3PPP/3R2K1 w - -',goal:'san',san:['Nd4'],text:'Block the pawn with your knight.',hint:'The square directly in front of d5.',ok:'The knight stands safely in front of the pawn and also hits the bishop on e6. Next you pile up on d5.'}],
  cards:[
  {t:'spot',chk:'isolated',fen:'r4rk1/pp3ppp/8/8/3P4/5N2/PP3PPP/R4RK1 w - -',sq:['d4'],text:'Tap the isolated pawn.',why:'d4: White has no pawn on the c-file or the e-file to protect it.'},
  {t:'ask',fen:'4k3/8/3p4/4p3/2P1P3/8/8/4K3 w - -',text:'Why is Black’s pawn on d6 called backward?',opts:['Its neighbour has gone ahead and it can’t safely advance','It stands on its starting square','It is moving the wrong way'],why:'The e-pawn has passed it by, and White’s pawns on c4 and e4 cover d5.'},
  {t:'ask',fen:'3r2k1/pp3ppp/4b3/3p4/3N4/2P5/PP3PPP/3R2K1 b - -',text:'What is the best square for your knight against an isolated pawn?',opts:['Directly in front of it','Directly behind it','On the edge, attacking it'],why:'In front: it blocks the pawn and can’t be chased by a pawn.'}]},
 {id:'passed',title:'Passed pawns',desc:'Nothing in the way but time.',
  key:'A passed pawn has no enemy pawn ahead of it on its own or a neighbouring file. Push yours; blockade theirs, ideally with a knight.',steps:[
  {t:'spot',pre:1,chk:'passed',fen:'6k1/p4ppp/8/2P5/8/8/P4PPP/6K1 w - -',sq:['c5'],text:'One white pawn can no longer be stopped by any black pawn. Tap it.',why:'The c-pawn: Black has nothing on the b, c or d-file ahead of it. It is a passed pawn.'},
  {t:'info',fen:'6k1/p4ppp/8/2P5/8/8/P4PPP/6K1 w - -',text:'A passed pawn ties down a piece, because somebody has to stop it. The closer it gets, the more it is worth, and the fewer pieces remain, the harder it is to stop. That is why passed pawns decide endgames.',marks:[['a','c5','c8','g']]},
  {t:'task',fen:'6k1/p4ppp/8/2P5/8/8/P4PPP/6K1 w - -',goal:'san',san:['c6'],text:'What do you do with a passed pawn?',hint:'Two more steps after this one.',ok:'Push it. The black king is too far away to catch it.'},
  {t:'ask',fen:'6k1/p4ppp/2n5/2P5/8/8/P3BPPP/6K1 w - -',text:'Why is a knight the best piece for blocking a passed pawn?',opts:['It still attacks other squares while it stands there','It can’t be captured by a bishop','It moves faster than the pawn'],why:'A knight jumps over what is in front of it. A blockading rook or queen is reduced to guard duty.'}],
  cards:[
  {t:'spot',chk:'passed',fen:'6k1/pp3p2/6p1/3P3p/8/6P1/PP3P1P/6K1 w - -',sq:['d5'],text:'Tap White’s passed pawn.',why:'d5: Black has no pawns on the c, d or e-file.'},
  {t:'ask',fen:'6k1/pp3ppp/8/3P4/8/8/PP3PPP/6K1 b - -',text:'Your opponent has a passed pawn on d5. Which square do you want to control?',opts:['d6, right in front of it','d1, where it came from','e5, beside it'],why:'Block it as early as you can: that is the blockade.'},
  {t:'ask',fen:'6k1/pp3ppp/8/3P4/8/8/PP3PPP/6K1 w - -',text:'You have a passed pawn and are not under attack. Which trades help you?',opts:['Trade pieces, keep pawns','Trade pawns, keep pieces','Avoid every trade'],why:'Fewer pieces means fewer blockers, so the pawn becomes stronger.'}]},
 {id:'chains',title:'Pawn chains',desc:'Hit the base, not the tip.',
  key:'A pawn chain is only as strong as its base, the pawn at the back that holds the others up. Attack low, not at the tip.',steps:[
  {t:'spot',pre:1,side:'b',fen:'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq -',sq:['d4'],text:'French Defence, Advance. White’s pawns on d4 and e5 form a chain. Which one holds the other up? Tap it.',why:'d4 protects e5. If d4 falls, e5 is left hanging. d4 is the base.'},
  {t:'task',side:'b',fen:'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq -',goal:'san',san:['c5'],text:'You are Black. Attack the base of the chain with a pawn.',hint:'Which pawn move hits d4?',ok:'…c5, the key move of the whole French Defence. …Nc6 and …Qb6 will add pressure on the same pawn.'},
  {t:'info',fen:'r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2NN4/PP2BPPP/R1BQ1RK1 b - -',side:'b',text:'King’s Indian. Two chains are locked together. White’s chain (e4–d5) points to the queenside and Black’s (d6–e5) to the kingside. Each player attacks on the side their chain points to, by hitting the chain low down: White aims for c4–c5 against d6, Black for …f5 against e4.',marks:[['a','f7','f5','r'],['a','c4','c5','g'],['c','e4','r'],['c','d6','g']]},
  {t:'task',side:'b',fen:'r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2NN4/PP2BPPP/R1BQ1RK1 b - -',goal:'san',san:['f5'],text:'You are Black. Start the attack on the base at e4.',hint:'Use the f-pawn.',ok:'…f5 hits e4 and opens the f-file toward White’s king.'}],
  cards:[
  {t:'spot',fen:'r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2NN4/PP2BPPP/R1BQ1RK1 w - -',sq:['d6'],text:'You are White and want to push c4–c5. Tap the black pawn it attacks.',why:'d6. It holds up the pawn on e5, so undermining it shakes the whole chain.'},
  {t:'ask',fen:'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq -',text:'Why attack the base of a chain and not its tip?',opts:['If the base falls, the pawns it protects become weak','The tip can never be captured','The base is always closer to your king'],why:'The tip is protected by a pawn. The base isn’t, and everything rests on it.'},
  {t:'ask',fen:'r1bq1rk1/ppp1n1bp/3p1np1/3Pp3/2P1Pp2/2NN1P2/PP1BB1PP/R2Q1RK1 w - -',text:'The centre is locked by pawns. Where should you play?',opts:['On the side your pawn chain points to','Always on the kingside','Only in the centre'],why:'You have more space on that side, so your pieces get there faster.'}]},
 {id:'levers',title:'Pawn breaks',desc:'The moves that open a closed game.',
  key:'When nothing is happening, look for a pawn move that attacks an enemy pawn. Prepare it, then play it when your pieces are ready.',steps:[
  {t:'ask',pre:1,fen:'r1bq1rk1/pp1nbppp/2p2n2/3p2B1/1P1P4/2NBPN2/P1Q2PPP/R4RK1 w - -',text:'Nothing is attacked and every piece is developed. How do you make progress?',opts:['With a pawn move that challenges Black’s pawns','By moving the queen back and forth','By giving up a piece'],why:'Pieces need open lines, and only pawns can open them. Such a move is called a pawn break, or lever.'},
  {t:'task',fen:'r1bq1rk1/pp1nbppp/2p2n2/3p2B1/1P1P4/2NBPN2/P1Q2PPP/R4RK1 w - -',goal:'san',san:['b5'],text:'Challenge Black’s queenside pawns.',hint:'The b-pawn can attack c6.',ok:'If Black takes, d5 is left isolated. If White gets to take on c6, Black is left with a weak pawn there. This is the “minority attack”: two pawns against three.'},
  {t:'task',fen:'r2q1rk1/1b2bppp/p1n1pn2/1p6/3P4/1BN2N2/PP2QPPP/R1BR2K1 w - -',goal:'san',san:['d5'],text:'Now you have an isolated pawn on d4. Your pieces are at their best. Open the position.',hint:'Push the isolated pawn, even though Black can take it.',ok:'d5! opens the d-file and both bishops’ diagonals at the perfect moment. Every other move gives Black the edge.'},
  {t:'info',fen:'r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R b - -',side:'b',text:'Timing matters. Before you break, ask: are my pieces ready for the lines I’m opening? If they are better placed than your opponent’s, break now. If not, improve them first.',marks:[['a','d6','d5','g']]}],
  cards:[
  {t:'task',side:'b',fen:'r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R b - -',goal:'san',san:['d5'],text:'Sicilian Dragon, Black to move. Find the freeing pawn break.',hint:'Strike in the centre with the d-pawn.',ok:'…d5 at once, before White’s attack on the king gets going. It’s clearly the best move here.'},
  {t:'ask',fen:START_FEN,text:'What is a pawn break?',opts:['A pawn move that attacks an enemy pawn to open lines','Losing a pawn by accident','Stopping a passed pawn'],why:'Also called a lever. It creates open files and new targets.'},
  {t:'ask',fen:START_FEN,text:'When is the right moment for a pawn break?',opts:['When your pieces are ready to use the open lines','As early as possible','Only in the endgame'],why:'Open lines help whoever is better placed to use them. Make sure that’s you.'}]}]},
{ch:'Pieces and trades',track:'theory',lv:1200,goal:'Know which pieces to keep, which to swap and where they belong.',items:[
 {id:'bishops',title:'Good and bad bishops',desc:'Your own pawns decide which one you have.',
  key:'A bishop is bad when your own pawns stand on its colour. Put your pawns on the other colour, or trade the bishop.',steps:[
  {t:'spot',pre:1,side:'b',fen:'rn1qkbnr/1ppb1ppp/p3p3/3pP3/3P4/3B1N2/PPP2PPP/RNBQK2R b KQkq -',sq:['d7'],text:'You are Black in a French Defence. Tap the piece your own pawns are blocking the most.',why:'The bishop on d7. It travels on light squares, and your centre pawns on d5 and e6 stand on light squares too.'},
  {t:'info',side:'b',fen:'rn1qkbnr/1ppb1ppp/p3p3/3pP3/3P4/3B1N2/PPP2PPP/RNBQK2R b KQkq -',text:'Look at the centre pawns. If they are fixed on the same colour as your bishop, it is called bad: it can’t pass its own pawns or attack much. White’s bishop on d3 is good, because White’s pawns on d4 and e5 are on dark squares and out of its way.',marks:[['c','d7','r'],['c','d5','r'],['c','e6','r'],['c','d3','g']]},
  {t:'task',side:'b',fen:'rn1qkbnr/1ppb1ppp/p3p3/3pP3/3P4/3B1N2/PPP2PPP/RNBQK2R b KQkq -',goal:'san',san:['Bb5'],text:'Swap your bad bishop for White’s good one.',hint:'Offer a trade on the f1–a6 diagonal.',ok:'…Bb5! Your worst piece for one of White’s best: an equal trade by points, and a great one by position.'}],
  cards:[
  {t:'ask',fen:'4k3/5p2/4p3/3p4/8/8/3B4/4K3 w - -',text:'Your centre pawns are fixed on light squares. Which of your bishops is the bad one?',opts:['The light-squared bishop','The dark-squared bishop','Neither'],why:'Its own pawns are in the way. The other bishop also guards the squares the pawns can’t.'},
  {t:'ask',fen:'4k3/8/4p3/3pP3/3P4/8/3B4/4K3 w - -',text:'You have only a dark-squared bishop left. On which colour should your pawns go, if you can choose?',opts:['Light squares','Dark squares','It makes no difference'],why:'Pawns on light squares leave the bishop free, and together they cover both colours.'},
  {t:'spot',fen:'2b3k1/5p2/4p3/3pP3/3P4/3B4/5P2/6K1 w - -',sq:['c8'],text:'Tap the bad bishop.',why:'The bishop on c8: Black’s pawns on d5, e6 and f7 are all on its colour.'}]},
 {id:'bvn',title:'Bishop or knight?',desc:'Open board or closed board.',
  key:'Bishops like open positions and pawns on both wings. Knights like closed positions and squares no pawn can attack.',steps:[
  {t:'ask',pre:1,fen:'6k1/5ppp/8/n7/8/5B2/PP3PPP/6K1 w - -',text:'Pawns on both sides, nothing in the centre. Which piece would you rather have?',opts:['The bishop','The knight','No difference'],why:'On an open board the bishop reaches both wings in one move. The knight needs three or four.'},
  {t:'task',fen:'6k1/5ppp/8/n7/8/5B2/PP3PPP/6K1 w - -',goal:'san',san:['Bd5'],text:'The knight on a5 can go to b7, c6, c4 or b3. Find the one square where your bishop covers all four.',hint:'Go to the middle of the board.',ok:'The knight has no safe move left, and b2–b4 will attack it. A knight on the edge can be dominated by a single bishop.'},
  {t:'info',fen:'r4rk1/pp1b1ppp/4p3/3pP3/3N4/8/PPP2PPP/R3R1K1 w - -',text:'Now the opposite. The centre is locked, the bishop on d7 is behind its pawns, and White’s knight has d4, where no pawn can attack it. In closed positions the knight can jump over the walls.',marks:[['c','d4','g'],['c','d7','r']]},
  {t:'info',fen:'6k1/5ppp/8/8/3BB3/8/5PPP/6K1 w - -',text:'One more thing: two bishops together cover every colour. This “bishop pair” is worth about half a pawn extra in open positions, so don’t give up one of them for a knight without getting something.',marks:[['a','d4','a7','g'],['a','d4','g7','g'],['a','e4','a8','b'],['a','e4','h7','b']]}],
  cards:[
  {t:'ask',fen:'r1bq1rk1/ppp1n1bp/3p1np1/3Pp3/2P1Pp2/2NN1P2/PP1BB1PP/R2Q1RK1 w - -',text:'The centre is completely blocked by pawns. Which minor pieces usually do better?',opts:['Knights','Bishops','Always equal'],why:'Knights jump over pawns; bishops need open diagonals.'},
  {t:'ask',fen:'6k1/5ppp/8/8/3BB3/8/5PPP/6K1 w - -',text:'You own the bishop pair. What kind of position do you aim for?',opts:['Open, with few centre pawns','Closed, with locked pawns','It doesn’t matter'],why:'Open lines let both bishops work at full range.'},
  {t:'ask',fen:'6k1/5ppp/8/3Bn3/8/8/PP3PPP/6K1 b - -',text:'What kind of square makes a knight strong?',opts:['An advanced one no enemy pawn can attack','Any square on the edge','One next to its own king'],why:'That is an outpost. The next lessons use it a lot.'}]},
 'outpost','seventh',
 {id:'trades',title:'When to trade',desc:'Equal points, unequal trades.',
  key:'Ahead in material: trade pieces, not pawns. Short of space: trade to get room. Attacking: keep your pieces.',steps:[
  {t:'ask',pre:1,fen:'2r3k1/5pp1/7p/8/8/1P3PP1/2R2BKP/8 w - -',text:'You are a bishop and a pawn ahead. Do you want to trade rooks?',opts:['Yes','No','Only if Black offers'],why:'Yes. With fewer pieces on the board, your extra one matters more and Black has less counterplay.'},
  {t:'task',fen:'2r3k1/5pp1/7p/8/8/1P3PP1/2R2BKP/8 w - -',goal:'san',san:['Rxc8+'],text:'Then do it.',hint:'The rooks face each other on the c-file.',ok:'Black has no pieces left, and your bishop decides the game alone. Stockfish’s evaluation doubles after this one trade.'},
  {t:'info',fen:'rn1qkbnr/1ppb1ppp/p3p3/3pP3/3P4/3B1N2/PPP2PPP/RNBQK2R b KQkq -',side:'b',text:'Before any trade, compare the two pieces, not their points. Which one was doing more? Trade your passive piece for an active one, and don’t give your best piece for their worst.',marks:[['a','d7','b5','g']]},
  {t:'ask',fen:'r2q1rk1/3nbppp/p2pbn2/1p2p1P1/4P3/1NN1BP2/PPPQ3P/2KR1B1R b - -',text:'You are attacking the enemy king. Your opponent offers a queen trade. What is your first instinct?',opts:['Keep the queens on','Trade at once','Trade pawns first'],why:'An attack needs attackers. The defender is the one who is happy to trade.'}],
  cards:[
  {t:'ask',fen:START_FEN,text:'You are a rook ahead. What should you exchange?',opts:['Pieces, and keep the pawns','Pawns, and keep the pieces','Nothing at all'],why:'You need a pawn to make a new queen, and fewer enemy pieces means less trouble.'},
  {t:'ask',fen:START_FEN,text:'Your position is cramped and your pieces are in each other’s way. Do trades help you?',opts:['Yes, they give you room','No, they always help the side with space','Only queen trades do'],why:'Fewer pieces need less space. The side with more room should avoid trades.'},
  {t:'ask',fen:START_FEN,text:'You are a pawn down in the endgame and hope to draw. What should you exchange?',opts:['Pawns','Pieces','Neither'],why:'The fewer pawns are left, the harder it is for your opponent to make a queen.'}]}]},
{ch:'Making a plan',track:'theory',lv:1400,goal:'Find something useful to do in quiet positions.',items:[
 {id:'worst',title:'Improve your worst piece',desc:'What to do when there’s nothing to do.',
  key:'No tactics on the board? Find your worst piece, find its best square, and count the moves to get there.',steps:[
  {t:'spot',pre:1,fen:'4n1k1/pp1b1pp1/2p2n1p/3p4/3P1B2/2P2N1P/PP3PP1/N5K1 w - -',sq:['a1'],text:'A quiet position. Which white piece needs help the most? Tap it.',why:'The knight on a1. The other two pieces are already on good squares.'},
  {t:'info',fen:'4n1k1/pp1b1pp1/2p2n1p/3p4/3P1B2/2P2N1P/PP3PP1/N5K1 w - -',text:'Now work backwards. Where would the knight like to be? On c5, where it hits b7 and d7 at the same time. How does it get there? a1–b3–c5: two moves. That is a plan: small, concrete and hard to criticise.',marks:[['a','a1','b3','g'],['a','b3','c5','g'],['c','c5','g']]},
  {t:'task',fen:'4n1k1/pp1b1pp1/2p2n1p/3p4/3P1B2/2P2N1P/PP3PP1/N5K1 w - -',goal:'san',san:['Nb3'],text:'Start the journey.',hint:'First stop on the way to c5.',ok:'Next comes Nc5. Good players do this constantly: one piece at a time.'}],
  cards:[
  {t:'ask',fen:START_FEN,text:'It’s a quiet position with no tactics. What is the first step of a plan?',opts:['Find your worst-placed piece','Push the nearest pawn','Offer a draw'],why:'It has the most to gain, so improving it changes the position the most.'},
  {t:'ask',fen:START_FEN,text:'You know which piece is worst. What next?',opts:['Choose its best square and work backwards','Move it one square and see','Trade it whatever the cost'],why:'Decide on the destination first, then find the route.'},
  {t:'spot',fen:'r2r2k1/pp3pp1/2p1b2p/8/3BN3/P6P/1PP2PP1/R3R1K1 w - -',sq:['a1'],text:'Tap White’s worst piece.',why:'The rook on a1 is shut in behind its own pawns. Rad1 brings it to life.'}]},
 {id:'prophylaxis',title:'What does your opponent want?',desc:'Prophylaxis: stop it before it starts.',
  key:'Before your own plan, ask what your opponent would play if it were their move. If it’s good, consider stopping it.',steps:[
  {t:'spot',pre:1,fen:'r1b2rk1/pppp1ppp/2n5/4p3/2B1P1nq/2NP4/PPP2PPP/R1BQ1RK1 w - -',sq:['h2'],text:'Imagine it’s Black’s move. Where would Black strike to give checkmate? Tap the square.',why:'h2: …Qxh2 would be checkmate. (f2 is attacked too, but h2 ends the game.)'},
  {t:'task',fen:'r1b2rk1/pppp1ppp/2n5/4p3/2B1P1nq/2NP4/PPP2PPP/R1BQ1RK1 w - -',goal:'san',san:['h3'],text:'Stop it.',hint:'A pawn move takes h2 away from the queen and attacks the knight.',ok:'h3 stops the mate and hits the knight. Every other move loses.'},
  {t:'info',fen:'2r3k1/5ppp/p7/1p6/8/P7/1P1R1PPP/6K1 w - -',text:'It works in quiet positions too. Your king has no escape square, so one day …Rc1 could be checkmate if your rook can’t get back to block. Give him one now and you can stop worrying about it. Stopping ideas in advance is called prophylaxis.',marks:[['a','c8','c1','r'],['c','g1','y']]},
  {t:'task',fen:'2r3k1/5ppp/p7/1p6/8/P7/1P1R1PPP/6K1 w - -',goal:'san',san:['g3','h3','g4','h4','f3','f4'],text:'Give your king some air.',hint:'Move one of the pawns in front of him.',ok:'Players call this “luft”, German for air. One quiet move, and back-rank mates are off the table.'}],
  cards:[
  {t:'ask',fen:START_FEN,text:'What does prophylaxis mean in chess?',opts:['Preventing the opponent’s idea before it happens','Attacking before you are developed','Trading when you are behind'],why:'Many quiet master moves look strange until you see what they stop.'},
  {t:'task',side:'b',fen:'r1bq1rk1/ppp2ppp/2np4/4p1NQ/2B1P3/8/PPPP1PPP/R1B1K2R b KQ -',goal:'san',san:['h6'],text:'You are Black. What does White want? Stop it.',hint:'The queen and the knight both aim at h7.',ok:'White threatened Qxh7 mate.'},
  {t:'ask',fen:START_FEN,text:'What question reveals your opponent’s plan?',opts:['“What would they play if it were their move?”','“Which piece did I move last?”','“How many pawns do I have?”'],why:'Give them a free move in your head, and the threat shows itself.'}]},
 {id:'twoweak',title:'Two weaknesses',desc:'How winning positions are actually won.',
  key:'One weakness can usually be defended. Create a second one far away, and the defenders can’t be in both places.',steps:[
  {t:'ask',pre:1,fen:'8/5pk1/6p1/7p/P6P/5PP1/5K2/8 w - -',text:'White has an extra pawn on the a-file, far from the other pawns. How does it help most?',opts:['It lures the black king away from the kingside','It protects the white king','It can’t be captured'],why:'Black’s king must go and stop it, and then White’s king eats the pawns on the other side.'},
  {t:'info',fen:'8/5p2/6p1/k6p/P2K3P/5PP1/8/8 w - -',text:'This is the principle of two weaknesses. The far pawn is the first problem, the kingside pawns are the second. A defender can solve one problem at a time, so strong players keep switching between the two until something breaks.',marks:[['c','a4','g'],['a','a5','a4','r'],['c','f7','r'],['c','g6','r']]},
  {t:'task',fen:'8/5p2/6p1/k6p/P2K3P/5PP1/8/8 w - -',goal:'san',san:['Ke5','Kd5'],text:'Black’s king has gone after your a-pawn. Use the moment.',hint:'Let the a-pawn go. Which way are Black’s undefended pawns?',ok:'Your king reaches the kingside pawns long before Black’s can come back. The a-pawn has done its job.'},
  {t:'ask',fen:'r5k1/r4ppp/p7/P7/8/8/R4PPP/R5K1 w - -',text:'You have tied your opponent’s pieces to one weak pawn, but can’t win it. What now?',opts:['Create a second target on the other wing','Attack the same pawn with everything','Agree to a draw'],why:'Your pieces switch sides faster than the defenders, who are stuck guarding.'}],
  cards:[
  {t:'ask',fen:START_FEN,text:'Why is one weakness often not enough to win?',opts:['The defender can guard it with everything','It heals after a few moves','The rules allow a draw then'],why:'So you need a second front.'},
  {t:'ask',fen:'8/5pk1/6p1/7p/P6P/5PP1/5K2/8 w - -',text:'Where is the best place for a second weakness?',opts:['Far away from the first','Right next to the first','In front of your own king'],why:'The greater the distance, the harder it is for the defenders to keep up.'}]}]},
{ch:'Endgame theory',track:'technique',lv:1000,goal:'Know the rules that decide endings with few pieces.',items:[
 {id:'square',title:'The rule of the square',desc:'Can the king catch the pawn? See it at a glance.',
  key:'Draw a square from the pawn to its queening rank. If the king can step inside it, he catches the pawn.',steps:[
  {t:'ask',pre:1,side:'w',fen:'8/8/5k2/1P6/8/8/8/7K w - -',text:'White to move. Can the black king catch the b-pawn? Decide without counting move by move.',opts:['No, the pawn queens','Yes, just in time'],why:'It queens. Next you’ll see how to know that in one second.'},
  {t:'info',fen:'8/8/5k2/1P6/8/8/8/7K w - -',text:'The pawn on b5 is three steps from b8. Draw a square with sides of that length: b5, b8, e8, e5. The king on f6 is outside it. If White pushes, the square shrinks and he is even further away.',marks:[['c','b5','g'],['c','b8','g'],['c','e8','g'],['c','e5','g'],['c','f6','r']]},
  {t:'task',fen:'8/8/5k2/1P6/8/8/8/7K w - -',goal:'san',san:['b6'],text:'So what do you play?',hint:'Don’t give the king time to step in.',ok:'The king never gets inside the square. White queens.'},
  {t:'task',side:'b',fen:'8/8/5k2/1P6/8/8/8/7K b - -',goal:'san',san:['Ke5','Ke6','Ke7'],text:'Same position, but now you are Black and it’s your move. Save the game.',hint:'Step inside the square: any square on the e-file from e5 to e8 counts.',ok:'Inside the square, so you catch the pawn. One tempo made all the difference.'}],
  cards:[
  {t:'task',fen:'8/8/8/p3K3/8/8/7k/8 w - -',goal:'san',san:['Kd4','Kd5','Ke4'],text:'Black’s pawn is running. Can you catch it? Make the right step.',hint:'The square is a5, a1, e1, e5: you’re inside. Stay inside as it shrinks.',ok:'You stay in the square and stop the pawn.'},
  {t:'ask',fen:'8/7k/8/8/P7/8/8/7K w - -',text:'White to move. Does the a-pawn queen?',opts:['Yes','No, the king catches it'],why:'The square is a4, a8, e8, e4. The king on h7 is far outside.'},
  {t:'ask',fen:'8/8/8/8/8/8/P7/7K w - -',text:'What must you remember about a pawn on its starting square?',opts:['It can move two squares, so draw the square from one rank ahead','It moves only one square in endgames','The rule doesn’t work for edge pawns'],why:'Treat a pawn on a2 as if it stood on a3.'}]},
 {id:'kingactive',title:'The king is a fighting piece',desc:'In the endgame, bring him out.',
  key:'Once the queens are gone and few pieces remain, march your king to the centre. He is worth about four points there.',steps:[
  {t:'ask',pre:1,fen:'8/pp3kpp/8/8/8/8/PP3KPP/8 w - -',text:'Only kings and pawns are left. What should your king do?',opts:['Go to the centre','Stay behind his pawns','Go to the corner'],why:'There is almost nothing left that can give checkmate, so hiding him only wastes a strong piece.'},
  {t:'task',fen:'8/pp3kpp/8/8/8/8/PP3KPP/8 w - -',goal:'san',san:['Ke3','Kf3'],text:'Start the walk.',hint:'Step forward, toward the middle.',ok:'From the centre he can attack pawns on both wings and hold off the other king.'},
  {t:'info',fen:'8/pp3kpp/8/8/4K3/8/PP4PP/8 b - -',text:'A king in the centre attacks and defends in every direction, about as strong as a knight or bishop, or a little more. In the middlegame he hides; in the endgame he leads.',marks:[['c','d5','g'],['c','e5','g'],['c','f5','g']]}],
  cards:[
  {t:'ask',fen:START_FEN,text:'When does the king come out to fight?',opts:['When queens and most pieces are gone','As soon as he has castled','Never, he must stay hidden'],why:'With few pieces left there is little danger and a lot to gain.'},
  {t:'task',side:'b',fen:'8/pp3k1p/6p1/8/8/6P1/PP3K1P/8 b - -',goal:'san',san:['Ke6','Kf6'],text:'You are Black. Make the most natural endgame move.',hint:'Toward the centre.',ok:'The king joins the game.'}]},
 'opposition',
 {id:'rookbehind',title:'Rooks belong behind passed pawns',desc:'Yours or theirs.',
  key:'Put your rook behind a passed pawn, whoever owns it. Behind, it gains room with every step the pawn takes.',steps:[
  {t:'ask',pre:1,fen:'r5k1/5pp1/7p/P7/8/7P/5PP1/1R4K1 w - -',text:'Your a-pawn is attacked. Where does your rook protect it best?',opts:['a1, behind the pawn','b5, beside the pawn'],why:'From a1 the rook supports the pawn all the way to a8.'},
  {t:'task',fen:'r5k1/5pp1/7p/P7/8/7P/5PP1/1R4K1 w - -',goal:'san',san:['Ra1'],text:'Put the rook behind the pawn.',hint:'Same file, on the side the pawn came from.',ok:'Every step the pawn takes gives your rook more room, while Black’s rook in front of it is squeezed. Most other moves simply lose the pawn.'},
  {t:'task',side:'b',fen:'6k1/5pp1/7p/P7/8/8/3r1PPP/1R4K1 b - -',goal:'san',san:['Ra2'],text:'Now you are Black, a pawn down. Stop the a-pawn.',hint:'The same rule: go behind it.',ok:'…Ra2 attacks the pawn from behind and holds the draw. Everything else loses.'}],
  cards:[
  {t:'ask',fen:'r5k1/5pp1/7p/P7/8/7P/5PP1/1R4K1 w - -',text:'Your opponent has a passed pawn. Where does your rook go?',opts:['Behind it','In front of it','Next to your king'],why:'Behind it, the rook stays active and attacks the pawn wherever it goes.'},
  {t:'ask',fen:'r5k1/5pp1/7p/P7/8/7P/5PP1/R5K1 b - -',text:'Why is a rook in front of the enemy’s passed pawn badly placed?',opts:['It loses room each time the pawn advances','It can be captured by the pawn','It blocks its own king'],why:'It becomes a passive guard, while the rook behind the pawn gets stronger.'}]},
 'breakthrough','lucena','philidor']}
];

// ---- the rule to remember and the recall questions for the lessons in src/lessons.js ----
const RECALL={
board:{key:'Light square on the right, queen on her own colour, White moves first.',cards:[
 {t:'ask',fen:START_FEN,text:'Which colour is the corner square on your right when the board is set up correctly?',opts:['Light','Dark','Either'],why:'“Light on right.” h1 is a light square.'},
 {t:'spot',fen:'8/8/8/8/8/8/8/8 w - -',sq:['f6'],text:'Tap the square f6.',why:'Files are letters, ranks are numbers: the f-file, sixth rank.'}]},
rook:{key:'Rooks move in straight lines, as far as nothing is in the way.',cards:[
 {t:'spot',all:1,fen:'4k3/8/8/8/1p1R2n1/8/8/4K3 w - -',sq:['b4','g4'],text:'Tap every black piece the rook can capture.',why:'The pawn on b4 and the knight on g4: both are on the rook’s rank with nothing between.'},
 {t:'ask',fen:'8/8/8/3P4/3R4/8/8/8 w - -',text:'Your own pawn stands in front of your rook. Can the rook jump over it?',opts:['No','Yes','Only to capture'],why:'Only knights jump.'}]},
bishop:{key:'Bishops move diagonally and never change colour.',cards:[
 {t:'spot',fen:'4k3/8/7n/8/8/4r3/8/2B3K1 w - -',sq:['e3'],text:'Tap the piece this bishop can capture.',why:'The rook on e3. It also blocks the way to the knight on h6.'},
 {t:'ask',fen:'8/8/8/8/8/8/8/2B5 w - -',text:'Your bishop starts on a dark square. How many moves does it need to reach a light one?',opts:['It never can','One','Two'],why:'Diagonals run through squares of one colour. That’s why you start with two bishops.'}]},
queen:{key:'The queen is a rook and a bishop in one piece.',cards:[
 {t:'spot',all:1,fen:'4k3/8/1p6/8/1n1Q3r/8/8/6K1 w - -',sq:['b4','b6','h4'],text:'Tap every black piece the queen can capture.',why:'b4 and h4 along the rank, b6 along the diagonal.'},
 {t:'ask',fen:'8/8/8/8/3Q4/8/8/8 w - -',text:'Which move can a queen not make?',opts:['A knight’s jump','A bishop’s diagonal','A rook’s straight line'],why:'She combines rook and bishop, but she can’t jump.'}]},
knight:{key:'Two squares one way, one to the side. The knight is the only piece that jumps.',cards:[
 {t:'spot',all:1,fen:START_FEN,sq:['f3','h3'],text:'First move of the game. Tap both squares the knight on g1 can go to.',why:'f3 and h3. e2 is taken by its own pawn.'},
 {t:'ask',fen:'8/8/8/8/3N4/8/8/8 w - -',text:'A knight stands on a dark square. What colour will it land on?',opts:['Light','Dark','Either'],why:'A knight changes colour with every move.'}]},
king:{key:'One step in any direction, but never onto an attacked square.',cards:[
 {t:'spot',all:1,fen:'3r3k/8/8/8/8/8/4K3/8 w - -',sq:['d1','d2','d3'],text:'Tap the three squares the king can’t step to.',why:'The rook controls the whole d-file.'},
 {t:'ask',fen:'8/8/8/3k4/8/3K4/8/8 w - -',text:'Can two kings ever stand next to each other?',opts:['No','Yes','Only in the endgame'],why:'Each would be stepping into check.'}]},
pawn:{key:'Pawns move straight ahead, capture diagonally and never go back.',cards:[
 {t:'spot',all:1,fen:'4k3/8/8/3p1p2/4P3/8/8/4K3 w - -',sq:['d5','f5'],text:'Tap both pawns White’s pawn can capture.',why:'One square diagonally forward: d5 and f5.'},
 {t:'ask',fen:'4k3/8/8/4p3/4P3/8/8/4K3 w - -',text:'A black pawn stands right in front of yours. What can your pawn do?',opts:['Nothing: it is blocked','Capture it','Jump over it'],why:'Pawns don’t capture straight ahead.'}]},
capture:{key:'You capture by moving onto the enemy’s square. First check whether you’ll be taken back.',cards:[
 {t:'task',fen:'2k5/1p6/8/8/1R3b2/8/8/6K1 w - -',goal:'capture',target:'f4',text:'You can capture two things, but only one of them is safe. Take it.',hint:'The king protects b7. Who protects f4?',ok:'The bishop was undefended. Taking b7 would have lost your rook.'},
 {t:'ask',fen:START_FEN,text:'What do you check before capturing a piece?',opts:['Whether it is protected','What colour the square is','How many moves have been played'],why:'If it’s protected, you’ll lose the piece you captured with, so compare values.'}]},
values:{key:'Pawn 1, knight 3, bishop 3, rook 5, queen 9.',cards:[
 {t:'ask',fen:START_FEN,text:'You can give up a knight and win a rook for it. Good deal?',opts:['Yes, you gain about 2 points','No, you lose about 2 points','It’s an equal trade'],why:'3 for 5. Players call this “winning the exchange”.'},
 {t:'ask',fen:START_FEN,text:'Which of these is an equal trade?',opts:['A bishop for a knight','A rook for a bishop','A queen for a rook'],why:'Both are worth about 3.'}]},
check:{key:'Check means the king is attacked. It must be answered at once.',cards:[
 {t:'task',fen:'1k6/8/8/8/8/8/3R4/3K4 w - -',goal:'check',text:'Give check with your rook.',hint:'Reach the king’s file or rank.',ok:'Check!'},
 {t:'ask',fen:'4k3/8/8/8/8/8/8/4R1K1 b - -',text:'You are in check, but you could capture a queen elsewhere. May you?',opts:['No, you must deal with the check','Yes, if the queen is undefended','Yes, once per game'],why:'Every legal move has to end the check.'}]},
escape:{key:'Three ways out of check: move, block or capture.',cards:[
 {t:'ask',fen:'4k3/8/8/8/8/3n4/8/4K3 w - -',text:'A knight gives check. Which way out never works?',opts:['Blocking','Moving the king','Capturing the knight'],why:'A knight jumps, so there is nothing to block.'},
 {t:'ask',fen:'4r1k1/8/8/8/8/8/8/4KB2 w - -',text:'What are the three ways to answer a check?',opts:['Move, block, capture','Move, castle, promote','Block, castle, resign'],why:'If none of the three works, it’s checkmate.'}]},
mate:{key:'Checkmate is a check with no way to move, block or capture.',cards:[
 {t:'task',fen:'7k/R7/8/8/8/8/8/1R4K1 w - -',goal:'mate',text:'Checkmate in one move.',hint:'One rook already guards the 7th rank.',ok:'Checkmate. One rook cuts off the escape, the other gives check.'},
 {t:'ask',fen:'4R1k1/5ppp/8/8/8/8/8/6K1 b - -',text:'Which pieces trap the black king here?',opts:['His own pawns','White’s king','Nothing: he can escape'],why:'That’s the back-rank mate. A pawn move like …h6 would have given him air.'}]},
stalemate:{key:'No legal move but not in check is a draw. When you’re winning, leave the king a square.',cards:[
 {t:'ask',fen:'7k/5Q2/6K1/8/8/8/8/8 b - -',text:'Black is to move and has no legal move, but isn’t in check. What is the result?',opts:['A draw','White wins','Black skips a turn'],why:'Stalemate, even though White is a whole queen ahead.'},
 {t:'task',fen:'7k/5K2/8/6Q1/8/8/8/8 w - -',goal:'mate',text:'Win the game at once, and don’t stalemate.',hint:'Give check. Your king covers g7 and g8.',ok:'Checkmate.'}]},
castle:{key:'The king goes two squares toward the rook: not out of, through or into check, and only if neither has moved.',cards:[
 {t:'ask',fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq -',text:'Your king is in check. May you castle to escape?',opts:['No','Yes','Only queenside'],why:'Not out of check, not through an attacked square, not into check.'},
 {t:'ask',fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq -',text:'Your rook is attacked but your king isn’t. May you castle with that rook?',opts:['Yes','No'],why:'Only the king’s squares matter.'}]},
promo:{key:'A pawn on the last rank becomes any piece you like, nearly always a queen.',cards:[
 {t:'task',fen:'8/P7/8/8/8/2k5/8/4K3 w - -',goal:'promote',text:'Promote.',hint:'One step to a8.',ok:'A new queen.'},
 {t:'ask',fen:'8/P7/8/8/8/2k5/8/4K3 w - -',text:'You still have your queen. May you promote to a second one?',opts:['Yes','No, only to a captured piece'],why:'There’s no limit on queens.'}]},
ep:{key:'En passant is only possible right after the enemy pawn’s two-square move.',cards:[
 {t:'ask',fen:'4k3/8/8/3pP3/8/8/8/4K3 w - d6',text:'You could have captured en passant but played something else. May you do it next move?',opts:['No, the chance is gone','Yes, any time','Yes, if the pawn hasn’t moved again'],why:'Now or never.'},
 {t:'task',fen:'4k3/8/8/2Pp4/8/8/8/4K3 w - d6',goal:'ep',text:'Black has just played d7–d5. Capture en passant.',hint:'Move diagonally to d6, behind the pawn.',ok:'The d5 pawn is gone.'}]},
kqk:{key:'Box the king in with the queen, bring your own king, mate at the edge, and watch for stalemate.',cards:[
 {t:'task',fen:'3k4/8/3K4/8/8/8/8/Q7 w - -',goal:'mate',text:'The kings face each other. Checkmate in one.',hint:'Check along the back rank.',ok:'Your king covers all the escape squares.'},
 {t:'ask',fen:'8/8/8/4k3/8/8/8/3QK3 w - -',text:'Can the queen checkmate a lone king without help from her own king?',opts:['No, she needs him','Yes, anywhere','Yes, in the corner'],why:'She drives him to the edge alone, but the mate needs both.'}]},
krk:{key:'Cut the king off with the rook, face him with your king, then check from the side.',cards:[
 {t:'task',fen:'3k4/8/3K4/8/8/8/8/R7 w - -',goal:'mate',text:'Checkmate in one.',hint:'The kings face each other: check on the back rank.',ok:'The standard rook mate.'},
 {t:'ask',fen:'3k4/8/3K4/8/8/8/8/R7 w - -',text:'Why must the kings face each other for this mate?',opts:['Your king covers the three squares in front of his','The rules require it','It protects the rook'],why:'He can’t step forward, so the rook’s check along the edge is final.'}]},
ladder:{key:'One rook holds a rank, the other checks on the next. Take turns.',cards:[
 {t:'task',fen:'4k3/7R/6R1/8/8/8/8/4K3 w - -',goal:'mate',text:'Last rung of the ladder.',hint:'The h7 rook holds the 7th rank. Use the other one.',ok:'Checkmate.'},
 {t:'ask',fen:'8/8/8/4k3/8/8/8/R3K2R w - -',text:'The king steps up and attacks one of your rooks. What do you do?',opts:['Swing it to the far side of the board','Protect it with your king','Give it up'],why:'It keeps its rank from over there, and the king has to walk all the way back.'}]},
principles:{key:'Centre, development, castling — before anything else.',cards:[
 {t:'ask',fen:'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq -',text:'White has brought the queen out on move two. How do you punish that?',opts:['Develop pieces that attack her','Bring your own queen out','Push pawns on the edge'],why:'Each attack on the queen gains you a free developing move.'},
 {t:'ask',fen:START_FEN,text:'What are the three goals of the opening?',opts:['Centre, development, king safety','Queen out, attack, checkmate','Trade everything early'],why:'Most opening moves you’ll ever learn serve one of these.'}]},
tactics:{key:'Fork: one piece attacks two. Pin: the front piece can’t move. Skewer: the front piece must move.',cards:[
 {t:'task',fen:'q3k3/8/8/3N4/8/8/8/4K3 w - -',goal:'san',san:['Nc7+'],text:'Win the queen.',hint:'One jump attacks e8 and a8.',ok:'A knight fork: king and queen.'},
 {t:'ask',fen:'4q3/8/8/4k3/8/8/7K/R7 w - -',text:'What’s the difference between a pin and a skewer?',opts:['In a skewer the more valuable piece is in front','A skewer uses only knights','There is no difference'],why:'Pin: the valuable piece hides behind. Skewer: it’s in front and has to step aside.'}]},
'plan-italian':{key:'In a slow, closed centre: trade off the enemy’s best piece and improve your own, move by move.',cards:[
 {t:'ask',side:'b',fen:'r2q1rk1/bpp2ppp/p1npbn2/4p3/P1B1P3/2PP1N1P/1P3PP1/RNBQR1K1 w - -',text:'Why does Black play …Be6 in the slow Italian?',opts:['To trade off White’s strong c4 bishop','To attack the h3 pawn at once','To prepare castling queenside'],why:'The bishop on c4 aims at f7. Challenging it takes the sting out of White’s position.'}]},
'plan-carlsbad':{key:'In the Carlsbad structure White chooses: b4–b5 on the queenside, or f3 and e4 in the centre.',cards:[
 {t:'ask',fen:'r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBP3/PPQ1NPPP/R4RK1 w - -',text:'White’s knight is on e2 instead of f3. Which plan does that favour?',opts:['f3 and e4 in the centre','The minority attack b4–b5','A queenside castle'],why:'The f-pawn is free to support e4.'},
 {t:'ask',fen:'r1bq1rk1/pp1nbppp/2p2n2/3p2B1/1P1P4/2NBPN2/P1Q2PPP/R4RK1 w - -',text:'What does the minority attack try to create?',opts:['A weak black pawn on c6 or d5','A passed white h-pawn','A mating attack on g7'],why:'Two white pawns trade themselves against three, and one weak pawn is left over.'}]},
'plan-french':{key:'When the centre is locked, play on the wings.',cards:[
 {t:'ask',fen:'r1b1kbnr/pp3ppp/1q2p3/n2pP3/2pP4/P1P2N2/1P1N1PPP/R1BQKB1R w KQkq -',text:'Black has closed the queenside with …c4. How does White challenge it?',opts:['With b2–b3','With d4–d5','By trading queens'],why:'b3 attacks the c4 pawn, the head of Black’s chain, and opens lines.'}]},
'plan-kid':{key:'With a locked centre, attack on the side your pawn chain points to, and be faster.',cards:[
 {t:'ask',fen:'r1bq1rk1/ppp1n1bp/3p1np1/3Pp3/2P1Pp2/2NN1P2/PP1BB1PP/R2Q1RK1 w - -',text:'King’s Indian: which break is White racing to play?',opts:['c4–c5','g2–g4','h2–h4'],why:'It hits d6, the pawn that holds up e5, on the side where White has space.'}]},
'plan-sicilian':{key:'Opposite-side castling is a race: answer real threats, and make every other move an attacking one.',cards:[
 {t:'ask',side:'b',fen:'r2q1rk1/3nbppp/p2pbn2/1p2p1P1/4P3/1NN1BP2/PPPQ3P/2KR1B1R b - -',text:'Kings are castled on opposite sides. What matters most?',opts:['Speed: whose attack lands first','Keeping every pawn protected','Reaching the endgame'],why:'A single slow move can decide the game.'}]},
'plan-iqp':{key:'With an isolated queen pawn, keep pieces on and attack; against it, trade pieces and blockade.',cards:[
 {t:'ask',fen:'r1bq1rk1/pp3ppp/2n1pb2/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 w - -',text:'You play against an isolated queen pawn. What should you aim for?',opts:['Trade pieces and block the pawn','Avoid all trades','Attack on the opposite wing only'],why:'In an endgame the pawn’s weakness shows and its activity is gone.'},
 {t:'ask',fen:'r1bq1rk1/pp3ppp/2n1pb2/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 w - -',text:'What does the isolated pawn give its owner in the middlegame?',opts:['Space, open files and the e5 square','A safe passed pawn','A stronger king'],why:'It’s a trade: activity now for a weakness later.'}]},
doublecheck:{key:'A double check can only be answered by moving the king.',cards:[
 {t:'ask',fen:'4k3/8/8/1B6/q7/8/8/4R1K1 b - -',text:'Two pieces give check at once. What can the defender do?',opts:['Only move the king','Block one of them','Capture either one'],why:'One move can’t deal with both attackers.'},
 {t:'task',fen:'4k3/8/8/8/q7/8/4B3/4R1K1 w - -',goal:'san',san:['Bb5+','Bd1+'],text:'Win the queen with a discovered check.',hint:'Move the bishop so that it attacks a4.',ok:'The rook’s check comes for free, and the queen falls.'}]},
removedef:{key:'If one piece holds everything together, capture it, chase it or lure it away.',cards:[
 {t:'spot',fen:'r1bq1rk1/pp2bppp/2n2n2/3p2B1/3P4/2PQ1N2/PPB2PPP/R4RK1 w - -',sq:['f6'],text:'White wants Qxh7 mate. Tap the only black piece that prevents it.',why:'The knight on f6. Remove it and h7 falls.'},
 {t:'ask',fen:START_FEN,text:'You see a mate, but one piece defends against it. What do you look for?',opts:['A way to capture or drive off that piece','A slower plan elsewhere','A trade of queens'],why:'Remove the defender, and the mate appears again.'}]},
decoy:{key:'A sacrifice can drag a piece, often the king, to the exact square where it gets mated.',cards:[
 {t:'task',fen:'5r2/4Nppk/8/8/8/5R2/5PPP/6K1 w - -',goal:'mate',text:'The king has been lured to h7. Finish it.',hint:'The knight covers g8 and g6. Check on the h-file.',ok:'Anastasia’s mate.'},
 {t:'ask',fen:'5rk1/5Npp/8/q7/2Q5/8/5PPP/6K1 w - -',text:'In a smothered mate, what traps the king?',opts:['His own pieces','The enemy king','The edge alone'],why:'The knight gives check over their heads, and he has nowhere to go.'}]},
greek:{key:'Bxh7+ needs a knight ready for g5, a clear path for the queen to h5, and no defender on f6.',cards:[
 {t:'spot',fen:'r1bq1rk1/ppp2ppp/2n1pn2/3p4/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ -',sq:['f6'],text:'Here the Greek gift does not work. Tap the piece that spoils it.',why:'The knight on f6 guards both h7 and h5.'},
 {t:'ask',fen:'r1bq1rk1/pppn1ppp/2n1p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ -',text:'After Bxh7+ Kxh7, what comes next?',opts:['Ng5+','Qh5+','O-O'],why:'The knight first. Then the queen joins on h5.'}]},
overload:{key:'A piece with two jobs can’t do both. Attack one of them.',cards:[
 {t:'spot',fen:'3r2k1/3q1ppp/8/8/8/8/3Q1PPP/4R1K1 w - -',sq:['d8'],text:'Tap Black’s overloaded piece.',why:'The rook on d8 protects the queen and guards the back rank.'},
 {t:'ask',fen:START_FEN,text:'What is an overloaded piece?',opts:['One that has two jobs at once','One that is attacked twice','One that has moved twice'],why:'Force it to do one job, and the other is left undone.'}]},
opposition:{key:'King in front of the pawn. Kings face to face: whoever doesn’t have to move is winning the argument.',cards:[
 {t:'task',fen:'8/8/4k3/8/8/4K3/4P3/8 w - -',goal:'san',san:['Kd4','Ke4','Kf4'],text:'Take a key square for the e-pawn.',hint:'Two ranks ahead of the pawn: d4, e4 or f4.',ok:'From here the pawn queens by force.'},
 {t:'ask',fen:'8/8/3k4/8/3K4/8/3P4/8 b - -',text:'The kings stand face to face with one square between. Who has the opposition?',opts:['The side that does not have to move','The side to move','The side with more pawns'],why:'The player to move has to give way.'}]},
breakthrough:{key:'With equal pawns close to promotion, look for a sacrifice that creates a passed pawn. Start with the middle one.',cards:[
 {t:'spot',fen:'8/ppp5/8/PPP5/8/7k/8/7K w - -',sq:['b5'],text:'Three against three, White to move. Which pawn goes first?',why:'The middle pawn. Whichever way Black captures, one of the others gets through.'}]},
lucena:{key:'Pawn on the 7th, king in front: rook to the 4th rank, step out, block the checks.',cards:[
 {t:'ask',fen:'1K1k4/1P6/8/8/8/8/r7/2R5 w - -',text:'Lucena: which rank does your rook go to for the “bridge”?',opts:['The 4th','The 1st','The 7th'],why:'From there it can block the checks once your king has walked out.'}]},
philidor:{key:'Defend with your rook on the 6th rank until the pawn gets there, then check from behind.',cards:[
 {t:'ask',side:'b',fen:'4k3/1R6/r7/3KP3/8/8/8/8 w - -',text:'Philidor defence: when does your rook leave the 6th rank?',opts:['When the pawn moves to the 6th','Right away','When the kings meet'],why:'Then the white king has lost its shelter, and checks from behind can’t be stopped.'},
 {t:'ask',side:'b',fen:'4k3/1R6/r7/3KP3/8/8/8/8 w - -',text:'Why does the rook wait on the 6th rank?',opts:['It keeps the enemy king from advancing','It protects its own king from checks','It attacks the pawn from behind'],why:'If the king can’t reach the 6th rank, there is no mating threat.'}]},
outpost:{key:'An outpost is a square enemy pawns can never attack. Put a knight on it.',cards:[
 {t:'spot',fen:'r1bq1rk1/pp3pbp/2np2p1/4p3/2P1P3/2N1B3/PP2BPPP/R2Q1RK1 w - -',sq:['d5'],text:'Tap White’s outpost.',why:'d5: Black has no c-pawn, and the e-pawn has already gone past.'},
 {t:'ask',fen:'r4rk1/pp2bppp/3p4/4p3/4P3/2N5/PPP2PPP/R4RK1 w - -',text:'What makes a square an outpost?',opts:['No enemy pawn can ever attack it','It is in the centre','A rook protects it'],why:'Pieces can be chased by pawns. On an outpost they can’t.'}]},
seventh:{key:'Take the open file, then go to the 7th rank: that’s where the pawns are.',cards:[
 {t:'task',fen:'4r1k1/pp3pp1/7p/8/8/6P1/PP3P1P/2R3K1 w - -',goal:'san',san:['Rc7'],text:'Put your rook on its best square.',hint:'Up the open file, to the rank with the pawns.',ok:'It hits b7, and Black has to go on the defensive.'},
 {t:'ask',fen:'4r1k1/pp3pp1/7p/8/8/6P1/PP3P1P/2R3K1 w - -',text:'Why is the 7th rank so good for a rook?',opts:['It attacks pawns that haven’t moved and boxes in the king','It is the safest rank','Rooks move further there'],why:'Two rooks there are often winning by themselves.'}]}
};

// ---- the course: three tracks, each a list of units ----
const LESSONS=(()=>{const by={},base={};
  for(const c of BASE_LESSONS){base[c.ch]=c;for(const l of c.items)by[l.id]=l}
  for(const id in RECALL)Object.assign(by[id],RECALL[id]);
  const B=(ch,track,goal,extra)=>Object.assign({},base[ch],{track,goal},extra||{});
  const T=THEORY.map(c=>Object.assign({},c,{items:c.items.map(x=>typeof x==='string'?by[x]:x)}));
  return[
    B('Meet the pieces','basics','Move every piece correctly.'),
    B('Capturing','basics','Win material and avoid bad trades.'),
    B('Check & checkmate','basics','Give check, get out of check and finish the game.'),
    B('Special moves','basics','Castle, promote and capture en passant.'),
    B('Basic checkmates','basics','Checkmate a lone king every time.'),
    B('Playing well','basics','Start a game sensibly and spot simple tactics.'),
    ...T.filter(c=>c.track==='theory'),
    B('After the opening: plans','theory','Know what to do when your opening moves run out.',{ch:'Plans from real openings'}),
    B('Advanced tactics','technique','See combinations that need a sacrifice.'),
    ...T.filter(c=>c.track==='technique')]})();
