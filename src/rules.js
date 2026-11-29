// Chess Lab — chess rules: board, move generation, SAN, FEN.
// ---- chess engine (board index 0=a8 .. 63=h1) ----
const FILES='abcdefgh';
const sqName=s=>FILES[s&7]+(8-(s>>3));
const sqIdx=n=>(8-+n[1])*8+FILES.indexOf(n[0]);
const side=p=>p?(p<'a'?'w':'b'):null;
const KN=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],DG=[[1,1],[1,-1],[-1,1],[-1,-1]],OR=[[1,0],[-1,0],[0,1],[0,-1]],AL=DG.concat(OR);
const on=(f,r)=>f>=0&&f<8&&r>=0&&r<8;
function startPos(){const b=Array(64).fill(null),bk='rnbqkbnr';for(let f=0;f<8;f++){b[f]=bk[f];b[8+f]='p';b[48+f]='P';b[56+f]=bk[f].toUpperCase()}return{b,t:'w',c:'KQkq',ep:-1}}
function attacked(b,s,by){const f=s&7,r=s>>3,w=by==='w';
  const pr=w?r+1:r-1,pp=w?'P':'p';
  for(const d of[-1,1])if(on(f+d,pr)&&b[pr*8+f+d]===pp)return true;
  const kn=w?'N':'n',kg=w?'K':'k',bq=w?'BQ':'bq',rq=w?'RQ':'rq';
  for(const[a,c]of KN)if(on(f+a,r+c)&&b[(r+c)*8+f+a]===kn)return true;
  for(const[a,c]of AL)if(on(f+a,r+c)&&b[(r+c)*8+f+a]===kg)return true;
  for(const[dirs,set]of[[DG,bq],[OR,rq]])for(const[a,c]of dirs){let x=f+a,y=r+c;while(on(x,y)){const p=b[y*8+x];if(p){if(set.includes(p))return true;break}x+=a;y+=c}}
  return false}
function inCheck(P,t){const k=t==='w'?'K':'k';const s=P.b.indexOf(k);return s>=0&&attacked(P.b,s,t==='w'?'b':'w')}
function gen(P){const{b,t}=P,ms=[],fw=t==='w'?-1:1;
  for(let s=0;s<64;s++){const p=b[s];if(!p||side(p)!==t)continue;const f=s&7,r=s>>3,u=p.toUpperCase();
    const add=(to,ex)=>ms.push(Object.assign({from:s,to,p:u,cap:b[to]},ex||{}));
    if(u==='P'){const r1=r+fw;
      const pro=(to,ex)=>{if(r1===0||r1===7){for(const q of'QRBN')add(to,Object.assign({promo:q},ex||{}))}else add(to,ex)};
      if(on(f,r1)&&!b[r1*8+f]){pro(r1*8+f);if(r===(t==='w'?6:1)&&!b[(r+2*fw)*8+f])add((r+2*fw)*8+f,{dbl:1})}
      for(const d of[-1,1]){if(!on(f+d,r1))continue;const to=r1*8+f+d;if(b[to]&&side(b[to])!==t)pro(to);else if(to===P.ep)add(to,{ep:1,cap:t==='w'?'p':'P'})}
    }else if(u==='N'||u==='K'){for(const[a,c]of(u==='N'?KN:AL)){if(!on(f+a,r+c))continue;const to=(r+c)*8+f+a;if(!b[to]||side(b[to])!==t)add(to)}}
    else{for(const[a,c]of(u==='B'?DG:u==='R'?OR:AL)){let x=f+a,y=r+c;while(on(x,y)){const to=y*8+x;if(b[to]){if(side(b[to])!==t)add(to);break}add(to);x+=a;y+=c}}}
  }
  const o=t==='w'?'b':'w',K=t==='w'?60:4,w=t==='w',rk=w?'R':'r';
  if(b[K]===(w?'K':'k')&&!attacked(b,K,o)){
    if(P.c.includes(w?'K':'k')&&!b[K+1]&&!b[K+2]&&b[K+3]===rk&&!attacked(b,K+1,o)&&!attacked(b,K+2,o))ms.push({from:K,to:K+2,p:'K',castle:'K'});
    if(P.c.includes(w?'Q':'q')&&!b[K-1]&&!b[K-2]&&!b[K-3]&&b[K-4]===rk&&!attacked(b,K-1,o)&&!attacked(b,K-2,o))ms.push({from:K,to:K-2,p:'K',castle:'Q'});
  }
  return ms}
