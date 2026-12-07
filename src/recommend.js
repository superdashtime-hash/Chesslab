// Chess Lab — "What to work on next": after a game against a bot or a friend, suggests opening lines,
// lessons and puzzle themes based on what happened in that game:
//  • the opening: where you left known theory, and the course line that shows the main move;
//  • tactics: pieces you left hanging, free material or mates you missed (refined by Game Review);
//  • the ending: how you were mated, or a won position you couldn't convert.
const REC={key:null,list:[]};
const recToks=new Map();
const sanKey=s=>s.replace(/[+#!?]/g,'');
function lineToks(c,i){const id=c.id+':'+i;if(!recToks.has(id))recToks.set(id,c.lines[i][1].trim().split(/\s+/).map(sanKey));return recToks.get(id)}
const lessonById=id=>LFLAT.find(l=>l.id===id)||(typeof defLessonById==='function'?defLessonById(id):undefined);
const lessonDone=id=>!!(store.learn&&store.learn[id]);
const hasTheme=th=>PZ.some(z=>!z.gen&&z.th===th);
const moveNo=i=>Math.floor(i/2)+1;

// ---- opening: compare the game with every line in the opening database ----
function recOpening(G,user){if(toFen(G.pos[0])!==toFen(startPos()))return null;const sans=G.mv.map(x=>x.san),g=sans.map(sanKey);let best=null;
  for(const c of COURSES){if(c.side!==user)continue;c.lines.forEach((l,i)=>{const t=lineToks(c,i);let k=0;while(k<t.length&&k<g.length&&t[k]===g[k])k++;
    if(!best||k>best.k||(k===best.k&&!l[4]&&c.lines[best.i][4]))best={c,i,k}})}
  if(!best||best.k>=g.length)return null;
  const k=best.k,userMoved=(k%2===0)===(user==='w');
  if(userMoved){
    // a move that's in any course (e.g. a main line for the other side) is theory, not a mistake
    if(COURSES.some(c=>c.lines.some((l,i)=>{const t=lineToks(c,i);return t.length>k&&t[k]===g[k]&&t.slice(0,k).every((x,j)=>x===g[j])})))return null;
    // lines in your repertoire (courses for your colour) that reach this position and continue
    const cand=[];for(const c of COURSES){if(c.side!==user)continue;c.lines.forEach((l,i)=>{const t=lineToks(c,i);if(t.length>k&&t.slice(0,k).every((x,j)=>x===g[j]))cand.push({c,i,next:t[k],dev:!!l[4],elo:l[3]})})}
    if(!cand.length)return k<12?{lesson:'principles',why:`You left known opening theory on move ${moveNo(k)} with ${num(k)}${sans[k]}. Opening principles help when you’re on your own early.`}:null;
    const freq={};for(const x of cand)freq[x.next]=(freq[x.next]||0)+(x.dev?1:3);
    const top=Object.keys(freq).sort((a,b)=>freq[b]-freq[a])[0],pick=cand.filter(x=>x.next===top).sort((a,b)=>a.dev-b.dev||a.elo-b.elo)[0];
    return{line:pick,why:`On move ${moveNo(k)} you played ${num(k)}${sans[k]}, which isn’t in the opening courses. The ${pick.c.name} course plays ${num(k)}${top} here.`,k}}
  // your opponent left the book: if you were following one of your own lines, make sure it's learned
  const c=best.c,l=c.lines[best.i];
  if(k>=4&&stat(c,best.i)!=='ok')return{line:{c,i:best.i},why:`You followed ${c.name}: ${l[0]} for ${Math.ceil(k/2)} moves before your opponent left the book with ${num(k)}${sans[k]}. Lock the line in.`,k};
  return null}

// ---- tactics: quick capture-sequence check of each of your moves ----
function recTactics(G,user){const hung=[],missed=[],mates=[],allowed=[];
  const u=P=>P.t===user?gqs(P,-1e9,1e9,0,0):-gqs(P,-1e9,1e9,0,0);
  for(let i=0;i<Math.min(G.mv.length,160);i++){const P0=G.pos[i];if(P0.t!==user)continue;const P1=G.pos[i+1],m=G.mv[i].m;
    const mt=mateIn1(P0);if(mt){const n=make(P0,m);if(!(inCheck(n,n.t)&&!legal(n).length))mates.push(i);continue}
    const am=mateIn1(P1);if(am){allowed.push([i,toSan(P1,am)]);continue}
    if(inCheck(P0,P0.t))continue;
    const avail=gqs(P0,-1e9,1e9,0,0)-gmat(P0),drop=u(P0)-u(P1);
    if(drop<250)continue;
    if(avail>=250&&!m.cap)missed.push(i);else if(gqs(P1,-1e9,1e9,0,0)-gmat(P1)>=250)hung.push(i)}
  return{hung,missed,mates,allowed}}

// ---- Game Review (when it has run): themes of the better moves you missed ----
function recReview(G,user){if(!RV.done||RV.gid!==G)return null;const th={},at={};
  G.mv.forEach((x,i)=>{if(G.pos[i].t!==user||!['miss','blunder','mistake'].includes(RV.cls[i]))return;const b=RV.best[i];if(!b)return;
    const P=G.pos[i],n=make(P,b);let t;
    if(inCheck(n,n.t)&&!legal(n).length)t='Mate in 1';
    else if(Math.abs(RV.ev[i]||0)>=9000&&(RV.ev[i]>0)===(user==='w'))t='Mate in 2';
    else t=gtheme(P,{line:[b],mate:0});
    if(!hasTheme(t))t='Win material';th[t]=(th[t]||0)+1;(at[t]=at[t]||[]).push(i)});
  const top=Object.keys(th).sort((a,b)=>th[b]-th[a]);return top.length?{theme:top[0],n:th[top[0]],at:at[top[0]],total:Object.values(th).reduce((a,b)=>a+b,0)}:null}

// ---- how the game ended ----
function recEnding(G,user,r,how){const P=G.pos.at(-1),opp=user==='w'?'b':'w',out=[];
  const mat=s=>P.b.reduce((t,p)=>t+(p&&(p<'a'?'w':'b')===s?GV[p.toUpperCase()]:0),0),ahead=mat(user)-mat(opp);
  const has=pc=>P.b.includes(user==='w'?pc:pc.toLowerCase());
  if(how==='Checkmate'&&r===0){const k=P.b.indexOf(user==='w'?'K':'k'),back=(k>>3)===(user==='w'?7:0);
    const last=G.mv.at(-1).m,byLine=back&&'RQ'.includes(last.promo||last.p)&&(last.to>>3)===(k>>3);
    if(byLine&&hasTheme('Back rank'))out.push({pz:'Back rank',why:'You were mated on your back rank. Back-rank puzzles train you to spot it — and to give your king an escape square.'});
    else out.push({pz:'Mate in 1',why:'You were checkmated. Mate-in-one puzzles train you to see mating patterns — for both sides.'});
    if(!lessonDone('escape'))out.push({lesson:'escape',why:'Review the three ways to get out of check.'})}
  if(how==='Checkmate'&&r===1&&hasTheme('Mate in 2'))out.push({pz:'Mate in 2',why:'Nice mate! Mate-in-two puzzles help you find the next one faster.',low:1});
  // pawn and rook endings: point to the 1600+ endgame lessons
  const kinds=s=>P.b.filter(p=>p&&(p<'a'?'w':'b')===s&&!'Kk'.includes(p)).map(p=>p.toUpperCase()).sort().join('').replace(/P/g,'');
  const mine=kinds(user),theirs=kinds(opp),pawnEnd=!mine&&!theirs,rookEnd=mine==='R'&&theirs==='R';
  if(pawnEnd&&r!==1&&ahead>=100)out.push({lesson:'opposition',why:'You had an extra pawn in a king-and-pawn ending but didn’t win. Opposition and key squares decide these endings.'});
  if(rookEnd&&r!==1&&ahead>=100)out.push({lesson:'lucena',why:'You were a pawn up in a rook ending and didn’t win. Learn the Lucena method for converting it.'});
  if(rookEnd&&r===0&&ahead<=-100)out.push({lesson:'philidor',why:'You lost a rook ending a pawn down. The Philidor defence draws many of them.'});
  if(r===.5&&ahead>=300){
    if(how==='Stalemate')out.push({lesson:'stalemate',why:'You were ahead but stalemated your opponent, so it ended as a draw. Learn how to avoid stalemate when winning.'});
    const rooks=P.b.filter(p=>p===(user==='w'?'R':'r')).length,l=has('Q')?'kqk':rooks>=2?'ladder':rooks?'krk':'promo';
    out.push({lesson:l,why:`You finished ${Math.round(ahead/100)} points of material ahead but only drew (${how.toLowerCase()}). Practise converting won endgames.`})}
  return out}

// ---- put it together ----
function recCompute(G,user,r,how){const out=[],seen=new Set(),add=x=>{const id=x.line?'l'+x.line.c.id+x.line.i:x.lesson?'s'+x.lesson:'p'+x.pz;if(seen.has(id))return;
  if(x.lesson&&!lessonById(x.lesson))return;if(x.pz&&!hasTheme(x.pz))return;seen.add(id);out.push(x)};
  const op=recOpening(G,user);if(op)add(op);
  const rv=recReview(G,user);
  if(rv)add({pz:rv.theme,why:`Game Review found ${rv.total} move${rv.total>1?'s':''} where you missed something better — most often a ${rv.theme.toLowerCase()} tactic (move${rv.at.length>1?'s':''} ${rv.at.slice(0,4).map(moveNo).join(', ')}).`});
  const t=recTactics(G,user);
  if(t.allowed.length){const[i,san]=t.allowed[0];add({pz:'Mate in 1',why:`Your move ${num(i)}${G.mv[i].san} allowed checkmate in one (${san}). Before each move, check every check your opponent could give.`});
    if(!lessonDone('mate'))add({lesson:'mate',why:'Learn how checkmates happen so you can spot the threats against your king.'})}
  if(t.mates.length)add({pz:'Mate in 1',why:`You had checkmate in one on move ${t.mates.slice(0,3).map(moveNo).join(', ')} but played something else.`});
  if(t.hung.length){add({pz:'Hanging piece',why:`You left material unprotected ${t.hung.length===1?'once':t.hung.length+' times'} (move ${t.hung.slice(0,4).map(moveNo).join(', ')}). Before each move, check what your opponent can capture.`});
    if(!lessonDone('values'))add({lesson:'values',why:'Know what each piece is worth so you can tell good trades from bad ones.'})}
  if(t.missed.length){add({pz:'Win material',why:`You missed a chance to win material on move ${t.missed.slice(0,4).map(moveNo).join(', ')}. Look for loose pieces before every move.`});
    if(!lessonDone('tactics'))add({lesson:'tactics',why:'Forks, pins and skewers — the patterns behind most won material.'})}
  for(const x of recEnding(G,user,r,how))if(!x.low||out.length<2)add(x);
  if(!out.length&&r===1)add({pz:'Fork',why:'A clean game! Keep your tactics sharp with fork puzzles.'});
  if(!out.length)add({lesson:'principles',why:'Review the opening principles — develop, control the centre, castle early.'});
  return out.slice(0,3)}

function recState(){if(S.kind==='play'&&PL.over)return{user:PL.user,r:PL.over.r,how:PL.over.how,opp:oppName()};
  if(S.kind==='online'&&ON.g&&ON.g.status==='over')return{user:ON.me,r:ON.me==='w'?ON.g.res:1-ON.g.res,how:ON.g.how||'',opp:oppNm()};return null}
function recRender(){const el=$('recs'),st=recState();if(!st||!S.L||S.L.mv.length<2){el.classList.add('hide');return}
  const key=S.L.mv.length+':'+(RV.done&&RV.gid===S.L?'rv':'')+':'+st.how;
  if(REC.key!==key||REC.G!==S.L){REC.key=key;REC.G=S.L;REC.list=recCompute(S.L,st.user,st.r,st.how.replace(/^(White|Black) resigned$/,'Resigned'))}
  const tag=x=>x.line?'Opening':x.lesson?'Lesson':'Puzzles',
    ttl=x=>x.line?`${x.line.c.name}: ${x.line.c.lines[x.line.i][0]}`:x.lesson?lessonById(x.lesson).title:`${x.pz} puzzles`,
    btn=x=>x.line?(stat(x.line.c,x.line.i)==='new'?'Learn this line':'Drill this line'):x.lesson?(lessonDone(x.lesson)?'Review lesson':'Start lesson'):'Practise';
  el.innerHTML='<h3>What to work on next</h3>'+REC.list.map((x,k)=>`<div class="rec"><div><small>${tag(x)}</small><b>${esc(ttl(x))}</b><p>${esc(x.why)}</p></div><button class="btn${k?'':' pri'}" data-rec="${k}">${btn(x)}</button></div>`).join('');
  el.classList.remove('hide')}
$('recs').addEventListener('click',e=>{const b=e.target.closest('[data-rec]');if(!b)return;const x=REC.list[+b.dataset.rec];if(!x)return;
  if(S.kind==='online')onLeave();clearTimeout(S.timer);clearFx();stopReview();S.queue=[];endShuffle();$('recs').classList.add('hide');window.scrollTo(0,0);
  if(x.line){tab='open';setTabs();open(x.line.c,x.line.i,stat(x.line.c,x.line.i)==='new'?'learn':'drill')}
  else if(x.lesson){tab='learn';setTabs();openLesson(lessonById(x.lesson))}
  else{pzTh=x.pz;pzLvl='all';pzPh='all';pzCat='all';pzHome();nextPz()}});
ui=(f=>function(){f();recRender()})(ui);
