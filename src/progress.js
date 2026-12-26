// Chess Lab — merging saved progress from two places (this browser and the signed-in account).
// Nothing earned on either side is lost: learned lines, finished lessons, puzzle attempts,
// generated puzzles and played games are combined. Settings come from this browser.
function mergeProgress(a,b){a=a||{};b=b||{};const out={};
  const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k],y=b[k];
    if(x===undefined||x===null){out[k]=y;continue}if(y===undefined||y===null){out[k]=x;continue}
    if(k==='learn'&&isObj(x)&&isObj(y))out[k]=Object.assign({},y,x);
    else if(k==='lr'&&isObj(x)&&isObj(y)){out[k]=Object.assign({},y);for(const id in x)out[k][id]=y[id]&&(y[id].t||0)>(x[id].t||0)?y[id]:x[id]}
    else if(k==='pz'&&isObj(x)&&isObj(y))out[k]=mergePz(x,y);
    else if(k==='play'&&isObj(x)&&isObj(y))out[k]=mergePlay(x,y);
    else if(k==='rcAns'&&Array.isArray(x)&&Array.isArray(y))out[k]=uniqBy([...y,...x],r=>r&&r.d+':'+r.k,1e9).sort((p,q)=>p.d-q.d).slice(-96);
    else if(k==='rc'&&Array.isArray(x)&&Array.isArray(y))out[k]=uniqBy([...y,...x],r=>r&&r.t,20).sort((p,q)=>p.t-q.t);
    else if(k==='gen'&&Array.isArray(x)&&Array.isArray(y))out[k]=uniqBy([...y,...x],g=>g&&g.id,40);
    else if(k.includes(':')&&isObj(x)&&isObj(y))out[k]=newerLine(x,y);
    else out[k]=x}
  return out}
// An opening line's review record {s: stage, due, t: when last studied}: keep the most recent one.
function newerLine(x,y){
  if((x.t||0)!==(y.t||0))return(x.t||0)>(y.t||0)?x:y;
  if((x.s||0)!==(y.s||0))return(x.s||0)>(y.s||0)?x:y;
  return(x.due||0)>=(y.due||0)?x:y}
// Puzzle stats: rating and streak from whichever side has solved more; attempts and solves combined.
function mergePz(x,y){const[m,o]=(x.n||0)>=(y.n||0)?[x,y]:[y,x];
  return Object.assign({},o,m,{att:Object.assign({},o.att,m.att),ok:Object.assign({},o.ok,m.ok),rv:Object.assign({},o.rv,m.rv),best:Math.max(x.best||0,y.best||0)})}
function mergePlay(x,y){
  const games=uniqBy([...(y.games||[]),...(x.games||[])],g=>g&&(g.oc||g.at+'|'+(g.sans||'')),1e9).sort((p,q)=>(p.at||0)-(q.at||0)).slice(-60);
  return Object.assign({},y,x,{games,cur:'cur' in x?x.cur:(y.cur||null)})}
function uniqBy(list,id,cap){const seen=new Map();for(const v of list){const k=id(v);if(k!=null&&!seen.has(k))seen.set(k,v)}return[...seen.values()].slice(-cap)}
