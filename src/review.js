// Chess Lab — Game Review (after a game in the Play tab, or from the recent-games list).
// Every position is evaluated (Stockfish when it's loaded, otherwise the built-in engine), then each move gets
// a win-chance drop, a classification and an accuracy score using Lichess's published formulas. A second, deeper
// pass re-checks the positions around every move that may have been an error, so verdicts and best moves are firmer.
// The summary lists takeaways, accuracy by phase and your biggest mistakes, which you can retry on the board.
const RV={on:false,ev:[],ev0:[],best:[],pv:[],cls:[],drop:[],drop0:[],acc:{},ph:{},n:0,done:false,gid:null,deep:null,retry:null};
const QMS=350,DMS=1200,DCUT=5; // think time per position: first pass, deep re-check; re-check moves losing ≥ DCUT% (first pass)
const WP=cp=>50+50*(2/(1+Math.exp(-0.00368208*cp))-1);              // win % for the side the eval is for
const MACC=d=>Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*d)-3.1669)); // move accuracy from win% drop
const CLS={brilliant:['Brilliant','!!','#1baca6'],best:['Best','★','#5c9d33'],excellent:['Excellent','!','#7bae4a'],good:['Good','✓','#93b55f'],tricky:['Tricky','!?','#9a5bd6'],
  book:['Book','B','#a88865'],inaccuracy:['Inaccuracy','?!','#e6b220'],mistake:['Mistake','?','#e8832a'],miss:['Miss','✕','#d8584e'],blunder:['Blunder','??','#c93430']};
// "Played like ~rating": calibrated on 26,155 player-games from rated Lichess rapid and classical games
// (tools/calibrate-elo.mjs). Measure: average win chance lost per move in competitive positions (|eval| < 4 pawns,
// book moves excluded). Table: for each rating band, that measure's 25th / 50th / 75th percentile.
// The estimate is the rating whose typical game matches yours; the range is the ratings for which your game is
// in the middle half. Ratings are Lichess (Glicko-2) ratings.
// Game review's quick analysis (Stockfish 10, 0.35 s a position) measures larger losses than Lichess's deep server
// evaluations, so its value is first mapped onto Lichess's scale (APP_FIX, fitted on 286 player-games from 160 real
// rated games run through this review). Checked on those games: one game is a rough guide (typical error ~450
// points); the average of 3 / 8 reviewed games is closer (~300 / ~230 points).
const ELO_CAL=[[650,6.08,8.05,11.11],[750,5.7,8,10.48],[850,5.45,7.69,10.32],[950,4.85,6.65,9.1],[1050,4.25,6.15,8.32],[1150,4.1,5.75,7.76],[1250,3.95,5.53,7.44],[1350,3.55,5.01,6.79],[1450,3.49,4.97,6.64],[1550,3.23,4.63,6.22],[1650,3.02,4.29,5.67],[1750,2.88,4.13,5.48],[1850,2.67,3.87,5.15],[1950,2.57,3.64,4.88],[2050,2.27,3.35,4.61],[2150,2.06,3.15,4.26],[2250,1.75,2.78,4.07],[2350,1.47,2.41,3.56],[2450,1.28,2.34,3.56]];
const APP_FIX=x=>Math.max(0,Math.exp(-1.471+1.4*Math.log(x+0.3))-0.3);
function eloFrom(x){const T=ELO_CAL,n=T.length;
  const inv=k=>{if(x>=T[0][k])return T[0][0]-50;if(x<=T[n-1][k])return T[n-1][0]+50;
    for(let i=0;i<n-1;i++)if(x<=T[i][k]&&x>=T[i+1][k])return T[i][0]+(T[i][k]-x)/(T[i][k]-T[i+1][k])*(T[i+1][0]-T[i][0])};
  const r50=v=>Math.round(v/50)*50;return{est:r50(inv(2)),lo:r50(inv(1)),hi:r50(inv(3)),below:x>=T[0][2],above:x<=T[n-1][2]}}
