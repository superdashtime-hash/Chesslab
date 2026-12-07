// Chess Lab — Rating check: "what rating am I most likely?"
// A short test of positions from real rated Lichess games (data/rating-check.js, built by tools/rating-check.mjs). You
// play the move you'd play in a game; each move is scored by how much winning chance it loses (Stockfish analysed every
// legal move). The calibration says how likely players of each rating were to lose that much in such positions, so the
// test gives a probability for every rating: the result is the most likely one with a range. Your reviewed games
// ("played like") are combined in when there are some.
const RC={on:false,list:[],i:0,ans:[],t0:0,N:24};
const RC_KEEP=96; // answers kept across checks (four checks) — older ones age out as you improve
const rcAll=()=>store.rcAns||[];
const RC_LBL=[['Best','#5c9d33'],['Good','#93b55f'],['Inaccuracy','#e2b33c'],['Mistake','#e58f2a'],['Blunder','#d64d3c'],['Blunder','#b33430']];
const rcBin=w=>{let k=0;while(k<RC_BINS.length&&w>=RC_BINS[k])k++;return k};
const rcLoss=(z,san)=>{const w=z.mv[san];return w===undefined?100:w};
// probability of each rating on RC_GRID given the answers (prior: Lichess-like spread around 1400)
function rcPosterior(ans,games){const G=RC_GRID;let lp=G.map(r=>-(((r-1400)/550)**2)/2);
  for(const a of ans){const T=RC_CAL[a.t];lp=lp.map((v,g)=>v+Math.log(T[g][rcBin(a.w)]))}
  if(games){const sd=Math.max(120,(games.hi-games.lo)/1.35);lp=lp.map((v,g)=>v-(((G[g]-games.est)/sd)**2)/2)}
  const mx=Math.max(...lp),p=lp.map(v=>Math.exp(v-mx)),s=p.reduce((a,b)=>a+b,0);return p.map(v=>v/s)}
function rcSummary(p){const G=RC_GRID,r50=v=>Math.round(v/50)*50;let mean=0;p.forEach((v,g)=>mean+=v*G[g]);
  const q=t=>{let c=0;for(let g=0;g<G.length;g++){c+=p[g];if(c>=t)return G[g]}return G.at(-1)};
  return{est:r50(mean),lo:q(.1),hi:q(.9),below:q(.9)<=G[0]+100,above:q(.1)>=G.at(-1)-100}}
const rcFmt=s=>s.below?`under ${RC_GRID[0]+100}`:s.above?`${RC_GRID.at(-1)-100}+`:`~${s.est}`;
const rcGames=()=>typeof strengthEstimate==='function'?strengthEstimate():null;
// ---- the test ----
function rcStart(){genStop&&genStop();if(typeof stopReview==='function')stopReview();clearTimeout(S.timer);S.queue=[];endShuffle();
  // 15 critical + 9 calm positions (the mix the calibration was checked with), unseen ones first, in random order
  let seen=new Set(store.rcSeen||[]);const pick=[],of=t=>RC_POS.map((z,k)=>k).filter(k=>RC_POS[k].t===t);
  if(of('c').filter(k=>!seen.has(k)).length<15||of('q').filter(k=>!seen.has(k)).length<9){store.rcSeen=[];seen=new Set()}
  const take=(t,n)=>{const arr=of(t).filter(k=>!seen.has(k));for(let j=0;j<n&&arr.length;j++)pick.push(arr.splice(Math.floor(Math.random()*arr.length),1)[0])};
  take('c',15);take('q',9);for(let j=pick.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[pick[j],pick[r]]=[pick[r],pick[j]]}
  Object.assign(RC,{on:true,list:pick,i:0,ans:[],t0:Date.now()});tab='play';setTabs();
  for(const id of['home','pzhome','learnhome','playhome'])$(id).classList.add('hide');$('study').classList.remove('hide');window.scrollTo(0,0);
  rcShow()}
function rcShow(){const z=RC_POS[RC.list[RC.i]],P=fromFen(z.fen);clearFx();
  S.kind='rc';S.mode='rc';S.c={id:'rc',name:'Rating check',side:P.t,ord:[0],lines:[['Rating check','','',0]]};S.i=0;
  S.L={pos:[P],mv:[]};S.ply=0;S.view=0;S.sel=-1;S.done=false;S.lock=false;S.preview=null;S.showHint=false;RC.t0=Date.now();
  setStudy();$('back').textContent='← Play';$('cname').textContent='Rating check';$('cdesc').textContent='Real positions from rated games — play the move you would play in a game.';
  coach(`${COL(P.t)} to move`,RC.i===0?'Play the move you’d choose in a real game — take about as long as you would in a rapid game. Some positions are calm, some hide a tactic or a trap; there are no hints, and you’ll see how you did at the end.':'Your move.');
  ui()}
