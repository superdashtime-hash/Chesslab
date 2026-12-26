// Chess Lab — Learn tab: the lesson player, spaced review and the Learn page.
// Content lives in src/lessons.js (basics, plans, tactics, endgames) and src/theory.js (theory, recall questions, course order).
const LFLAT=[];LESSONS.forEach((c,ci)=>c.items.forEach(l=>{l.ch=ci;LFLAT.push(l)}));
if(!store.learn||typeof store.learn!=='object')store.learn={};
if(!store.lr||typeof store.lr!=='object')store.lr={};
const LS={l:null,src:null,si:0,stars:null,moves:0,done:false,fails:0};
const lfen=f=>fromFen(f);
const lescape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
// ---- spaced review: store.lr[lesson id] = {n: stage, due, t: last answered, c: which question comes next} ----
const LRIV=[1,3,7,16,35,90],LRSESSION=6,LDAY=864e5;
const lrDue=(now=Date.now())=>LFLAT.filter(l=>store.learn[l.id]&&l.cards&&(!store.lr[l.id]||store.lr[l.id].due<=now)).sort((a,b)=>((store.lr[a.id]||{}).due||0)-((store.lr[b.id]||{}).due||0));
function lrGrade(id,ok,now=Date.now()){const o=store.lr[id],early=o&&o.due>now;let n=o?o.n:0;
  if(ok&&early)return;                                   // practising ahead of time doesn't stretch the interval
  n=ok?Math.min(n+1,LRIV.length-1):Math.max(0,n-2);
  store.lr[id]={n,due:now+LRIV[n]*LDAY-4*36e5,t:now,c:(o&&o.c||0)+1};save()}  // 4 h early, so "tomorrow" works at any hour
const lrCard=(l,x)=>{const k=l.cards[x%l.cards.length];return Object.assign({},k,{lid:l.id,side:k.side||l.side||'w'})};
const inDays=d=>d<=1?'tomorrow':`in ${d} days`;
const lrWhen=id=>{const r=store.lr[id];return r?inDays(Math.max(1,Math.ceil((r.due-Date.now())/LDAY))):''};
const lshuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// ---- the Learn page ----
const TRACKS=[['basics','Basics','Rules, checkmates and first tactics'],['theory','Chess theory','Judge positions, read pawns, make plans'],['technique','Tactics & endgames','Combinations and technique']];
const trackOf=l=>LESSONS[l.ch].track;let LTR=null;
const nextLesson=tr=>LFLAT.find(l=>!store.learn[l.id]&&trackOf(l)===tr)||LFLAT.find(l=>!store.learn[l.id]);
const miniOf=l=>{const st=l.steps.find(s=>s.t!=='info')||l.steps[0];return miniSqs(lfen(st.fen).b,(st.side||l.side)==='b')};
function learnHome(){tab='learn';setTabs();for(const id of['study','home','pzhome','playhome'])$(id).classList.add('hide');$('learnhome').classList.remove('hide');
  const isDone=l=>!!store.learn[l.id],done=LFLAT.filter(isDone).length,due=lrDue(),dueIds=new Set(due.map(l=>l.id));
  if(!LTR)LTR=(TRACKS.find(t=>LFLAT.some(l=>trackOf(l)===t[0]&&!isDone(l)))||TRACKS[1])[0];
  const next=nextLesson(LTR),strong=LFLAT.filter(l=>isDone(l)&&(store.lr[l.id]||{}).n>=3).length;
  $('lstats').innerHTML=`<div class="stat"><b>${done}/${LFLAT.length}</b><span>lessons done</span></div><div class="stat"><b>${strong}</b><span>in long-term memory</span></div>`;
  const soon=Object.keys(store.lr).filter(id=>store.learn[id]).sort((a,b)=>store.lr[a].due-store.lr[b].due)[0];
  let h='<div class="lhero">';
  if(done)h+=due.length?`<div class="lhc due1"><div><h2>Review first</h2><p>${due.length} idea${due.length>1?'s are':' is'} about to fade. Answer from memory to keep ${due.length>1?'them':'it'}.</p></div><button class="btn pri" id="lrev">Review ${Math.min(due.length,LRSESSION)}</button></div>`
    :`<div class="lhc"><div><h2>Nothing to review</h2><p>${soon?`The next question comes back ${lrWhen(soon)}.`:'Finish a lesson and its questions will come back here.'}</p></div></div>`;
  if(next)h+=`<div class="lhc"><div class="mini">${miniOf(next)}</div><div><small>${done?'Next lesson':'Start here'}</small><h2>${next.title}</h2><p>${next.desc}</p></div><button class="btn${due.length?'':' pri'}" id="lgo">${done?'Continue':'Start'}</button></div>`;
  h+='</div><div class="ltracks">'+TRACKS.map(([k,t,d])=>{const L=LFLAT.filter(l=>trackOf(l)===k),n=L.filter(isDone).length;
    return `<button data-tr="${k}" aria-pressed="${k===LTR}"><b>${t}</b><span>${d}</span><div class="bar"><s style="width:${n/L.length*100}%"></s></div><small>${n} of ${L.length}</small></button>`}).join('')+'</div>';
  let k=0;
  for(const c of LESSONS){if(c.track!==LTR)continue;const n=c.items.filter(isDone).length;
    h+=`<section class="lunit"><header><h2>${c.ch}${c.lv?` <span class="lvb">${c.lv}+</span>`:''}</h2><p>${c.goal}</p><small>${n===c.items.length?'✓ Complete':`${n} of ${c.items.length} done`}</small></header><ol>`+c.items.map(l=>{k++;const d=isDone(l),r=store.lr[l.id],m=r?r.n:0;
      return `<li><button class="lrow${d?' dn':''}${l===next?' nx':''}" data-ls="${l.id}"><i>${d?'✓':k}</i><span><b>${l.title}</b><small>${d?l.key:l.desc}</small></span>`+(d?(dueIds.has(l.id)?'<em class="due">Review</em>':`<em class="mem" role="img" aria-label="Memory ${m} of 5" title="Next review ${lrWhen(l.id)}">${[1,2,3,4,5].map(x=>`<u${x<=m?' class="f"':''}></u>`).join('')}</em>`):l===next?'<em class="nxt">Next</em>':'')+'</button></li>'}).join('')+'</ol></section>'}
  $('lshelf').innerHTML=h;
  if($('lgo'))$('lgo').onclick=()=>openLesson(next);if($('lrev'))$('lrev').onclick=openReview}