const CORDER=['brilliant','best','excellent','good','tricky','book','inaccuracy','mistake','miss','blunder'];
const capV=v=>Math.max(-2000,Math.min(2000,v));
function fmtEv(cp){if(Math.abs(cp)>=9000){const n=Math.max(1,Math.round((10000-Math.abs(cp))/2));return (cp>0?'':'-')+'M'+n}return (cp>0?'+':'')+(cp/100).toFixed(1)}
// one engine evaluation: {v: centipawns for White, m: best move, pv: Stockfish's line (UCI)}
function evalPos(P,cb,ms){ms=ms||QMS;const L=legal(P);
  if(!L.length){cb({v:inCheck(P,P.t)?(P.t==='w'?-10000:10000):0,m:null,pv:[]});return}
  const fromSide=(v,m,pv)=>cb({v:P.t==='w'?v:-v,m,pv:pv||[]});
  if(PL.sfState==='ready'){let last=null,bound=0,pv=[];const guard=setTimeout(()=>{PL.sf.onmessage=sfHandler;builtin()},ms+6000);
    PL.sf.onmessage=e=>{const s=String(e.data);const mc=s.match(/score (cp|mate) (-?\d+)/);
      if(mc){const v=mc[1]==='cp'?+mc[2]:(+mc[2]>0?10000-+mc[2]*2:-10000-+mc[2]*2);if(/ (lower|upper)bound/.test(s))bound=v;else{last=v;const p=s.match(/ pv (.+)$/);if(p)pv=p[1].trim().split(' ')}}
      if(s.startsWith('bestmove')){clearTimeout(guard);PL.sf.onmessage=sfHandler;const u=s.split(' ')[1];fromSide(Math.max(-10000,Math.min(10000,last??bound)),L.find(x=>uci(x)===u)||null,pv)}};
    PL.sf.postMessage('setoption name Skill Level value 20');PL.sf.postMessage('position fen '+toFen(P)+' 0 1');PL.sf.postMessage('go movetime '+ms);return}
  builtin();
  function builtin(){const w=worker();w.onmessage=e=>{const d=e.data;const v=Math.abs(d.v)>90000?(d.v>0?10000-(100000-d.v):-10000+(100000+d.v)):d.v;
      fromSide(Math.max(-10000,Math.min(10000,v)),L.find(x=>x.from===d.from&&x.to===d.to&&(x.promo||null)===d.promo)||null,[])};
    w.postMessage({analyse:true,P,ms:Math.max(450,ms)})}}
let sfHandler=null;
function startReview(){if(PL.sf)sfHandler=PL.sf.onmessage;RV.on=true;RV.done=false;RV.ev=[];RV.ev0=[];RV.best=[];RV.pv=[];RV.cls=[];RV.drop=[];RV.drop0=[];RV.acc={};RV.ph={};RV.perf={};RV.deep=null;RV.retry=null;RV.trap={};RV.tp=null;RV.gid=S.L;RV.n=S.L.pos.length;
  RV.book=bookPlies();S.mode='explore';S.done=true;S.view=Math.min(1,S.L.mv.length);$('bwrap').classList.add('rev');ui();exCoach();
  let i=0;const step=()=>{if(!RV.on||RV.gid!==S.L)return;if(i>=RV.n){deepPass();return}
    evalPos(S.L.pos[i],r=>{if(!RV.on||RV.gid!==S.L)return;RV.ev[i]=RV.ev0[i]=r.v;RV.best[i]=r.m;RV.pv[i]=r.pv;i++;classify();reviewPanel();evBar();if(i%4===0||i===RV.n)exCoach();setTimeout(step,0)})};
  if(useSF(3000)&&PL.sfState==='idle')sfInit();
  const wait=Date.now();const go0=()=>{if(PL.sfState==='loading'&&Date.now()-wait<6000)return setTimeout(go0,150);if(PL.sf)sfHandler=PL.sf.onmessage;step()};go0()}
// second pass: every move that may be an inaccuracy or worse (or a brilliancy) gets the positions before and after it
// re-analysed for longer — a quick look often over- or under-states a loss, or picks a different best move
function deepPass(){classify();const want=new Set();
  S.L.mv.forEach((x,i)=>{if(i<RV.book||RV.drop[i]===undefined)return;if(RV.drop[i]>=DCUT||RV.cls[i]==='brilliant'){want.add(i);want.add(i+1)}});
  const list=[...want].filter(i=>i<RV.n&&legal(S.L.pos[i]).length).sort((a,b)=>a-b);
  if(PL.sfState!=='ready'||!list.length){trapScan();return}
  RV.deep={n:list.length,k:0};reviewPanel();
  const step=()=>{if(!RV.on||RV.gid!==S.L)return;if(RV.deep.k>=list.length){trapScan();return}const i=list[RV.deep.k];
    evalPos(S.L.pos[i],r=>{if(!RV.on||RV.gid!==S.L)return;RV.ev[i]=r.v;RV.best[i]=r.m;RV.pv[i]=r.pv;RV.deep.k++;classify();reviewPanel();evBar();if(RV.deep.k%3===0)exCoach();setTimeout(step,0)},DMS)};
  step()}
