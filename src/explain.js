// Chess Lab — rule-based move explanations, computed from the position.
// ===== move explanations (works from the actual position) =====
const XV={P:1,N:3,B:3,R:5,Q:9,K:100},XN={P:'pawn',N:'knight',B:'bishop',R:'rook',Q:'queen',K:'king'};
const COL=c=>c==='w'?'White':'Black';
const pname=p=>XN[p.toUpperCase()];
// enemy pieces attacked by the piece standing on sq (in position P, piece colour c)
function hits(P,sq,c){const T=Object.assign({},P,{t:c,ep:-1});const out=[];for(const m of gen(T))if(m.from===sq&&m.cap&&!m.ep&&!out.includes(m.to))out.push(m.to);return out}
function allHits(P,c,skip){const T=Object.assign({},P,{t:c,ep:-1}),out=new Map();for(const m of gen(T))if(m.cap&&!m.ep&&m.from!==skip){if(!out.has(m.to))out.set(m.to,m.from)}return out}
const defended=(P,sq,c)=>attacked(P.b,sq,c);
function kingSq(P,c){return P.b.indexOf(c==='w'?'K':'k')}
function rayPin(Q,from,c){// sliders: pin / skewer along a line from the moved piece
  const u=Q.b[from].toUpperCase(),dirs=u==='B'?DG:u==='R'?OR:u==='Q'?AL:null;if(!dirs)return null;
  for(const[a,b]of dirs){let x=(from&7)+a,y=(from>>3)+b,first=-1;
    while(on(x,y)){const s=y*8+x,p=Q.b[s];if(p){if(side(p)===c)break;if(first<0)first=s;else{const A=Q.b[first].toUpperCase(),B=p.toUpperCase();
          if(B==='K'&&A!=='K'&&A!=='P')return `pins the ${XN[A]} on ${sqName(first)} to the king`;
          if(A==='K'&&XV[B]>=3)return `skewers the king — the ${XN[B]} on ${sqName(s)} is next`;
          if(XV[B]>XV[A]&&XV[B]>=5&&A!=='P')return `pins the ${XN[A]} on ${sqName(first)} to the ${XN[B]}`;
          break}}x+=a;y+=b}}
  return null}
