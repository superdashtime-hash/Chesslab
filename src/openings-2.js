// Chess Lab — opening database, part 2: difficulty ratings + more courses.
// ---- difficulty ratings (suggested Elo) for the original lines, in order ----
const ELO={italian:[1000,1100,1500,1400,1200,800],ruy:[1600,1900,2000,1800,1800,1300],scotch:[1500,1400,1700,1200],vienna:[1300,1100,1900,1200],
kingsgambit:[1700,1700,1500,1300,1400],danish:[1300,1000,1100],smithmorra:[1300,1500,1100,1300],qg:[1400,1500,1200,1600,1300,1500],catalan:[1800,1900,1800],
london:[900,900,1100,1400],english:[1600,1700,1700,1800],reti:[1500,1700,1600],tromp:[1400,1400,1300],najdorf:[2000,2200,1900,2000,2100],dragon:[2100,2000,1600,1800],
accdragon:[1800,1600,1500],svesh:[2100,2000,1800],antisic:[1400,1500,1300,1300,1400],french:[2100,1200,1600,1700,1000,1400],caro:[1400,1300,1100,1500,1100,1500],
scandi:[1000,1200,1500,1100],pirc:[1800,1500,1600],petrov:[1800,1500,1600,900],e5black:[1100,1800,1700,1300,1200,1500],alekhine:[1500,1800,1500],
kid:[2000,1800,1100,1800,1700,1900],nimzo:[1800,1900,1800,1900],qgd:[1600,1500,1800,1700,1400],slav:[1600,1200,1300,1800,2300],grunfeld:[2200,2000,2000,1900],
dutch:[1700,1500,1600],benoni:[2000,1800,1700],qid:[1800,1700,1500],antild4:[1200,1300,1200,1300],vsenglish:[1700,1600,1400,1500]};
for(const c of COURSES)c.lines.forEach((l,i)=>l[3]=ELO[c.id][i]);

// ---- extra lines for existing courses ----
const MORE={
italian:[['Hungarian Defence','e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 d5 Nb8 Bd3 Nf6 c4 O-O h3','Black plays passively; grab space with d4–d5 and c4.',1000],
 ['Two Knights: Traxler','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7+ Ke7 Bb3 Rf8 O-O d6 c3 Qe8','Black counter-sacrifices. Take the pawn calmly and castle.',1700]],
ruy:[['Schliemann Gambit','e4 e5 Nf3 Nc6 Bb5 f5 Nc3 fxe4 Nxe4 d5 Nxe5 dxe4 Nxc6 Qg5 Qe2 Nf6 f4 Qxf4 Nxa7+','Sharp! Know the forcing sequence to come out on top.',2000],
 ['Steinitz Deferred','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 c3 Bd7 d4 Nf6 O-O Be7 Re1 O-O Nbd2','Black holds e5 with ...d6; build the ideal centre.',1500]],
london:[['vs Dutch','d4 f5 Bf4 Nf6 e3 e6 Nf3 b6 h3 Bb7 Nbd2 Be7 Bd3 O-O O-O','Same setup; Bd3 and a later c4 or e4 break.',1000],
 ['vs ...Bf5','d4 d5 Bf4 Nf6 e3 Bf5 c4 e6 Nc3 Bb4 Qb3 Nc6 c5 O-O','Punish the mirror set-up with c4 and Qb3.',1200]],
caro:[['Advance: Bayonet 4.g4','e4 c6 d4 d5 e5 Bf5 g4 Bd7 h4 c5 c3 Nc6 Nf3 Bxg4 dxc5 e6 Be3 Nge7','Hold your nerve: hit the centre with ...c5 and ...Nc6, and when White plays Nf3, grab the loose g4 pawn with ...Bxg4.',1700]],
scandi:[['Icelandic Gambit','e4 d5 exd5 Nf6 c4 e6 dxe6 Bxe6 Nf3 Nc6 d4 Bb4+ Bd2 Qe7 Be2 Bxc4 Nc3 O-O-O O-O Bxc3','A gambit for rapid development: Black wins the pawn back on c4 and castles long with active pieces.',1400]],
kid:[['Petrosian 7.d5','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 d5 a5 Bg5 h6 Bh4 Na6 Nd2 Qe8','Unpin with ...Qe8 and prepare ...Nh7 and ...f5.',1900]],
nimzo:[['Kasparov 4.Nf3','d4 Nf6 c4 e6 Nc3 Bb4 Nf3 c5 g3 cxd4 Nxd4 O-O Bg2 d5 cxd5 Nxd5 Qb3 Qa5','Strike with ...c5 and ...d5 before White coordinates.',1900]],
qgd:[['Elephant trap','d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8','If White grabs d5, the Bb4+ trick wins a piece.',1000]],
french:[['Winawer: 7.Nf3','e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Nf3 Qa5 Bd2 Nbc6 Be2 c4 O-O Bd7','Lock with ...c4 and use the light squares.',1800]],
grunfeld:[['Fianchetto','d4 Nf6 c4 g6 g3 d5 cxd5 Nxd5 Bg2 Bg7 Nf3 O-O O-O Nb6 Nc3 Nc6 e3 Re8','Pressure d4 with ...Nc6 and break with ...e5.',1900]]};
for(const id in MORE)COURSES.find(c=>c.id===id).lines.push(...MORE[id]);