// "Tricky" (like Chess.com's): a Good move or an Inaccuracy that sets a trap. The opponent's natural-looking reply —
// grabbing the material on offer — loses badly, so only an accurate answer holds. Not counted when the game is
// already decided. Stockfish checks up to two tempting captures (ones that look like they win material) after each
// candidate move.
const TRAP_LOSS=15,PV1={P:1,N:3,B:3,R:5,Q:9,K:0};
// a capture that looks like it simply wins material: the piece is left undefended, or it's worth more than the capturer
const looksFree=(P,m,owner)=>(PV1[m.cap.toUpperCase()]||0)>(PV1[m.p.toUpperCase()]||0)||!attacked(make(P,m).b,m.to,owner);
function trapScan(){classify();const jobs=[];
  S.L.mv.forEach((x,i)=>{const c=RV.cls[i];if(i<RV.book||i+1>=RV.n||(c!=='good'&&c!=='inaccuracy'))return;
    const P1=S.L.pos[i+1],sg=S.L.pos[i].t==='w'?1:-1,w=WP(sg*RV.ev[i+1]),b=RV.best[i+1];if(w>85||w<15)return;
    legal(P1).filter(m=>m.cap&&!(b&&m.from===b.from&&m.to===b.to)&&looksFree(P1,m,S.L.pos[i].t)).map(m=>{const Q=make(P1,m);return{m,s:(PV1[m.cap.toUpperCase()]||0)+(inCheck(Q,Q.t)?.5:0)}})
      .sort((a,b)=>b.s-a.s).slice(0,2).forEach(o=>jobs.push([i,o.m]))});
  if(PL.sfState!=='ready'||!jobs.length){finishReview();return}
  RV.tp={n:jobs.length,k:0};reviewPanel();
  const step=()=>{if(!RV.on||RV.gid!==S.L)return;if(RV.tp.k>=jobs.length){RV.tp=null;finishReview();return}const[i,m]=jobs[RV.tp.k];
    evalPos(make(S.L.pos[i+1],m),r=>{if(!RV.on||RV.gid!==S.L)return;const sg=S.L.pos[i].t==='w'?1:-1,loss=WP(-sg*RV.ev[i+1])-WP(-sg*r.v);
      if(loss>=TRAP_LOSS&&r.m&&(!RV.trap[i]||loss>RV.trap[i].loss))RV.trap[i]={m,loss,ref:r.m};RV.tp.k++;reviewPanel();setTimeout(step,0)})};
  step()}
function finishReview(){RV.done=true;classify();perfRecord();ui();exCoach()}
function stopReview(){RV.on=false;document.body.classList.remove('rving');RV.retry=null;$('bwrap').classList.remove('rev');$('evbar').classList.add('hide');$('rvbadge').classList.add('hide');$('review').classList.add('hide')}
function bookPlies(){const sans=S.L.mv.map(x=>x.san);let n=0;
  for(const c of COURSES)for(const l of c.lines){const t=l[1].trim().split(/\s+/);let k=0;while(k<t.length&&k<sans.length&&t[k]===sans[k])k++;if(k>n)n=k}
  return Math.min(n,20)}
// game phase of the position before ply i: endgame once little material is left, opening for the first 10 moves
const PMAT={N:3,B:3,R:5,Q:9};
function phaseOf(i){const m=S.L.pos[i].b.reduce((t,p)=>t+(p?PMAT[p.toUpperCase()]||0:0),0);return m<=26?'e':i<20?'o':'m'}
const accOf=a=>a.length?Math.round((a.reduce((p,x)=>p+x,0)/a.length+a.length/a.reduce((p,x)=>p+1/Math.max(x,1),0))/2*10)/10:null;
function classify(){const mv=S.L.mv;
  for(let i=0;i<mv.length;i++){if(RV.ev[i]===undefined||RV.ev[i+1]===undefined)continue;
    const sg=S.L.pos[i].t==='w'?1:-1,before=WP(sg*RV.ev[i]),after=WP(sg*RV.ev[i+1]),drop=Math.max(0,before-after);RV.drop[i]=drop;
    if(RV.ev0[i+1]!==undefined)RV.drop0[i]=Math.max(0,WP(sg*RV.ev0[i])-WP(sg*RV.ev0[i+1]));
    const b=RV.best[i],isBest=b&&b.from===mv[i].m.from&&b.to===mv[i].m.to;
    let c;
    if(i<RV.book)c='book';
    else if(isBest||drop<=.6){const sac=/sacrifice/.test(explain(S.L.pos[i],mv[i].m,mv[i-1])||'');c=sac&&before<90&&drop<=2?'brilliant':'best'}
    else if(drop<=2.5)c='excellent';else if(drop<=5)c='good';else if(drop<=10)c='inaccuracy';else if(drop<=20)c='mistake';else c='blunder';
    if((c==='mistake'||c==='inaccuracy'||c==='blunder')&&i>0&&RV.drop[i-1]>=10&&drop<20&&after<70)c='miss';
    if(RV.trap&&RV.trap[i]&&(c==='good'||c==='inaccuracy'))c='tricky';
    RV.cls[i]=c}
  for(const s of['w','b']){const a=[],ph={o:[],m:[],e:[]};mv.forEach((x,i)=>{if(S.L.pos[i].t===s&&RV.drop[i]!==undefined){const v=RV.cls[i]==='book'?100:MACC(RV.drop[i]);a.push(v);ph[phaseOf(i)].push(v)}});
    // Lichess-style blend of the arithmetic and harmonic means
    RV.acc[s]=accOf(a);RV.ph[s]={o:ph.o.length>=3?accOf(ph.o):null,m:ph.m.length>=3?accOf(ph.m):null,e:ph.e.length>=3?accOf(ph.e):null};
    // "played like": win chance lost in competitive positions, outside the opening book. It uses the first-pass
    // evaluations only, because that's what the calibration (APP_FIX) was fitted on.
    const d=[];mv.forEach((x,i)=>{if(S.L.pos[i].t===s&&i>=RV.book&&RV.drop0[i]!==undefined&&Math.abs(RV.ev0[i])<400)d.push(RV.drop0[i])});
    const x=d.length?APP_FIX(d.reduce((p,x)=>p+x,0)/d.length):0;
    RV.perf=RV.perf||{};RV.perf[s]=PL.sfState!=='ready'?{n:d.length,noSF:true}:d.length>=8?Object.assign({n:d.length,x},eloFrom(x)):{n:d.length}}}