function make(P,m){const b=P.b.slice(),t=P.t;let pc=b[m.from];b[m.from]=null;
  if(m.ep)b[m.to+(t==='w'?8:-8)]=null;
  if(m.promo)pc=t==='w'?m.promo:m.promo.toLowerCase();
  b[m.to]=pc;
  if(m.castle==='K'){b[m.to-1]=b[m.to+1];b[m.to+1]=null}
  if(m.castle==='Q'){b[m.to+1]=b[m.to-2];b[m.to-2]=null}
  let c=P.c;if(pc==='K')c=c.replace(/[KQ]/g,'');if(pc==='k')c=c.replace(/[kq]/g,'');
  for(const[q,ch]of[[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.from===q||m.to===q)c=c.replace(ch,'');
  return{b,t:t==='w'?'b':'w',c,ep:m.dbl?(m.from+m.to)/2:-1}}
const legal=P=>gen(P).filter(m=>!inCheck(make(P,m),P.t));
function toSan(P,m,L){L=L||legal(P);let s;
  if(m.castle)s=m.castle==='K'?'O-O':'O-O-O';
  else if(m.p==='P')s=(m.cap?FILES[m.from&7]+'x':'')+sqName(m.to)+(m.promo?'='+m.promo:'');
  else{const amb=L.filter(o=>o.p===m.p&&o.to===m.to&&o.from!==m.from);let d='';
    if(amb.length){const sf=amb.some(o=>(o.from&7)===(m.from&7)),sr=amb.some(o=>(o.from>>3)===(m.from>>3));d=!sf?FILES[m.from&7]:!sr?String(8-(m.from>>3)):sqName(m.from)}
    s=m.p+d+(m.cap?'x':'')+sqName(m.to)}
  const n=make(P,m);if(inCheck(n,n.t))s+=legal(n).length?'+':'#';return s}
function parseSan(P,str){const s=str.replace(/[+#!?]/g,''),L=legal(P);
  if(s==='O-O')return L.find(m=>m.castle==='K');if(s==='O-O-O')return L.find(m=>m.castle==='Q');
  const x=s.match(/^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])=?([NBRQ])?$/);if(!x)return null;
  const pc=x[1]||'P',to=sqIdx(x[4]);
  const c=L.filter(m=>m.p===pc&&m.to===to&&(!x[2]||FILES[m.from&7]===x[2])&&(!x[3]||String(8-(m.from>>3))===x[3])&&(x[5]?m.promo===x[5]:(!m.promo||m.promo==='Q')));
  return c.length===1?c[0]:null}
function parseLine(str){let P=startPos();const pos=[P],mv=[];
  for(const tok of str.trim().split(/\s+/)){const m=parseSan(P,tok);if(!m)throw new Error('Bad move '+tok+' after '+mv.map(x=>x.san).join(' '));
    mv.push({m,san:toSan(P,m)});P=make(P,m);pos.push(P)}
  return{mv,pos}}

// ---- FEN ----
function fromFen(f){const[pl,t,c,ep]=f.split(' ');const b=[];for(const ch of pl.replace(/\//g,''))if(/\d/.test(ch))for(let k=0;k<+ch;k++)b.push(null);else b.push(ch);return{b,t,c:c==='-'?'':c,ep:ep&&ep!=='-'?sqIdx(ep):-1}}
function toFen(P){let s='';for(let r=0;r<8;r++){let e=0;for(let f=0;f<8;f++){const p=P.b[r*8+f];if(!p)e++;else{if(e)s+=e;e=0;s+=p}}if(e)s+=e;if(r<7)s+='/'}return s+' '+P.t+' '+(P.c||'-')+' '+(P.ep>=0?sqName(P.ep):'-')}
function parseFrom(P,str){const pos=[P],mv=[];for(const tok of str.trim().split(/\s+/)){const m=parseSan(P,tok);if(!m)throw new Error('Bad move '+tok);mv.push({m,san:toSan(P,m)});P=make(P,m);pos.push(P)}return{mv,pos}}
