// Chess Lab — the opening coach: friendlier, more explained learning of opening courses.
//  • Guided tour: a short walk through how the opening starts, move by move in plain language, then its plans,
//    then you play the first moves yourself (built on the lesson player in learn.js).
//  • Wrong moves in Learn/Drill: says what's wrong with your move (the opponent's best reply, explained), or — if
//    your move is fine — that it's playable but the course prefers another, and why.
//  • "Why?": a fuller explanation of a move: what it does, what the opponent was threatening, the plan, what's next.
const COACH={};
const capS=s=>{s=String(s||'').trim();return s?s.charAt(0).toUpperCase()+s.slice(1)+(/[.!?]$/.test(s)?'':'.'):''};

// ---- guided tour ----
function guideFor(c){
  const mains=c.ord.filter(i=>!c.lines[i][4]).map(i=>c.lines[i]),toks=mains.map(l=>l[1].trim().split(/\s+/));
  let k=0;while(k<12&&toks.every(t=>t[k]&&t[k]===toks[0][k]))k++;
  // the shared start of all main lines; if they split early, follow the course's flagship (first) line a little further
  const flag=c.lines[0][1].trim().split(/\s+/),n=k>=4?k:Math.min(6,flag.length),L=parseLine(flag.slice(0,n).join(' ')),me=c.side,you=me==='w'?'White':'Black';
  const devs=c.lines.filter(l=>l[4]).length,steps=[];
  steps.push({t:'info',fen:START_FEN,text:`Welcome to the ${c.name}! You play ${you}. ${capS(c.desc)} Let’s walk through how it starts — tap Next after each move.`});
  L.mv.forEach((x,j)=>{const P=L.pos[j],mine=P.t===me,ex=capS(explain(P,x.m,L.mv[j-1]));
    steps.push({t:'info',fen:toFen(L.pos[j+1]),marks:[['a',sqName(x.m.from),sqName(x.m.to),mine?'g':'b']],
      text:mine?`Your move: ${num(j)}${x.san}. ${ex}`:`Your opponent answers ${num(j)}${x.san}. ${ex}`})});
  const plans=mains.slice(0,4).map(l=>`${l[0]}: ${l[2]}`).join(' • ');
  steps.push({t:'info',fen:toFen(L.pos.at(-1)),text:(k>=n?`That’s the ${c.name}. `:`That’s how the course’s main line, ${c.lines[0][0]}, starts — other lines branch off along the way. `)+`From here the course teaches ${mains.length} main line${mains.length>1?'s':''}, easiest first — • ${plans}`+(devs?` • Plus ${devs} “when they deviate” line${devs>1?'s':''}: what to do when your opponent leaves the main line.`:'')});
  // you play the first moves yourself (the line step needs your move first)
  const s0=me==='w'?0:1,seq=L.mv.slice(s0).map(x=>x.san);
  if(seq.length>=2){const hints=[];for(let j=s0;j<L.mv.length;j+=2)hints.push(`Play ${L.mv[j].san}: ${lc(explain(L.pos[j],L.mv[j].m,L.mv[j-1]))}`);
    steps.push({t:'line',fen:toFen(L.pos[s0]),line:seq.join(' '),hints,text:'Your turn: play the opening moves yourself. Tap Hint if you forget one.',ok:`Well done — that’s how the ${c.name} begins. Now learn the lines one by one.`})}
  return{id:'guide-'+c.id,title:`${c.name}: guided tour`,desc:'A friendly walk through the first moves and the plans.',side:me,guide:c.id,steps}}
function openGuide(c){S.queue=[];endShuffle();tab='open';setTabs();openLesson(guideFor(c))}
$('guide').onclick=()=>{if(S.c&&S.kind==='open')openGuide(S.c)};
// execution: play the opening in a real game — the bot answers with this course's lines (at your Play-tab bot level)
$('cplay').onclick=()=>{if(!S.c||S.kind!=='open')return;const c=S.c;tab='play';setTabs();startGame({elo:PL.elo,col:c.side,sans:[],course:c.id})};
// guide button looks inviting until the tour has been taken
function guideBtn(){const b=$('guide');if(!b||S.kind!=='open'||!S.c)return;const done=store.learn&&store.learn['guide-'+S.c.id];
  b.classList.toggle('pri',!done);b.textContent=done?'Guided tour':'New to this opening? Take the guided tour'}

