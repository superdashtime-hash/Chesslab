// Chess Lab — Play tab: games against bots rated 100–3000.
// Built-in engine (src/play-worker.js) up to 600; Stockfish 10 (bundled in vendor/stockfish) plays from 700 up when it's
// available, with automatic fallback to the built-in engine. Levels are calibrated with tools/calibrate-bots.mjs.
const SF_URL='https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js';
const BANDS=[[100,'Sprout','Still learning how the pieces move. Hangs pieces often.'],[500,'Scout','Knows the rules and the basics, but blunders regularly.'],
  [900,'Knightly','Develops pieces and spots simple tactics. Still makes mistakes.'],[1300,'Tactician','Rarely hangs material and punishes loose pieces.'],
  [1700,'Strategist','Solid, plans ahead and converts advantages.'],[2100,'Expert','Strong club player — precise in tactics and endgames.'],
  [2500,'Master','Master strength. Very few mistakes.'],[2800,'Grandmaster','Near the engine’s full strength.']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const band=e=>BANDS.filter(b=>e>=b[0]).at(-1);
if(!store.play||typeof store.play!=='object')store.play={elo:800,col:'w',games:[]};
const PL={elo:store.play.elo||800,col:store.play.col||'w',w:null,sf:null,sfState:'idle',thinking:false,over:null,user:'w',bookName:'',opp:''};
const oppName=()=>PL.opp||band(PL.elo)[1];
// Stockfish 10 Skill Level ↔ rating (Lichess scale), from tools/calibrate-bots.mjs: skills 0–4 were rated on real
// players' moves (and agree with bot-vs-bot games); higher skills were placed by games against them — move by move they
// look stronger than they play. [rating, skill] points; ratings in between use fractional skills, which mix the two
// neighbouring levels move by move.
const SKC=[[630,0],[860,1],[910,2],[1085,3],[1290,4],[1530,8],[1830,12],[2450,16],[3000,20]];
const SKILL=e=>{if(e<=SKC[0][0])return 0;for(let i=1;i<SKC.length;i++){const[a,x]=SKC[i-1],[b,y]=SKC[i];if(e<=b)return x+(y-x)*(e-a)/(b-a)}return 20};
const useSF=e=>e>=700;
function playHome(){tab='play';if(typeof stopReview==='function')stopReview();setTabs();genStop();for(const id of['study','home','pzhome','learnhome'])$(id).classList.add('hide');$('playhome').classList.remove('hide');
  const g=store.play.games,w=g.filter(x=>x.r===1).length,d=g.filter(x=>x.r===.5).length,l=g.filter(x=>x.r===0).length;
  const st=typeof strengthEstimate==='function'&&strengthEstimate();
  $('pstats').innerHTML=`<div class="stat"><b>${w}–${d}–${l}</b><span>wins–draws–losses</span></div>`+(st?`<div class="stat" title="From your last ${st.n} reviewed games (Lichess rating scale). Likely ${st.lo}–${st.hi}."><b>${perfShort(st)}</b><span>played like · ${st.n} reviews</span></div>`:'')+(store.play.cur?'<button class="btn" id="presume">Resume game</button>':'');
  if(store.play.cur)$('presume').onclick=()=>startGame(store.play.cur);
  $('prange').value=PL.elo;$('pcol').innerHTML=[['w','White'],['r','Random'],['b','Black']].map(([k,t])=>`<button class="chip" data-pc="${k}" aria-pressed="${PL.col===k}">${t}</button>`).join('');
  pRender();
  $('phist').innerHTML=g.length?'<div class="lines">'+g.slice(-12).reverse().map((x,k)=>`<div class="gh${x.sans?' rvable':''}" ${x.sans?`data-g="${g.length-1-k}"`:''}><span><b>${x.r===1?'Won':x.r===0?'Lost':'Draw'}</b> vs ${x.opp?esc(x.opp)+' (online)':band(x.elo)[1]+' '+x.elo} · as ${x.col==='w'?'White':'Black'}</span><span>${esc(x.how)}${x.op?' · '+esc(x.op):''} · ${Math.ceil(x.n/2)} moves${x.sans?' · <u>Review</u>':''}</span></div>`).join('')+'</div>':'<p class="muted">No games yet — pick an opponent and press Play.</p>'}
function pRender(){const e=PL.elo,b=band(e);$('pelo').textContent=e;$('pname').textContent=b[1];$('pdesc').textContent=b[2];
  $('prange').style.setProperty('--p',((e-100)/2900*100)+'%');
  $('peng').textContent=useSF(e)?(PL.sfState==='failed'?'Stockfish couldn’t load, so the built-in engine (about 1500 at most) plays this level.':`Plays with Stockfish 10 at skill ${Math.round(SKILL(e)*10)/10}/20 (loaded on first use). Falls back to the built-in engine if it can’t load.`):'Plays with Chess Lab’s built-in engine.'}
$('prange').addEventListener('input',e=>{PL.elo=+e.target.value;store.play.elo=PL.elo;save();pRender()});
$('pcol').addEventListener('click',e=>{const b=e.target.closest('[data-pc]');if(b){PL.col=b.dataset.pc;store.play.col=PL.col;save();playHome()}});
$('pgo').onclick=()=>startGame(null);
// ---- engines ----
function worker(){if(PL.w)return PL.w;const url=URL.createObjectURL(new Blob([$('core').textContent+'\n'+$('playsrc').textContent],{type:'text/javascript'}));PL.w=new Worker(url);return PL.w}
// Stockfish sources, in order: bundled WebAssembly build, bundled asm.js build (vendor/stockfish, GPL-3.0),
// the same asm.js file on cdnjs (e.g. when index.html is opened as a file), then the built-in engine.
function sfSources(){const s=[];if(location.protocol!=='file:'){if(typeof WebAssembly==='object')s.push('vendor/stockfish/stockfish.wasm.js');s.push('vendor/stockfish/stockfish.js')}s.push('cdn');return s}
function sfInit(){if(PL.sfState!=='idle')return;PL.sfState='loading';const srcs=sfSources();let t=0;
  const drop=()=>{if(PL.sfCb){const cb=PL.sfCb;PL.sfCb=null;cb(null)}};
  const next=()=>{clearTimeout(t);if(PL.sf)try{PL.sf.terminate()}catch(_){}PL.sf=null;const src=srcs.shift();
    if(!src){PL.sfState='failed';drop();return}
    try{PL.sf=new Worker(src==='cdn'?URL.createObjectURL(new Blob([`try{importScripts('${SF_URL}')}catch(e){postMessage('sf-load-failed')}`],{type:'text/javascript'})):src)}catch(e){next();return}
    PL.sfSrc=src;t=setTimeout(()=>{if(PL.sfState==='loading')next()},src==='cdn'?15000:8000);
    PL.sf.onmessage=e=>{const s=String(e.data);if(s==='sf-load-failed'){next();return}if(s==='uciok'){PL.sfState='ready';clearTimeout(t)}
      if(PL.sfCb&&s.startsWith('bestmove')){const cb=PL.sfCb;PL.sfCb=null;cb(s.split(' ')[1])}};
    PL.sf.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();if(PL.sfState==='loading')next();else{PL.sfState='failed';clearTimeout(t);drop()}};
    PL.sf.postMessage('uci')};
  next()}