// ---- new courses ----
COURSES.push(
{id:'fourknights',name:'Four Knights Game',side:'w',grp:'w',eco:'C46–C49',desc:'Develop every knight first. A calm, principled start to 1.e4.',lines:[
['Scotch Four Knights','e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O O-O Bg5 c6','Pin the f6 knight and play against the hanging c- and d-pawns.',1100],
['Spanish Four Knights','e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5 Bxc3 bxc3 Qe7 Re1 Nd8 d4 Ne6','The classic symmetrical fight. Learn the Metger unpin idea.',1200],
['vs Rubinstein 4...Nd4','e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Nd4 Nxd4 exd4 e5 dxc3 exf6 Qxf6 dxc3 Qe5+ Qe2 Qxe2+ Bxe2','The safe way: trade into a level endgame with no risk.',1300],
['Glek System','e4 e5 Nf3 Nc6 Nc3 Nf6 g3 Bc5 Bg2 d6 d3 a6 O-O O-O h3','Fianchetto and prepare f4 or Nh4–f5.',1100]]},
{id:'bishops',name:"Bishop's Opening",side:'w',grp:'w',eco:'C23–C24',desc:'2.Bc4 straight away: flexible, aims at f7, dodges the Petrov.',lines:[
['vs 2...Nf6 3.d3','e4 e5 Bc4 Nf6 d3 c6 Nf3 d5 Bb3 Bd6 Nc3 dxe4 Ng5 O-O Ncxe4 Nxe4 Nxe4 Bf5','Keep the bishop on b3 and play around Black\'s centre.',1100],
['vs 2...Nc6','e4 e5 Bc4 Nc6 Nf3 Nf6 d3 Bc5 c3 d6 O-O O-O Bb3 a6 Nbd2 Ba7 h3','Transposes to a Giuoco Pianissimo you already know.',1000],
['Urusov Gambit','e4 e5 Bc4 Nf6 d4 exd4 Nf3 Nxe4 Qxd4 Nf6 Bg5 Be7 Nc3 c6 O-O-O d5 Rhe1','A pawn for a huge lead in development and open lines.',1300]]},
{id:'colle',name:'Colle System',side:'w',grp:'w',eco:'D05',desc:'d4, Nf3, e3, Bd3: an easy setup aiming at the kingside.',lines:[
['Colle-Zukertort','d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 b3 Nc6 O-O Bd6 Bb2 O-O Nbd2 b6 Ne5 Bb7 a3','Two bishops aim at Black\'s king; Ne5 and f4 follow.',1100],
['Colle-Koltanowski','d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4 Qc7 Qe2','Prepare and play e4 to open lines for the d3 bishop.',1000],
['vs King\'s Indian','d4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O O-O d6 b3 Nbd7 Bb2 e5','Zukertort style vs the fianchetto: solid and simple.',1100]]},
{id:'opensic',name:'Open Sicilian (as White)',side:'w',grp:'w',eco:'B30–B99',desc:'Meet 1...c5 head-on with 2.Nf3 and 3.d4. Maximum fight.',lines:[
['vs Najdorf: English Attack','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5 g5','Castle long and storm with f3, g4, g5.',1900],
['vs Dragon: Yugoslav','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5 h4 h5 Bg5','Trade the Dragon bishop and open the h-file.',2000],
['vs Sveshnikov','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Nd5 Be7 Bxf6 Bxf6 c3 O-O Nc2','Clamp d5 with knights and play against ...f5.',1900],
['vs Taimanov','e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6 O-O-O Bb4 f3 Ne5 Nb3 b5','The English Attack set-up works here too.',1700],
['vs Kan','e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Bc5 Nb3 Ba7 O-O Nc6 Qg4 Nf6 Qg3','Hit g7 early; Black\'s dark squares are thin.',1600]]},
{id:'alapin',name:'Alapin Sicilian (as White)',side:'w',grp:'w',eco:'B22',desc:'2.c3 prepares d4 with a pawn. Low theory, clear plans.',lines:[
['vs 2...Nf6','e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7','Kick the knight and use the space from e5.',1300],
['vs 2...d5','e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O cxd4 cxd4 Be7 Nc3 Qd6','Accept an isolated d-pawn for free piece play.',1400],
['vs 2...e6','e4 c5 c3 e6 d4 d5 e5 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5','An Advance French structure; you know the plans.',1300],
['vs 2...Nc6','e4 c5 c3 Nc6 d4 d5 exd5 Qxd5 Nf3 Bg4 Be2 cxd4 cxd4 e6 Nc3 Qa5','Develop fast and gain time on Black\'s queen.',1400]]},
{id:'advance',name:'Advance vs French & Caro',side:'w',grp:'w',eco:'C02, B12',desc:'Push e5 and gain space against both solid ...d5 defences.',lines:[
['French: main line','e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 Rb1 Bd7 h4','Hold d4, then grab kingside space with h4.',1500],
['French: Milner-Barry','e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O Nxd4 Nxd4 Qxd4 Nc3','Give d4 for a lead in development and Nb5 threats.',1800],
['Caro: Short System','e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7 c4 dxc4 Na3','Quiet development and a c4 break.',1400],
['Caro: vs 3...c5','e4 c6 d4 d5 e5 c5 dxc5 e6 Be3 Nd7 Bb5 Qc7 Nf3','Grab the pawn and pin with Bb5.',1500]]},
{id:'taimanov',name:'Sicilian Taimanov & Kan',side:'b',grp:'e4',eco:'B41–B49',desc:'...e6 Sicilians: flexible, less theory than the Najdorf.',lines:[
['Taimanov: English Attack','e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6 O-O-O Bb4 f3 Ne5 Nb3 b5','Pin on c3 and race with ...b5.',1700],
['Taimanov: 6.Be2','e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be2 a6 O-O Nf6 Be3 Bb4 Na4 Be7','Calm development; ...d6 and ...b5 later.',1600],
['Kan: 5.Bd3','e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Bc5 Nb3 Ba7 O-O Nc6 Qg4 Nf6 Qg3','Active bishop on a7 eyes f2.',1500],
['Kan: Maroczy 5.c4','e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 c4 Nf6 Nc3 Bb4 Bd3 Nc6 Nxc6 dxc6 e5 Qa5','Pressure c3 and e5 against the bind.',1700]]},
{id:'philidor',name:'Philidor Defence',side:'b',grp:'e4',eco:'C41',desc:'2...d6: a sturdy, low-theory defence of e5.',lines:[
['Hanham setup','e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7 O-O O-O Re1 c6 a4 b6','Hold e5 with pieces, then ...b6 and ...Bb7.',1300],
['Exchange 3...exd4','e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Be2 O-O O-O Re8 f4 Bf8','Give up the centre for quick activity on the e-file.',1200],
['vs 4.dxe5','e4 e5 Nf3 d6 d4 Nf6 dxe5 Nxe4 Qd5 Nc5 Bg5 Qd7 exd6 Bxd6 Nc3 O-O','Know this tricky line; your pieces come out fast.',1500]]},
{id:'modern',name:'Modern Defence',side:'b',grp:'e4',eco:'B06',desc:'1...g6: a flexible hypermodern system without an early ...Nf6.',lines:[
['vs 150 Attack','e4 g6 d4 Bg7 Nc3 d6 Be3 a6 Qd2 b5 f3 Nd7 h4 h5','Expand on the queenside before castling.',1600],
['Gurgenidze set-up','e4 g6 d4 Bg7 Nc3 c6 Nf3 d5 h3 dxe4 Nxe4 Nd7 Bd3 Ngf6','A solid Caro-Kann flavour with a g7 bishop.',1500],
['vs c4 Averbakh','e4 g6 d4 Bg7 c4 d6 Nc3 e5 Nge2 Nc6 Be3 Nh6 f3 f5','Hit the centre with ...e5 and ...f5.',1800]]},
{id:'qga',name:"Queen's Gambit Accepted",side:'b',grp:'d4',eco:'D20–D29',desc:'Take on c4, give the pawn back, and develop freely.',lines:[
['Classical 3.Nf3','d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6 a4 Nc6 Qe2 cxd4 Rd1 Be7 exd4 O-O Nc3','Free development and pressure on White\'s isolated pawn.',1600],
['3.e4 Nf6','d4 d5 c4 dxc4 e4 Nf6 e5 Nd5 Bxc4 Nb6 Bb3 Nc6 Ne2 Bf5','Attack the centre with pieces.',1500],
['3.e3 e5','d4 d5 c4 dxc4 e3 e5 Bxc4 exd4 exd4 Nf6 Nf3 Be7 O-O O-O','Liquidate the centre and play against the isolani.',1300]]},
{id:'bogo',name:'Bogo-Indian',side:'b',grp:'d4',eco:'E11',desc:'3...Bb4+ when White avoids the Nimzo. Solid and easy to play.',lines:[
['4.Bd2 Qe7','d4 Nf6 c4 e6 Nf3 Bb4+ Bd2 Qe7 g3 Nc6 Bg2 Bxd2+ Nbxd2 d6 O-O O-O e4 e5 d5 Nb8','Trade bishops and set up dark-square pawns.',1600],
['4.Nbd2','d4 Nf6 c4 e6 Nf3 Bb4+ Nbd2 d5 a3 Be7 e3 O-O Bd3 c5 dxc5 Bxc5 O-O Nc6','A QGD-like structure with comfy development.',1500],
['4.Bd2 a5','d4 Nf6 c4 e6 Nf3 Bb4+ Bd2 a5 g3 d5 Qc2 Nc6 Bg2 dxc4 Qxc4 Qd5','Keep the bishop with ...a5 and hit c4.',1700]]},
{id:'budapest',name:'Budapest Gambit',side:'b',grp:'d4',eco:'A51–A52',desc:'2...e5!? A surprise gambit with quick piece play.',lines:[
['4.Bf4','d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 e3 Ngxe5 Nxe5 Nxe5 Be2 O-O O-O','Regain the pawn on e5 and use your active pieces.',1400],
['4.Nf3','d4 Nf6 c4 e5 dxe5 Ng4 Nf3 Bc5 e3 Nc6 Be2 Ngxe5 Nxe5 Nxe5 O-O O-O','Bishop to c5 and the pawn comes back.',1300],
['Kieninger trap','d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 Ngxe5 axb4 Nd3#','If White takes the bishop, ...Nd3 is smothered mate.',900]]},
{id:'trapsw',name:'Traps & Tricks (White)',side:'w',grp:'tr',eco:'Mixed',desc:'Famous traps to win quickly — and to recognise when they\'re played against you.',lines:[
["Scholar's Mate",'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#','The classic four-move mate on f7. Only works if Black ignores the threat.',600],
["Legal's Mate",'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#','Sacrifice the queen to mate with three minor pieces.',800],
['Caro-Kann smothered mate','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#','The e7 pawn is pinned, so Nd6 is mate.',900],
['Monticelli trap','d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Bb4+ Bd2 Bxd2+ Qxd2 O-O Nc3 Ne4 Qc2 Nxc3 Ng5','Double attack on h7 and b7 wins material.',1300]]},
{id:'trapsb',name:'Traps & Tricks (Black)',side:'b',grp:'tr',eco:'Mixed',desc:'Sneaky lines that punish natural-looking White moves.',lines:[
['Blackburne Shilling Gambit','e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#','If White grabs e5, the queen and knight mate.',700],
['Englund Gambit trap','d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#','Greedy play by White ends in a back-rank mate.',800],
['Siberian Trap','e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3 Nd4 Nxd4 Qh2#','Vs the Smith-Morra: ...Ng4 and ...Nd4 set up mate on h2.',1100],
['Lasker Trap (Albin)','d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+ Ke1 Qh4+ Kd2 Nc6 Bc3 Bg4','Under-promote to a knight with check — a famous gem.',1300]]}
);
for(const c of COURSES){c.elo=Math.round(c.lines.reduce((s,l)=>s+l[3],0)/c.lines.length/50)*50;c.ord=c.lines.map((l,i)=>i).sort((a,b)=>c.lines[a][3]-c.lines[b][3])}