// ---- your move differs from the course ----
// How much worse is your move than the course move? Evaluated like Game review (Stockfish when it's loaded, else the
// built-in positional engine); the engine's best reply to your move is the "punishment" we show.
let altTok=0;
function judgeAlt(P,m,exp){const tok=++altTok,mine=toSan(P,m),Q=make(P,m),R=make(P,exp),sg=P.t==='w'?1:-1,a={mine,pending:true,d:0,r:null};
  if(typeof sfInit==='function')sfInit();
  const run=(pos,cb)=>{if(PL.sf)sfHandler=PL.sf.onmessage;evalPos(pos,cb)};
  run(Q,e1=>run(R,e2=>{if(tok!==altTok||S.alt!==a)return;a.pending=false;a.d=sg*(e2.v-e1.v);
    if(a.d>=120&&e1.m){const Q2=make(Q,e1.m),wins=e1.m.cap||(inCheck(Q2,Q2.t)&&!legal(Q2).length)||a.d>=250;if(wins)a.r={san:toSan(Q,e1.m),why:explain(Q,e1.m,{m})}}
    if(S.kind==='open'&&S.wrong&&S.ply<S.L.mv.length)altCoach()}));
  return a}
// three levels: as good (another opening), less accurate, or loses something (with the opponent's punishing reply)
function altCoach(){const a=S.alt;if(a.pending){coach('Let me look at that move…',`${a.mine} — checking it against the course move.`);return}
  const san=S.L.mv[S.ply].san,why=lc(XP(S.ply)),show=S.mode==='learn'||S.wrong>=2,play=`${num(S.ply)}${san}: ${why}`;
  if(a.r){const t=`${a.mine} runs into ${a.r.san} — ${lc(a.r.why)}`;
    return show?coach('Careful — that loses something',`${t} In this line, play ${play}`):coach('That runs into trouble',`${t} Find a better move.`)}
  if(a.d<50)return show?coach('Also a good move',`${a.mine} is fine too — it just leads to a different opening. This course plays ${play}`):coach('Also a good move',`${a.mine} is fine, but it isn’t the move this repertoire plays. Think about the plan and try again.`);
  if(a.d>=120)return show?coach('Clearly worse',`${a.mine} gives the opponent an easy game. ${num(S.ply)}${san} is much better here: ${why}`):coach('Clearly worse',`${a.mine} gives the opponent an easy game. Find a better move.`);
  show?coach('Playable, but less accurate',`${a.mine} is playable, but ${san} is better here: ${why}`):coach('Playable, but less accurate',`${a.mine} doesn’t lose anything, but there’s a better move that fits the plan. Try again.`)}
tryMove=(f=>function(m,d){if(S.kind==='open'&&!S.done&&!S.lock&&S.mode!=='explore'&&S.L&&S.ply<S.L.mv.length){const exp=S.L.mv[S.ply].m;
    S.alt=(m.from===exp.from&&m.to===exp.to&&(m.promo||'')===(exp.promo||''))?null:judgeAlt(S.L.pos[S.ply],m,exp)}
  return f(m,d)})(tryMove);
step=(f=>function(){f();if(S.kind==='open'&&S.alt&&S.wrong&&S.ply<S.L.mv.length&&S.L.pos[S.ply].t===userSide()){altCoach();ui()}})(step);

// ---- "Why?" ----
function whyText(i){const L=S.L,P=L.pos[i],x=L.mv[i],ln=S.c.lines[S.i],me=P.t,op=me==='w'?'b':'w',out=[`${num(i)}${x.san}: ${capS(XP(i))}`];
  if(!inCheck(P,me)){const N=Object.assign({},P,{t:op,ep:-1});
    try{const mt=mateIn1(N);if(mt)out.push(`It also stops a threat: ${COL(op)} wanted to give mate with ${toSan(N,mt)}.`);
      else if(gqs(N,-1e9,1e9,0,0)-gmat(N)>=150){const r=gbest(N,2);if(r.m&&r.m.cap)out.push(`It also deals with a threat: otherwise ${COL(op)} could play ${toSan(N,r.m)} and win material.`)}}catch(e){}}
  if(ln[2])out.push(`The plan in this line: ${capS(ln[2])}`);
  const nx=L.mv[i+2];if(nx)out.push(`Next, you’ll usually play ${num(i+2)}${nx.san}.`);
  return out.join(' ')}