function rcMove(m){if(S.lock||S.done||!RC.on)return;const P=S.L.pos[0],z=RC_POS[RC.list[RC.i]],san=toSan(P,m),w=rcLoss(z,san);
  RC.ans.push({k:RC.list[RC.i],san,w,t:z.t,s:Math.round((Date.now()-RC.t0)/1000)});store.rcAns=[...(store.rcAns||[]),{k:RC.list[RC.i],w,t:z.t,d:Date.now()}].slice(-RC_KEEP);store.rcSeen=[...new Set([...(store.rcSeen||[]),RC.list[RC.i]])];save();
  S.sel=-1;animMove(m,P);S.L.pos.push(make(P,m));S.L.mv.push({m,san});S.ply=1;S.lock=true;coach('Move recorded',`${san} — next position…`);ui();
  S.timer=setTimeout(()=>{RC.i++;if(RC.i<RC.list.length)rcShow();else rcFinish()},550)}
function rcFinish(){const res=rcSummary(rcPosterior(rcAll().length>RC.ans.length?rcAll():RC.ans));
  const rec={t:Date.now(),n:Math.max(RC.ans.length,rcAll().length),est:res.est,lo:res.lo,hi:res.hi,below:res.below,above:res.above};store.rc=[...(store.rc||[]),rec].slice(-20);save();
  S.done=true;S.lock=false;RC.on=false;RC.view=-1;coach('Rating check complete',`Most likely rating: ${rcFmt(res)} (likely ${res.lo}–${res.hi}).`,1);setTimeout(()=>confetti(50),200);ui();
  const r=$('rcres');if(r)r.scrollIntoView({block:'nearest'})}
// ---- results ----
function rcChart(p){const G=RC_GRID,W=320,H=70,mx=Math.max(...p),X=g=>g/(G.length-1)*W;
  const path=p.map((v,g)=>`${g?'L':'M'}${X(g).toFixed(1)},${(H-v/mx*(H-6)).toFixed(1)}`).join('');
  const ticks=[800,1200,1600,2000,2400].map(r=>{const g=G.indexOf(r);return g<0?'':`<text x="${X(g)}" y="${H+13}" text-anchor="middle">${r}</text>`}).join('');
  return`<svg class="rcchart" viewBox="0 -2 ${W} ${H+18}" role="img" aria-label="How likely each rating is"><path d="${path}L${W},${H}L0,${H}Z" class="a"/><path d="${path}" class="l"/>${ticks}</svg>`}
function rcResults(){const ans=RC.ans,all=rcAll().length>ans.length?rcAll():ans,p=rcPosterior(all),res=rcSummary(p),g=rcGames(),one=all!==ans&&rcSummary(rcPosterior(ans));
  const cnt=[0,0,0,0,0];ans.forEach(a=>cnt[Math.min(4,rcBin(a.w))]++);
  let h=`<h3>Your most likely rating: ${rcFmt(res)}</h3><p class="rcsub">Likely between <b>${res.lo}</b> and <b>${res.hi}</b> (80% range), on the Lichess rapid rating scale, from ${all.length} positions${one?` over your recent checks (this check alone: ${rcFmt(one)})`:''}.</p>${rcChart(p)}`;
  if(g){const c=rcSummary(rcPosterior(all,g));h+=`<p class="rcsub">Combined with your last ${g.n} reviewed games (played like ${perfShort(g)}): <b>${rcFmt(c)}</b>, likely ${c.lo}–${c.hi}.</p>`}
  h+='<div class="rccnt">'+cnt.map((n,k)=>`<span><i style="background:${RC_LBL[k][1]}"></i>${n} ${RC_LBL[k][0].toLowerCase()}${n===1||k<2?'':k===2?'ies':'s'}</span>`).join('').replace('inaccuracyies','inaccuracies')+'</div>';
  h+='<p class="rcsub">Tap a position to see your move (red) and the best move (green).</p><div class="rclist">'+ans.map((a,j)=>{const z=RC_POS[a.k],b=rcBin(a.w),best=Object.keys(z.mv).find(s=>z.mv[s]===0);
    return`<button data-rc="${j}" class="${RC.view===j?'on':''}"><span class="rvi" style="background:${RC_LBL[b][1]}">${j+1}</span><span>You: <b>${a.san}</b> · ${RC_LBL[b][0]}${a.w>=2?` (−${a.w}%)`:''}</span><span>${b?'Best: '+best:''}</span></button>`}).join('')+'</div>';
  h+='<p class="rcnote">How it works: every position comes from a real rated game, and Stockfish analysed every legal move. Thousands of moves by players of every rating show how often each level finds the best move, slips, or blunders in positions like these, so your answers give a probability for every rating. A test is calmer than a real game (no clock, no tiredness), so it can come out a little high; one check is accurate to roughly ±250 points, and your last 96 answers (about four checks) are combined, so each new check (and each reviewed game) makes it steadier.</p>';
  h+='<div class="row"><button class="btn pri" id="rc-again">Take another check</button><button class="btn" id="rc-play">Play a bot at this level</button></div>';
  return h}