function mateIn1(P){for(const m of legal(P)){const n=make(P,m);if(inCheck(n,n.t)&&!legal(n).length)return m}return null}
function explain(P,m,prev){
  const Q=make(P,m),me=P.t,op=Q.t,U=m.p,nm=XN[U],to=sqName(m.to),out=[];
  const chk=inCheck(Q,op),mate=chk&&!legal(Q).length;
  if(inCheck(P,me)){if(U==='K'&&!m.cap)out.push('gets the king out of check');else if(!m.cap)out.push('blocks the check')}
  if(m.castle)out.push(`castles ${m.castle==='K'?'kingside':'queenside'}, tucking the king away and bringing the rook toward the centre`);
  if(m.promo)out.push(`promotes to a ${XN[m.promo]}`);
  if(mate){const k=kingSq(Q,op),kr=k>>3;let pat='checkmate';
    const nb=[];for(const[a,b]of AL){const x=(k&7)+a,y=kr+b;if(on(x,y))nb.push(y*8+x)}
    if(U==='N'&&nb.every(s=>Q.b[s]&&side(Q.b[s])===op))pat='smothered mate — the king is boxed in by its own pieces';
    else if((kr===0||kr===7)&&(U==='R'||U==='Q')&&(m.to>>3)===kr)pat='back-rank mate — the king is trapped behind its own pawns';
    out.push(pat==='checkmate'?'checkmate!':pat+'!');return cap1(out.join(', and '))}
  // capture
  if(m.cap){const cn=pname(m.cap),back=defended(Q,m.to,op);
    if(prev&&prev.m.to===m.to&&prev.m.cap)out.push(`recaptures on ${to}`);
    else if(!back)out.push(m.cap.toUpperCase()==='P'?`wins the pawn on ${to}`:`wins the ${cn} on ${to} for free`);
    else if(XV[U]>XV[m.cap.toUpperCase()]+1&&U!=='K')out.push(`takes on ${to}, offering the ${nm} as a sacrifice`);
    else if(XV[U]<XV[m.cap.toUpperCase()])out.push(`wins the ${cn} for a ${nm}`);
    else out.push(`trades on ${to}`)}
  else if(U!=='K'&&U!=='P'&&XV[U]>=3&&defended(Q,m.to,op)&&(!defended(Q,m.to,me)||XV[U]>=5&&hitsBy(Q,m.to,op,XV[U]))){out.push(`offers the ${nm} as a sacrifice`)}
  // checks
  if(chk){const k=kingSq(Q,op),checkers=[];const T=Object.assign({},Q,{t:me,ep:-1});for(const x of gen(T))if(x.to===k&&!checkers.includes(x.from))checkers.push(x.from);
    if(checkers.length>1)out.push('gives double check — the king has to move');
    else if(checkers[0]!==m.to)out.push(`uncovers a discovered check from the ${pname(Q.b[checkers[0]])}`);
    else out.push('gives check')}
  // fork / attack
  const h=hits(Q,m.to,me).filter(s=>{const t=Q.b[s].toUpperCase();return t==='K'||(t!=='P'&&(XV[t]>XV[U]||!defended(Q,s,op)))});
  if(h.length>=2){const names=h.map(s=>pname(Q.b[s])+(Q.b[s].toUpperCase()==='K'?'':' on '+sqName(s)));out.push(`forks the ${names.slice(0,-1).join(', the ')} and the ${names.slice(-1)}`)}
  else if(h.length===1&&Q.b[h[0]].toUpperCase()!=='K'&&(!m.cap||XV[Q.b[h[0]].toUpperCase()]>=5))out.push(`${m.cap||chk?'hits':'attacks'} the ${pname(Q.b[h[0]])} on ${sqName(h[0])}`);
  const pin=rayPin(Q,m.to,me);if(pin&&h.length<2)out.push(pin);
  // discovered attack on a big piece
  if(!chk){const before=allHits(P,me,m.from),after=allHits(Q,me,m.to);
    for(const[s,f]of after){if(before.has(s)||f===m.to)continue;const t=Q.b[s].toUpperCase();if(XV[t]>=5||(XV[t]>=3&&!defended(Q,s,op))){out.push(`opens a discovered attack on the ${XN[t]} with the ${pname(Q.b[f])}`);break}}}
  // threats of mate
  if(!chk&&out.length<3){const N=Object.assign({},Q,{t:me,ep:-1});if(!inCheck(N,op)){const mm=mateIn1(N);if(mm)out.push(`threatens mate with ${toSan(N,mm)}`)}}
  // defence / escape
  if(out.length<2&&!m.cap){const was=defended(P,m.from,op)&&XV[U]>=3&&U!=='K',safe=!defended(Q,m.to,op);
    if(was&&safe)out.push(`moves the ${nm} out of attack`);
    else{for(let s=0;s<64;s++){const p=Q.b[s];if(!p||side(p)!==me||s===m.to||p.toUpperCase()==='K')continue;
        if(defended(Q,s,op)&&!defended(P,s,me)&&defended(Q,s,me)&&XV[p.toUpperCase()]>=1){out.push(`defends the ${pname(p)} on ${sqName(s)}`);break}}}}
  // piling up on a target
  if(out.length<2&&!m.cap){for(const s of hits(Q,m.to,me)){const t=Q.b[s].toUpperCase();if(t==='K')continue;const att=attackers(Q,s,me),def=attackers(Q,s,op);
      if(att>=2&&att>def&&!h.includes(s)){out.push(`piles up on the ${XN[t]} on ${sqName(s)}`);break}}}
  // opening-style reasons
  if(out.length<2&&!m.cap&&!m.castle){const fr=m.from>>3,home=me==='w'?7:0,f=m.to&7,r=m.to>>3,cent=[27,28,35,36].includes(m.to);
    if((U==='N'||U==='B')&&fr===home)out.push(`develops the ${nm}${f>=2&&f<=5?' toward the centre':''}`);
    else if(U==='B'&&(['g2','b2','g7','b7'].includes(to)))out.push('fianchettoes the bishop onto the long diagonal');
    if(U==='P'){const hp=hits(Q,m.to,me).filter(s=>Q.b[s].toUpperCase()==='P');const fw=me==='w'?-1:1;
      const sup=[-1,1].map(d=>f+d).filter(x=>x>=0&&x<8).map(x=>(r+fw)*8+x).find(s=>Q.b[s]&&side(Q.b[s])===me&&Q.b[s].toUpperCase()!=='K');
      const bishMoves=c=>{const T=Object.assign({},c,{t:me,ep:-1});return gen(T).filter(x=>x.p==='B').length};
      const rel=me==='w'?7-r:r;
      if(hp.length)out.push(`challenges the pawn on ${sqName(hp[0])}`);
      else if(sup!==undefined&&(cent||Q.b[sup].toUpperCase()==='P'))out.push(`supports the ${pname(Q.b[sup])} on ${sqName(sup)}`);
      else if(cent&&rel>=4)out.push('gains space in the centre');
      else if(cent)out.push('stakes a claim in the centre');
      else if(f===2&&(r===4||r===3))out.push('fights for the centre from the side');
      else if(bishMoves(Q)>bishMoves(P)+1&&!['g3','b3','g6','b6'].includes(to))out.push('opens a diagonal for the bishop');
      else if(['g3','b3','g6','b6'].includes(to)&&Q.b[me==='w'?(f===6?61:58):(f===6?5:2)]===(me==='w'?'B':'b'))out.push('prepares to fianchetto the bishop');
      else{// takes squares away from enemy minor pieces
        const T=Object.assign({},P,{t:op,ep:-1});const cov=[];for(const d of[-1,1]){const x=f+d,y=r+(me==='w'?-1:1);if(on(x,y))cov.push(y*8+x)}
        const stop=legal(T).find(x=>cov.includes(x.to)&&(x.p==='N'||x.p==='B'));if(stop)out.push(`takes the ${sqName(stop.to)} square away from ${COL(op)}'s ${XN[stop.p]}`)}}
    if(U==='R'){let open=true;for(let y=0;y<8;y++){const p=Q.b[y*8+f];if(p&&p.toUpperCase()==='P'&&side(p)===me)open=false}if(open)out.push(`puts the rook on the ${'abcdefgh'[f]}-file`)}
    if(!out.length){if(Q.c!==P.c&&U==='K')out.push('moves the king');else if(['K','Q'].every(()=>true)&&U!=='K'&&fr===home&&(U==='Q'))out.push('brings the queen into play');}
    // prepares castling
    if(!out.length||out.length===1&&/develops/.test(out[0])){const T=Object.assign({},Q,{t:me,ep:-1});if(!legal(P).some(x=>x.castle)&&legal(T).some(x=>x.castle))out.push('clears the way to castle')}}
  const pri=x=>/check|fork/.test(x)?0:/^hits/.test(x)?.5:/sacrifice|wins|trades|recaptures|takes on/.test(x)?1:2;out.sort((a,b)=>pri(a)-pri(b));
  if(!out.length)out.push(`repositions the ${nm} to ${to}`);
  return cap1(out.slice(0,2).join(', and '))}
function attackers(P,sq,c){const T=Object.assign({},P,{t:c,ep:-1});const b=P.b.slice();const own=b[sq];T.b=b;b[sq]=c==='w'?'p':'P';const n=new Set();for(const m of gen(T))if(m.to===sq)n.add(m.from);return n.size}
function hitsBy(P,sq,c,v){const T=Object.assign({},P,{t:c,ep:-1});return gen(T).some(m=>m.to===sq&&XV[m.p]<v)}
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1)+(/[.!]$/.test(s)?'':'.');
// why a wrong puzzle move fails: opponent's best reply, explained
function refute(P,m){const Q=make(P,m);if(!legal(Q).length)return null;const r=gbest(Q,2);if(!r.m)return null;
  return{m:r.m,san:toSan(Q,r.m),why:explain(Q,r.m,{m})}}