function whyIndex(){if(S.mode==='learn'&&S.ply<S.L.mv.length&&S.L.pos[S.ply].t===userSide())return S.ply;
  for(let i=Math.min(S.ply,S.L.mv.length)-1;i>=0;i--)if(S.L.pos[i].t===userSide())return i;return -1}
ui=(f=>function(){f();if(S.kind!=='open'||!S.L)return;guideBtn();
  if(S.mode!=='explore'&&!S.done&&whyIndex()>=0&&!$('a-why'))$('acts').insertAdjacentHTML('beforeend','<button class="btn" id="a-why">Why?</button>')})(ui);
$('acts').addEventListener('click',e=>{if(e.target.id!=='a-why'||S.kind!=='open')return;const i=whyIndex();if(i<0)return;
  coach(S.mode==='learn'&&i===S.ply?`Why ${S.L.mv[i].san}?`:`Why ${S.L.mv[i].san} was played`,whyText(i))});

// ---- "After the book": what to do once the course's main line ends (data from tools/after-book.mjs, Stockfish) ----
const pawnsTxt=s=>Math.abs(s)>=9e4?(s>0?'a forced win':'a forced loss'):(s>=0?'+':'−')+(Math.abs(s)/100).toFixed(1);
function afterBookFor(c){const d=typeof AFTER_BOOK!=='undefined'&&AFTER_BOOK[c.id];if(!d)return null;
  const ln=c.lines[d.line],me=c.side,you=me==='w'?'White':'Black',P=lfen(d.fen),steps=[];
  const acc=d.accept.map(s=>parseSan(P,s)).filter(Boolean);
  steps.push({t:'info',fen:d.fen,text:`This is where the course’s main line, ${ln[0]}, ends`+(d.bridge?` — after your opponent’s usual reply, ${d.bridge}`:'')+`. The book stops here; now you need a plan. Stockfish says ${pawnsTxt(d.start)} for you. What matters in this position: • `+d.facts.join(' • ')});
  const best=acc[0],why=best?capS(explain(P,best)):'';
  steps.push({t:'task',fen:d.fen,goal:'san',san:d.accept,hint:d.hint,text:`You’re ${you}, to move. Find a good move — any of Stockfish’s top choices counts. Hint: ${d.hint}`,
    ok:`Good — that’s one of the best moves here. Stockfish’s top choices: ${d.accept.join(', ')}. The engine’s favourite, ${d.accept[0]}: ${why}`});
  // play the plan: you make your moves, the replies are played for you
  const G=parseFrom(P,d.plan),hints=[],notes={},base=parseLine(ln[1]).mv.length+(d.bridge?1:0);
  const planTxt=G.mv.map((x,j)=>(j===0||(base+j)%2===0?num(base+j):'')+x.san).join(' ');
  G.mv.forEach((x,j)=>{const ex=lc(explain(G.pos[j],x.m,G.mv[j-1]));if(j%2===0){hints.push(`Play ${x.san}: ${ex}`);notes[j]=capS(ex)}else notes[j]=capS(ex)});
  if(G.mv.length)steps.push({t:'line',fen:d.fen,line:d.plan,hints,notes,text:`Now play Stockfish’s plan for the next ${hints.length} move${hints.length>1?'s':''}: ${d.hint} Tap Hint if you’re stuck.`,ok:'That’s the plan carried out.'});
  steps.push({t:'info',fen:toFen(G.pos.at(-1)),text:`After ${planTxt}, ${d.verdict} (Stockfish: ${pawnsTxt(d.end)}).`+(ln[2]?` The big idea of this line: ${capS(ln[2])}`:'')+` Remember the plan, not just the moves — then try it in a game against the bot.`});
  return{id:'after-'+c.id,title:`${c.name}: after the book`,desc:'What to do when the opening moves run out.',side:me,guide:c.id,after:true,steps}}
$('abook').onclick=()=>{if(!S.c||S.kind!=='open')return;const l=afterBookFor(S.c);if(!l)return;S.queue=[];endShuffle();tab='open';setTabs();openLesson(l)};
function abookBtn(){const b=$('abook');if(!b||S.kind!=='open'||!S.c)return;const has=typeof AFTER_BOOK!=='undefined'&&AFTER_BOOK[S.c.id];b.classList.toggle('hide',!has);
  b.textContent=store.learn&&store.learn['after-'+S.c.id]?'After the book ✓':'After the book'}
ui=(f=>function(){f();abookBtn()})(ui);