function rcView(j){const a=RC.ans[j],z=RC_POS[a.k],P=fromFen(z.fen),mine=parseSan(P,a.san),best=Object.keys(z.mv).find(s=>z.mv[s]===0),bm=best&&parseSan(P,best);
  RC.view=j;S.c.side=P.t;S.L={pos:[P],mv:[]};S.ply=0;S.view=0;clearFx();ui();
  const mk=[];if(mine&&a.san!==best)mk.push(['a',sqName(mine.from),sqName(mine.to),'r']);if(bm)mk.push(['a',sqName(bm.from),sqName(bm.to),'g']);setMarks(mk);
  const br=$('bwrap').getBoundingClientRect();if(br.top<0||br.bottom>innerHeight)$('bwrap').scrollIntoView({block:'start',behavior:'smooth'});
  coach(`Position ${j+1} · ${COL(P.t)} to move`,a.san===best||a.w<2?`You played ${a.san} — one of the best moves.`:`You played ${a.san}, which loses about ${a.w}% winning chance. Best was ${best}.`)}
// ---- hooks into the app ----
tryMove=(f=>function(m,d){if(S.kind==='rc'){rcMove(m);return}return f(m,d)})(tryMove);
ui=(f=>function(){const el=$('rcres');if(S.kind!=='rc'){if(el)el.classList.add('hide');return f()}
  drawBoard();const n=RC.list.length||RC.N;$('moves').classList.add('hide');$('why').classList.add('hide');
  $('pl').textContent=S.done?`${RC.ans.length} positions`:`Position ${RC.i+1} of ${n}`;$('pr').textContent=S.done?'':`${RC.ans.length} answered`;
  $('pbar').style.width=(S.done?100:RC.i/n*100)+'%';
  $('acts').innerHTML=S.done?'':RC.ans.length>=10?'<button class="btn" id="rc-stop">Finish now</button>':'';
  el.classList.toggle('hide',!S.done);if(S.done)el.innerHTML=rcResults()})(ui);
{const ob=$('back').onclick;$('back').onclick=e=>{if(S.kind==='rc'){clearTimeout(S.timer);RC.on=false;S.kind='';playHome();return}ob(e)}}
$('acts').addEventListener('click',e=>{if(S.kind!=='rc'||e.target.id!=='rc-stop')return;clearTimeout(S.timer);rcFinish()});
$('rcres').addEventListener('click',e=>{const b=e.target.closest('[data-rc]');if(b){rcView(+b.dataset.rc);return}
  if(e.target.id==='rc-again')rcStart();
  if(e.target.id==='rc-play'){const r=rcSummary(rcPosterior(rcAll().length?rcAll():RC.ans,rcGames()));PL.elo=Math.max(100,Math.min(3000,Math.round(r.est/100)*100));store.play.elo=PL.elo;save();S.kind='';playHome()}});
// Play home: the rating check card
function rcCard(){const el=$('rccard');if(!el)return;const last=(store.rc||[]).at(-1),g=rcGames();
  let t='<div><h3>Rating check</h3><p>What rating are you most likely? Play your move in '+RC.N+' real positions from rated games — about 10 minutes.</p>';
  if(last)t+=`<p class="rcsub">Your estimate: <b>${rcFmt(last)}</b> (likely ${last.lo}–${last.hi}, from ${last.n} positions)${g?` · your reviewed games: <b>${perfShort(g)}</b>`:''}</p>`;
  el.innerHTML=t+`</div><button class="btn pri" id="rcgo">${last?'Check again':'Find my rating'}</button>`;$('rcgo').onclick=rcStart}
playHome=(f=>function(){f();rcCard()})(playHome);