const uci=m=>sqName(m.from)+sqName(m.to)+(m.promo?m.promo.toLowerCase():'');
function engineMove(P,cb,hint){
  const viaBuiltin=()=>{const w=worker();w.onmessage=e=>{const d=e.data;cb(legal(P).find(m=>m.from===d.from&&m.to===d.to&&(m.promo||null)===d.promo))};
    w.postMessage({P,elo:PL.elo,sans:S.L.mv.map(x=>x.san),hint:!!hint,course:PL.course||null})};
  if(hint||!useSF(PL.elo))return viaBuiltin();
  // book moves first (so Stockfish bots also play real openings), via the built-in worker
  if(S.L.mv.length<(PL.course?24:16)){const w=worker();w.onmessage=e=>{const d=e.data;if(d.none)return sfMove(P,cb,viaBuiltin);
      cb(legal(P).find(x=>x.from===d.from&&x.to===d.to&&(x.promo||null)===d.promo))};
    w.postMessage({P,sans:S.L.mv.map(x=>x.san),bookOnly:true,course:PL.course||null});return}
  sfMove(P,cb,viaBuiltin)}
function sfMove(P,cb,fallback){sfInit();
  const go=()=>{if(PL.sfState!=='ready')return fallback();const f=SKILL(PL.elo),sk=Math.floor(f)+(Math.random()<f%1?1:0),ms=150+sk*70;
    const guard=setTimeout(()=>{if(PL.sfCb){PL.sfCb=null;PL.sfState='failed';fallback()}},ms+8000);
    PL.sfCb=u=>{clearTimeout(guard);const m=u&&legal(P).find(x=>uci(x)===u);if(m)cb(m);else fallback()};
    PL.sf.postMessage('setoption name Skill Level value '+sk);PL.sf.postMessage('position startpos moves '+S.L.mv.map(x=>uci(x.m)).join(' '));PL.sf.postMessage('go movetime '+ms)};
  if(PL.sfState==='loading'){const t0=Date.now(),iv=setInterval(()=>{if(PL.sfState!=='loading'||Date.now()-t0>15000){clearInterval(iv);go()}},100)}else go()}
