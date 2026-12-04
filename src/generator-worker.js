// Chess Lab — Web Worker body for the experimental puzzle generator (loaded with rules/openings/engine before it).
// It plays games out of real opening lines (good moves with occasional blunders), and keeps a position when the
// engine finds exactly one winning tactic that matches the chosen options. It keeps going after each find, so the
// page can ask for several puzzles; the page stops it.
// difficulty presets: how the games are played and how hard the search looks, plus a rating window
const MODES={easy:{blunder:.2,all:false,deep:false,maxAtk:2,ok:z=>z.r<=1250},
  medium:{blunder:.16,all:false,deep:false,maxAtk:3,ok:z=>z.th!=='Hanging piece'&&z.r>=950&&z.r<=1750},
  hard:{blunder:.06,all:true,deep:true,maxAtk:4,ok:z=>z.kd>=3||z.r>=1500}};
const THEMES={any:()=>true,mate1:z=>z.th==='Mate in 1',mate2:z=>/^Mate in [2-9]/.test(z.th),mate:z=>/^Mate/.test(z.th),
  fork:z=>z.th==='Fork',hanging:z=>z.th==='Hanging piece',material:z=>z.th==='Win material'};
// options → does this puzzle qualify? (also used by the tests)
function genAccept(z,o){const M=MODES[o.mode||'medium'];
  const you=Math.ceil((z.moves.split(' ').length-1)/2); // your moves (the first move is the opponent's mistake)
  if(!M.ok(z)||!(THEMES[o.theme||'any']||THEMES.any)(z))return false;
  if(o.len==='1'&&you!==1||o.len==='2'&&you!==2||o.len==='3'&&you<3)return false;
  if(o.phase==='early'&&z.mv>15||o.phase==='mid'&&z.mv<=15)return false;
  return true}
// which courses to play out: one course, a group (w / e4 / d4), or all
function genPool(course){return COURSES.filter(c=>c.grp!=='tr'&&(course==='any'||c.id===course||course==='grp:'+c.grp))}
onmessage=e=>{const o=e.data,{mode,side}=o,M=MODES[mode],pool=genPool(o.course||'any');
  const mateOnly=/^mate/.test(o.theme||''),deep=M.deep||mateOnly;
  let games=0,checked=0,found=0,t0=Date.now(),last=0;
  const prog=(c,ply)=>{const now=Date.now();if(now-last>250){last=now;postMessage({type:'p',games,checked,found,ply,src:c.name,ms:now-t0})}};
  for(;;){const c=pool[Math.floor(Math.random()*pool.length)],l=c.lines[Math.floor(Math.random()*c.lines.length)];games++;
    const start=parseLine(l[1]);let P=start.pos.at(-1);const base=start.mv.length;
    for(let ply=0;ply<40;ply++){const L=legal(P);if(!L.length)break;prog(c,ply);
      const blunder=ply>=2&&Math.random()<M.blunder;let m;
      if(blunder)m=L[Math.floor(Math.random()*L.length)];
      else{m=gbest(P,2).m;if(Math.random()<.12){const sc=L.map(x=>[x,-gsearch(make(P,x),1,-1e9,1e9,1)]).sort((a,b)=>b[1]-a[1]);const ok=sc.filter(x=>x[1]>=sc[0][1]-40);m=ok[Math.floor(Math.random()*ok.length)][0]}}
      const prev=P;P=make(P,m);
      if(!(blunder||(M.all&&ply>=3)))continue;
      if(side!=='any'&&P.t!==side)continue;
      const mv=Math.floor((base+ply)/2)+1;
      if(o.phase==='early'&&mv>15||o.phase==='mid'&&mv<=15)continue;
      // realistic: before the mistake the game was still competitive (material within 3, no free win already on)
      if(o.realistic!==false){const me=P.t;try{const bal=gmat(prev)*(prev.t===me?1:-1),q=gqs(prev,-1e9,1e9,0,0)*(prev.t===me?1:-1);if(Math.abs(bal)>300||Math.abs(q)>250)continue}catch(err){continue}}
      checked++;prog(c,ply);
      const res=analyze(P,deep,M.maxAtk);if(!res)continue;
      let kd=0;if(mode!=='easy'){kd=5;for(let d=1;d<=4;d++){if(toSan(P,gbest(P,d).m)===toSan(P,res.line[0])){kd=d;break}}}
      const{r,san}=grate(P,res,kd);
      const z={fen:toFen(prev),moves:[toSan(prev,m)].concat(san).join(' '),r,th:gtheme(P,res),src:c.name,kd,line:l[0],mv};
      if(!genAccept(z,o))continue;
      found++;postMessage({type:'done',z,games,checked,found,ms:Date.now()-t0});break}}
};
