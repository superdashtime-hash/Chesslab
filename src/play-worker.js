// Chess Lab — built-in engine for the Play tab (runs in a Web Worker with rules.js/openings loaded before it).
// Alpha-beta with iterative deepening, transposition table, killer/history ordering, quiescence,
// and a piece-square-table evaluation. Weaker levels add noise and occasional random moves.
const PV2={P:100,N:320,B:330,R:500,Q:900,K:0};
// Piece-square tables (index 0 = a8, from White's point of view); black uses the mirrored square.
const T={
P:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
N:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
B:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
R:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
Q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
K:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
KE:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
const MATE2=100000;
function evalPos(P){let s=0,mat=0,bishops=[0,0];
  for(const p of P.b)if(p&&p.toUpperCase()!=='P'&&p.toUpperCase()!=='K')mat+=PV2[p.toUpperCase()];
  const endgame=mat<=2600;
  for(let i=0;i<64;i++){const p=P.b[i];if(!p)continue;const u=p.toUpperCase(),w=p<'a',idx=w?i:i^56;
    let v=PV2[u]+(u==='K'?(endgame?T.KE:T.K)[idx]:T[u][idx]);
    if(u==='B')bishops[w?0:1]++;
    s+=w?v:-v}
  if(bishops[0]>=2)s+=30;if(bishops[1]>=2)s-=30;
  // pawn structure: doubled and isolated pawns
  for(const[pc,sg]of[['P',1],['p',-1]]){const files=Array(8).fill(0);for(let i=0;i<64;i++)if(P.b[i]===pc)files[i&7]++;
    for(let f=0;f<8;f++){if(files[f]>1)s-=sg*12*(files[f]-1);if(files[f]&&!files[f-1]&&!files[f+1])s-=sg*10*files[f]}}
  return P.t==='w'?s:-s}
const key=P=>P.b.map(p=>p||'.').join('')+P.t+P.c+P.ep;
let TT=new Map(),killers=[],hist={},nodes=0,deadline=0,stop=false;
const mvv2=m=>(m.cap?PV2[m.cap.toUpperCase()]*10-PV2[m.p]/10+10000:0)+(m.promo?9000:0);
function order(L,ply,ttm){const k=killers[ply]||[];
  for(const m of L){m.o=mvv2(m);if(ttm&&m.from===ttm.from&&m.to===ttm.to&&m.promo===ttm.promo)m.o=1e6;else if(!m.cap&&k.some(x=>x&&x.from===m.from&&x.to===m.to))m.o=5000;else if(!m.cap)m.o+=(hist[m.from*64+m.to]||0)}
  return L.sort((a,b)=>b.o-a.o)}
function qsearch(P,a,b,ply,qd){if((++nodes&1023)===0&&Date.now()>deadline)stop=true;
  const chk=inCheck(P,P.t);if(!chk){const st=evalPos(P);if(st>=b)return st;if(st>a)a=st;if(qd>8)return st}
  const L=chk?legal(P):gen(P).filter(m=>(m.cap||m.promo)&&!inCheck(make(P,m),P.t));
  if(chk&&!L.length)return -MATE2+ply;
  for(const m of order(L,ply)){const v=-qsearch(make(P,m),-b,-a,ply+1,qd+1);if(stop)return a;if(v>=b)return v;if(v>a)a=v}return a}
function search(P,d,a,b,ply){if(d<=0)return qsearch(P,a,b,ply,0);
  if((++nodes&1023)===0&&Date.now()>deadline)stop=true;if(stop)return 0;
  const k=key(P),e=TT.get(k);if(e&&e.d>=d&&ply>0){if(e.f===0)return e.v;if(e.f===1&&e.v>=b)return e.v;if(e.f===2&&e.v<=a)return e.v}
  const L=legal(P);if(!L.length)return inCheck(P,P.t)?-MATE2+ply:0;
  const ext=inCheck(P,P.t)?1:0,a0=a;let best=-1e9,bm=null;
  for(const m of order(L,ply,e&&e.m)){const v=-search(make(P,m),d-1+ext,-b,-a,ply+1);if(stop)return 0;
    if(v>best){best=v;bm=m}if(v>a)a=v;
    if(a>=b){if(!m.cap){(killers[ply]=killers[ply]||[]).unshift(m);killers[ply].length=2;hist[m.from*64+m.to]=(hist[m.from*64+m.to]||0)+d*d}break}}
  if(TT.size>400000)TT.clear();
  TT.set(k,{d,v:best,f:best<=a0?2:best>=b?1:0,m:bm});return best}
function think(P,maxDepth,ms){TT.clear();killers=[];hist={};nodes=0;stop=false;deadline=Date.now()+ms;
  let L=legal(P),best=L[0],bestV=0;
  for(let d=1;d<=maxDepth;d++){let a=-1e9,cur=null,curV=-1e9;
    const ord=order(L,0,best);
    for(const m of ord){const v=-search(make(P,m),d-1,-1e9,-a,1);if(stop)break;if(v>curV){curV=v;cur=m}if(v>a)a=v}
    if(stop&&d>1)break;if(cur){best=cur;bestV=curV}if(Math.abs(bestV)>MATE2-100)break;if(Date.now()>deadline)break}
  return{m:best,v:bestV}}
// Rating → playing style, measured in games against Stockfish 10 levels whose ratings were calibrated on real players'
// moves (tools/calibrate-bots.mjs). The app uses these up to 600, and as the fallback for every level when Stockfish
// can't load. [rating, chance of a random move, search depth, ±noise in centipawns] or [rating, 't', depth, think ms].
const LV=[[100,.28,2,100],[200,.22,2,100],[300,.16,2,100],[400,.11,2,90],[500,.09,2,90],[600,.05,2,80],[700,.035,2,60],
  [800,.025,2,45],[900,.01,2,30],[1000,0,2,15],[1100,0,3,90],[1250,0,3,50],[1400,0,3,0],[1500,'t',4,500],[1600,'t',7,1500]];
// course practice ("Play it vs a bot"): prefer that course's lines, deeper, at any strength; else the whole book
function bookMove(sans,P,elo,course){if(course){if(sans.length>=24)return null;const m=bookFrom(COURSES.filter(c=>c.id===course),sans,P);return m||bookMove(sans,P,elo)}
  if(elo<500||sans.length>=16)return null;return bookFrom(COURSES,sans,P)}
function bookFrom(pool,sans,P){const opts=[];
  for(const c of pool)for(const l of c.lines){const t=l[1].trim().split(/\s+/);if(t.length<=sans.length)continue;
    if(sans.every((x,i)=>t[i]===x))opts.push({san:t[sans.length],w:l[4]?1:3})}
  if(!opts.length)return null;let r=Math.random()*opts.reduce((s,o)=>s+o.w,0);for(const o of opts){r-=o.w;if(r<=0)return parseSan(P,o.san)}return null}
function choose(P,elo,sans,course){const L=legal(P);if(L.length===1)return L[0];
  const bk=bookMove(sans,P,elo,course);if(bk)return bk;
  const lv=LV.reduce((p,x)=>Math.abs(x[0]-elo)<Math.abs(p[0]-elo)?x:p);
  return lv[1]==='t'?think(P,lv[2],lv[3]).m:noisy(P,L,lv[1],lv[2],lv[3])}
// a weak move choice: a random move with probability p, else the best of a depth-limited search with ±noise centipawns
function noisy(P,L,p,depth,noise){if(Math.random()<p)return L[Math.floor(Math.random()*L.length)];
  deadline=Date.now()+4000;stop=false;TT.clear();let best=null,bs=-1e9;
  // a move only matters if its score + its noise beats the best so far, so search each with that as the lower bound
  for(const m of L){const r=(Math.random()*2-1)*noise,a=bs-r,v=-search(make(P,m),depth-1,-1e9,a>-1e8?-a:1e9,1);if(v>a&&v+r>bs){bs=v+r;best=m}}
  return best||L[0]}
onmessage=e=>{const{P,elo,sans,hint,bookOnly,analyse,ms,course}=e.data;
  if(analyse){const r=think(P,9,ms||450);postMessage({from:r.m.from,to:r.m.to,promo:r.m.promo||null,v:r.v});return}
  const m=bookOnly?bookMove(sans||[],P,1000,course):hint?think(P,6,1200).m:choose(P,elo,sans||[],course);
  postMessage(m?{from:m.from,to:m.to,promo:m.promo||null}:{none:true})};