// Remember each reviewed game's measure (your side) so several games can be averaged — much more reliable than one.
function perfRecord(){const p=RV.perf&&RV.perf[PL.user];if(!p||p.x===undefined)return;const sans=S.L.mv.map(x=>x.san).join(' ');
  const g=[...store.play.games].reverse().find(x=>x.sans===sans&&x.col===PL.user);if(g){g.wpl=Math.round(p.x*1000)/1000;g.wn=p.n;save()}}
function strengthEstimate(){const gs=store.play.games.filter(x=>typeof x.wpl==='number').slice(-20);if(gs.length<3)return null;
  const m=gs.reduce((s,x)=>s+x.wpl*x.wn,0)/gs.reduce((s,x)=>s+x.wn,0),e=eloFrom(m),k=Math.pow(gs.length,-0.32),r50=v=>Math.round(v/50)*50;
  return{n:gs.length,est:e.est,lo:r50(e.est-(e.est-e.lo)*k),hi:r50(e.est+(e.hi-e.est)*k),below:e.below,above:e.above}}
const perfShort=p=>!p||p.est===undefined?'':p.below?'under '+(ELO_CAL[0][0]):p.above?(ELO_CAL[ELO_CAL.length-1][0])+'+':'~'+p.est;
function perfHtml(s){const p=RV.perf&&RV.perf[s];if(!RV.done||!p)return'';
  if(p.noSF)return'<span class="rvelo">Rating estimate needs Stockfish</span>';
  if(p.est===undefined)return'<span class="rvelo">Too few moves to estimate a rating</span>';
  return`<span class="rvelo" title="Estimated from this game only, calibrated on 26,000 rated Lichess games. One game is a small sample.">Played like <b>${perfShort(p)}</b><i>likely ${p.lo}–${p.hi}</i></span>`}
function evBar(){const el=$('evbar');if(!RV.on){el.classList.add('hide');return}el.classList.remove('hide');
  const v=RV.ev[S.view];const w=v===undefined?50:Math.abs(v)>=9000?(v>0?100:0):WP(capV(v));
  el.querySelector('i').style.height=(flip()?w:100-w)+'%';el.classList.toggle('fl',flip());
  el.querySelector('span').textContent=v===undefined?'…':fmtEv(v);el.querySelector('span').className=(v||0)>=0?'wv':'bv'}