$('lshelf').addEventListener('click',e=>{const t=e.target.closest('[data-tr]');if(t){LTR=t.dataset.tr;learnHome();return}
  const b=e.target.closest('[data-ls]');if(b)openLesson(LFLAT.find(l=>l.id===b.dataset.ls))});

// ---- opening a lesson ----
// A course lesson runs: warm-up question from an older lesson → its steps → its recall questions → the rule to remember.
function lessonRun(l){if(!l.cards)return l;
  const w=lrDue().find(x=>x.id!==l.id),steps=[];
  if(w)steps.push(Object.assign(lrCard(w,(store.lr[w.id]||{}).c||0),{warm:1}));
  steps.push(...l.steps,...l.cards.map((c,k)=>Object.assign(lrCard(l,k),{own:1})),{t:'info',end:1,fen:l.steps.at(-1).fen,text:l.key});
  return Object.assign({},l,{steps})}
function openReview(){const due=lshuf(lrDue().slice(0,LRSESSION));if(!due.length){learnHome();return}
  openLesson({id:'review',title:'Review',desc:'Mixed questions from lessons you’ve finished',review:1,steps:[...due.map(l=>lrCard(l,(store.lr[l.id]||{}).c||0)),{t:'info',end:1,fen:START_FEN,text:''}]})}
function openLesson(l){genStop&&genStop();endShuffle();clearTimeout(S.timer);S.kind='lesson';S.mode='lesson';LS.src=l;LS.l=lessonRun(l);LS.miss=new Set();LS.asked=0;LS.right=0;
  S.c={id:'lesson',name:l.title,side:l.side||'w',ord:[0],lines:[[l.title,'','',0]]};S.i=0;
  for(const id of['home','pzhome','learnhome'])$(id).classList.add('hide');$('study').classList.remove('hide');window.scrollTo(0,0);setStudy();
  const ch=l.guide?{ch:'Opening guide'}:l.def?{ch:'Defence'}:LESSONS[l.ch];$('cname').textContent=l.title;$('cdesc').textContent=ch?`${ch.ch}${ch.lv?' ('+ch.lv+'+)':''} · ${l.desc}`:l.desc;startStep(0)}
