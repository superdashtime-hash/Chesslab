// Chess Lab — search engine (alpha-beta + quiescence) and puzzle analysis/rating, shared by the app, the in-browser generator and the tools.
// ===== puzzle generator worker (runs with the core chess code loaded before it) =====
const GV={P:100,N:310,B:325,R:500,Q:900,K:0},GMATE=100000;
function gmat(P){let s=0;for(const p of P.b)if(p){const v=GV[p.toUpperCase()];s+=p<'a'?v:-v}return P.t==='w'?s:-s}
function gev(P){let s=0;for(let i=0;i<64;i++){const p=P.b[i];if(!p)continue;const u=p.toUpperCase();let v=GV[u];const f=i&7,r=i>>3;
  if(u==='N'||u==='B')v+=10-(Math.abs(3.5-f)+Math.abs(3.5-r))*3;if(u==='P')v+=(p==='P'?(6-r):(r-1))*4;s+=p<'a'?v:-v}return P.t==='w'?s:-s}
const gmvv=m=>(m.cap?GV[m.cap.toUpperCase()]*10-GV[m.p]/100:0)+(m.promo?800:0);
const gord=L=>L.sort((a,b)=>gmvv(b)-gmvv(a));
function gqs(P,a,b,ply,qd){const chk=inCheck(P,P.t);
  if(!chk){const st=gev(P);if(st>=b)return st;if(st>a)a=st;if(qd>6)return st}
  const L=chk?legal(P):gen(P).filter(m=>(m.cap||m.promo)&&!inCheck(make(P,m),P.t));
  if(chk&&!L.length)return -GMATE+ply;
  for(const m of gord(L)){const v=-gqs(make(P,m),-b,-a,ply+1,qd+1);if(v>=b)return v;if(v>a)a=v}return a}
function gsearch(P,d,a,b,ply){if(d<=0)return gqs(P,a,b,ply,0);
  const L=legal(P);if(!L.length)return inCheck(P,P.t)?-GMATE+ply:0;gord(L);
  for(const m of L){const v=-gsearch(make(P,m),d-1,-b,-a,ply+1);if(v>=b)return v;if(v>a)a=v}return a}
function gbest(P,d){const L=gord(legal(P));let bm=null,bs=-1e9,a=-1e9;
  for(const m of L){const v=-gsearch(make(P,m),d-1,-1e9,-a,1);if(v>bs){bs=v;bm=m}if(v>a)a=v}return{m:bm,s:bs,L}}
function guniq(P,d,r,margin){const thr=r.s-margin;for(const m of r.L){if(m===r.m)continue;if(-gsearch(make(P,m),d-1,-thr,-thr+1,1)>=thr)return false}return true}
function guniqMate(P,d,r){for(const m of r.L){if(m===r.m)continue;if(-gsearch(make(P,m),d-1,-r.s,-r.s+1,1)>=r.s)return false}return true}
function analyze(P0,deep,maxAtk){
  const base=gmat(P0);if(base<-250)return null;
  let r=gbest(P0,4),isMate=r.s>=GMATE-100;
  if(!isMate&&r.s-base<260&&deep){let hit=null;const L=legal(P0);
    for(const m of L){const n=make(P0,m);if(!inCheck(n,n.t))continue;const v=-gsearch(n,4,-1e9,1e9,1);if(v>=GMATE-100&&(!hit||v>hit.s))hit={m,s:v,L}}
    if(hit){if(!guniqMate(P0,5,hit))return null;r=hit;isMate=true}}
  if(!isMate&&r.s-base<260)return null;
  if(isMate?(r.s<GMATE-2&&r.s>GMATE-6&&!guniqMate(P0,4,r)):!guniq(P0,4,r,220))return null;
  const line=[r.m];let P=make(P0,r.m),atk=1;
  if(isMate){const n=Math.round((GMATE-r.s+1)/2);
    while(legal(P).length){const d=gbest(P,Math.max(1,2*(n-atk)-1)).m,Q=make(P,d),rem=n-atk;if(rem<1)return null;
      const r2=gbest(Q,2*rem-1);if(r2.s<GMATE-100)return null;if(rem>1&&!guniqMate(Q,2*rem-1,r2))return null;
      line.push(d,r2.m);P=make(Q,r2.m);atk++;if(atk>n+1)return null}
    return inCheck(P,P.t)?{line,mate:atk}:null}
  for(;;){if(!legal(P).length)return null;
    const d=gbest(P,3).m,Q=make(P,d),r2=gbest(Q,3),gainNow=-gqs(P,-1e9,1e9,0,0)-base;
    if(atk>=maxAtk||!(r2.s-gmat(Q)>=150&&guniq(Q,3,r2,200)))break;
    if(gainNow>=260&&!(r2.m.cap||inCheck(make(Q,r2.m),make(Q,r2.m).t)))break;
    line.push(d,r2.m);P=make(Q,r2.m);atk++}
  return -gqs(P,-1e9,1e9,0,0)-base>=250?{line,mate:0}:null}
function gtheme(P0,res){if(res.mate)return 'Mate in '+res.mate;const k=res.line[0],K=make(P0,k);
  if(res.line.length===1&&k.cap)return 'Hanging piece';let n=0;const T=Object.assign({},K,{t:P0.t});
  for(const m of gen(T))if(m.from===k.to&&m.cap&&(GV[m.cap.toUpperCase()]>=300||m.cap.toUpperCase()==='K'))n++;
  if(n>=2||(inCheck(K,K.t)&&n>=1&&k.p==='N'))return 'Fork';return 'Win material'}
function grate(P0,res,kd){const san=[];let Q=P0;for(const x of res.line){san.push(toSan(Q,x));Q=make(Q,x)}
  const my=san.filter((x,i)=>i%2===0),n=my.length,key=my[0],quiet=!/[+x#]/.test(key),chk=/[+#]/.test(key),dest=key.replace(/[+#=QRBN]*$/,'').slice(-2),sac=(san[1]||'').includes('x'+dest);
  let r;if(res.mate){r=res.mate===1?650:res.mate===2?1300:res.mate===3?1700:2000;if(quiet)r+=300;if(sac)r+=150}
  else{r=n===1?(key.includes('x')?650:900):n===2?1150:1450;if(quiet)r+=350;if(sac)r+=250;if(chk&&n>1)r+=50}
  if(kd>=3){let h=1450+300*(kd-3)+(quiet?150:0)+(sac?150:0)+Math.max(0,n-2)*100;if(res.mate>=3)h=Math.max(h,1900);r=Math.max(r,h)}
  return{r:Math.max(500,Math.min(2300,Math.round(r/50)*50)),san}}
