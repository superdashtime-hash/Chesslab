// Chess Lab — Defence tab: how to meet popular openings, their traps and attacks, and general defensive skills.
// Content in defense-data.js (checked with Stockfish), popularity in data/defense-pop.js. Each entry becomes a lesson
// on the shared lesson player (learn.js): the opponent's idea → the critical moment (find the safe move; the tempting
// mistake is explained and shown) → play the recommended set-up yourself → plans, course link and bot practice.
let DEFF='all';
const defPop=d=>typeof DEF_POP!=='undefined'&&DEF_POP[d.id]||0;
const defPopTxt=d=>{const p=defPop(d);return p>=0.1?`Seen in ~${p<1?p.toFixed(1):Math.round(p*10)/10}% of club games`:'Rare — but it costs games'};
const DGRP={e4:'You’re Black against 1.e4',d4:'You’re Black against 1.d4 and others',w:'You’re White: Black’s traps and gambits',wd:'You’re White against Black’s main defences'};
// moves with numbers, starting at ply k
const defFmt=(k,sans)=>sans.map((s,j)=>((k+j)%2===0?num(k+j):j===0?num(k+j):'')+s).join(' ');
function defLesson(d){const me=d.you,you=me==='w'?'White':'Black',L0=parseFrom(startPos(),d.start),P0=L0.pos.at(-1),steps=[],tip=d.tips||{};
  const lm=L0.mv.at(-1).m;
  steps.push({t:'info',fen:toFen(P0),marks:[['a',sqName(lm.from),sqName(lm.to),'b']],text:`You play ${you}. ${capS(d.idea)} ${defPop(d)>=0.1?`(${defPopTxt(d)}.)`:''}`});
  if(d.crit){const C0=parseFrom(startPos(),d.crit.at),P=C0.pos.at(-1),k=C0.mv.length,c=d.crit,best=parseSan(P,c.ok[0]);
    steps.push({t:'task',fen:toFen(P),goal:'san',san:c.ok,hint:c.hint,bad:c.bad,badWhy:c.badWhy,
      text:`Critical moment (after ${defFmt(Math.max(0,k-1),[C0.mv[k-1].san])}). ${capS(c.threat)} What do you play?`,
      ok:`${d.grp==='wd'?'Well spotted.':'Good defence.'} ${num(k)}${c.ok[0]}: ${lc(explain(P,best,C0.mv[k-1]))}`+(c.ok.length>1?` Also fine: ${c.ok.slice(1).join(', ')}.`:'')});
    if(c.bad){const T=parseFrom(make(P,parseSan(P,c.bad)),c.punish),E=T.pos.at(-1),lt=T.mv.at(-1).m;
      steps.push({t:'info',fen:toFen(E),marks:[['a',sqName(lt.from),sqName(lt.to),'r']],text:`The trap: ${defFmt(k,[c.bad+'?'])} ${defFmt(k+1,T.mv.map(x=>x.san))}. ${capS(c.badWhy)}`})}}
  // play the set-up yourself (the line step starts on your move)
  const G=parseFrom(startPos(),d.line),s0=me==='w'?0:1,seq=G.mv.slice(s0),hints=[],notes={};
  seq.forEach((x,k)=>{const j=k+s0,ex=tip[x.san]||capS(explain(G.pos[j],x.m,G.mv[j-1]));if(k%2===0){hints.push(tip[x.san]?`Play ${x.san}. ${tip[x.san]}`:`Play ${x.san}: ${lc(ex)}`);notes[k]=ex}else notes[k]=ex});
  steps.push({t:'line',fen:toFen(G.pos[s0]),line:seq.map(x=>x.san).join(' '),hints,notes,text:`Now play the recommended way yourself: ${defFmt(0,G.mv.slice(0,Math.min(G.mv.length,s0+6)).map(x=>x.san))}… You make your moves; the replies come automatically. Tap Hint if you’re stuck.`,ok:'Well played — that’s the set-up.'});
  const cs=(d.courses||[]).map(id=>COURSES.find(c=>c.id===id)).filter(Boolean);
  steps.push({t:'info',fen:toFen(G.pos.at(-1)),text:'Plans to remember: • '+d.plans.join(' • ')+(cs.length?` • To go deeper, learn the ${cs.map(c=>c.name).join(' / ')} course.`:'')});
  return{id:'def-'+d.id,title:d.name,desc:d.short,side:me,def:d.id,steps}}
