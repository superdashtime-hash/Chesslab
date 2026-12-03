// Chess Lab — Game Review (after a game in the Play tab, or from the recent-games list).
// Every position is evaluated (Stockfish when it's loaded, otherwise the built-in engine), then each move gets
// a win-chance drop, a classification and an accuracy score using Lichess's published formulas.
const RV={on:false,ev:[],best:[],cls:[],drop:[],acc:{},n:0,done:false,gid:null};
const WP=cp=>50+50*(2/(1+Math.exp(-0.00368208*cp))-1);              // win % for the side the eval is for
const MACC=d=>Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*d)-3.1669)); // move accuracy from win% drop
const CLS={brilliant:['Brilliant','!!','#1baca6'],best:['Best','★','#5c9d33'],excellent:['Excellent','!','#7bae4a'],good:['Good','✓','#93b55f'],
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
const CORDER=['brilliant','best','excellent','good','book','inaccuracy','mistake','miss','blunder'];
const capV=v=>Math.max(-2000,Math.min(2000,v));
function fmtEv(cp){if(Math.abs(cp)>=9000){const n=Math.max(1,Math.round((10000-Math.abs(cp))/2));return (cp>0?'':'-')+'M'+n}return (cp>0?'+':'')+(cp/100).toFixed(1)}
// one engine evaluation: {v: centipawns for White, m: best move}
function evalPos(P,cb){const L=legal(P);
  if(!L.length){cb({v:inCheck(P,P.t)?(P.t==='w'?-10000:10000):0,m:null});return}
  const fromSide=(v,m)=>cb({v:P.t==='w'?v:-v,m});
  if(PL.sfState==='ready'){let last=0;const guard=setTimeout(()=>{PL.sf.onmessage=sfHandler;builtin()},6000);
    PL.sf.onmessage=e=>{const s=String(e.data);const mc=s.match(/score (cp|mate) (-?\d+)/);if(mc)last=mc[1]==='cp'?+mc[2]:(+mc[2]>0?10000-+mc[2]*2:-10000-+mc[2]*2);
      if(s.startsWith('bestmove')){clearTimeout(guard);PL.sf.onmessage=sfHandler;const u=s.split(' ')[1];fromSide(Math.max(-10000,Math.min(10000,last)),L.find(x=>uci(x)===u)||null)}};
    PL.sf.postMessage('setoption name Skill Level value 20');PL.sf.postMessage('position fen '+toFen(P)+' 0 1');PL.sf.postMessage('go movetime 350');return}
  builtin();
  function builtin(){const w=worker();w.onmessage=e=>{const d=e.data;const v=Math.abs(d.v)>90000?(d.v>0?10000-(100000-d.v):-10000+(100000+d.v)):d.v;
      fromSide(Math.max(-10000,Math.min(10000,v)),L.find(x=>x.from===d.from&&x.to===d.to&&(x.promo||null)===d.promo)||null)};
    w.postMessage({analyse:true,P,ms:450})}}
let sfHandler=null;
function startReview(){if(PL.sf)sfHandler=PL.sf.onmessage;RV.on=true;RV.done=false;RV.ev=[];RV.best=[];RV.cls=[];RV.drop=[];RV.acc={};RV.perf={};RV.gid=S.L;RV.n=S.L.pos.length;
  RV.book=bookPlies();S.mode='explore';S.done=true;S.view=Math.min(1,S.L.mv.length);$('bwrap').classList.add('rev');ui();exCoach();
  let i=0;const step=()=>{if(!RV.on||RV.gid!==S.L)return;if(i>=RV.n){RV.done=true;classify();perfRecord();ui();exCoach();return}
    evalPos(S.L.pos[i],r=>{if(!RV.on||RV.gid!==S.L)return;RV.ev[i]=r.v;RV.best[i]=r.m;i++;classify();reviewPanel();evBar();if(i%4===0||i===RV.n)exCoach();setTimeout(step,0)})};
  if(useSF(3000)&&PL.sfState==='idle')sfInit();
  const wait=Date.now();const go0=()=>{if(PL.sfState==='loading'&&Date.now()-wait<6000)return setTimeout(go0,150);if(PL.sf)sfHandler=PL.sf.onmessage;step()};go0()}
function stopReview(){RV.on=false;$('bwrap').classList.remove('rev');$('evbar').classList.add('hide');$('rvbadge').classList.add('hide');$('review').classList.add('hide')}
function bookPlies(){const sans=S.L.mv.map(x=>x.san);let n=0;
  for(const c of COURSES)for(const l of c.lines){const t=l[1].trim().split(/\s+/);let k=0;while(k<t.length&&k<sans.length&&t[k]===sans[k])k++;if(k>n)n=k}
  return Math.min(n,20)}
function classify(){const mv=S.L.mv;
  for(let i=0;i<mv.length;i++){if(RV.ev[i]===undefined||RV.ev[i+1]===undefined)continue;
    const sg=S.L.pos[i].t==='w'?1:-1,before=WP(sg*RV.ev[i]),after=WP(sg*RV.ev[i+1]),drop=Math.max(0,before-after);RV.drop[i]=drop;
    const b=RV.best[i],isBest=b&&b.from===mv[i].m.from&&b.to===mv[i].m.to;
    let c;
    if(i<RV.book)c='book';
    else if(isBest||drop<=.6){const sac=/sacrifice/.test(explain(S.L.pos[i],mv[i].m,mv[i-1])||'');c=sac&&before<90&&drop<=2?'brilliant':'best'}
    else if(drop<=2.5)c='excellent';else if(drop<=5)c='good';else if(drop<=10)c='inaccuracy';else if(drop<=20)c='mistake';else c='blunder';
    if((c==='mistake'||c==='inaccuracy'||c==='blunder')&&i>0&&RV.drop[i-1]>=10&&drop<20&&after<70)c='miss';
    RV.cls[i]=c}
  for(const s of['w','b']){const a=[];mv.forEach((x,i)=>{if(S.L.pos[i].t===s&&RV.drop[i]!==undefined)a.push(RV.cls[i]==='book'?100:MACC(RV.drop[i]))});
    // Lichess-style blend of the arithmetic and harmonic means
    RV.acc[s]=a.length?Math.round((a.reduce((p,x)=>p+x,0)/a.length+a.length/a.reduce((p,x)=>p+1/Math.max(x,1),0))/2*10)/10:null;
    // "played like": win chance lost in competitive positions, outside the opening book
    const d=[];mv.forEach((x,i)=>{if(S.L.pos[i].t===s&&i>=RV.book&&RV.drop[i]!==undefined&&Math.abs(RV.ev[i])<400)d.push(RV.drop[i])});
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
function reviewPanel(){const el=$('review');if(!RV.on){el.classList.add('hide');return}el.classList.remove('hide');
  const me=PL.user,op=me==='w'?'b':'w',mv=S.L.mv,bName=oppName();
  const cnt=s=>{const o={};mv.forEach((x,i)=>{if(S.L.pos[i].t===s&&RV.cls[i])o[RV.cls[i]]=(o[RV.cls[i]]||0)+1});return o};
  const cm=cnt(me),co=cnt(op),prog=Math.min(RV.ev.length,RV.n);
  let h=`<div class="rvhead"><h3>Game Review</h3><span>${RV.done?(PL.sfState==='ready'?'Stockfish 10':'Built-in engine'):`Analysing ${prog}/${RV.n}…`}</span></div>`;
  if(!RV.done)h+=`<div class="bar"><s style="width:${prog/RV.n*100}%"></s></div>`;
  h+=`<div class="rvacc"><div><small>You</small><b>${RV.acc[me]??'–'}</b><small>accuracy</small>${perfHtml(me)}</div><div><small>${PL.opp?esc(PL.opp):bName+' '+PL.elo}</small><b>${RV.acc[op]??'–'}</b><small>accuracy</small>${perfHtml(op)}</div></div>`;
  if(RV.done&&RV.perf&&RV.perf[me]&&RV.perf[me].est!==undefined){const st=strengthEstimate();
    h+=`<p class="rvnote">“Played like” compares this game with 26,000 rated Lichess games (Lichess rating scale). One game is only a rough guide${st?` — over your last ${st.n} reviewed games you’ve played like <b>${perfShort(st)}</b> (likely ${st.lo}–${st.hi}).`:'; review a few more games for a steadier estimate.'}</p>`}
  h+=`<svg id="rgraph" viewBox="0 0 400 90" preserveAspectRatio="none" role="img" aria-label="Evaluation graph"></svg>`;
  h+='<table class="rvt"><tbody>'+CORDER.map(k=>`<tr><td>${cm[k]||0}</td><td><span class="rvi" style="background:${CLS[k][2]}">${CLS[k][1]}</span>${CLS[k][0]}</td><td>${co[k]||0}</td></tr>`).join('')+'</tbody></table>';
  h+='<div class="rvmoves">'+mv.map((x,i)=>{const c=RV.cls[i];return `${i%2===0?`<span class="rn">${i/2+1}.</span>`:''}<button data-rv="${i+1}" class="${S.view===i+1?'cur':''}">${c?`<span class="rvi" style="background:${CLS[c][2]}">${CLS[c][1]}</span>`:''}${x.san}</button>`}).join('')+'</div>';
  el.innerHTML=h;graph()}
function graph(){const s=$('rgraph');if(!s)return;const n=S.L.pos.length,W=400,H=90,X=i=>n>1?i/(n-1)*W:0,Y=v=>H-(v===undefined?50:Math.abs(v)>=9000?(v>0?100:0):WP(capV(v)))/100*H;
  let d=`M0 ${H} `;for(let i=0;i<n;i++)if(RV.ev[i]!==undefined)d+=`L${X(i).toFixed(1)} ${Y(RV.ev[i]).toFixed(1)} `;
  const last=RV.ev.length-1;d+=`L${X(Math.max(0,last)).toFixed(1)} ${H} Z`;
  let dots='';RV.cls.forEach((c,i)=>{if(['blunder','mistake','miss','brilliant'].includes(c))dots+=`<circle cx="${X(i+1)}" cy="${Y(RV.ev[i+1])}" r="3.2" fill="${CLS[c][2]}" stroke="#fff" stroke-width="1"/>`});
  s.innerHTML=`<rect width="${W}" height="${H}" fill="#3a3d45"/><path d="${d}" fill="#f2f2ef"/><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="#888" stroke-width=".6" stroke-dasharray="3 3"/>`+
    `<line x1="${X(S.view)}" x2="${X(S.view)}" y1="0" y2="${H}" stroke="#ff5a3c" stroke-width="1.6"/>`+dots}
$('review').addEventListener('click',e=>{const b=e.target.closest('[data-rv]');if(b){go(+b.dataset.rv);return}
  const g=e.target.closest('#rgraph');if(g){const r=g.getBoundingClientRect(),n=S.L.pos.length;go(Math.round((e.clientX-r.left)/r.width*(n-1)))}});
function reviewCoach(){const v=S.view;evBar();badgeAndArrow();reviewPanel();
  if(v===0){const pm=RV.perf&&RV.perf[PL.user],pl=pm&&pm.est!==undefined?` Estimated playing strength: ${perfShort(pm)} (likely ${pm.lo}–${pm.hi}).`:'';coach('Game Review',RV.done?`Accuracy — you: ${RV.acc[PL.user]}%, ${oppName()}: ${RV.acc[PL.user==='w'?'b':'w']}%.${pl} Step through the moves or tap the graph. “Next key moment” jumps to the big swings.`:'Analysing the game… you can already step through the moves.');return}
  const i=v-1,m=S.L.mv[i],c=RV.cls[i],who=S.L.pos[i].t===PL.user?'You':oppName(),b=RV.best[i],P=S.L.pos[i];
  if(!c){coach(`${num(i)}${m.san}`,'Analysing this move…');return}
  const evTxt=RV.ev[v]!==undefined?` Evaluation: ${fmtEv(RV.ev[v])}.`:'';
  const head=c==='book'?`${num(i)}${m.san} is a book move`:c==='best'?`${num(i)}${m.san} is the best move`:`${num(i)}${m.san} is ${['a','e','i','o','u'].includes(CLS[c][0][0].toLowerCase())?'an':'a'} ${CLS[c][0].toLowerCase()}`;
  let why=lc(explain(P,m.m,S.L.mv[i-1]));if(['blunder','mistake','miss'].includes(c))why=why.replace(/offers the (\w+) as a sacrifice/,'hangs the $1');
  let body=`${who} played it: ${why}`;
  if(c==='book'&&PL.bookName)body+=` (${PL.bookName})`;
  if(b&&!['best','book','brilliant'].includes(c)&&!(b.from===m.m.from&&b.to===m.m.to))body+=` Best was ${toSan(P,b)}: ${lc(explain(P,b,S.L.mv[i-1]))}`;
  if(RV.drop[i]!==undefined&&!['best','book','brilliant','excellent'].includes(c))body+=` It cost about ${Math.round(RV.drop[i])}% winning chances.`;
  coach(head,body+evTxt,c==='best'||c==='brilliant'||c==='excellent')}
function badgeAndArrow(){const el=$('rvbadge'),v=S.view;if(!RV.on||v===0||!RV.cls[v-1]){el.classList.add('hide');return}
  const i=v-1,c=RV.cls[i],m=S.L.mv[i].m,[x,y]=xy(m.to);el.classList.remove('hide');el.style.left=((x-.5)/8*100)+'%';el.style.top=((y-.5)/8*100)+'%';
  el.innerHTML=`<span style="background:${CLS[c][2]}">${CLS[c][1]}</span>`;
  annSync();const b=RV.best[i];if(b&&!['best','book','brilliant'].includes(c)&&!(b.from===m.from&&b.to===m.to)){ANN.arrows.set(b.from+'-'+b.to,'g');annDraw()}}
function nextKey(dir){const n=S.L.mv.length;for(let k=S.view+dir;k>=1&&k<=n;k+=dir){const c=RV.cls[k-1];if(['blunder','mistake','miss','brilliant'].includes(c)){go(k);return}}}
exCoach=(f=>function(){if(S.kind==='play'&&RV.on)return reviewCoach();f()})(exCoach);
whyPanel=(f=>function(){if(S.kind==='play'&&RV.on){$('why').classList.add('hide');return}f()})(whyPanel);
