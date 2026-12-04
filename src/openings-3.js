// Chess Lab — opening database, part 3: expansion courses. Also computes course ratings and line order.
// ---- expansion: more lines for existing courses ----
const MORE2={
ruy:[['Zaitsev','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Bb7 d4 Re8 Nbd2 Bf8 a4','Black piles on e4; a4 opens a second front on the queenside.',2000],
 ['Arkhangelsk','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O b5 Bb3 Bb7 Re1 Bc5 c3 d6 d4 Bb6 Bg5 h6 Bh4','Both bishops aim at the centre; pin with Bg5 and keep d4 strong.',1900],
 ['Møller','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Bc5 c3 b5 Bb3 d6 a4 Rb8 d4 Bb6','Hit the queenside with a4 before building d4.',1800],
 ['Cordel 3...Bc5','e4 e5 Nf3 Nc6 Bb5 Bc5 c3 Nf6 O-O O-O d4 Bb6 Bg5 h6 Bh4 d6 a4','c3 and d4 blunt the bishop; a4 hunts it.',1700],
 ["Bird's Defence 3...Nd4",'e4 e5 Nf3 Nc6 Bb5 Nd4 Nxd4 exd4 O-O c6 Bc4 Nf6 Re1 d6 c3','Trade knights and undermine the d4 pawn with c3.',1400]],
italian:[['Max Lange Attack','e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 O-O Bc5 e5 d5 exf6 dxc4 Re1+ Be6 Ng5 Qd5 Nc3 Qf5 Nce4 O-O-O g4 Qe5','A famous tactical main line — every move matters.',1900]],
french:[['McCutcheon','e4 e6 d4 d5 Nc3 Nf6 Bg5 Bb4 e5 h6 Bd2 Bxc3 bxc3 Ne4 Qg4 g6 Bd3 Nxd2 Kxd2 c5','Counter-pin on c3 and fight on the dark squares.',2000],
 ['Burn 4...dxe4','e4 e6 d4 d5 Nc3 Nf6 Bg5 dxe4 Nxe4 Be7 Bxf6 Bxf6 Nf3 Nd7 Qd2 O-O O-O-O','Release the centre and use the bishop pair.',1700],
 ['Fort Knox','e4 e6 d4 d5 Nc3 dxe4 Nxe4 Bd7 Nf3 Bc6 Bd3 Nd7 O-O Ngf6 Ng3 Be7','Trade the problem bishop on c6 — very solid.',1300]],
qgd:[['Cambridge Springs','d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5 Nd2 Bb4 Qc2 O-O Be2 e5','The queen on a5 pins and pressures c3 and g5.',1700]],
antisic:[['Rossolimo 3.Bb5','e4 c5 Nf3 Nc6 Bb5 g6 O-O Bg7 Re1 e5 Bxc6 dxc6 d3 Qe7 a3 Nf6 b4','Accept doubled pawns for the bishop pair and dark-square control.',1600],
 ['Wing Gambit 2.b4','e4 c5 b4 cxb4 a3 d5 exd5 Qxd5 Nf3 e5 axb4 Bxb4 c3 Be7','Take the pawn and hit back in the centre.',1400]],
e5black:[['vs Evans Gambit','e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Be7 d4 Na5 Be2 exd4 Qxd4 Nf6','Retreat to e7, hit the bishop with ...Na5 and keep the pawn.',1500]]};
for(const id in MORE2)COURSES.find(c=>c.id===id).lines.push(...MORE2[id]);