function defSkillLesson(k){const P=k.fen?fromFen(k.fen):parseFrom(startPos(),k.at).pos.at(-1),steps=[];
  steps.push({t:'info',fen:toFen(P),text:k.intro});
  steps.push({t:'task',fen:toFen(P),goal:'san',san:k.ok,hint:k.hint,bad:k.bad,badWhy:k.badWhy,text:`${COL(P.t)} to move. ${k.hint}`,ok:`Right. ${toSan(P,parseSan(P,k.ok[0]))}: ${lc(explain(P,parseSan(P,k.ok[0])))}`+(k.ok.length>1?` Also fine: ${k.ok.slice(1).join(', ')}.`:'')});
  if(k.bad){const T=parseFrom(make(P,parseSan(P,k.bad)),k.punish),lt=T.mv.at(-1).m;steps.push({t:'info',fen:toFen(T.pos.at(-1)),marks:[['a',sqName(lt.from),sqName(lt.to),'r']],text:`Why not ${k.bad}? ${k.badWhy}`})}
  steps.push({t:'info',fen:toFen(P),text:k.sum});
  return{id:'def-'+k.id,title:k.name,desc:k.short,side:P.t,def:'skill',steps}}
function defLessonById(id){if(!id||!id.startsWith('def-'))return;const k=id.slice(4),d=DEF.find(x=>x.id===k);if(d)return defLesson(d);const s=DSKILL.find(x=>x.id===k);if(s)return defSkillLesson(s)}
function defOpen(l){if(!l)return;S.queue=[];endShuffle();tab='def';setTabs();openLesson(l);$('defhome').classList.add('hide')}
// ---- the tab ----
function defHome(){tab='def';setTabs();if(typeof genStop==='function')genStop();if(typeof stopReview==='function'&&RV.on)stopReview();
  for(const id of['study','home','pzhome','learnhome','playhome'])$(id).classList.add('hide');$('defhome').classList.remove('hide');
  const all=DEF.length+DSKILL.length,done=[...DEF,...DSKILL].filter(x=>store.learn&&store.learn['def-'+x.id]).length,npz=PZ.filter(z=>!z.gen&&(z.cat||[]).includes('Defence')).length;
  $('dstats').innerHTML=`<div class="stat"><b>${done}/${all}</b><span>defences learned</span></div>`+(npz?`<button class="btn" id="dpz">Defence puzzles (${npz})</button>`:'');
  if(npz)$('dpz').onclick=()=>{pzCat='Defence';pzTh='all';pzLvl='all';pzPh='all';PZMORE={};pzHome()};
  $('dchips').innerHTML=[['all','All'],['e4','Black vs 1.e4'],['d4','Black vs 1.d4 & others'],['w','As White'],['sk','Defensive skills']].map(([k,t])=>`<button class="chip" data-df="${k}" aria-pressed="${DEFF===k}">${t}</button>`).join('');
  const card=(id,P,flip,title,sub,tag)=>`<button class="card" data-def="${id}"><div class="mini">${miniSqs(P.b,flip)}</div><div><h3>${title}</h3><small>${sub}</small>${store.learn&&store.learn['def-'+id]?'<span class="res ok">✓ Done</span>':`<span class="tag">${tag}</span>`}</div></button>`;
  let h='';
  if(DEFF==='all'||DEFF==='sk')h+=`<h2 class="grp">Defensive skills</h2><div class="grid">`+DSKILL.map(k=>{const P=k.fen?fromFen(k.fen):parseFrom(startPos(),k.at).pos.at(-1);return card(k.id,P,P.t==='b',k.name,k.short,'Skill')}).join('')+'</div>';
  for(const g of['e4','d4','wd','w']){if(DEFF!=='all'&&DEFF!==g&&!(DEFF==='w'&&g==='wd'))continue;const list=DEF.filter(d=>d.grp===g).sort((a,b)=>defPop(b)-defPop(a));
    h+=`<h2 class="grp">${DGRP[g]}</h2><div class="grid">`+list.map(d=>{const P=parseFrom(startPos(),d.crit?d.crit.at:d.start).pos.at(-1);return card(d.id,P,d.you==='b',d.name,d.short,defPopTxt(d))}).join('')+'</div>'}
  $('dshelf').innerHTML=h}