function reviewPanel(){const el=$('review');document.body.classList.toggle('rving',RV.on);if(!RV.on){el.classList.add('hide');return}el.classList.remove('hide');
  const me=PL.user,op=me==='w'?'b':'w',mv=S.L.mv,bName=oppName();
  const cnt=s=>{const o={};mv.forEach((x,i)=>{if(S.L.pos[i].t===s&&RV.cls[i])o[RV.cls[i]]=(o[RV.cls[i]]||0)+1});return o};
  const cm=cnt(me),co=cnt(op),prog=Math.min(RV.ev0.length,RV.n),dp=RV.deep;
  const status=RV.done?(PL.sfState==='ready'?'Stockfish 10 · double-checked':'Built-in engine'):RV.tp?`Looking for tricky moves ${RV.tp.k}/${RV.tp.n}…`:dp?`Double-checking key moves ${dp.k}/${dp.n}…`:`Analysing ${prog}/${RV.n}…`;
  let h=`<div class="rvhead"><h3>Game Review</h3><span>${status}</span></div>`;
  if(!RV.done)h+=`<div class="bar"><s style="width:${RV.tp?(RV.tp.k/Math.max(1,RV.tp.n)*100):dp?(dp.k/Math.max(1,dp.n)*100):(prog/RV.n*100)}%"></s></div>`;
  h+=`<div class="rvacc"><div><small>You</small><b>${RV.acc[me]??'–'}</b><small>accuracy</small>${perfHtml(me)}</div><div><small>${PL.opp?esc(PL.opp):bName+' '+PL.elo}</small><b>${RV.acc[op]??'–'}</b><small>accuracy</small>${perfHtml(op)}</div></div>`;
  if(RV.done)h+=summaryHtml();
  if(RV.done&&RV.perf&&RV.perf[me]&&RV.perf[me].est!==undefined){const st=strengthEstimate();
    h+=`<p class="rvnote">“Played like” is a rough one-game guide (Lichess scale)${st?`; last ${st.n} games: <b>${perfShort(st)}</b> (${st.lo}–${st.hi})`:''}.</p>`}
  h+=`<svg id="rgraph" viewBox="0 0 400 90" preserveAspectRatio="none" role="img" aria-label="Evaluation graph"></svg>`;
  h+='<div class="rvt">'+CORDER.map(k=>`<div><b>${cm[k]||0}</b><span><span class="rvi" style="background:${CLS[k][2]}">${CLS[k][1]}</span>${CLS[k][0]}</span><b>${co[k]||0}</b></div>`).join('')+'</div>';
  h+='<div class="rvmoves">'+mv.map((x,i)=>{const c=RV.cls[i];return `${i%2===0?`<span class="rn">${i/2+1}.</span>`:''}<button data-rv="${i+1}" class="${S.view===i+1?'cur':''}">${c?`<span class="rvi" style="background:${CLS[c][2]}">${CLS[c][1]}</span>`:''}${x.san}</button>`}).join('')+'</div>';
  el.innerHTML=h;graph()}
const BAD=['inaccuracy','mistake','miss','blunder'];
// your errors, worst first (by win chance lost)
function myErrors(){return S.L.mv.map((x,i)=>i).filter(i=>S.L.pos[i].t===PL.user&&BAD.includes(RV.cls[i])).sort((a,b)=>RV.drop[b]-RV.drop[a])}
// the opponent's best answer to move i (what made it a mistake), as a capture/threat
const replyTo=i=>RV.best[i+1]&&S.L.pos[i+1]?RV.best[i+1]:null;
function takeaways(){const me=PL.user,mv=S.L.mv,out=[],errs=myErrors(),big=errs.filter(i=>RV.drop[i]>=10);
  const hung=big.filter(i=>{const r=replyTo(i);return r&&r.cap&&PMAT[r.cap.toUpperCase()]}).length;
  const missed=mv.filter((x,i)=>S.L.pos[i].t===me&&RV.cls[i]==='miss').length;
  if(!big.length&&!missed)out.push(errs.length?'No mistakes or blunders. Well played.':'A clean game: no errors at all.');
  if(hung)out.push(`Left material hanging ${hung}×: before each move, ask “what can they take?”`);
  if(missed)out.push(`Missed ${missed} chance${missed>1?'s':''} to punish a mistake: when they slip, look at checks, captures and threats.`);
  // a winning position that slipped away
  let peak=-1,pk=0;mv.forEach((x,i)=>{if(RV.ev[i+1]===undefined)return;const w=WP((me==='w'?1:-1)*RV.ev[i+1]);if(w>peak&&i>=RV.book){peak=w;pk=i}});
  const r=PL.over&&PL.over.r;if(peak>=85&&r!==1)out.push(`Winning after ${num(pk)}${mv[pk].san} (${fmtEv(me==='w'?RV.ev[pk+1]:-RV.ev[pk+1])}) but not converted: when ahead, trade pieces and cut counterplay.`);
  const ph=RV.ph[me]||{},nm={o:'opening',m:'middlegame',e:'endgame'},have=Object.keys(nm).filter(k=>ph[k]!=null);
  if(have.length>=2){const lo=have.reduce((a,k)=>ph[k]<ph[a]?k:a),hi=have.reduce((a,k)=>ph[k]>ph[a]?k:a);if(ph[hi]-ph[lo]>=8)out.push(`Weakest phase: the ${nm[lo]}.`)}
  const tk=mv.map((x,i)=>i).filter(i=>S.L.pos[i].t===me&&RV.cls[i]==='tricky'),fell=tk.filter(i=>{const t=RV.trap[i],n=mv[i+1];return t&&n&&n.m.from===t.m.from&&n.m.to===t.m.to}).length;
  if(tk.length)out.push(`Tricky play: ${tk.length} move${tk.length>1?'s':''} set a trap${fell?` — ${fell} worked`:''}.`);
  return out.slice(0,3)}
