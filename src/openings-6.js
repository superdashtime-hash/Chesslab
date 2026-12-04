// Chess Lab — opening database, part 6: closing repertoire gaps found by tools/fill-gaps.mjs.
// (1) White courses against Black defences that had no White answer. Their lines are the main lines of the matching
//     Black courses (same theory), chosen so that White follows one consistent system.
// (2) GAP_LINES (data/opening-gaps.js): answers to popular opponent replies that no course covered, generated from
//     1.5M club games (what players actually play) and checked with Stockfish — merged here as "when they deviate" lines.
{const pick=(id,i,name,idea)=>{const l=COURSES.find(c=>c.id===id).lines[i];return[name||l[0],l[1],idea,l[3]]};
COURSES.push(
{id:'vsscandi',name:'Anti-Scandinavian (as White)',side:'w',grp:'w',eco:'B01',desc:'Meet 1...d5 with 2.exd5 and 3.Nc3: gain time on the queen and develop with a comfortable space edge.',lines:[
 pick('scandi',0,'Main: 3...Qa5','Develop with tempo against the queen: Nc3, d4, Nf3 and Bc4, then Bd2 and castling with a pleasant space edge.'),
 pick('scandi',1,'3...Qd6','Gain time with Be3 and Qd2, then castle long; the d6 queen can become a target for Nb5 or Bf4.'),
 pick('scandi',2,'2...Nf6','Take the centre back: d4 and Nf3, then c4 kicks the knight, followed by Nc3, Be3 and h3 for a big space advantage.')]},
{id:'vspetrov',name:'Anti-Petrov (as White)',side:'w',grp:'w',eco:'C42–C43',desc:'Against 2...Nf6, take on e5 and keep a small, lasting edge in the Classical lines — and know how to punish 3...Nxe4?.',lines:[
 pick('petrov',0,'Classical 5.d4','Take on e5, drive the knight back, then d4, Bd3, castling and c4 to pressure Black’s centre — a small but lasting edge.'),
 pick('petrov',3,'If 3...Nxe4?','Copying with 3...Nxe4? is a mistake: 4.Qe2! pins along the e-file, Black has to find ...Qe7 just to get the piece back, and White keeps the initiative.')]},
{id:'vskid',name:'vs King’s Indian & Grünfeld (as White)',side:'w',grp:'w',eco:'D70–E99',desc:'Against ...g6, take the whole centre with Nc3 and e4: the Classical King’s Indian and the Grünfeld Exchange.',lines:[
 pick('kid',0,'Classical: Mar del Plata','Build the centre with Nc3, e4, Nf3 and Be2, close it with d5, then race on the queenside with c5 while Black storms the kingside.'),
 pick('grunfeld',0,'Grünfeld Exchange: 7.Nf3','Against ...d5, take the centre with cxd5 and e4. In the Rb1 line White gives up the a2 pawn for fast development and a big centre.')]});
// (2) merge the generated gap answers as deviation lines (flag 's', ply where they leave the main lines, main move there)
for(const id in (typeof GAP_LINES==='object'?GAP_LINES:{})){const c=COURSES.find(x=>x.id===id);if(!c)continue;
  const mains=c.lines.filter(l=>!l[4]).map(l=>l[1].trim().split(/\s+/)),have=new Set(c.lines.map(l=>l[1].trim()));
  for(const[name,moves,idea,elo]of GAP_LINES[id]){if(have.has(moves.trim()))continue;const t=moves.trim().split(/\s+/);let dev=0,main='';
    for(const m of mains){let k=0;while(k<t.length&&k<m.length&&t[k]===m[k])k++;if(k>dev){dev=k;main=m[k]||''}}
    c.lines.push([name,moves,idea,elo,'s',dev,main])}}
for(const c of COURSES){const main=c.lines.filter(l=>!l[4]);c.elo=Math.round(main.reduce((s,l)=>s+l[3],0)/main.length/50)*50;
  const idx=c.lines.map((l,i)=>i);c.ord=idx.filter(i=>!c.lines[i][4]).sort((a,b)=>c.lines[a][3]-c.lines[b][3]).concat(idx.filter(i=>c.lines[i][4]).sort((a,b)=>c.lines[a][3]-c.lines[b][3]))}}