$('dshelf').addEventListener('click',e=>{const b=e.target.closest('[data-def]');if(b)defOpen(defLessonById('def-'+b.dataset.def))});
$('dchips').addEventListener('click',e=>{const b=e.target.closest('[data-df]');if(b){DEFF=b.dataset.df;defHome()}});
// ---- hooks ----
setTabs=(f=>function(){f();const d=$('defhome');if(d&&tab!=='def')d.classList.add('hide')})(setTabs);
// the tempting mistake at a critical moment gets its own explanation
goalOk=(f=>function(st,P,m){if(st.bad&&st.badWhy&&toSan(P,m).replace(/[+#]/g,'')===st.bad.replace(/[+#?!]/g,''))return st.badWhy;return f(st,P,m)})(goalOk);
// last step of a Defence lesson: course, bot practice, back to the tab
lessonUI=(f=>function(){f();const l=LS.l;if(!l||!l.def)return;const st=l.steps[LS.si],last=LS.si===l.steps.length-1;if(!last||!(st.t==='info'||LS.done))return;
  const d=DEF.find(x=>x.id===l.def),c=d&&(d.courses||[]).map(id=>COURSES.find(x=>x.id===id)).find(Boolean);
  $('acts').innerHTML=(LS.si>0?'<button class="btn" id="l-prev">←</button>':'')+(d?`<button class="btn pri" id="d-play">Practise it vs a bot</button>`:'')+(c?`<button class="btn" id="d-course">Learn the ${esc(c.name)}</button>`:'')+`<button class="btn${d?'':' pri'}" id="d-home">All defences</button>`})(lessonUI);
$('acts').addEventListener('click',e=>{if(S.kind!=='lesson'||!LS.l||!LS.l.def)return;const id=e.target.id,d=DEF.find(x=>x.id===LS.l.def);
  if(id==='d-home')defHome();
  if(id==='d-play'&&d){tab='play';setTabs();startGame({elo:PL.elo,col:d.you,sans:d.start.split(' ')})}
  if(id==='d-course'&&d){const c=(d.courses||[]).map(i=>COURSES.find(x=>x.id===i)).find(Boolean);if(c){tab='open';setTabs();open(c,c.ord[0],stat(c,c.ord[0])==='new'?'learn':'drill')}}});
// after a game you didn't win: if your opponent played one of these openings, suggest its Defence lesson first
recCompute=(f=>function(G,user,r,how){const out=f(G,user,r,how);if(r===1)return out;
  const g=G.mv.map(x=>x.san.replace(/[+#]/g,'')),d=DEF.filter(x=>x.you===user).find(x=>{const t=x.start.split(' ').map(s=>s.replace(/[+#]/g,''));return t.every((s,i)=>g[i]===s)});
  if(d&&!out.some(x=>x.lesson==='def-'+d.id))out.unshift({lesson:'def-'+d.id,why:`Your opponent played the ${d.name.replace(/ \(.*\)$/,'')}. The Defence tab shows its idea, the critical moment and how to meet it.`});
  return out})(recCompute);