function summaryHtml(){const me=PL.user,ph=RV.ph[me]||{},errs=myErrors().slice(0,3);
  const pb=[['o','Opening'],['m','Middlegame'],['e','Endgame']].filter(([k])=>ph[k]!=null);
  let h='<div class="rvsum">'+(pb.length?'<div class="rvph">'+pb.map(([k,t])=>`<span>${t} <b>${ph[k]}</b></span>`).join('')+'</div>':'')+'<ul>'+takeaways().map(t=>`<li>${t}</li>`).join('')+'</ul>';
  if(errs.length){h+='<div class="rvmk">'+errs.map(i=>{const c=RV.cls[i],b=RV.best[i];
      return `<div><button class="lnk" data-rv="${i+1}"><span class="rvi" style="background:${CLS[c][2]}">${CLS[c][1]}</span>${num(i)}${S.L.mv[i].san}</button><span>−${Math.round(RV.drop[i])}%${b?` · ${esc(toSan(S.L.pos[i],b))}`:''}</span><button class="btn" data-retry="${i}">Retry</button></div>`}).join('')+'</div>'}
  return h+'</div>'}
function graph(){const s=$('rgraph');if(!s)return;const n=S.L.pos.length,W=400,H=90,X=i=>n>1?i/(n-1)*W:0,Y=v=>H-(v===undefined?50:Math.abs(v)>=9000?(v>0?100:0):WP(capV(v)))/100*H;
  let d=`M0 ${H} `;for(let i=0;i<n;i++)if(RV.ev[i]!==undefined)d+=`L${X(i).toFixed(1)} ${Y(RV.ev[i]).toFixed(1)} `;
  const last=RV.ev.length-1;d+=`L${X(Math.max(0,last)).toFixed(1)} ${H} Z`;
  let dots='';RV.cls.forEach((c,i)=>{if(['blunder','mistake','miss','brilliant','tricky'].includes(c))dots+=`<circle cx="${X(i+1)}" cy="${Y(RV.ev[i+1])}" r="3.2" fill="${CLS[c][2]}" stroke="#fff" stroke-width="1"/>`});
  s.innerHTML=`<rect width="${W}" height="${H}" fill="#3a3d45"/><path d="${d}" fill="#f2f2ef"/><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="#888" stroke-width=".6" stroke-dasharray="3 3"/>`+
    `<line x1="${X(S.view)}" x2="${X(S.view)}" y1="0" y2="${H}" stroke="#ff5a3c" stroke-width="1.6"/>`+dots}
$('review').addEventListener('click',e=>{const b=e.target.closest('[data-rv]');if(b){go(+b.dataset.rv);return}
  const g=e.target.closest('#rgraph');if(g){const r=g.getBoundingClientRect(),n=S.L.pos.length;go(Math.round((e.clientX-r.left)/r.width*(n-1)))}});
// Stockfish's line from ply i, in SAN with move numbers (up to n plies)
function pvText(i,n){const pv=RV.pv[i];if(!pv||!pv.length)return'';let P=S.L.pos[i];const out=[];
  for(let k=0;k<Math.min(n,pv.length);k++){const m=legal(P).find(x=>uci(x)===pv[k]);if(!m)break;out.push((k===0||(i+k)%2===0?num(i+k):'')+toSan(P,m));P=make(P,m)}return out.join(' ')}