const isCard=st=>!!st.lid;
function stepHead(st){if(st.end)return LS.src.review?'Review finished':'Remember this';if(st.again)return'Once more';if(st.warm)return'Warm-up from an earlier lesson';if(isCard(st))return LS.src.review?lessonById(st.lid).title:'From memory';
  if(st.pre)return'Try it first';return st.t==='info'?LS.l.title:st.t==='ask'?'Question':'Your task'}
function startStep(i){clearTimeout(S.timer);clearFx();const st=LS.l.steps[i];LS.si=i;LS.done=false;LS.fails=0;LS.moves=0;LS.hinted=false;LS.bad=false;LS.pick=-1;LS.found=new Set();
  S.c.side=st.side||LS.l.side||'w';
  S.L={pos:[lfen(st.fen)],mv:[]};S.ply=0;S.view=0;S.sel=-1;S.done=st.t==='info'||st.t==='ask';S.lock=false;S.preview=null;S.showHint=false;
  LS.stars=st.t==='stars'?new Set(st.stars.map(sqIdx)):null;LS.seq=st.t==='line'?st.line.split(' '):null;
  LS.opts=st.t==='ask'?lshuf(st.opts.map((_,k)=>k)):null;
  coach(stepHead(st),st.end?endText(st):st.text,st.end?1:0);if(st.end)finishRun();ui();setMarks(st.marks);
  const r=board.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)board.scrollIntoView({block:'start'})}
function endText(st){if(!LS.src.review)return st.text;const m=[...LS.miss].map(id=>lessonById(id).key);
  return`${LS.right} of ${LS.asked} right from memory. `+(m.length?'Worth another look: '+m.join(' '):'Each one now rests longer before it comes back.')}
function finishRun(){if(LS.src.review){if(!LS.miss.size)setTimeout(()=>confetti(50),200);return}
  const id=LS.src.id;store.learn[id]=1;if(LS.graded!==LS.l){LS.graded=LS.l;lrGrade(id,!LS.miss.has(id))}save();setTimeout(()=>confetti(70),200)}
// ---- questions: ask (options) and spot (tap squares) ----
// A miss in a recall question brings it back once at the end; what was missed comes back sooner in the review.
function cardMiss(st){if(LS.bad)return;LS.bad=true;if(!isCard(st)||st.again)return;LS.miss.add(st.lid);
  LS.l.steps.splice(LS.l.steps.length-1,0,Object.assign({},st,{again:1,warm:0}))}
function cardDone(st){if(!isCard(st)||st.again)return;LS.asked++;if(!LS.bad)LS.right++;if(!st.own)lrGrade(st.lid,!LS.bad)}
function askPick(k){const st=LS.l.steps[LS.si];if(LS.done)return;LS.pick=k;const ok=k===0;if(!ok)cardMiss(st);
  LS.done=true;cardDone(st);coach(ok?'Right!':st.pre?'Good try':'Not quite',st.why,ok);ui()}
function spotTap(s){const st=LS.l.steps[LS.si];if(LS.done||LS.found.has(s))return;const want=st.sq.map(sqIdx);
  if(!want.includes(s)){LS.fails++;flash(s,'bad');badge(s,0);cardMiss(st);
    if(LS.fails>=3){spotShow(st,false);return}
    coach('Look again',LS.fails===2&&st.all?`${st.text} Found ${LS.found.size} of ${want.length}.`:st.text);ui();return}
  LS.found.add(s);badge(s,1);
  if(st.all&&LS.found.size<want.length){coach(stepHead(st),`${st.text} Found ${LS.found.size} of ${want.length}.`);setMarks([...LS.found].map(x=>['c',sqName(x),'g']));ui();return}
  spotShow(st,true)}
function spotShow(st,ok){LS.done=true;S.done=true;cardDone(st);coach(ok?'Right!':'Here it is',st.why,ok);ui();setMarks(st.sq.map(x=>['c',x,'g']))}
board.addEventListener('pointerdown',e=>{if(S.kind!=='lesson'||!LS.l||e.button===2||ANN.draw)return;const st=LS.l.steps[LS.si];if(st.t!=='spot'||LS.done)return;
  e.stopImmediatePropagation();const s=sqAt(e.clientX,e.clientY);if(s>=0)spotTap(s)},true);
// "Show me": plays the solution of a task, or the next move of a line
function showMe(){const st=LS.l.steps[LS.si],P=S.L.pos[S.ply];if(LS.done||S.lock)return;cardMiss(st);
  if(st.t==='spot'){spotShow(st,false);return}
  const m=st.t==='line'?parseSan(P,LS.seq[S.ply]):st.goal==='san'?parseSan(P,st.san[0]):legal(P).find(x=>goalOk(st,P,x)===null);if(m)lessonMove(m)}