COURSES.push(
// ---------- White ----------
{id:'ponziani',name:'Ponziani Opening',side:'w',grp:'w',eco:'C44',desc:'3.c3: prepare d4 with a pawn. Rare, tricky and under-studied.',lines:[
['vs 3...Nf6 4...Nxe4','e4 e5 Nf3 Nc6 c3 Nf6 d4 Nxe4 d5 Nb8 Bd3 Nc5 Nxe5 Nxd3+ Nxd3','Kick the knight and grab the centre.',1300],
['vs 3...d5 4.Qa4','e4 e5 Nf3 Nc6 c3 d5 Qa4 f6 Bb5 Ne7 exd5 Qxd5 d4','Pin the knight and pressure e5 and the centre.',1400],
['vs 4...exd4 5.e5','e4 e5 Nf3 Nc6 c3 Nf6 d4 exd4 e5 Nd5 cxd4 d6 Bc4 Nb6 Bb5','Gain space with e5 and develop with tempo.',1300]]},
{id:'centregame',name:'Centre Game',side:'w',grp:'w',eco:'C22',desc:'2.d4 exd4 3.Qxd4: early queen, quick long castling and attack.',lines:[
['Main line 4.Qe3','e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4 Bd2 O-O O-O-O Re8 Qg3','Castle long and aim at the kingside.',1200],
['vs ...g6','e4 e5 d4 exd4 Qxd4 Nc6 Qe3 g6 Bd2 Bg7 Nc3 Nge7 O-O-O O-O','Opposite castling — push the h-pawn.',1300]]},
{id:'goring',name:'Göring Gambit',side:'w',grp:'w',eco:'C44',desc:'A Scotch with c3: give a pawn for development.',lines:[
['Accepted 4...dxc3','e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 Bb4 Bc4 d6 O-O Bxc3 bxc3 Nf6 e5','Open lines and attack while Black is undeveloped.',1400],
['Declined 4...d5','e4 e5 Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Bg4 Be2 Bb4+ Nc3 Bxf3 Bxf3 Qc4','An isolated d-pawn with active pieces.',1500]]},
{id:'grandprix',name:'Grand Prix Attack (as White)',side:'w',grp:'w',eco:'B23',desc:'Nc3 and f4 against the Sicilian: a direct kingside plan.',lines:[
['Bb5 line','e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bb5 Nd4 O-O Nxb5 Nxb5 d6 d3 a6 Nc3','Give the bishop for speed, then play f5.',1400],
['Bc4 line','e4 c5 Nc3 d6 f4 Nc6 Nf3 g6 Bc4 Bg7 O-O e6 d3 Nge7 Qe1','Queen to e1–h4 and f5 for a kingside attack.',1300]]},
{id:'rossolimo',name:'Rossolimo (as White)',side:'w',grp:'w',eco:'B30–B31',desc:'3.Bb5 vs 2...Nc6: avoid main-line theory and play for structure.',lines:[
['vs 3...g6 4.Bxc6','e4 c5 Nf3 Nc6 Bb5 g6 Bxc6 dxc6 d3 Bg7 h3 Nf6 Nc3 O-O Be3 b6 Qd2 e5','Double Black\'s pawns and play on the dark squares.',1600],
['vs 3...e6','e4 c5 Nf3 Nc6 Bb5 e6 O-O Nge7 Re1 a6 Bf1 d5 exd5 Nxd5 d4','Keep the bishop and open the centre.',1600],
['vs 3...d6','e4 c5 Nf3 Nc6 Bb5 d6 O-O Bd7 Re1 Nf6 c3 a6 Bf1 Bg4 d3','Retreat the bishop and build c3–d4.',1500]]},
{id:'kia',name:"King's Indian Attack",side:'w',grp:'w',eco:'A07–A08',desc:'Nf3, g3, Bg2, d3, Nbd2, e4: one setup with a kingside attack.',lines:[
['vs French setup','e4 e6 d3 d5 Nd2 Nf6 Ngf3 c5 g3 Nc6 Bg2 Be7 O-O O-O e5 Nd7 Re1 b5','The e5 spearhead gives you a kingside attack.',1500],
['vs Sicilian setup','e4 c5 Nf3 e6 d3 Nc6 g3 d5 Nbd2 Nf6 Bg2 Be7 O-O O-O Re1 b5 e5 Nd7','Same plan: e5, Nf1, h4 and a kingside push.',1500],
['vs ...d5 and ...Bg4','Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3 Nbd7 Nbd2 e5 e4 dxe4 dxe4','Trade in the centre and use the g2 bishop.',1400],
['vs Caro setup','e4 c6 d3 d5 Nd2 e5 Ngf3 Bd6 g3 Nf6 Bg2 O-O O-O Re8','Keep the tension, then play Re1 and b3 or d4.',1400]]},
{id:'bird',name:"Bird's Opening",side:'w',grp:'w',eco:'A02–A03',desc:'1.f4: control e5 and attack on the kingside.',lines:[
['vs 1...d5','f4 d5 Nf3 Nf6 e3 g6 b3 Bg7 Bb2 O-O Be2 c5 O-O Nc6','Fianchetto on b2 and fight for e5.',1300],
["From's Gambit",'f4 e5 fxe5 d6 exd6 Bxd6 Nf3 g5 d4 g4 Ne5 Bxe5 dxe5 Qxd1+ Kxd1 Nc6','Know this: return the pawn safely into an equal endgame.',1500],
['vs ...g6 setup','f4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O O-O d6 d3 c5 Qe1 Nc6','A reversed Leningrad Dutch: Qe1–h4 and e4.',1300]]},
{id:'larsen',name:'Nimzo-Larsen Attack',side:'w',grp:'w',eco:'A01',desc:'1.b3: a queenside fianchetto aimed at the long diagonal.',lines:[
['vs 1...e5','b3 e5 Bb2 Nc6 e3 d5 Bb5 Bd6 Nf3 Qe7 c4 Nf6','Pin the knight and pressure e5.',1400],
['vs 1...d5','b3 d5 Bb2 Nf6 e3 Bf5 Nf3 e6 Be2 h6 O-O Bd6 d3 O-O c4','Solid and flexible; c4 later.',1300],
['vs 1...e5 c4','b3 e5 Bb2 Nc6 c4 Nf6 e3 d5 cxd5 Nxd5 a3 Bd6','A reversed Sicilian with a strong b2 bishop.',1500]]},
{id:'polish',name:'Polish (Sokolsky)',side:'w',grp:'w',eco:'A00',desc:'1.b4: space on the queenside and a long-diagonal bishop.',lines:[
['vs 1...e5','b4 e5 Bb2 Bxb4 Bxe5 Nf6 c4 O-O Nf3 d5 e3','Grab e5 back and build a solid centre.',1300],
['vs 1...d5','b4 d5 Bb2 Nf6 e3 e6 a3 c5 b5 Bd6 Nf3 O-O c4','Gain space with b5 and play c4.',1300],
['vs 1...Nf6','b4 Nf6 Bb2 g6 Bxf6 exf6 c4 Bg7 Nc3 O-O','Damage the pawns and play against them.',1400]]},
{id:'stonewall',name:'Stonewall Attack',side:'w',grp:'w',eco:'D00',desc:'d4, e3, Bd3, f4: a fixed setup aiming Ne5 and a kingside attack.',lines:[
['vs ...e6 ...c5','d4 d5 e3 Nf6 Bd3 e6 Nd2 c5 c3 Nc6 f4 Bd6 Ngf3 O-O Ne5 Qc7 O-O','Knight to e5, then Rf3–h3 or g4.',1000],
['vs ...g6','d4 d5 e3 Nf6 Bd3 g6 f4 Bg7 Nf3 O-O O-O c5 c3 Nc6 Nbd2','Same setup; watch for ...Bf5 trades.',1100]]},
{id:'bdg',name:'Blackmar-Diemer Gambit',side:'w',grp:'w',eco:'D00',desc:'1.d4 2.e4: give a pawn for fast development and the f-file.',lines:[
['Teichmann 5...Bg4','d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 Bg4 h3 Bxf3 Qxf3 c6 Be3 e6 Bd3 Nbd7 O-O','Two bishops and the f-file for the pawn.',1400],
['Euwe 5...e6','d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 e6 Bg5 Be7 Bd3 c5 dxc5 Qa5','Rapid development against Black\'s quiet set-up.',1500],
['Bogoljubov 5...g6','d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 g6 Bc4 Bg7 O-O O-O Qe1 Nc6 Qh4','Queen to h4 and Bh6 to attack the king.',1500]]},
{id:'torre',name:'Torre Attack (as White)',side:'w',grp:'w',eco:'A46, A48',desc:'1.d4 2.Nf3 3.Bg5: easy development and a pin.',lines:[
['vs ...e6 ...c5','d4 Nf6 Nf3 e6 Bg5 c5 e3 h6 Bh4 b6 c3 Bb7 Nbd2 Be7 Bd3','Classic setup; e4 is the key break.',1200],
['vs King\'s Indian','d4 Nf6 Nf3 g6 Bg5 Bg7 Nbd2 O-O e3 d6 c3 Nbd7 Be2 e5 O-O','Solid; meet ...e5 calmly.',1200],
['vs ...d5 ...Ne4','d4 Nf6 Nf3 d5 Bg5 Ne4 Bh4 c5 e3 Qb6 Qc1 Nc6 c3','Defend b2 with Qc1 and keep the structure.',1400]]},
{id:'veresov',name:'Richter-Veresov',side:'w',grp:'w',eco:'D01',desc:'1.d4 2.Nc3 3.Bg5: aggressive, aiming for e4.',lines:[
['vs ...Nbd7','d4 Nf6 Nc3 d5 Bg5 Nbd7 Nf3 g6 e3 Bg7 Bd3 c5 O-O','Calm development; e4 later.',1300],
['vs ...e6','d4 Nf6 Nc3 d5 Bg5 e6 e4 dxe4 Nxe4 Be7 Bxf6 Bxf6 Nf3 O-O','French-like positions with more space.',1300]]},

// ---------- Black vs 1.e4 ----------
{id:'scheveningen',name:'Sicilian Scheveningen',side:'b',grp:'e4',eco:'B80–B89',desc:'...e6 and ...d6: a small but flexible centre.',lines:[
['Classical 6.Be2','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be2 Be7 O-O O-O f4 Nc6 Be3 a6 a4 Qc7 Kh1 Re8','Hold the centre and break with ...e5 or ...d5.',1700],
['Keres Attack 6.g4','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 g4 h6 h4 Nc6 Rg1 h5 gxh5 Nxh5 Bg5 Nf6','Slow down the g-pawn with ...h6.',2000],
['English Attack','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be3 a6 f3 b5 Qd2 Nbd7 g4 h6 O-O-O Bb7','Race: ...b5–b4 against g4–g5.',1900]]},
{id:'richter',name:'Sicilian Classical',side:'b',grp:'e4',eco:'B56–B69',desc:'5...Nc6: classical development, incl. the Richter-Rauzer.',lines:[
['Richter-Rauzer','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5 e6 Qd2 a6 O-O-O Bd7 f4 b5 Bxf6 gxf6','Bishop pair and ...b5 against White\'s long castle.',2000],
['Sozin 6.Bc4','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bc4 e6 Be3 Be7 Bb3 O-O Qe2 a6 O-O-O Qc7','Blunt the bishop with ...e6, then queenside play.',1800],
['6.Be2','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Be2 e5 Nb3 Be7 O-O O-O Be3 Be6 Bf3 a5','Boleslavsky structure: control d5.',1600]]},
{id:'kalash',name:'Sicilian Kalashnikov',side:'b',grp:'e4',eco:'B32',desc:'4...e5 5...d6: Sveshnikov ideas with less theory.',lines:[
['6.N1c3','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5 Nb5 d6 N1c3 a6 Na3 b5 Nd5 Nge7 c4 Nd4','Active knights and queenside space.',1800],
['6.c4','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5 Nb5 d6 c4 Be7 N1c3 a6 Na3 f5','Hit the centre with ...f5.',1700]]},
{id:'sic4n',name:'Sicilian Four Knights',side:'b',grp:'e4',eco:'B45',desc:'...e6 with fast ...Nf6 and ...Nc6: active and direct.',lines:[
['6.Ndb5 Bb4','e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Ndb5 Bb4 a3 Bxc3+ Nxc3 d5 exd5 exd5 Bd3 O-O O-O','Free piece play with an isolated d-pawn.',1600],
['6.Nxc6','e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Nxc6 bxc6 e5 Nd5 Ne4 Qc7 f4 Qb6 c4 Bb4+','Hit e5 and the dark squares.',1700]]},
{id:'latvian',name:'Latvian Gambit',side:'b',grp:'e4',eco:'C40',desc:'2...f5!? A risky counter-gambit for surprise value.',lines:[
['3.Nxe5 Qf6','e4 e5 Nf3 f5 Nxe5 Qf6 d4 d6 Nc4 fxe4 Nc3 Qg6 f3 exf3 Qxf3 Nc6','Open the f-file and develop fast.',1500],
['3.Nc3','e4 e5 Nf3 f5 Nc3 fxe4 Nxe4 d5 Ng3 e4 Ne5 Nf6 d3','Grab space with ...e4 and ...d5.',1300]]},
{id:'elephant',name:'Elephant Gambit',side:'b',grp:'e4',eco:'C40',desc:'2...d5!? Strike at the centre immediately.',lines:[
['3.exd5 e4','e4 e5 Nf3 d5 exd5 e4 Qe2 Nf6 d3 Be7 dxe4 O-O','A pawn for development and open lines.',1300],
['3.Nxe5 Bd6','e4 e5 Nf3 d5 Nxe5 Bd6 d4 dxe4 Bc4 Bxe5 dxe5 Qxd1+ Kxd1 Nc6 Nc3 Bf5','Win the pawn back: ...Bxe5 and ...Qxd1+ lead to a level endgame with easy development for Black.',1400]]},
{id:'stafford',name:'Stafford Gambit',side:'b',grp:'e4',eco:'C42',desc:'A trap-filled Petrov gambit: 3...Nc6!?',lines:[
['Trap: 5.e5 Ne4 6.d3?','e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 e5 Ne4 d3 Bc5 dxe4 Bxf2+ Ke2 Bg4+ Kxf2 Qxd1','If White takes the knight, the queen falls.',900],
['vs 5.d3','e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Be2 h5 O-O Ng4','Pile up on h2 and f2 with ...h5 and ...Ng4.',1100],
['vs 5.Nc3','e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 Nc3 Bc5 Bc4 Ng4 O-O Qh4 h3 Nxf2 Bxf7+ Kf8 Qh5 Nxe4+','Keep the attack going — White must be precise.',1200]]},
{id:'owen',name:"Owen's Defence",side:'b',grp:'e4',eco:'B00',desc:'1...b6: fianchetto and pressure e4 from afar.',lines:[
['vs Bd3','e4 b6 d4 Bb7 Bd3 e6 Nf3 c5 c3 Nf6 Qe2 Be7 O-O Nc6','Hit e4 and d4 with pieces and ...c5.',1300],
['vs Nc3','e4 b6 d4 Bb7 Nc3 e6 Nf3 Bb4 Bd3 Nf6 Qe2 d5 exd5 Qxd5','Pin on c3 and attack the centre.',1400]]},
{id:'nimzodef',name:'Nimzowitsch Defence',side:'b',grp:'e4',eco:'B00',desc:'1...Nc6: provocative and flexible.',lines:[
['2.Nf3 d6','e4 Nc6 Nf3 d6 d4 Nf6 Nc3 Bg4 Be3 e6 h3 Bh5 Bd3 d5 e5 Nd7 g4 Bg6 Bxg6 hxg6','Pin, then strike in the centre.',1400],
['2.d4 d5 3.e5','e4 Nc6 d4 d5 e5 Bf5 c3 e6 Nf3 f6 Bd3 Bxd3 Qxd3','A French structure with the good bishop out.',1500]]},
{id:'hippo',name:'Hippopotamus',side:'b',grp:'e4',eco:'B00',desc:'A compact system: pawns on the 6th rank, double fianchetto.',lines:[
['Standard setup','e4 g6 d4 Bg7 Nc3 d6 Nf3 e6 Be2 Ne7 O-O b6 Be3 Bb7 Qd2 Nd7 a4 a6','Wait and break with ...c5, ...e5 or ...f5.',1300]]},

// ---------- Black vs 1.d4 & flank ----------
{id:'tarrasch',name:'Tarrasch Defence',side:'b',grp:'d4',eco:'D32–D42',desc:'...c5 vs the QGD: an isolated d-pawn for free piece play.',lines:[
['Main line 6.g3','d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7 O-O O-O Bg5 cxd4 Nxd4 h6 Be3 Re8','Active pieces compensate for the isolated pawn.',1800],
['Semi-Tarrasch 6.e4','d4 d5 c4 e6 Nc3 Nf6 Nf3 c5 cxd5 Nxd5 e4 Nxc3 bxc3 cxd4 cxd4 Bb4+ Bd2 Bxd2+ Qxd2 O-O Bc4 Nc6 O-O b6','Trade pieces and attack White\'s centre.',1900],
['Semi-Tarrasch 6.e3','d4 d5 c4 e6 Nc3 Nf6 Nf3 c5 cxd5 Nxd5 e3 Nc6 Bd3 Be7 O-O O-O a3 cxd4 exd4 Bf6','Play against White\'s isolated d-pawn.',1700]]},
{id:'oldindian',name:'Old Indian Defence',side:'b',grp:'d4',eco:'A53–A55',desc:'...d6 and ...e5: a solid King\'s Indian without the fianchetto.',lines:[
['Main line','d4 Nf6 c4 d6 Nc3 e5 Nf3 Nbd7 e4 c6 Be2 Be7 O-O O-O','Hold e5 and expand later.',1400],
['...Bf5 line','d4 Nf6 c4 d6 Nc3 Bf5 f3 e5 e4 Be6 d5 Bd7','Develop the bishop before ...e5.',1500]]},
{id:'hedgehog',name:'Hedgehog',side:'b',grp:'d4',eco:'A30',desc:'Pawns on a6, b6, d6, e6: spiky, solid, waiting to strike.',lines:[
['vs English','c4 c5 Nf3 Nf6 g3 b6 Bg2 Bb7 O-O e6 Nc3 Be7 d4 cxd4 Qxd4 d6 Rd1 a6 b3 Nbd7','Prepare ...b5 or ...d5 breaks.',1900]]},
{id:'czechbenoni',name:'Czech Benoni',side:'b',grp:'d4',eco:'A56',desc:'...c5 and ...e5: lock the centre and manoeuvre.',lines:[
['Main line','d4 Nf6 c4 c5 d5 e5 Nc3 d6 e4 Be7 Nf3 O-O Be2 Nbd7 O-O Ne8','Prepare ...f5 with the knight on e8.',1500]]},
{id:'classdutch',name:'Classical Dutch',side:'b',grp:'d4',eco:'A90–A99',desc:'...f5, ...e6, ...d6: a flexible kingside attacking setup.',lines:[
['Ilyin-Genevsky','d4 f5 c4 Nf6 g3 e6 Bg2 Be7 Nf3 O-O O-O d6 Nc3 Qe8 Re1 Qg6 e4 fxe4','Queen to g6 or h5 and attack the king.',1700]]},
{id:'chigdef',name:'Chigorin Defence',side:'b',grp:'d4',eco:'D07',desc:'2...Nc6 vs the Queen\'s Gambit: pieces over pawns.',lines:[
['3.Nf3 Bg4','d4 d5 c4 Nc6 Nf3 Bg4 cxd5 Bxf3 gxf3 Qxd5 e3 e5 Nc3 Bb4 Bd2 Bxc3 bxc3 Qd6','Pressure d4 and play against the weak pawns.',1600],
['3.Nc3 dxc4','d4 d5 c4 Nc6 Nc3 dxc4 Nf3 Nf6 e4 Bg4 Be3 e6 Bxc4 Bb4','Hit the centre with pins.',1700]]},
{id:'albinb',name:'Albin Countergambit',side:'b',grp:'d4',eco:'D08–D09',desc:'2...e5!? A sharp counter-gambit with a cramping d4 pawn.',lines:[
['Main 4.Nf3','d4 d5 c4 e5 dxe5 d4 Nf3 Nc6 g3 Be6 Nbd2 Qd7 Bg2 O-O-O O-O Bh3','Long castle and attack the kingside.',1600],
['Lasker Trap','d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+ Rxg1 Bg4+','Under-promote to a knight with check.',1300]]},
{id:'englund',name:'Englund Gambit',side:'b',grp:'d4',eco:'A40',desc:'1...e5!? A tricky gambit against 1.d4.',lines:[
['Main line','d4 e5 dxe5 Nc6 Nf3 Qe7 Qd5 f6 exf6 Nxf6 Qb3 d5','Fast development for the pawn.',1300],
['Trap line','d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#','Know the famous back-rank mate.',800]]},
{id:'vstromp',name:'vs Trompowsky',side:'b',grp:'d4',eco:'A45',desc:'Good answers to 1.d4 Nf6 2.Bg5.',lines:[
['2...Ne4','d4 Nf6 Bg5 Ne4 Bf4 c5 f3 Qa5+ c3 Nf6 d5 Qb6 Bc1 e6 e4 exd5 exd5 d6','Hit b2 and the centre.',1500],
['2...e6','d4 Nf6 Bg5 e6 e4 h6 Bxf6 Qxf6 Nc3 d6 Qd2 g5','Bishop pair and a kingside space grab.',1400]]},
{id:'vsflank',name:'vs Bird, Larsen, Polish & Grob',side:'b',grp:'d4',eco:'A00–A03',desc:'Reliable replies to the offbeat first moves.',lines:[
["vs Bird: From's Gambit",'f4 e5 fxe5 d6 exd6 Bxd6 Nf3 g5 d4 g4 Ne5 Bxe5 dxe5 Qxd1+ Kxd1 Nc6','A pawn for activity; the endgame is comfortable.',1300],
['vs Bird: ...d5 ...g6','f4 d5 Nf3 g6 e3 Bg7 d4 Nf6 Bd3 O-O O-O c5 c3 Nc6','Fianchetto and hit d4 with ...c5.',1300],
['vs Larsen 1.b3','b3 e5 Bb2 Nc6 e3 d5 Bb5 Bd6 Nf3 Qe7 c4 Nf6','Build a big centre; ...Bd6 protects e5.',1300],
['vs Polish 1.b4','b4 e5 Bb2 Bxb4 Bxe5 Nf6 c4 O-O Nf3 Nc6 Bb2 d5','Take the pawn and develop with tempo.',1300],
['vs Grob 1.g4','g4 d5 h3 e5 Bg2 c6 d3 Be6 Nf3 Bd6','Take the centre; the g4 pawn is a target.',1100]]}
);
for(const c of COURSES){c.elo=Math.round(c.lines.reduce((s,l)=>s+l[3],0)/c.lines.length/50)*50;c.ord=c.lines.map((l,i)=>i).sort((a,b)=>c.lines[a][3]-c.lines[b][3])}