function reviewCoach(){if(RV.retry)return;const v=S.view;evBar();badgeAndArrow();reviewPanel();
  if(v===0){const pm=RV.perf&&RV.perf[PL.user],pl=pm&&pm.est!==undefined?` Estimated playing strength: ${perfShort(pm)} (likely ${pm.lo}–${pm.hi}).`:'';coach('Game Review',RV.done?`Accuracy — you: ${RV.acc[PL.user]}%, ${oppName()}: ${RV.acc[PL.user==='w'?'b':'w']}%.${pl} Read the takeaways below, step through the moves, or retry your biggest mistakes. “Key moment” jumps to the big swings.`:'Analysing the game… you can already step through the moves.');return}
  const i=v-1,m=S.L.mv[i],c=RV.cls[i],mine=S.L.pos[i].t===PL.user,who=mine?'You':oppName(),b=RV.best[i],P=S.L.pos[i];
  if(!c){coach(`${num(i)}${m.san}`,'Analysing this move…');return}
  const evTxt=RV.ev[v]!==undefined?` Evaluation: ${fmtEv(RV.ev[v])}.`:'';
  const head=c==='book'?`${num(i)}${m.san} is a book move`:c==='best'?`${num(i)}${m.san} is the best move`:`${num(i)}${m.san} is ${['a','e','i','o','u'].includes(CLS[c][0][0].toLowerCase())?'an':'a'} ${CLS[c][0].toLowerCase()}${c==='tricky'?' move':''}`;
  let why=lc(explain(P,m.m,S.L.mv[i-1]));if(BAD.includes(c))why=why.replace(/offers the (\w+) as a sacrifice/,'hangs the $1');
  let body=`${who} played it: ${why}`;
  if(c==='book'&&PL.bookName)body+=` (${PL.bookName})`;
  if(RV.drop[i]!==undefined&&!['best','book','brilliant','excellent'].includes(c))body+=` It cost about ${Math.round(RV.drop[i])}% winning chances.`;
  // what was wrong with it: the opponent's best answer, and whether they found it
  const r=replyTo(i);if(r&&['mistake','blunder','miss'].includes(c)||(r&&c==='inaccuracy'&&r.cap)){const Q=S.L.pos[i+1],nx=S.L.mv[i+1],them=mine?oppName():'you';
    const found=nx&&nx.m.from===r.from&&nx.m.to===r.to;
    body+=` The problem: ${them} can answer ${num(i+1)}${toSan(Q,r)} — ${lc(explain(Q,r,m))}${found?(mine?' — and did.':' — and you did.'):nx?(mine?' Luckily they played '+nx.san+' instead.':' You played '+nx.san+' instead.'):''}`}
  const tr=c==='tricky'&&RV.trap[i];if(tr){const Q=S.L.pos[i+1],Q2=make(Q,tr.m),nx=S.L.mv[i+1],fell=nx&&nx.m.from===tr.m.from&&nx.m.to===tr.m.to;
    body+=` It isn’t the engine’s top choice, but it sets a trap: the natural ${num(i+1)}${toSan(Q,tr.m)} loses to ${toSan(Q2,tr.ref)} — ${lc(explain(Q2,tr.ref,{m:tr.m}))}${fell?(mine?' And they fell for it!':' And you fell for it.'):nx?(mine?` They found ${nx.san} instead.`:` You found ${nx.san} instead — well spotted.`):''}`}
  if(c==='miss'&&S.L.mv[i-1])body+=` ${mine?'Your opponent':'You'} had just erred with ${S.L.mv[i-1].san} — this was the moment to punish it.`;
  if(b&&!['best','book','brilliant'].includes(c)&&!(b.from===m.m.from&&b.to===m.m.to)){const line=pvText(i,5);body+=` Best was ${toSan(P,b)}: ${lc(explain(P,b,S.L.mv[i-1]))}${line.includes(' ')?` Best line: ${line}.`:''}`}
  if(mine&&BAD.includes(c)&&RV.done)body+=' Tap “Retry” to find a better move yourself.';
  coach(head,body+evTxt,c==='best'||c==='brilliant'||c==='excellent')}
function badgeAndArrow(){const el=$('rvbadge'),v=S.view;if(!RV.on||v===0||!RV.cls[v-1]){el.classList.add('hide');return}
  const i=v-1,c=RV.cls[i],m=S.L.mv[i].m,[x,y]=xy(m.to);el.classList.remove('hide');el.style.left=((x-.5)/8*100)+'%';el.style.top=((y-.5)/8*100)+'%';
  el.innerHTML=`<span style="background:${CLS[c][2]}">${CLS[c][1]}</span>`;
  annSync();const b=RV.best[i];if(b&&!['best','book','brilliant'].includes(c)&&!(b.from===m.from&&b.to===m.to)){ANN.arrows.set(b.from+'-'+b.to,'g');annDraw()}
  const tr=c==='tricky'&&RV.trap[i];if(tr){ANN.arrows.set(tr.m.from+'-'+tr.m.to,'r');annDraw()}}
function nextKey(dir){const n=S.L.mv.length;for(let k=S.view+dir;k>=1&&k<=n;k+=dir){const c=RV.cls[k-1];if(['blunder','mistake','miss','brilliant','tricky'].includes(c)){go(k);return}}}
exCoach=(f=>function(){if(S.kind==='play'&&RV.on)return reviewCoach();f()})(exCoach);
whyPanel=(f=>function(){if(S.kind==='play'&&RV.on){$('why').classList.add('hide');return}f()})(whyPanel);

// ---- Retry: play your mistake's position again and look for a better move; Stockfish judges your try ----
function retryStart(i){if(!RV.done||S.L.pos[i].t!==PL.user)return;clearFx();RV.retry={i,tries:0,ok:false};S.mode='retry';S.ply=i;S.view=i;S.done=false;S.lock=false;S.sel=-1;
  ANN.arrows.clear();ANN.circles.clear();annDraw();$('rvbadge').classList.add('hide');evBar();
  coach(`Retry move ${Math.floor(i/2)+1}`,`In the game you played ${S.L.mv[i].san} (${CLS[RV.cls[i]][0].toLowerCase()}, −${Math.round(RV.drop[i])}%). Find a better move. Look at checks, captures and threats — for both sides.`);ui()}
