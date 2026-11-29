// Chess Lab — Web Worker body for the experimental puzzle generator (loaded with rules/openings/engine before it).
// difficulty presets
const MODES={easy:{blunder:.2,all:false,deep:false,maxAtk:2,ok:z=>z.r<1200},
  medium:{blunder:.16,all:false,deep:false,maxAtk:3,ok:z=>z.th!=='Hanging piece'&&z.r>=950&&z.r<1700},
  hard:{blunder:.06,all:true,deep:true,maxAtk:4,ok:z=>z.kd>=3}};
onmessage=e=>{const{mode,side,course}=e.data,M=MODES[mode];
  const pool=COURSES.filter(c=>(course==='any'||c.id===course)&&c.grp!=='tr');
  let games=0,checked=0,t0=Date.now(),last=0;
  const prog=(c,ply)=>{const now=Date.now();if(now-last>250){last=now;postMessage({type:'p',games,checked,ply,src:c.name,ms:now-t0})}};
  for(;;){const c=pool[Math.floor(Math.random()*pool.length)],l=c.lines[Math.floor(Math.random()*c.lines.length)];games++;
    let P=parseLine(l[1]).pos.slice(-1)[0];
    for(let ply=0;ply<40;ply++){const L=legal(P);if(!L.length)break;prog(c,ply);
      const blunder=ply>=2&&Math.random()<M.blunder;let m;
      if(blunder)m=L[Math.floor(Math.random()*L.length)];
      else{m=gbest(P,2).m;if(Math.random()<.12){const sc=L.map(x=>[x,-gsearch(make(P,x),1,-1e9,1e9,1)]).sort((a,b)=>b[1]-a[1]);const ok=sc.filter(x=>x[1]>=sc[0][1]-40);m=ok[Math.floor(Math.random()*ok.length)][0]}}
      const prev=P;P=make(P,m);
      if(!(blunder||(M.all&&ply>=3)))continue;
      if(side!=='any'&&P.t!==side)continue;
      checked++;prog(c,ply);
      const res=analyze(P,M.deep,M.maxAtk);if(!res)continue;
      let kd=0;if(mode!=='easy'){kd=5;for(let d=1;d<=4;d++){if(toSan(P,gbest(P,d).m)===toSan(P,res.line[0])){kd=d;break}}}
      const{r,san}=grate(P,res,kd);
      const z={fen:toFen(prev),moves:[toSan(prev,m)].concat(san).join(' '),r,th:gtheme(P,res),src:c.name,kd,line:l[0]};
      if(!M.ok(z))continue;
      postMessage({type:'done',z,games,checked,ms:Date.now()-t0});return}}
};
