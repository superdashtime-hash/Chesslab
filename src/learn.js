// Chess Lab — Learn tab: beginner lessons and their UI.
// ===================== LEARN: chess for beginners =====================
const START_FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
const LESSONS=[
{ch:'Meet the pieces',items:[
 {id:'board',title:'The board',desc:'Squares, files, ranks and who moves first.',steps:[
  {t:'info',fen:START_FEN,text:'Chess is played on an 8×8 board. Each player starts with 16 pieces. White always moves first, then the players take turns.'},
  {t:'info',fen:START_FEN,text:'Columns are called files (a–h) and rows are called ranks (1–8). Every square has a name, like e4. Always set up the board with a light square in the bottom-right corner.',marks:[['c','e4','g'],['c','h1','y']]},
  {t:'info',fen:START_FEN,text:'Back row, from the corners in: rook, knight, bishop, then the queen on her own colour (white queen on a light square) and the king. Pawns fill the row in front. Let’s learn how each piece moves!'}]},
 {id:'rook',title:'The rook',desc:'Straight lines, as far as it likes.',steps:[
  {t:'info',fen:'8/8/8/8/3R4/8/8/8 w - -',text:'The rook moves in straight lines — up, down, left or right — any number of squares, but it can’t jump over pieces.',marks:[['a','d4','d8','g'],['a','d4','d1','g'],['a','d4','a4','g'],['a','d4','h4','g']]},
  {t:'stars',fen:'8/8/8/8/8/8/8/R7 w - -',stars:['a5','e5','e8','h8','h1'],text:'Collect all the stars with your rook.'}]},
 {id:'bishop',title:'The bishop',desc:'Diagonals only — it stays on one colour.',steps:[
  {t:'info',fen:'8/8/8/8/3B4/8/8/8 w - -',text:'The bishop moves diagonally, any number of squares. A bishop that starts on a dark square stays on dark squares forever.',marks:[['a','d4','h8','g'],['a','d4','a7','g'],['a','d4','a1','g'],['a','d4','g1','g']]},
  {t:'stars',fen:'8/8/8/8/8/8/8/2B5 w - -',stars:['e3','g5','d8','a5','c3'],text:'Collect the stars with your bishop.'}]},
 {id:'queen',title:'The queen',desc:'Rook + bishop: the strongest piece.',steps:[
  {t:'info',fen:'8/8/8/8/3Q4/8/8/8 w - -',text:'The queen moves like a rook and a bishop combined: straight or diagonal, any distance. She’s your most powerful piece.',marks:[['a','d4','d8','g'],['a','d4','h8','g'],['a','d4','h4','g'],['a','d4','g1','g'],['a','d4','d1','g'],['a','d4','a1','g'],['a','d4','a4','g'],['a','d4','a7','g']]},
  {t:'stars',fen:'8/8/8/8/8/8/8/3Q4 w - -',stars:['d5','h5','e8','a4','a1'],text:'Collect the stars with your queen.'}]},
 {id:'knight',title:'The knight',desc:'The L-shaped jumper.',steps:[
  {t:'info',fen:'8/8/8/8/3N4/8/8/8 w - -',text:'The knight moves in an L: two squares one way, then one square to the side. It’s the only piece that can jump over others.',marks:[['c','c6','g'],['c','e6','g'],['c','f5','g'],['c','f3','g'],['c','e2','g'],['c','c2','g'],['c','b3','g'],['c','b5','g']]},
  {t:'stars',fen:'8/8/8/8/8/8/8/1N6 w - -',stars:['c3','e4','f6','d7','b8'],text:'Collect the stars with your knight.'},
  {t:'stars',fen:'8/8/8/8/8/2PPP3/2PNP3/2PPP3 w - -',stars:['f3','g5','e6'],text:'Knights jump over pieces. Hop out of the box and collect the stars.'}]},
 {id:'king',title:'The king',desc:'One step at a time — keep him safe.',steps:[
  {t:'info',fen:'8/8/8/8/3K4/8/8/8 w - -',text:'The king moves one square in any direction. He’s slow, but he’s the piece the whole game is about.',marks:[['c','c5','g'],['c','d5','g'],['c','e5','g'],['c','c4','g'],['c','e4','g'],['c','c3','g'],['c','d3','g'],['c','e3','g']]},
  {t:'stars',fen:'8/8/8/8/8/8/8/4K3 w - -',stars:['e2','f3','f4','e5','d6'],text:'Walk your king to every star.'}]},
 {id:'pawn',title:'The pawn',desc:'Forward to move, diagonal to capture.',steps:[
  {t:'info',fen:'8/8/8/3p4/8/8/4P3/8 w - -',text:'Pawns move straight forward one square. On their first move they may go two. They capture one square diagonally forward — never backwards.',marks:[['a','e2','e4','g'],['c','d5','r']]},
  {t:'stars',fen:'8/8/3p4/8/8/8/4P3/8 w - -',stars:['e4','d6','d8'],text:'Push the pawn, capture the black pawn on d6, and reach the last rank — the pawn turns into a queen!'}]}]},
{ch:'Capturing',items:[
 {id:'capture',title:'Capturing pieces',desc:'Land on an enemy piece to take it.',steps:[
  {t:'info',fen:'8/8/8/3p4/8/8/8/3R4 w - -',text:'To capture, move onto the square of an enemy piece. It’s removed from the board. Pieces capture the same way they move (except pawns).',marks:[['a','d1','d5','r']]},
  {t:'stars',fen:'8/1p5p/8/3p4/8/8/8/3Q4 w - -',stars:['d5','b7','h7'],text:'Capture all the black pawns with your queen.'},
  {t:'stars',fen:'8/8/2p5/8/3p4/8/4N3/8 w - -',stars:['d4','c6'],text:'Now capture them with your knight.'}]},
 {id:'values',title:'Piece values',desc:'Which pieces are worth more.',steps:[
  {t:'info',fen:START_FEN,text:'A rough guide to piece values: pawn = 1, knight = 3, bishop = 3, rook = 5, queen = 9. The king is priceless — you can never trade him.'},
  {t:'task',fen:'7k/3r1p2/2b5/4N3/8/8/8/6K1 w - -',goal:'capture',target:'d7',text:'Your knight can capture three different pieces. Take the most valuable one!',hint:'The rook is worth 5 — more than a bishop (3) or a pawn (1).',ok:'Right — the rook (5) is worth the most.'},
  {t:'task',fen:'4k3/8/8/3q4/8/2N5/8/4K3 w - -',goal:'capture',target:'d5',text:'Capture the queen!',hint:'Knights move in an L — look at d5.',ok:'You won the queen — 9 points!'}]}]},
{ch:'Check & checkmate',items:[
 {id:'check',title:'Check',desc:'Attacking the enemy king.',steps:[
  {t:'info',fen:'4k3/8/8/8/8/8/8/4R1K1 b - -',text:'When a king is attacked, it’s in check. Here the white rook checks the black king. A player in check must get out of it on their very next move.',marks:[['a','e1','e8','r']]},
  {t:'task',fen:'4k3/8/8/8/8/8/8/3QK3 w - -',goal:'check',text:'Give check with your queen.',hint:'Line the queen up with the king on a file, rank or diagonal.',ok:'Check!'}]},
 {id:'escape',title:'Getting out of check',desc:'Move, block or capture.',steps:[
  {t:'info',fen:'4r1k1/8/8/8/8/8/8/4K3 w - -',text:'There are three ways out of check: move the king, block the attack, or capture the attacking piece.',marks:[['a','e8','e1','r']]},
  {t:'task',fen:'4r1k1/8/8/8/8/8/8/4K3 w - -',goal:'kingmove',text:'Your king is in check. Move it to safety.',hint:'Step off the e-file.',ok:'Safe!'},
  {t:'task',fen:'4r1k1/8/8/8/8/8/8/4KB2 w - -',goal:'block',text:'Block the check with your bishop.',hint:'Put the bishop between the rook and your king.',ok:'Blocked!'},
  {t:'task',fen:'4k3/8/8/8/4r3/8/2B5/4K3 w - -',goal:'capcheck',text:'Capture the piece that’s giving check.',hint:'Your bishop can reach e4.',ok:'Attacker removed!'}]},
 {id:'mate',title:'Checkmate',desc:'Check with no escape wins the game.',steps:[
  {t:'info',fen:'4R1k1/5ppp/8/8/8/8/8/6K1 b - -',text:'Checkmate: the king is in check and there is no way out. The game is over — whoever delivers checkmate wins! Here Black’s own pawns trap the king.',marks:[['a','e8','g8','r'],['c','g8','r']]},
  {t:'task',fen:'6k1/5ppp/8/8/8/8/8/4R1K1 w - -',goal:'mate',text:'Checkmate in one move.',hint:'The black king is stuck behind its pawns. Attack the back rank.',ok:'Checkmate — a back-rank mate!'},
  {t:'task',fen:'7k/Q7/6K1/8/8/8/8/8 w - -',goal:'mate',text:'Checkmate in one with your queen.',hint:'Your king protects g7 and h7.',ok:'Checkmate!'}]},
 {id:'stalemate',title:'Stalemate',desc:'No legal moves, not in check — a draw.',steps:[
  {t:'info',fen:'7k/5Q2/6K1/8/8/8/8/8 b - -',text:'Black to move: the king isn’t in check but has no legal move. That’s stalemate — the game is a draw. Be careful not to stalemate when you’re winning!',marks:[['c','g8','r'],['c','h7','r'],['c','g7','r']]},
  {t:'task',fen:'7k/8/6K1/8/8/8/5Q2/8 w - -',goal:'mate',text:'Find checkmate — but don’t stalemate!',hint:'Check along the 8th rank.',ok:'Checkmate, not stalemate. Well done!'}]}]},
{ch:'Special moves',items:[
 {id:'castle',title:'Castling',desc:'King safety and rook activity in one move.',steps:[
  {t:'info',fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq -',text:'Castling moves the king two squares toward a rook, and the rook jumps to the other side of the king. To castle, drag your king two squares.',marks:[['a','e1','g1','g'],['a','h1','f1','b']]},
  {t:'task',fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq -',goal:'castleK',text:'Castle kingside (short).',hint:'Move the king from e1 to g1.',ok:'Castled! The king is tucked away and the rook is active.'},
  {t:'task',fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq -',goal:'castleQ',text:'Now castle queenside (long).',hint:'Move the king from e1 to c1.',ok:'Long castling done!'},
  {t:'info',fen:'r3kr2/8/8/8/8/8/8/R3K2R w KQq -',text:'Rules: neither piece may have moved, the squares between must be empty, and the king can’t castle out of, through, or into check. Here the black rook covers f1, so kingside castling is not allowed.',marks:[['a','f8','f1','r']]},
  {t:'task',fen:'r3kr2/8/8/8/8/8/8/R3K2R w KQq -',goal:'castle',text:'Castle on the side that’s allowed.',hint:'Kingside is blocked — try queenside.',ok:'Correct — only queenside castling was legal.'}]},
 {id:'promo',title:'Promotion',desc:'Pawns become queens.',steps:[
  {t:'info',fen:'8/4P3/8/8/8/8/k7/4K3 w - -',text:'When a pawn reaches the last rank it must be promoted — usually to a queen, though a rook, bishop or knight is allowed too.',marks:[['a','e7','e8','g']]},
  {t:'task',fen:'8/4P3/8/8/8/8/k7/4K3 w - -',goal:'promote',text:'Promote your pawn.',hint:'Push it to e8.',ok:'A new queen!'}]},
 {id:'ep',title:'En passant',desc:'The special pawn capture.',steps:[
  {t:'info',fen:'4k3/8/8/3pP3/8/8/8/4K3 w - d6',text:'Black just played d7–d5, jumping two squares past your e5 pawn. Right now — and only right now — you may capture it as if it had moved one square: exd6. This is called en passant.',marks:[['a','e5','d6','g'],['c','d5','r']]},
  {t:'task',fen:'4k3/8/8/3pP3/8/8/8/4K3 w - d6',goal:'ep',text:'Capture en passant.',hint:'Move your e5 pawn diagonally to d6.',ok:'En passant! The d5 pawn is gone.'}]}]},
{ch:'Basic checkmates',items:[
 {id:'kqk',title:'Queen and king',desc:'Mate a lone king with your queen.',steps:[
  {t:'info',fen:'8/8/8/4k3/8/8/8/3QK3 w - -',text:'Technique: use the queen to cut the king off and push it to the edge (stay a knight’s move away so you never stalemate). Then bring your own king up and mate together.'},
  {t:'play',fen:'8/8/8/4k3/8/8/8/3QK3 w - -',text:'Checkmate the black king. The computer will defend.',hint:'Box the king in with the queen, walk your king closer, then deliver mate on the edge.'}]},
 {id:'krk',title:'Rook and king',desc:'A key technique every player needs.',steps:[
  {t:'info',fen:'8/8/8/4k3/8/8/8/R3K3 w - -',text:'With a rook you must use your king more. Use the rook to cut off the king, bring your king opposite theirs, then check along the edge.'},
  {t:'play',fen:'8/8/8/4k3/8/8/8/R3K3 w - -',text:'Checkmate with king and rook.',hint:'Cut the king off with the rook, walk your king up so the kings face each other, then check from the side.'}]},
 {id:'ladder',title:'The ladder mate',desc:'Two rooks walk the king to the edge.',steps:[
  {t:'info',fen:'8/8/8/4k3/8/8/8/R3K2R w - -',text:'Two rooks take turns checking, one rank at a time, like climbing a ladder. If the king attacks a rook, move it to the far side of the board.'},
  {t:'play',fen:'8/8/8/4k3/8/8/8/R3K2R w - -',text:'Checkmate with two rooks.',hint:'One rook guards a rank, the other checks on the next rank. Repeat until the edge.'}]}]},
{ch:'Playing well',items:[
 {id:'principles',title:'Opening principles',desc:'Centre, develop, castle.',steps:[
  {t:'info',fen:START_FEN,text:'Three golden rules for the opening: 1) fight for the centre, 2) develop your knights and bishops, 3) castle early to keep your king safe.',marks:[['c','d4','g'],['c','e4','g'],['c','d5','g'],['c','e5','g']]},
  {t:'task',fen:START_FEN,goal:'san',san:['e4','d4'],text:'Play a first move that grabs the centre with a pawn.',hint:'Push the e-pawn or d-pawn two squares.',ok:'Great — you control central squares.'},
  {t:'task',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -',goal:'san',san:['Nf3','Nc3'],text:'Now develop a knight toward the centre.',hint:'Knights belong on f3 or c3.',ok:'Developed! Next would be the bishops, then castling.'},
  {t:'info',fen:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -',text:'Avoid moving the same piece twice and bringing your queen out early — she can be chased around while you lose time. Ready for real openings?',link:'open'}]},
 {id:'tactics',title:'First tactics',desc:'Forks, pins and skewers.',steps:[
  {t:'info',fen:'r3k3/8/8/1N6/8/8/8/4K3 w - -',text:'A fork is one piece attacking two at once. Knights are great at forking.'},
  {t:'task',fen:'r3k3/8/8/1N6/8/8/8/4K3 w - -',goal:'san',san:['Nc7+'],text:'Fork the king and the rook.',hint:'Find the square where the knight attacks both e8 and a8.',ok:'Fork! The king must move and you take the rook.'},
  {t:'task',fen:'4k3/8/2n5/8/8/8/8/4KB2 w - -',goal:'san',san:['Bb5'],text:'Pin the knight to the king — it won’t be allowed to move.',hint:'Line your bishop up with the knight and the king behind it.',ok:'Pinned! Moving the knight would expose the king.'},
  {t:'task',fen:'4q3/8/8/4k3/8/8/7K/R7 w - -',goal:'san',san:['Re1+'],text:'Skewer: check the king so that the queen behind it is exposed.',hint:'Use the e-file.',ok:'Skewer! The king moves and you capture the queen.'},
  {t:'info',fen:'r3k3/8/8/1N6/8/8/8/4K3 w - -',text:'You know the basics! Practise tactics in Puzzles and learn real openings in the Openings tab.',link:'pz'}]}]}
];
const LFLAT=[];LESSONS.forEach((c,ci)=>c.items.forEach(l=>{l.ch=ci;LFLAT.push(l)}));
if(!store.learn||typeof store.learn!=='object')store.learn={};
const LS={l:null,si:0,stars:null,moves:0,done:false,fails:0};
const lfen=f=>fromFen(f);
function learnHome(){tab='learn';setTabs();for(const id of['study','home','pzhome','playhome'])$(id).classList.add('hide');$('learnhome').classList.remove('hide');
  const done=LFLAT.filter(l=>store.learn[l.id]).length,next=LFLAT.find(l=>!store.learn[l.id]);
  $('lstats').innerHTML=`<div class="stat"><b>${done}/${LFLAT.length}</b><span>lessons done</span></div>`+(next?`<button class="btn pri" id="lgo">${done?'Continue':'Start'}: ${next.title}</button>`:'<button class="btn pri" id="lgo">Review from the start</button>');
  $('lgo').onclick=()=>openLesson(next||LFLAT[0]);
  let h='',ci=0;
  LESSONS.forEach((c,k)=>{h+=`<h2 class="grp">${k+1}. ${c.ch}</h2><div class="grid">`+c.items.map(l=>{const P=lfen(l.steps.find(s=>s.t!=='info')?.fen||l.steps[0].fen);
      const sqs=Array.from({length:64},(_,q)=>{const dk=((q>>3)+(q&7))%2;return `<i class="${dk?'d':''}">${P.b[q]?glyph(P.b[q]).replace('pc ',''):''}</i>`}).join('');
      return `<button class="card" data-ls="${l.id}" style="animation-delay:${Math.min(ci++,16)*30}ms"><div class="mini">${sqs}</div><div><h3>${l.title}</h3><small>${l.desc}</small>${store.learn[l.id]?'<span class="res ok">✓ Done</span>':`<span class="tag">${l.steps.length} step${l.steps.length>1?'s':''}</span>`}</div></button>`}).join('')+'</div>'});
  $('lshelf').innerHTML=h}
$('lshelf').addEventListener('click',e=>{const b=e.target.closest('[data-ls]');if(b)openLesson(LFLAT.find(l=>l.id===b.dataset.ls))});
function openLesson(l){genStop&&genStop();endShuffle();clearTimeout(S.timer);S.kind='lesson';S.mode='lesson';LS.l=l;
  S.c={id:'lesson',name:l.title,side:'w',ord:[0],lines:[[l.title,'','',0]]};S.i=0;
  for(const id of['home','pzhome','learnhome'])$(id).classList.add('hide');$('study').classList.remove('hide');window.scrollTo(0,0);setStudy();
  $('cname').textContent=l.title;$('cdesc').textContent=`${LESSONS[l.ch].ch} · ${l.desc}`;startStep(0)}
function startStep(i){clearTimeout(S.timer);clearFx();const st=LS.l.steps[i];LS.si=i;LS.done=false;LS.fails=0;LS.moves=0;
  S.L={pos:[lfen(st.fen)],mv:[]};S.ply=0;S.view=0;S.sel=-1;S.done=st.t==='info';S.lock=false;S.preview=null;S.showHint=false;
  LS.stars=st.t==='stars'?new Set(st.stars.map(sqIdx)):null;
  coach(st.t==='info'?LS.l.title:'Your task',st.text);ui();setMarks(st.marks);
  const r=board.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)board.scrollIntoView({block:'start'})}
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
    if(err){LS.fails++;flash(m.from,'bad');badge(m.from,0);board.classList.remove('shake');void board.offsetWidth;board.classList.add('shake');coach('Try again',err+(LS.fails>=2&&st.hint?' Hint: '+st.hint:''));ui();return}
    pushMove(m,false,dragged);flash(m.to,'good');badge(m.to,1);stepDone(st.ok||'Correct!');return}
  if(st.t==='play'){const Q=pushMove(m,false,dragged);LS.moves++;
    if(!legal(Q).length){if(inCheck(Q,Q.t)){badge(m.to,1);stepDone(`Checkmate in ${LS.moves} moves!`)}else{coach('Stalemate — it’s a draw','The king had no legal moves but wasn’t in check. Restart and leave the king a square to move to.');S.lock=true;ui()}return}
    S.lock=true;coach('Your task',`${st.text} Moves: ${LS.moves}.`);ui();
    S.timer=setTimeout(()=>{const R=S.L.pos[S.ply],d=defend(R);const before=R.b.filter(p=>p&&p<'a').length;const T=pushMove(d,false);S.lock=false;
      const lost=T.b.filter(p=>p&&p<'a').length<before;
      if(lost){coach('Oops — piece lost','The king captured an undefended piece. Restart and keep your pieces protected or far away.');S.lock=true}
      else if(!legal(T).length){coach('Stalemate','No legal moves for you? Restart.');S.lock=true}
      ui()},420)}}
// lone-king defender: grab free pieces, avoid mate-in-1, stay central and mobile
function defend(P){const L=legal(P);let best=null,bs=-1e9;
  for(const m of L){const Q=make(P,m);let s=Math.random()*.5;
    if(m.cap)s+=1000;if(mateIn1(Q))s-=5000;
    const k=Q.b.indexOf('k'),f=k&7,r=k>>3;s-=(Math.abs(3.5-f)+Math.abs(3.5-r))*2;
    const N=Object.assign({},Q,{t:'b',ep:-1});s+=legal(N).length*.6;if(s>bs){bs=s;best=m}}return best}
function stepDone(msg){LS.done=true;S.done=true;const last=LS.si===LS.l.steps.length-1;
  if(last){store.learn[LS.l.id]=1;save();setTimeout(()=>confetti(70),200)}else setTimeout(()=>confetti(24),150);
  coach(last?'Lesson complete!':'Nice!',msg+(last?' ':''),1);ui()}
function lessonUI(){drawBoard();const st=LS.l.steps[LS.si],n=LS.l.steps.length;
  $('pl').textContent=`Step ${LS.si+1} of ${n}`;$('pr').textContent=st.t==='stars'?`Moves: ${LS.moves}`:st.t==='play'?`Moves: ${LS.moves}`:'';
  $('pbar').style.width=((LS.si+(LS.done||st.t==='info'?1:0))/n*100)+'%';
  const last=LS.si===n-1,nextL=LFLAT[LFLAT.indexOf(LS.l)+1];let a='';
  if(st.t==='info'){a=last?(st.link?`<button class="btn pri" id="l-link">${st.link==='pz'?'Go to Puzzles':'Go to Openings'}</button>`:'')+(nextL?`<button class="btn${st.link?'':' pri'}" id="l-nextl">Next lesson →</button>`:'')+'<button class="btn" id="l-home">All lessons</button>':(st.link?`<button class="btn" id="l-link">${st.link==='pz'?'Go to Puzzles':'Go to Openings'}</button>`:'')+'<button class="btn pri" id="l-next">Next →</button>';
    if(last&&!store.learn[LS.l.id]){store.learn[LS.l.id]=1;save()}}
  else if(LS.done)a=last?(nextL?`<button class="btn pri" id="l-nextl">Next lesson →</button>`:'')+'<button class="btn" id="l-home">All lessons</button>':'<button class="btn pri" id="l-next">Next →</button>';
  else a=`<button class="btn" id="l-hint">Hint</button><button class="btn" id="l-redo">Restart</button>`;
  if(LS.si>0)a=`<button class="btn" id="l-prev">←</button>`+a;
  $('acts').innerHTML=a;$('why').classList.add('hide');}
$('acts').addEventListener('click',e=>{if(S.kind!=='lesson')return;const id=e.target.id,st=LS.l.steps[LS.si];
  if(id==='l-next')startStep(LS.si+1);if(id==='l-prev')startStep(LS.si-1);if(id==='l-redo')startStep(LS.si);
  if(id==='l-home')learnHome();if(id==='l-nextl')openLesson(LFLAT[LFLAT.indexOf(LS.l)+1]);
  if(id==='l-link'){if(st.link==='pz')pzHome();else home()}
  if(id==='l-hint'){coach('Hint',st.hint||(st.t==='stars'?'Plan a route: which star can you reach in one move?':'Look carefully at every piece.'))}});