function setMarks(marks){annSync();ANN.arrows.clear();ANN.circles.clear();
  for(const mk of marks||[]){if(mk[0]==='a')ANN.arrows.set(sqIdx(mk[1])+'-'+sqIdx(mk[2]),mk[3]||'g');else ANN.circles.set(sqIdx(mk[1]),mk[2]||'g')}annDraw()}
function pushMove(m,keepTurn,dragged){const P=S.L.pos[S.ply];let Q=make(P,m);if(keepTurn)Q=Object.assign({},Q,{t:P.t,ep:-1});
  animMove(m,P,{noSlide:dragged});S.L.pos.push(Q);S.L.mv.push({m,san:toSan(P,m)});S.ply++;return Q}
function goalOk(st,P,m){const Q=make(P,m),chk=inCheck(Q,Q.t),mate=chk&&!legal(Q).length,san=toSan(P,m).replace(/[+#]/g,'');
  switch(st.goal){
    case'mate':return mate?null:(!chk&&!legal(Q).length?'That’s stalemate — a draw! Find a move that gives check.':'That’s not checkmate.');
    case'check':return chk?null:'That doesn’t give check.';
    case'kingmove':return m.p==='K'?null:'Move the king itself.';
    case'block':return m.p!=='K'&&!m.cap?null:'Block the line instead.';
    case'capcheck':return m.cap?null:'Capture the checking piece.';
    case'capture':return m.cap&&sqName(m.to)===st.target?null:m.cap?'That piece is worth less — look for a bigger prize.':'Capture something!';
    case'castleK':return m.castle==='K'?null:'Drag the king two squares to the right.';
    case'castleQ':return m.castle==='Q'?null:'Drag the king two squares to the left.';
    case'castle':return m.castle?null:'Castle by moving the king two squares.';
    case'promote':return m.promo?null:'Push the pawn to the last rank.';
    case'ep':return m.ep?null:'Capture the d5 pawn en passant — move to d6.';
    case'san':return st.san.map(x=>x.replace(/[+#]/g,'')).includes(san)?null:'Not quite — '+(st.hint||'try again.')}
  return null}
function lessonMove(m,dragged){const st=LS.l.steps[LS.si];if(LS.done||S.lock)return;const P=S.L.pos[S.ply];S.sel=-1;
  if(st.t==='stars'){pushMove(m,true,dragged);LS.moves++;if(LS.stars.has(m.to)){LS.stars.delete(m.to);badge(m.to,1)}
    if(!LS.stars.size){stepDone(`All stars collected in ${LS.moves} move${LS.moves>1?'s':''}!`)}else{coach('Your task',`${st.text} ${LS.stars.size} to go.`);ui()}return}
  if(st.t==='task'){const err=goalOk(st,P,m);
    if(err){LS.fails++;cardMiss(st);flash(m.from,'bad');badge(m.from,0);board.classList.remove('shake');void board.offsetWidth;board.classList.add('shake');coach('Try again',err+(LS.fails>=2&&st.hint?' Hint: '+st.hint:''));ui();return}
    pushMove(m,false,dragged);flash(m.to,'good');badge(m.to,1);stepDone(st.ok||'Correct!');return}
  if(st.t==='line'){lineMove(st,P,m,dragged);return}
  if(st.t==='play'){const Q=pushMove(m,false,dragged);LS.moves++;
    if(!legal(Q).length){if(inCheck(Q,Q.t)){badge(m.to,1);stepDone(`Checkmate in ${LS.moves} moves!`)}else{coach('Stalemate — it’s a draw','The king had no legal moves but wasn’t in check. Restart and leave the king a square to move to.');S.lock=true;ui()}return}
    S.lock=true;coach('Your task',`${st.text} Moves: ${LS.moves}.`);ui();
    S.timer=setTimeout(()=>{const R=S.L.pos[S.ply],d=defend(R);const before=R.b.filter(p=>p&&p<'a').length;const T=pushMove(d,false);S.lock=false;
      const lost=T.b.filter(p=>p&&p<'a').length<before;
      if(lost){coach('Oops — piece lost','The king captured an undefended piece. Restart and keep your pieces protected or far away.');S.lock=true}
      else if(!legal(T).length){coach('Stalemate','No legal moves for you? Restart.');S.lock=true}
      ui()},420)}}
// 'line' steps: you play your side of a scripted sequence; the other side's moves are played for you
const lkey=s=>s.replace(/[+#!?]/g,'');
const lnum=k=>{const b=S.L.pos[0].t==='b',p=k+(b?1:0);return Math.floor(p/2)+1+(p%2?'… ':'. ')};
const lineHint=st=>(st.hints&&st.hints[Math.floor(S.ply/2)])||st.hint||'Look for the most forcing move: checks, captures and threats.';
function lineMove(st,P,m,dragged){const k=S.ply,want=LS.seq[k];
  if(lkey(toSan(P,m))!==lkey(want)){LS.fails++;flash(m.from,'bad');badge(m.from,0);board.classList.remove('shake');void board.offsetWidth;board.classList.add('shake');
    coach('Try again',(LS.fails>=2?'Hint: '+lineHint(st):'That’s not the move here.')+(LS.fails===1?' Tap Hint if you’re stuck.':''));ui();return}
  pushMove(m,false,dragged);flash(m.to,'good');badge(m.to,1);LS.fails=0;
  if(k+1>=LS.seq.length){stepDone(st.ok||'Correct!');return}
  S.lock=true;coach('Good move!',(st.notes&&st.notes[k])||'Now watch the reply…');ui();
  S.timer=setTimeout(()=>{const R=S.L.pos[S.ply],r=parseSan(R,LS.seq[k+1]);if(!r)return;pushMove(r,false);S.lock=false;
    if(k+2>=LS.seq.length){stepDone(st.ok||'Correct!');return}
    coach('Your move',`${COL(R.t)} played ${lnum(k+1)}${toSan(R,r)}. ${(st.notes&&st.notes[k+1])||''}`);ui()},650)}
// lone-king defender: grab free pieces, avoid mate-in-1, stay central and mobile
function defend(P){const L=legal(P);let best=null,bs=-1e9;
  for(const m of L){const Q=make(P,m);let s=Math.random()*.5;
    if(m.cap)s+=1000;if(mateIn1(Q))s-=5000;
    const k=Q.b.indexOf('k'),f=k&7,r=k>>3;s-=(Math.abs(3.5-f)+Math.abs(3.5-r))*2;
    const N=Object.assign({},Q,{t:'b',ep:-1});s+=legal(N).length*.6;if(s>bs){bs=s;best=m}}return best}
function stepDone(msg){const st=LS.l.steps[LS.si],last=LS.si===LS.l.steps.length-1;LS.done=true;S.done=true;cardDone(st);
  if(last){store.learn[LS.l.id]=1;save();setTimeout(()=>confetti(70),200)}else if(!isCard(st))setTimeout(()=>confetti(24),150);
  coach(last?'Lesson complete!':isCard(st)&&!LS.bad?'Right!':'Nice!',msg,1);ui()}
const afterLesson=()=>{const i=LFLAT.indexOf(LS.src);return i<0?null:LFLAT.slice(i+1).find(l=>!store.learn[l.id])||LFLAT[i+1]||null};
function lessonUI(){drawBoard();const st=LS.l.steps[LS.si],n=LS.l.steps.length;
  $('pl').textContent=isCard(st)&&!st.warm?`Question ${LS.l.steps.slice(0,LS.si+1).filter(x=>isCard(x)&&!x.warm).length} of ${LS.l.steps.filter(x=>isCard(x)&&!x.warm).length}`:st.end||st.warm?'':`Step ${LS.si+1-(LS.l.steps[0].warm?1:0)} of ${LS.l.steps.filter(x=>!isCard(x)&&!x.end).length}`;
  $('pr').textContent=st.t==='stars'||st.t==='play'?`Moves: ${LS.moves}`:st.t==='line'?`Move ${Math.min(Math.floor(S.ply/2)+1,Math.ceil(LS.seq.length/2))} of ${Math.ceil(LS.seq.length/2)}`:'';
  $('pbar').style.width=((LS.si+(LS.done||st.t==='info'?1:0))/n*100)+'%';
  const last=LS.si===n-1,rec=LS.src.review;let a='';
  const link=st.link||(st.end&&!rec&&(LS.src.steps.at(-1).link)),linkB=c=>link?`<button class="btn${c}" id="l-link">${link==='pz'?'Go to Puzzles':'Go to Openings'}</button>`:'';
  if(st.end){const more=lrDue().length,nx=rec?nextLesson(LTR||'basics'):afterLesson();
    a=rec?(more?`<button class="btn pri" id="l-more">Review ${Math.min(more,LRSESSION)} more</button>`:'')+(nx?`<button class="btn${more?'':' pri'}" id="l-nextl">Next lesson</button>`:''):(nx?'<button class="btn pri" id="l-nextl">Next lesson →</button>':'')+linkB('');
    a+='<button class="btn" id="l-home">All lessons</button>'}
  else if(st.t==='ask')a=`<div class="opts">${LS.opts.map((k,x)=>`<button class="opt${LS.done?(k===0?' ok':k===LS.pick?' no':''):''}" data-o="${k}"${LS.done?' disabled':''}><i>${LS.done&&k===0?'✓':LS.done&&k===LS.pick?'✕':'ABC'[x]}</i>${lescape(st.opts[k])}</button>`).join('')}</div>`+(LS.done?'<button class="btn pri" id="l-next">Next →</button>':'');
  else if(st.t==='info'){a=last?linkB(' pri')+'<button class="btn" id="l-home">All lessons</button>':linkB('')+'<button class="btn pri" id="l-next">Next →</button>';
    if(last&&!store.learn[LS.l.id]){store.learn[LS.l.id]=1;save()}}
  else if(LS.done)a=last?'<button class="btn" id="l-home">All lessons</button>':'<button class="btn pri" id="l-next">Next →</button>';
  else a=((LS.hinted||LS.fails>=2)&&st.t!=='stars'&&st.t!=='play'?'<button class="btn" id="l-show">Show me</button>':st.t==='spot'?'<button class="btn" id="l-show">I don’t know</button>':'<button class="btn" id="l-hint">Hint</button>')+(st.t==='spot'?'':'<button class="btn" id="l-redo">Restart</button>');
  if(LS.l.guide&&last&&(st.t==='info'||LS.done))a=LS.l.after?'<button class="btn pri" id="l-after-play">Play it vs a bot</button><button class="btn" id="l-guide-go">Back to the lines</button>':'<button class="btn pri" id="l-guide-go">Start learning the lines →</button>';
  if(LS.si>0&&!isCard(st)&&!st.end&&!LS.l.steps[LS.si-1].warm)a='<button class="btn" id="l-prev" aria-label="Previous step">←</button>'+a;
  const c1=LS.l.steps.findIndex(x=>x.own);if(c1>0&&!isCard(st)&&!st.end&&LS.si<=(LS.l.steps[0].warm?1:0))a+='<button class="btn lskip" id="l-skip">I know this. Quiz me</button>';
  $('acts').innerHTML=a;$('why').classList.add('hide');
  if(LS.done&&innerWidth<=900){const b=$('l-next');if(b&&b.getBoundingClientRect().bottom>innerHeight)b.scrollIntoView({block:'nearest',behavior:'smooth'})}}
$('acts').addEventListener('click',e=>{if(S.kind!=='lesson')return;const o=e.target.closest('[data-o]');if(o){askPick(+o.dataset.o);return}
  const id=e.target.id,st=LS.l.steps[LS.si];
  if(id==='l-next')startStep(LS.si+1);if(id==='l-prev')startStep(LS.si-1);if(id==='l-redo')startStep(LS.si);
  if(id==='l-skip')startStep(LS.l.steps.findIndex(x=>x.own));if(id==='l-more')openReview();if(id==='l-show')showMe();
  if(id==='l-after-play'){const c=COURSES.find(x=>x.id===LS.l.guide);if(c){tab='play';setTabs();startGame({elo:PL.elo,col:c.side,sans:[],course:c.id})}return}
  if(id==='l-guide-go'){const c=COURSES.find(x=>x.id===LS.l.guide);if(c){tab='open';setTabs();open(c,c.ord[0],stat(c,c.ord[0])==='new'?'learn':'drill')}return}
  if(id==='l-home')learnHome();if(id==='l-nextl')openLesson(LS.src.review?nextLesson(LTR||'basics'):afterLesson());
  if(id==='l-link'){if((st.link||LS.src.steps.at(-1).link)==='pz')pzHome();else home()}
  if(id==='l-hint'){LS.hinted=true;cardMiss(st);coach('Hint',st.t==='line'?lineHint(st):st.hint||(st.t==='stars'?'Plan a route: which star can you reach in one move?':'Look carefully at every piece.'));ui()}});