// ---- game ----
function startGame(resume){clearTimeout(S.timer);clearFx();endShuffle();stopReview();
  const g=resume||{elo:PL.elo,col:PL.col==='r'?(Math.random()<.5?'w':'b'):PL.col,sans:[]};
  PL.elo=g.elo;PL.user=g.col;PL.opp=g.opp||'';PL.course=g.course||null;PL.over=null;PL.thinking=false;
  S.kind='play';S.mode='play';S.c={id:'play',name:'Game',side:PL.user,ord:[0],lines:[['Game','','',0]]};S.i=0;S.done=false;S.sel=-1;S.preview=null;S.showHint=false;
  let P=startPos();S.L={pos:[P],mv:[]};for(const s of g.sans){const m=parseSan(P,s);if(!m)break;S.L.mv.push({m,san:toSan(P,m)});P=make(P,m);S.L.pos.push(P)}S.ply=S.L.mv.length;S.view=S.ply;
  for(const id of['home','pzhome','learnhome','playhome'])$(id).classList.add('hide');$('study').classList.remove('hide');window.scrollTo(0,0);setStudy();
  const b=band(PL.elo),pc=PL.course&&COURSES.find(c=>c.id===PL.course);$('cname').textContent=PL.opp?`You vs ${PL.opp}`:`${b[1]} · ${PL.elo}`;$('cdesc').textContent=PL.opp?'Online game':pc?`Practising the ${pc.name}: the bot plays this course’s lines, then plays on at its normal strength.`:b[2];
  if(useSF(PL.elo))sfInit();
  if(g.review){PL.over=g.review;PL.bookName='';S.done=true;S.lock=false;opening();ui();return}
  saveCur();next()}
function saveCur(){store.play.cur=PL.over?null:{elo:PL.elo,col:PL.user,sans:S.L.mv.map(x=>x.san),course:PL.course||undefined};save()}
// Result of a finished game as White's score (1, 0.5 or 0), or null while it's still going. Shared with online games.
function resultOf(G){const P=G.pos.at(-1),L=legal(P);
  if(!L.length)return inCheck(P,P.t)?{r:P.t==='w'?0:1,how:'Checkmate'}:{r:.5,how:'Stalemate'};
  const k=x=>x.b.join()+x.t+x.c+x.ep,cur=k(P);if(G.pos.filter(x=>k(x)===cur).length>=3)return{r:.5,how:'Threefold repetition'};
  let q=0;for(let i=G.mv.length-1;i>=0;i--){const m=G.mv[i].m;if(m.cap||m.p==='P')break;q++}if(q>=100)return{r:.5,how:'50-move rule'};
  const pcs=P.b.filter(p=>p&&p.toUpperCase()!=='K');if(!pcs.length||(pcs.length===1&&'NBnb'.includes(pcs[0])))return{r:.5,how:'Insufficient material'};
  return null}
function gameOver(){const o=resultOf(S.L);return o&&{r:PL.user==='w'?o.r:1-o.r,how:o.how}}
function playFinish(res){PL.over=res;S.done=true;S.lock=false;PL.thinking=false;
  store.play.games.push({elo:PL.elo,col:PL.user,r:res.r,how:res.how,n:S.L.mv.length,op:PL.bookName,at:Date.now(),sans:S.L.mv.map(x=>x.san).join(' ')});if(store.play.games.length>60)store.play.games.shift();
  store.play.cur=null;save();if(res.r===1)setTimeout(()=>confetti(90),250);playCoach();ui()}
function next(){const o=gameOver();if(o){playFinish(o);return}
  const P=S.L.pos[S.ply];
  if(P.t===PL.user){S.lock=false;PL.thinking=false;playCoach();ui();return}
  S.lock=true;PL.thinking=true;playCoach();ui();const t0=Date.now(),gid=S.L;
  engineMove(P,m=>{if(S.kind!=='play'||S.L!==gid||PL.over)return;const wait=Math.max(0,450-(Date.now()-t0));
    S.timer=setTimeout(()=>{animMove(m,P);pushPly(m);next()},wait)})}
function pushPly(m){const P=S.L.pos[S.ply];S.L.pos.push(make(P,m));S.L.mv.push({m,san:toSan(P,m)});S.ply++;S.view=S.ply;S.L.ex=null;opening();saveCur()}
function opening(){let best='',bl=3;const sans=S.L.mv.map(x=>x.san);
  for(const c of COURSES)for(const l of c.lines){const t=l[1].trim().split(/\s+/);let k=0;while(k<t.length&&k<sans.length&&t[k]===sans[k])k++;if(k>bl||(k===bl&&!best&&k>=4)){bl=k;best=c.name+(l[4]?'':': '+l[0])}}
  if(best)PL.bookName=best}
