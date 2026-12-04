// Chess Lab — opening database, part 1 (core repertoire).
// ---- opening database ----
// side: which colour you play. grp: w = White repertoire, e4 = Black vs 1.e4, d4 = Black vs 1.d4 / flank
const COURSES=[
{id:'italian',name:'Italian Game',side:'w',grp:'w',eco:'C50–C59',desc:'Develop fast, put the bishop on c4 and press against f7. Rich in plans for every level.',lines:[
['Giuoco Pianissimo','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 a4 Ba7 h3','Slow build-up: c3, d3, Re1 and a4, then Nbd2–f1–g3 and a central break with d4.'],
['Giuoco Piano: c3 & d4','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3','Grab the centre at once. After the trades White hits d5 and b7 with Qb3.'],
['Evans Gambit','e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O Nge7 cxd4 d5 exd5 Nxd5 Ba3','Give a pawn to gain tempi on the bishop and build a huge centre.'],
['Two Knights: 4.Ng5','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6','Win a pawn on f7/d5; Black gets activity for it. Know the main line by heart.'],
['Two Knights: 4.d3','e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3 Na5 Bb5 a6 Ba4 b5 Bc2 c5','Quiet and solid. The c2 bishop survives the Na5 hunt and keeps aiming at the kingside.'],
['Fried Liver trap','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3','If Black recaptures 5...Nxd5, the knight sacrifice on f7 drags the king into the open.']]},
{id:'ruy',name:'Ruy Lopez',side:'w',grp:'w',eco:'C60–C99',desc:'The Spanish: pressure the e5 defender with Bb5 and squeeze for the whole game.',lines:[
['Closed: Chigorin','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7','The main tabiya. h3 stops ...Bg4, then d4 builds the ideal centre.'],
['Closed: Breyer','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 Nbd2 Bb7 Bc2 Re8 Nf1 Bf8 Ng3','Black reroutes the knight to d7. White follows the classic Nbd2–f1–g3 manoeuvre.'],
['Marshall Attack','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4 g3 Qh3','Black gives a pawn for a kingside attack. Know g3 and the defence on e1.'],
['Berlin Defence','e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 Nc3 Ke8 h3','The Berlin endgame: White has a kingside majority, Black the bishop pair.'],
['Open Variation','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6 c3 Bc5 Nbd2 O-O Bc2','Black takes e4; White regains time and targets the e4 knight.'],
['Exchange Variation','e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4 c5 Nb3 Qxd1 Rxd1','Fischer\'s weapon: a healthy kingside majority versus Black\'s doubled pawns.']]},
{id:'scotch',name:'Scotch Game',side:'w',grp:'w',eco:'C44–C45',desc:'Open the centre on move three and play with space and quick development.',lines:[
['Mieses: 5...Qe7','e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6 b3','The modern main line: kick the d5 knight and fight Black\'s awkward pieces.'],
['Classical: 4...Bc5','e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4 Ne5 Be2 Qg6 O-O d6','Black targets d4. White keeps everything defended and castles.'],
['Classical: 5.Nxc6','e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nxc6 Qf6 Qd2 dxc6 Nc3 Be6 Na4 Rd8 Bd3','A trendy line: trade on c6 and chase the dark bishop.'],
['Scotch Gambit','e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 d5 Bb5 Ne4 Nxd4 Bd7 Bxc6 bxc6 O-O Bc5','Gambit-style play: e5 and quick piece play against the uncastled king.']]},
{id:'vienna',name:'Vienna Game',side:'w',grp:'w',eco:'C25–C29',desc:'Nc3 first, then a later f4. A sharp, under-studied weapon.',lines:[
['Vienna Gambit','e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3 f5 exf6 Bxf6 O-O','Open the f-file and use the e5/d4 centre to attack.'],
['vs 2...Nc6','e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Na5 Nge2 Nxc4 dxc4 Bc5 O-O d6 Bg5','Give up the bishop for central control and smooth development.'],
['Frankenstein–Dracula','e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5 g6 Qf3 f5 Qd5 Qe7 Nxc7+ Kd8 Nxa8 b6','Wild chaos: White wins the a8 rook, Black hunts the trapped knight.'],
['vs 2...Bc5','e4 e5 Nc3 Bc5 Nf3 d6 d4 exd4 Nxd4 Nf6 Be2 O-O O-O Re8 Bf3','Open the position and use the extra central control.']]},
{id:'kingsgambit',name:"King's Gambit",side:'w',grp:'w',eco:'C30–C39',desc:'The romantic 2.f4: trade a wing pawn for the centre and the f-file.',lines:[
['Kieseritzky','e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6 d4 Nh5 O-O','Undermine the g-pawns with h4 and jump into e5.'],
['Fischer Defence','e4 e5 f4 exf4 Nf3 d6 d4 g5 h4 g4 Ng1 Nf6 Nc3','Black keeps e5 from the knight. White retreats and goes Nc3, Bxf4.'],
['Modern: 3...d5','e4 e5 f4 exf4 Nf3 d5 exd5 Nf6 Bb5+ c6 dxc6 Nxc6 d4 Bd6 Qe2+ Be7','Black returns the pawn for development. Keep the d4 pawn and finish castling.'],
['Declined: 2...Bc5','e4 e5 f4 Bc5 Nf3 d6 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2','Use c3 and d4 to take away the bishop\'s diagonal.'],
['Falkbeer: 2...d5','e4 e5 f4 d5 exd5 e4 d3 Nf6 dxe4 Nxe4 Nf3 Bc5 Qe2 Bf5 Nc3','Black counters in the centre. Remove the e4 spearhead and pin along the e-file.']]},
{id:'danish',name:'Danish Gambit',side:'w',grp:'w',eco:'C21',desc:'Sacrifice two pawns for two monster bishops raking the kingside.',lines:[
['Accepted: 5...d5','e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6 Bxf7+ Kxf7 Qxd8 Bb4+ Qd2 Bxd2+ Nxd2','Black\'s best: return material and reach an equal endgame.'],
['Accepted: bishops attack','e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 Nf6 e5 Bb4+ Nc3 Qe7 Ne2 Ng4 O-O','Huge lead in development; aim the bishops at g7 and f7.'],
['Declined: 3...d5','e4 e5 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Nc6 Nf3 Bg4 Be2 Bb4+ Nc3','An IQP structure. Develop and use the open lines.']]},
{id:'smithmorra',name:'Smith-Morra Gambit',side:'w',grp:'w',eco:'B21',desc:'An anti-Sicilian gambit: a pawn for open files and fast development.',lines:[
['Main line','e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5 Be3 O-O Rac1','Rooks to c1 and d1, queen on e2: the classic set-up.'],
['vs ...a6 & ...Nge7','e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 a6 O-O Nge7 Bg5 h6 Be3 Ng6 Nd4','Use Bg5 and Nd4 to hit the d6 hole.'],
['Declined: 3...d3','e4 c5 d4 cxd4 c3 d3 Bxd3 Nc6 Nf3 g6 c4 Bg7 Nc3 d6 O-O','Black skips the gambit. A Maroczy-like bind with c4.'],
['Declined: 3...Nf6','e4 c5 d4 cxd4 c3 Nf6 e5 Nd5 cxd4 d6 Nf3 Nc6 Bc4 Nb6 Bb5','Transposes into an Alapin structure; keep the centre.']]},
{id:'qg',name:"Queen's Gambit",side:'w',grp:'w',eco:'D06–D69',desc:'1.d4 2.c4: challenge Black\'s centre and play with more space.',lines:[
['QGD Orthodox','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 Nd5 Bxe7 Qxe7 O-O','Classical play: fight for the c-file and keep a small edge.'],
['QGD Exchange','d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 O-O Qc2 Nbd7 Nge2 Re8 O-O','The minority attack plan: b4–b5 against Black\'s queenside.'],
['QGA','d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6 dxc5 Qxd1 Rxd1 Bxc5 Be2','Take the pawn back and use the development lead.'],
['vs Slav','d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2 Nbd7 e4 Bg6','a4 stops ...b5; then build the e4 centre.'],
['vs Albin Countergambit','d4 d5 c4 e5 dxe5 d4 Nf3 Nc6 g3 Bg4 Bg2 Qd7 O-O O-O-O Nbd2','Fianchetto, castle, and return the pawn only when it suits you.'],
['vs Chigorin','d4 d5 c4 Nc6 Nf3 Bg4 cxd5 Bxf3 gxf3 Qxd5 e3 e5 Nc3 Bb4 Bd2 Bxc3 bxc3','Two bishops and the centre vs Black\'s activity.']]},
{id:'catalan',name:'Catalan',side:'w',grp:'w',eco:'E01–E09',desc:'d4, c4 and a g2 bishop: long-term pressure on the long diagonal.',lines:[
['Open Catalan','d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 a4 Bd7 Qxc4 Bc6 Bg5','Win the c4 pawn back and press on the long diagonal.'],
['Closed Catalan','d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O c6 Qc2 Nbd7 Nbd2 b6 e4 Bb7 b3','Prepare e4 to open the centre for the g2 bishop.'],
['vs 4...Bb4+','d4 Nf6 c4 e6 g3 d5 Nf3 Bb4+ Bd2 Be7 Bg2 O-O O-O c6 Qc2 b6 Bf4','Black disrupts with a check; reroute the bishop to f4.']]},
{id:'london',name:'London System',side:'w',grp:'w',eco:'D02, A46',desc:'One setup against everything: d4, Bf4, e3, c3, Nbd2, Bd3.',lines:[
['vs ...d5 & ...e6','d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3','Swap Black\'s good bishop and aim for Ne5 and a kingside push.'],
['vs King\'s Indian','d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 c5 c3 b6 O-O Bb7','Keep the bishop on f4 with h3; solid and flexible.'],
['vs ...c5 & ...Qb6','d4 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Bf5 Qc1 e6 Nd2','Meet the b2 attack with Qb3, then reroute to c1.'],
['Jobava London','d4 d5 Nc3 Nf6 Bf4 e6 e3 Bb4 Nge2 c5 a3 Ba5 dxc5 Nc6','Nc3 first: a sharper, more aggressive version.']]},
{id:'english',name:'English Opening',side:'w',grp:'w',eco:'A10–A39',desc:'1.c4: flank control, fianchetto and long-term pressure.',lines:[
['Reversed Sicilian','c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6 O-O Be7 d3 O-O a3','A Dragon with an extra tempo: queenside expansion with a3 and b4.'],
['Symmetrical','c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 e6 O-O Nge7 d3 O-O Bd2 d5 a3','Mirror image positions; play for b4 and the long diagonal.'],
['Mikenas Attack','c4 Nf6 Nc3 e6 e4 d5 e5 d4 exf6 dxc3 bxc3 Qxf6 d4 c5 Nf3 cxd4 Bg5','Grab space with e4–e5 and use the open centre.'],
['vs ...e5 Bb4','c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4 Bg2 O-O O-O e4 Ng5 Bxc3 bxc3 Re8 f3','Break Black\'s e4 outpost with f3.']]},
{id:'reti',name:'Réti Opening',side:'w',grp:'w',eco:'A04–A09',desc:'1.Nf3 and 2.c4: hypermodern pressure on the centre from the flanks.',lines:[
['vs ...d5 ...c6','Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 c4 e6 cxd5 exd5 d3 Nbd7 Nc3 Be7 Qb3','Hit d5 and b7 once Black\'s bishop leaves.'],
['Double fianchetto','Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O b3 c5 Bb2 Nc6 e3 b6 Nc3 Bb7','Two long diagonals aimed at the centre; break later with d4.'],
['vs ...d4','Nf3 d5 c4 d4 e3 Nc6 exd4 Nxd4 Nxd4 Qxd4 Nc3 Nf6 d3 c6 Be3 Qd7','Challenge the advanced pawn and gain time on Black\'s queen.']]},
{id:'tromp',name:'Trompowsky Attack',side:'w',grp:'w',eco:'A45',desc:'1.d4 Nf6 2.Bg5: pin early and dictate the structure.',lines:[
['2...Ne4','d4 Nf6 Bg5 Ne4 Bf4 c5 f3 Qa5+ c3 Nf6 Nd2 cxd4 Nb3 Qb6 Qxd4 Nc6 Qxb6 axb6','Kick the knight and steer into a pleasant endgame.'],
['2...e6','d4 Nf6 Bg5 e6 e4 h6 Bxf6 Qxf6 Nc3 d6 Qd2 g5 O-O-O Nc6 Nb5 Kd8 g3 g4 f4','Trade for the centre and castle long.'],
['2...d5','d4 Nf6 Bg5 d5 Bxf6 exf6 e3 c6 c4 dxc4 Bxc4 Bd6 Nc3 O-O Nge2','Damage Black\'s pawns and play against the f6 doubled pawn.']]},

{id:'najdorf',name:'Sicilian Najdorf',side:'b',grp:'e4',eco:'B90–B99',desc:'5...a6: the most famous fighting defence. Flexible and ambitious.',lines:[
['English Attack','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5','Opposite-side castling races: ...b5–b4 is your counterattack.'],
['6.Bg5','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7 g4 b5','A classical war zone. Develop solidly, then ...b5 and ...Bb7.'],
['6.Be2','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O Be3 Be6 Qd2 Nbd7 a4 Rc8','Calm positional play: control d5 and play on the c-file.'],
['6.Bc4 (Fischer–Sozin)','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 Bb3 b5 O-O Be7 Qf3 Qc7 Qg3 O-O','Blunt the bishop with ...e6, then ...b5 and ...Bb7.'],
['6.h3','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 h3 e5 Nde2 h5 g3 b5 Bg2 Nbd7','Stop g4 with ...h5 and expand on the queenside.']]},
{id:'dragon',name:'Sicilian Dragon',side:'b',grp:'e4',eco:'B70–B79',desc:'Fianchetto on g7 and fire down the long diagonal. Sharp and thematic.',lines:[
['Yugoslav: 9.Bc4','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5 h4 h5','The Soltis variation: ...h5 slows the h-pawn storm.'],
['Yugoslav: 9.O-O-O d5','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 O-O-O d5 exd5 Nxd5 Nxc6 bxc6 Bd4 e5 Bc5 Be6','Strike in the centre at once with the ...d5 break.'],
['Classical','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be2 Bg7 O-O O-O Be3 Nc6 Nb3 Be6 f4 Qc8','Quiet White play: develop and prepare ...Rd8 and ...d5.'],
['Levenfish: 6.f4','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 f4 Nbd7 Nf3 Bg7 e5 dxe5 fxe5 Ng4 e6 fxe6','Meet the early f4 with ...Nbd7. When White pushes e5, take on e5 first, then hit back with ...Ng4.']]},
{id:'accdragon',name:'Accelerated Dragon',side:'b',grp:'e4',eco:'B34–B39',desc:'...g6 before ...d6: saves time and keeps ...d5 in one move.',lines:[
['Maroczy Bind','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 c4 Bg7 Be3 Nf6 Nc3 O-O Be2 d6 O-O Bd7 Qd2 Nxd4 Bxd4 Bc6','Accept less space, trade knights and use dark squares.'],
['5.Nc3 Bc4','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7 Be3 Nf6 Bc4 O-O Bb3 d6 f3 Bd7 Qd2 Nxd4 Bxd4 b5','The ...Nxd4 and ...b5 plan kills the b3 bishop\'s scope.'],
['5.Nxc6','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nxc6 bxc6 Qd4 Nf6 e5 Nd5 c4 Nc7 e6 f6 exd7+ Bxd7','The queen centralises. After e5 and c4 the knight drops back to c7, and Black untangles with ...f6 and ...Bxd7.']]},
{id:'svesh',name:'Sicilian Sveshnikov',side:'b',grp:'e4',eco:'B33',desc:'...e5 grabs space at the cost of a d5 hole. Dynamic and concrete.',lines:[
['9.Bxf6 main line','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Bxf6 gxf6 Nd5 f5 Bd3 Be6 O-O Bxd5 exd5 Ne7','Wrecked pawns but bishop pair and ...f5 dynamism.'],
['9.Nd5','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Nd5 Be7 Bxf6 Bxf6 c3 O-O Nc2 Bg5 a4 bxa4 Rxa4 a5','The positional line: White seeks d5; you seek ...f5.'],
['7.Nd5','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Nd5 Nxd5 exd5 Nb8 c4 Be7 Be2 O-O O-O f5','Closed centre: play ...f5 and attack on the kingside.']]},
{id:'antisic',name:'Anti-Sicilians (for Black)',side:'b',grp:'e4',eco:'B20–B31',desc:'What to do when White avoids the Open Sicilian.',lines:[
['Alapin 2.c3','e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7','Hit e5 at once; the knight on d5 is well placed.'],
['Moscow 3.Bb5+','e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O Nc6 c3 Nf6 Re1 e6 d4 cxd4 cxd4 d5 e5 Ne4','Trade the light bishops and break with ...d5.'],
['Closed Sicilian','e4 c5 Nc3 d6 g3 Nc6 Bg2 g6 d3 Bg7 f4 e6 Nf3 Nge7 O-O O-O','Mirror the fianchetto and expand on the queenside.'],
['Grand Prix Attack','e4 c5 Nc3 d6 f4 Nc6 Nf3 g6 Bc4 Bg7 O-O e6 d3 Nge7 Qe1 O-O','...e6 blunts the c4 bishop; then ...d5 or ...b5.'],
['vs Smith-Morra','e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5 Be3 O-O','Accept and play the safe Scheveningen setup.']]},
{id:'french',name:'French Defence',side:'b',grp:'e4',eco:'C00–C19',desc:'...e6 and ...d5: solid structure, counterplay with ...c5 and ...f6.',lines:[
['Winawer Poisoned Pawn','e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7 Qxg7 Rg8 Qxh7 cxd4 Ne2 Nbc6 f4 dxc3','Give the kingside pawns for central collapse on c3.'],
['Advance','e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5','Pressure d4, then lock with ...c4 and use b3.'],
['Tarrasch 3.Nd2','e4 e6 d4 d5 Nd2 c5 exd5 Qxd5 Ngf3 cxd4 Bc4 Qd6 O-O Nf6 Nb3 Nc6 Nbxd4 Nxd4 Nxd4 a6','Free piece play in exchange for a slight development lag.'],
['Classical Steinitz','e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2 O-O O-O-O a6','Undermine the chain and attack on the queenside.'],
['Exchange','e4 e6 d4 d5 exd5 exd5 Bd3 Bd6 Nf3 Ne7 O-O O-O Re1 Bg4','Symmetry: develop actively and pin with ...Bg4.'],
['Rubinstein','e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6 Nxf6+ Nxf6 Bd3 c5 dxc5 Bxc5','Simplify early and free your game with ...c5.']]},
{id:'caro',name:'Caro-Kann',side:'b',grp:'e4',eco:'B10–B19',desc:'...c6 and ...d5: rock-solid with a free light-squared bishop.',lines:[
['Advance: Short','e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7 c4 dxc4 Na3','Develop the bishop outside the chain and challenge d4.'],
['Classical','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bd2 Ngf6 O-O-O Be7','The time-tested main line. Solid and patient.'],
['Exchange','e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7 Nd2 e6 Ngf3 Bxf3 Nxf3 Bd6','Trade the bishop, play a minority attack on the queenside.'],
['Panov Attack','e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 cxd5 Nxd5 Bd3 Nc6 O-O O-O Re1 Bf6','Play against the isolated d-pawn.'],
['Two Knights','e4 c6 Nc3 d5 Nf3 Bg4 h3 Bxf3 Qxf3 Nf6 d3 e6 Be2 Nbd7 O-O Bd6','Give the bishop pair for a sound structure.'],
['Fantasy 3.f3','e4 c6 d4 d5 f3 e6 Nc3 Nf6 Bg5 Qb6 a3 c5 dxc5 Bxc5 Na4 Qa5+ Nc3 Qb6','Hit the centre with ...e6, ...Qb6 and ...c5, pressing on b2 and d4.']]},
{id:'scandi',name:'Scandinavian',side:'b',grp:'e4',eco:'B01',desc:'1...d5: take the centre immediately and dictate the game.',lines:[
['Main: 3...Qa5','e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Qe2 Bb4 O-O-O Nbd7','Solid Caro-like setup with active pieces.'],
['3...Qd6','e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 a6 Be3 Nc6 Qd2 Bf5 O-O-O O-O-O','The modern queen retreat: quick ...Nc6 and long castling.'],
['Modern 2...Nf6','e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6 c4 Nb6 Nc3 Bg7 Be3 O-O h3 Nc6','Let White build a centre, then strike with ...e5 or ...Bg4.'],
['vs 3.Nf3','e4 d5 exd5 Qxd5 Nf3 Bg4 Be2 Nc6 d4 O-O-O c3 e5','Fast development and central pressure.']]},
{id:'pirc',name:'Pirc Defence',side:'b',grp:'e4',eco:'B07–B09',desc:'...d6, ...Nf6, ...g6: let White build, then hit back.',lines:[
['Austrian Attack','e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6 O-O c5 d5 Rb8','Counter on the queenside: ...c5 and ...b5.'],
['Classical','e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O c6 a4 Nbd7 h3 e5','Hold with ...c6 and ...e5.'],
['150 Attack','e4 d6 d4 Nf6 Nc3 g6 Be3 c6 Qd2 b5 f3 Nbd7 Nh3 Bb7 Nf2 Qc7','Delay castling, expand on the queenside first.']]},
{id:'petrov',name:'Petrov Defence',side:'b',grp:'e4',eco:'C42–C43',desc:'2...Nf6: symmetrical, ultra-solid, very hard to beat.',lines:[
['Classical 5.d4','e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4 Nb4 Be2 O-O Nc3 Bf5 a3 Nxc3 bxc3 Nc6','The main line; keep the knight on e4 as long as possible.'],
['5.Nc3','e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O Nf6','Opposite castling: attack on the queenside with ...c5 and ...b5.'],
['3.d4','e4 e5 Nf3 Nf6 d4 Nxe4 Bd3 d5 Nxe5 Nd7 Nxd7 Bxd7 O-O Bd6 c4 c6 Nc3 Nxc3 bxc3 dxc4 Bxc4 O-O','Steinitz line: trade and equalise.'],
['Trap: 3...Nxe4?','e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Qe7 Qxe4 d6 d4 dxe5 dxe5 Nc6','Never take on e4 at once. If you must, know this way to regain the pawn.']]},
{id:'e5black',name:'1...e5 Repertoire',side:'b',grp:'e4',eco:'C20–C99',desc:'Classical 1...e5 vs the Italian, Ruy Lopez, Scotch, Vienna and King\'s Gambit.',lines:[
['vs Italian','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 a6 O-O d6 a4 Ba7 h3 O-O Re1 Ne7','Mirror White\'s slow build and reroute ...Ne7–g6.'],
['vs Ruy: Breyer','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 Nbd2 Bb7 Bc2 Re8','The knight retreats to d7 to support e5 and free c-pawn.'],
['vs Ruy: Berlin','e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 Nc3 Ke8 h3 h5','The Berlin Wall: hard to crack.'],
['vs Scotch','e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nb3 Bb6 a4 a6 Nc3 Nf6 Qe2 d6','Keep the bishop on the a7–g1 diagonal.'],
['vs Vienna','e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Na5 Nge2 Nxc4 dxc4 Bc5 O-O d6','Grab the bishop pair and develop.'],
['vs King\'s Gambit','e4 e5 f4 exf4 Nf3 d6 d4 g5 h4 g4 Ng1 Nf6 Nc3 Nh5 Nge2 f3 Nf4 Ng3','Fischer’s Defence: hold on to the f4 pawn. When White retreats Ng1, ...Nf6–h5 defends it, and ...f3 breaks up White’s kingside.']]},
{id:'alekhine',name:"Alekhine's Defence",side:'b',grp:'e4',eco:'B02–B05',desc:'1...Nf6: provoke the pawns forward and attack them.',lines:[
['Modern','e4 Nf6 e5 Nd5 d4 d6 Nf3 g6 Bc4 Nb6 Bb3 Bg7 Ng5 d5 O-O O-O','Fianchetto and undermine the e5 pawn.'],
['Four Pawns Attack','e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4 dxe5 fxe5 Nc6 Be3 Bf5 Nc3 e6 Nf3 Be7','White over-extends; your pieces hit d4 and e5.'],
['Exchange','e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 exd6 cxd6 Nc3 g6 Be3 Bg7 Rc1 O-O b3','A Maroczy-like structure; target d4.']]},

{id:'kid',name:"King's Indian Defence",side:'b',grp:'d4',eco:'E60–E99',desc:'Let White take the centre, then storm the kingside with ...f5.',lines:[
['Mar del Plata','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 Nd3 f5 Bd2 Nf6 f3 f4','The classic race: White on the queenside, you on the king.'],
['Sämisch','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5 Qd2 f5 O-O-O Nd7 Bd3 Ndf6','Strike with ...e5 and ...f5 against the big centre.'],
['Sämisch Qh4+ trap','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5 Qd2 Qh4+ g3 Nxg3 Qf2 Nxf1 Qxh4 Nxe3 Ke2 Nxc4','If White blocks with g3?, the knight fork wins material.'],
['Four Pawns Attack','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5 d5 e6 Be2 exd5 cxd5 Bg4 O-O Nbd7','Break with ...c5 and ...e6; pin the f3 knight.'],
['Fianchetto','d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5 e4 c6 h3 Qb6','Classical ...e5 setup with pressure on b2 and d4.'],
['Averbakh','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 c5 d5 e6 Qd2 exd5 exd5 Re8 Nf3 Bg4','Meet Bg5 with ...c5 and a Benoni structure.']]},
{id:'nimzo',name:'Nimzo-Indian',side:'b',grp:'d4',eco:'E20–E59',desc:'3...Bb4: pin, double pawns, and fight for e4. A world-class defence.',lines:[
['Rubinstein 4.e3','d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3 bxc3 dxc4 Bxc4 Qc7','Classical main line: hit the centre with ...c5 and ...e5.'],
['Classical 4.Qc2','d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6 Bg5 Bb7 f3 h6 Bh4 d5 e3 Nbd7','Fight for e4 with ...b6 and ...Bb7.'],
['Sämisch 4.a3','d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 c5 f3 d5 cxd5 Nxd5 dxc5 f5','Attack the doubled c-pawns.'],
['Leningrad 4.Bg5','d4 Nf6 c4 e6 Nc3 Bb4 Bg5 h6 Bh4 c5 d5 d6 e3 Bxc3+ bxc3 e5','Lock the centre and play against c4.']]},
{id:'qgd',name:"Queen's Gambit Declined",side:'b',grp:'d4',eco:'D30–D69',desc:'...e6 and ...d5: the most classical, trustworthy defence to 1.d4.',lines:[
['Tartakower','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5','Fianchetto the problem bishop and play ...c5.'],
['Lasker','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 Ne4 Bxe7 Qxe7 cxd5 Nxc3 bxc3 exd5 Qb3 Rd8','Trade pieces to free your position.'],
['Ragozin','d4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 cxd5 exd5 Bg5 h6 Bxf6 Qxf6 Qa4+ Nc6 e3 O-O','Nimzo-style piece play inside the QGD.'],
['5.Bf4','d4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 Bf4 O-O e3 c5 dxc5 Bxc5 a3 Nc6 Qc2 Qa5','Strike back with ...c5 immediately.'],
['vs Exchange','d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Qc2 O-O Nge2 Re8 O-O Nf8','Reroute the knight to g6 and look for kingside play.']]},
{id:'slav',name:'Slav & Semi-Slav',side:'b',grp:'d4',eco:'D10–D49',desc:'...c6 supports d5 while keeping the c8 bishop free.',lines:[
['Main Slav','d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O Nbd7 Qe2 O-O e4 Bg6','Take on c4, develop the bishop to f5, play for ...e5 or ...c5.'],
['Exchange Slav','d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 Nf3 e6 Bb5 Nd7','Symmetry; keep it active and avoid passivity.'],
['Slav vs 4.e3','d4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6 Nh4 Bg6 Nxg6 hxg6 Bd3 Nbd7 O-O Bd6','The h-file half-opens: a solid trade.'],
['Semi-Slav Meran','d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 Bb7 O-O a6 e4 c5','Gain queenside space with tempo and hit the centre with ...c5.'],
['Semi-Slav Botvinnik','d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4 e4 b5 e5 h6 Bh4 g5 Nxg5 hxg5 Bxg5 Nbd7 exf6 Bb7 g3 c5 d5 Qb6','One of the sharpest lines in chess. Learn it exactly.']]},
{id:'grunfeld',name:'Grünfeld Defence',side:'b',grp:'d4',eco:'D70–D99',desc:'...g6 and ...d5: let White take the centre, then destroy it.',lines:[
['Exchange: 7.Nf3','d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Rb1 O-O Be2 cxd4 cxd4 Qa5+ Bd2 Qxa2 O-O','The modern Rb1 line: grab a2 and survive.'],
['Exchange: 7.Bc4','d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3 O-O O-O Bg4 f3 Na5','Pressure d4 with everything.'],
['Russian System','d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4 Bg4 Be3 Nfd7','Hit the centre with ...Nb6 and ...Nc6.'],
['5.Bf4','d4 Nf6 c4 g6 Nc3 d5 Bf4 Bg7 e3 c5 dxc5 Qa5 Rc1 dxc4 Bxc4 O-O Nf3 Qxc5','Counter with ...c5 and win the pawn back.']]},
{id:'dutch',name:'Dutch Defence',side:'b',grp:'d4',eco:'A80–A99',desc:'1...f5: grab e4 and play for a kingside attack.',lines:[
['Leningrad','d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Qe8 d5 a5','KID-style: prepare ...e5 with ...Qe8.'],
['Stonewall','d4 e6 c4 f5 g3 Nf6 Bg2 d5 Nf3 c6 O-O Bd6 b3 Qe7 Ne5 O-O','A fortress on the dark squares; attack with ...Ne4 and ...Qh4.'],
['vs Staunton Gambit','d4 f5 e4 fxe4 Nc3 Nf6 Bg5 Nc6 d5 Ne5 Qd4 Nf7 Bxf6 exf6 Nxe4 f5','Keep the pawn and solve development.']]},
{id:'benoni',name:'Benoni & Benko',side:'b',grp:'d4',eco:'A56–A79',desc:'...c5 vs d4: imbalanced structures and queenside play.',lines:[
['Modern Benoni','d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O Re8 Nd2 Na6','Queenside majority vs White\'s centre; ...b5 is the goal.'],
['Benko Gambit','d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 g6 Nc3 Bxa6 e4 Bxf1 Kxf1 d6 Nf3 Bg7 g3 O-O Kg2 Nbd7','A pawn for lasting pressure on the a- and b-files.'],
['Benko Accepted: 5.b6','d4 Nf6 c4 c5 d5 b5 cxb5 a6 b6 e6 Nc3 Nxd5 Nxd5 exd5 Qxd5 Nc6','White returns the pawn; open the centre.']]},
{id:'qid',name:"Queen's Indian",side:'b',grp:'d4',eco:'E12–E19',desc:'...b6 controls e4 from afar. Solid and subtle.',lines:[
['4.g3 Ba6','d4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 c6 Bc3 d5 Ne5 Nfd7 Nxd7 Nxd7 Nd2 O-O O-O','Hit c4 with ...Ba6, then ...c6 and ...d5.'],
['Petrosian 4.a3','d4 Nf6 c4 e6 Nf3 b6 a3 Bb7 Nc3 d5 cxd5 Nxd5 Qc2 Nxc3 bxc3 Be7 e4 O-O Bd3 c5','Hit White\'s centre with ...c5.'],
['4.e3','d4 Nf6 c4 e6 Nf3 b6 e3 Bb7 Bd3 d5 O-O Bd6 Nc3 O-O b3 Nbd7','Symmetrical and solid; ...c5 or ...Ne4 later.']]},
{id:'antild4',name:'Anti-London & Systems',side:'b',grp:'d4',eco:'D02, A46',desc:'Punish the London, Colle and friends with the right setup.',lines:[
['vs London: ...c5 ...Qb6','d4 d5 Bf4 c5 e3 Nc6 Nf3 Nf6 c3 Qb6 Qb3 c4 Qc2 Bf5 Qc1 e6 Nbd2 Be7','Hit b2 and lock the queenside with ...c4.'],
['vs London: KID setup','d4 Nf6 Bf4 g6 Nf3 Bg7 e3 O-O Be2 d6 h3 c5 c3 Qb6 Qb3 Nc6','Fianchetto and challenge with ...c5 and ...Qb6.'],
['vs Colle','d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4 Qc7','Meet the e4 break: your pieces are ready.'],
['vs Torre','d4 Nf6 Nf3 e6 Bg5 c5 e3 h6 Bh4 b6 c3 Bb7 Nbd2 Be7','Ask the bishop and fianchetto on b7.']]},
{id:'vsenglish',name:'vs English & Réti',side:'b',grp:'d4',eco:'A04–A39',desc:'Reliable answers to 1.c4 and 1.Nf3.',lines:[
['1.c4 e5: vs Ng5','c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4 Bg2 O-O O-O e4 Ng5 Bxc3 bxc3 Re8 f3 e3 d3 d5','Grab space with ...e4 and hold the e3 thorn.'],
['1.c4 e5: Reversed Dragon','c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6 O-O Be7 d3 O-O a3 Be6 b4 a5','Solid Open Sicilian reversed: fight the queenside expansion.'],
['1.Nf3 d5: KIA','Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3 Nbd7 Nbd2 e5 e4 dxe4 dxe4 Bc5','Take the centre and develop actively.'],
['1.Nf3 d5 2.c4','Nf3 d5 c4 d4 e3 Nc6 exd4 Nxd4 Nxd4 Qxd4 Nc3 e5 d3 Bd6','Advance and make White prove the pawn trade.']]}
];