function retryEnd(v){RV.retry=null;S.mode='explore';S.done=true;S.lock=false;S.sel=-1;S.view=v;S.ply=S.L.mv.length;ui();exCoach()}
function retryMove(m){const R=RV.retry,i=R.i,P=S.L.pos[i],b=RV.best[i],san=toSan(P,m),sg=P.t==='w'?1:-1,before=WP(sg*RV.ev[i]);S.sel=-1;
  const done=(drop,exact)=>{S.lock=false;R.tries++;
    if(exact||drop<=2.5||drop<RV.drop[i]/3&&drop<=5){R.ok=true;S.done=true;flash(m.to,'good');badge(m.to,1);setTimeout(()=>{if(RV.retry!==R)return;ANN.arrows.clear();ANN.arrows.set(m.from+'-'+m.to,'g');if(b&&!exact)ANN.arrows.set(b.from+'-'+b.to,'b');annDraw()},0);
      coach(exact?'Best move!':drop<=2.5?'Excellent — that works!':'Much better!',`${san}: ${lc(explain(P,m,S.L.mv[i-1]))}${exact?'':` It keeps your winning chances within ${Math.max(1,Math.round(drop))}% of the best${b?`; Stockfish’s first choice was ${toSan(P,b)} (blue arrow)`:''}.`}`,1)}
    else{flash(m.from,'bad');badge(m.from,0);board.classList.remove('shake');void board.offsetWidth;board.classList.add('shake');
      const same=m.from===S.L.mv[i].m.from&&m.to===S.L.mv[i].m.to;
      coach('Not quite',same?'That’s the move you played in the game. Try something else.':`${san} loses about ${Math.round(drop)}% winning chances: ${lc(explain(P,m,S.L.mv[i-1]))}${R.tries>=2&&b?` Hint: look at your ${({P:'pawn',N:'knight',B:'bishop',R:'rook',Q:'queen',K:'king'})[b.p.toUpperCase()]||'pieces'}.`:' Try again.'}`)}
    ui()};
  if(b&&b.from===m.from&&b.to===m.to&&(b.promo||'')===(m.promo||'')){done(0,true);return}
  if(m.from===S.L.mv[i].m.from&&m.to===S.L.mv[i].m.to){done(RV.drop[i],false);return}
  S.lock=true;coach('Checking…',`Stockfish is looking at ${san}.`);ui();
  evalPos(make(P,m),r=>{if(RV.retry!==R)return;done(Math.max(0,before-WP(sg*r.v)),false)},DMS)}
tryMove=(f=>function(m,dragged){if(RV.retry&&S.kind==='play'){if(!S.lock&&!S.done)retryMove(m);return}return f(m,dragged)})(tryMove);
playHook=(f=>function(){if(S.kind==='play'&&RV.retry){const R=RV.retry,E=myErrors(),nx=E[E.indexOf(R.i)+1];
    $('pl').textContent='Retry';$('pr').textContent=`Move ${Math.floor(R.i/2)+1}`;
    $('acts').innerHTML=(R.ok?'':`<button class="btn" id="g-rhint">Hint</button><button class="btn" id="g-rshow">Show best</button>`)+(R.ok&&nx!==undefined?`<button class="btn pri" id="g-rnext" data-i="${nx}">Next mistake →</button>`:'')+`<button class="btn${R.ok&&nx===undefined?' pri':''}" id="g-rback">Back to review</button>`;return}
  f();if(S.kind==='play'&&S.mode==='explore'&&RV.on&&RV.done&&S.view>0){const i=S.view-1;if(S.L.pos[i].t===PL.user&&BAD.includes(RV.cls[i]))$('acts').insertAdjacentHTML('afterbegin','<button class="btn pri" id="g-retry">Retry this move</button>')}})(playHook);
$('acts').addEventListener('click',e=>{if(S.kind!=='play'||!RV.on)return;const id=e.target.id,R=RV.retry;
  if(id==='g-retry')retryStart(S.view-1);
  if(!R)return;const i=R.i,b=RV.best[i];
  if(id==='g-rback')retryEnd(i+1);
  if(id==='g-rnext')retryStart(+e.target.dataset.i);
  if(id==='g-rhint'&&b){ANN.circles.clear();ANN.circles.set(b.from,'g');annDraw();coach('Hint',`Look at the ${({P:'pawn',N:'knight',B:'bishop',R:'rook',Q:'queen',K:'king'})[b.p.toUpperCase()]} on ${sqName(b.from)}.`)}
  if(id==='g-rshow'){const v=i+1;retryEnd(v)}});
$('review').addEventListener('click',e=>{const r=e.target.closest('[data-retry]');if(r){e.stopPropagation();retryStart(+r.dataset.retry);window.scrollTo({top:0,behavior:'smooth'});return}
  if(RV.retry&&e.target.closest('[data-rv],#rgraph')){RV.retry=null;S.mode='explore';S.done=true;S.ply=S.L.mv.length}},true);