function playMove(m,dragged){if(PL.over||PL.thinking||S.L.pos[S.ply].t!==PL.user)return;S.sel=-1;animMove(m,S.L.pos[S.ply],{noSlide:dragged});pushPly(m);next()}
function playCoach(){if(S.kind!=='play')return;const b=[0,oppName()];
  if(PL.over){const r=PL.over.r;coach(r===1?'You won!':r===0?`${b[1]} wins`:'Draw',`${PL.over.how} after ${Math.ceil(S.L.mv.length/2)} moves.${PL.bookName?' Opening: '+PL.bookName+'.':''} Tap Game review for accuracy, move ratings and the best moves you missed.`,r===1);return}
  if(PL.thinking){coach(`${b[1]} is thinking…`,PL.bookName?'Opening: '+PL.bookName+'.':(useSF(PL.elo)&&PL.sfState==='loading'?'Loading Stockfish…':'') );return}
  const k=S.ply-1;coach('Your move',k>=0&&S.L.pos[k].t!==PL.user?`${b[1]} played ${num(k)}${S.L.mv[k].san}: ${lc(explain(S.L.pos[k],S.L.mv[k].m,S.L.mv[k-1]))}${PL.bookName?' (Opening: '+PL.bookName+')':''}`:(PL.bookName?'Opening: '+PL.bookName+'.':'You have the first move.'))}
function playHook(){if(S.kind!=='play')return;
  $('pl').textContent=PL.bookName||'';$('pr').textContent=`Move ${Math.max(1,Math.ceil(S.L.mv.length/2))}`;$('pbar').style.width='0';
  if(S.mode==='explore'){$('acts').insertAdjacentHTML('afterbegin',(PL.opp?'':'<button class="btn pri" id="g-again">Rematch</button>')+(RV.on?'<div class="kmg"><button class="btn" id="g-kp">◀ Key moment</button><button class="btn" id="g-kn">Key moment ▶</button></div>':''));return}
  $('acts').innerHTML=PL.over?'<button class="btn pri" id="g-again">Rematch</button><button class="btn" id="g-an">Game review</button><button class="btn" id="g-new">New opponent</button>':
    `<button class="btn" id="g-hint" ${PL.thinking?'disabled':''}>Hint</button><button class="btn" id="g-undo" ${PL.thinking||S.L.mv.length<2?'disabled':''}>Takeback</button><button class="btn" id="g-resign" ${PL.thinking?'disabled':''}>Resign</button>`}
$('acts').addEventListener('click',e=>{if(S.kind!=='play')return;const id=e.target.id;
  if(id==='g-again')startGame({elo:PL.elo,col:PL.user,sans:[],course:PL.course||undefined});
  if(id==='g-new')playHome();
  if(id==='g-an')startReview();
  if(id==='g-kp')nextKey(-1);
  if(id==='g-kn')nextKey(1);
  if(id==='g-resign'){playFinish({r:0,how:'Resigned'})}
  if(id==='g-undo'&&!PL.thinking){clearFx();let n=S.L.pos[S.ply].t===PL.user?2:1;while(n--&&S.L.mv.length){S.L.mv.pop();S.L.pos.pop();S.ply--}S.view=S.ply;S.L.ex=null;opening();saveCur();playCoach();ui()}
  if(id==='g-hint'&&!PL.thinking){PL.thinking=true;ui();coach('Thinking…','Looking for the best move for you.');
    engineMove(S.L.pos[S.ply],m=>{PL.thinking=false;if(!m)return;ANN.arrows.clear();ANN.circles.clear();ANN.key=annKey();ANN.arrows.set(m.from+'-'+m.to,'b');annDraw();
      coach('Hint',`Consider ${toSan(S.L.pos[S.ply],m)}: ${lc(explain(S.L.pos[S.ply],m,S.L.mv[S.ply-1]))}`);ui()},true)}});
ui=(f=>function(){f();if(S.kind==='play')playHook()})(ui);
tryMove=(f=>function(m,d){if(S.kind==='play')return playMove(m,d);return f(m,d)})(tryMove);

$('phist').addEventListener('click',e=>{const r=e.target.closest('[data-g]');if(!r)return;const x=store.play.games[+r.dataset.g];if(!x||!x.sans)return;
  startGame({elo:x.elo,col:x.col,sans:x.sans.split(' '),opp:x.opp,review:{r:x.r,how:x.how}});startReview()});
