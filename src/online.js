// Chess Lab — accounts and online games against friends (Firebase Auth + Realtime Database).
// Settings live in src/firebase-config.js; access rules in database.rules.json.
// Without a config the app runs as before and the Play tab explains how to set it up.
// Game record (games/<CODE>): host, w, b, wName, bName, status (waiting|playing|over),
// sans (moves in SAN, space separated), n (number of moves), res (White's score), how,
// draw (colour offering a draw), next (rematch code), on/{w,b} (presence), created.
// Uses the modular Firebase SDK (ES modules from gstatic, loaded on demand). In the Capacitor app,
// Google / Apple sign-in happens natively (@capacitor-firebase/authentication) and the resulting
// credential signs in the web SDK, which then handles everything else exactly as on the website.
const FB_BASE='https://www.gstatic.com/firebasejs/10.14.1/';
const NATIVE=!!(window.Capacitor&&typeof Capacitor.isNativePlatform==='function'&&Capacitor.isNativePlatform());
const PLATFORM=NATIVE?Capacitor.getPlatform():'web';
let A=null,D=null,FBA=null;  // firebase/auth, firebase/database, native auth plugin
const nativeAuth=()=>FBA||(FBA=Capacitor.registerPlugin?Capacitor.registerPlugin('FirebaseAuthentication'):Capacitor.Plugins.FirebaseAuthentication);
const APPLE=!NATIVE||PLATFORM==='ios';  // Sign in with Apple: website and iPhone/iPad (Android uses Google or email)
const CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',CODE_RE=/^[A-HJ-NP-Z2-9]{6}$/;
const ON={state:FIREBASE_CONFIG?'idle':'off',err:'',user:null,authReady:false,ref:null,pres:null,code:null,me:'w',g:null,col:'w',msg:'',pending:null,signup:false};
const myName=()=>{const u=ON.user;return u?String(u.displayName||(u.email||'Player').split('@')[0]).slice(0,40):''};
const oppCol=()=>ON.me==='w'?'b':'w';
const oppNm=()=>(ON.g&&ON.g[oppCol()+'Name'])||'Your friend';
const moves=n=>{const k=Math.max(1,Math.ceil(n/2));return k+(k===1?' move':' moves')};
const COLN=c=>c==='w'?'White':'Black';

// ---- Firebase loading ----
function fbLoad(){if(ON.loading)return ON.loading;ON.state='loading';
  ON.loading=Promise.all(['app','auth','database'].map(m=>import(FB_BASE+'firebase-'+m+'.js'))).then(([app,auth,db])=>{A=auth;D=db;
    const fa=app.initializeApp(FIREBASE_CONFIG);
    // No pop-ups inside the native app: keep sessions in IndexedDB and sign in with native credentials.
    ON.auth=A.initializeAuth(fa,NATIVE?{persistence:A.indexedDBLocalPersistence}:{persistence:[A.indexedDBLocalPersistence,A.browserLocalPersistence],popupRedirectResolver:A.browserPopupRedirectResolver});
    ON.db=D.getDatabase(fa);
    if(FIREBASE_EMULATORS){A.connectAuthEmulator(ON.auth,FIREBASE_EMULATORS.auth,{disableWarnings:true});D.connectDatabaseEmulator(ON.db,FIREBASE_EMULATORS.database.host,FIREBASE_EMULATORS.database.port)}
    ON.state='ready';
    A.onAuthStateChanged(ON.auth,u=>{const was=ON.user&&ON.user.uid;ON.user=u;const first=!ON.authReady;ON.authReady=true;acctRender();onRender();
      if(u&&u.uid!==was)syncPull(true);if(!u)syncReset();
      if(ON.busy)return;  // creating an account: wait until the display name is saved
      if(u&&$('login').open)$('login').close();
      if(u&&u.uid!==was&&!first&&!u.displayName){setTimeout(()=>{openLogin();$('lomsg').textContent='Choose the name your opponents will see.';$('lrename').focus()},50);return}
      if(first&&!u&&ON.pending){openLogin('Sign in to join game '+ON.pending+'.');return}
      if(u&&ON.pending){const c=ON.pending;ON.pending=null;onJoin(c)}});
  }).catch(e=>{ON.state='failed';ON.err=e.message;acctRender();onRender()});
  return ON.loading}

// ---- account button and sign-in dialog ----
function acctRender(){const b=$('acct');b.classList.toggle('hide',ON.state==='off');
  b.textContent=ON.user?myName():ON.state==='failed'?'Offline':'Sign in';b.title=ON.user?'Account':ON.state==='failed'?'Couldn’t reach Firebase: '+ON.err:'Sign in to play friends online'}
function openLogin(note){const d=$('login'),u=ON.user;syncStatus();$('ldelbox').classList.add('hide');$('ldelopen').classList.remove('hide');$('lgin').classList.toggle('hide',!!u);$('lout').classList.toggle('hide',!u);lmsg(note||'');
  if(u){$('loname').textContent=myName();$('loemail').textContent=u.email||'';$('lrename').value=myName()}else lmode(ON.signup);
  if(!d.open)d.showModal()}
function lmsg(t,ok){const m=$('lmsg');m.textContent=t;m.classList.toggle('ok',!!ok);$('lomsg').textContent=''}
function lmode(up){ON.signup=up;$('lname').classList.toggle('hide',!up);$('lname').required=up;$('lhd').textContent=up?'Create an account':'Sign in';
  $('lsubmit').textContent=up?'Create account':'Sign in';$('lmode').textContent=up?'Have an account? Sign in':'New here? Create an account';$('lpw').autocomplete=up?'new-password':'current-password'}
const AUTH_ERR={'auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong email or password.','auth/user-not-found':'No account with that email — create one below.',
  'auth/invalid-email':'That email address doesn’t look right.','auth/email-already-in-use':'There’s already an account with that email. Sign in instead.','auth/weak-password':'Use at least 6 characters for the password.',
  'auth/too-many-requests':'Too many attempts. Wait a minute and try again.','auth/network-request-failed':'No connection to Firebase. Check your internet connection.',
  'auth/operation-not-allowed':'This sign-in method isn’t enabled in the Firebase project (Authentication → Sign-in method).',
  'auth/unauthorized-domain':'This site’s domain isn’t authorised in the Firebase project (Authentication → Settings → Authorized domains).',
  'auth/operation-not-supported-in-this-environment':'Google and Apple sign-in need the page to be served over http(s), not opened as a file.',
  'auth/popup-blocked':'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.'};
const authErr=e=>AUTH_ERR[e&&e.code]||(e&&e.message)||'Something went wrong.';
async function lsubmit(e){e.preventDefault();const em=$('lemail').value.trim(),pw=$('lpw').value,nm=$('lname').value.trim().slice(0,40);
  $('lsubmit').disabled=true;lmsg('');
  try{if(ON.signup){ON.busy=true;const c=await A.createUserWithEmailAndPassword(ON.auth,em,pw);await A.updateProfile(c.user,{displayName:nm||em.split('@')[0]});
      ON.busy=false;ON.user=ON.auth.currentUser;acctRender();onRender();$('login').close();if(ON.pending){const p=ON.pending;ON.pending=null;onJoin(p)}}
    else await A.signInWithEmailAndPassword(ON.auth,em,pw)}
  catch(err){lmsg(authErr(err))}finally{ON.busy=false;$('lsubmit').disabled=false}}
$('lform').addEventListener('submit',lsubmit);
$('lmode').onclick=()=>{lmode(!ON.signup);lmsg('')};
// ---- Google and Apple: native sheets in the app, pop-ups on the website ----
const cancelled=e=>['auth/popup-closed-by-user','auth/cancelled-popup-request','auth/user-cancelled'].includes(e&&e.code)||/cancel/i.test(String(e&&(e.message||e)));
function webProvider(kind){if(kind==='google')return new A.GoogleAuthProvider();const p=new A.OAuthProvider('apple.com');p.addScope('email');p.addScope('name');return p}
// Native sign-in → a credential for the web SDK. `native:true` also signs in the native layer (needed to revoke Apple tokens on iOS).
async function nativeCredential(kind,native){const P=nativeAuth();
  if(kind==='google'){const r=await P.signInWithGoogle({skipNativeAuth:!native});return{cred:A.GoogleAuthProvider.credential(r.credential&&r.credential.idToken,r.credential&&r.credential.accessToken)}}
  const r=await P.signInWithApple({skipNativeAuth:!native}),c=r.credential||{};
  return{cred:new A.OAuthProvider('apple.com').credential({idToken:c.idToken,rawNonce:c.nonce}),code:c.authorizationCode}}
async function signInWith(kind){lmsg('');
  try{if(NATIVE)await A.signInWithCredential(ON.auth,(await nativeCredential(kind)).cred);else await A.signInWithPopup(ON.auth,webProvider(kind))}
  catch(e){if(!cancelled(e))lmsg(authErr(e))}}
$('lgoogle').onclick=()=>signInWith('google');
$('lapple').onclick=()=>signInWith('apple');
$('lapple').classList.toggle('hide',!APPLE);
$('lreset').onclick=async()=>{const em=$('lemail').value.trim();if(!em){lmsg('Type your email above, then tap “Forgot password?” again.');return}
  try{await A.sendPasswordResetEmail(ON.auth,em);lmsg('Check your inbox for a reset link.',true)}catch(e){lmsg(authErr(e))}};
$('lsave').onclick=async()=>{const nm=$('lrename').value.trim().slice(0,40);if(!nm)return;
  try{await A.updateProfile(ON.user,{displayName:nm});acctRender();onRender();$('loname').textContent=nm;$('lomsg').textContent='Saved.'}catch(e){$('lomsg').textContent=authErr(e)}};
async function signOutAll(){if(NATIVE)try{await nativeAuth().signOut()}catch(e){}await A.signOut(ON.auth)}
$('lsignout').onclick=async()=>{if(S.kind==='online')onLeave();await syncPush();await signOutAll();$('login').close();if(tab==='play')playHome()};

// ---- delete account (App Store guideline 5.1.1(v)) ----
// 1. confirm who you are (Firebase only deletes accounts after a recent sign-in), 2. revoke Sign in with Apple tokens,
// 3. delete your cloud data (users/<uid>), 4. delete the account itself. Progress on this device is kept.
const providerOf=u=>((u.providerData||[]).map(x=>x.providerId).find(x=>x==='apple.com'||x==='google.com'))||'password';
function delMsg(t,ok){const m=$('ldelmsg');m.textContent=t;m.classList.toggle('ok',!!ok)}
$('ldelopen').onclick=()=>{const u=ON.user;if(!u)return;$('ldelbox').classList.remove('hide');$('ldelopen').classList.add('hide');
  const pw=providerOf(u)==='password';$('ldelpw').classList.toggle('hide',!pw);$('ldelpw').value='';$('ldeluser').value=u.email||'';
  delMsg(pw?'Enter your password to confirm.':`You’ll be asked to confirm with ${providerOf(u)==='apple.com'?'Apple':'Google'}.`)};
$('ldelno').onclick=()=>{$('ldelbox').classList.add('hide');$('ldelopen').classList.remove('hide')};
$('ldelform').addEventListener('submit',e=>e.preventDefault());
$('lrenform').addEventListener('submit',e=>e.preventDefault());
$('ldelyes').onclick=async()=>{const u=ON.user;if(!u)return;const pid=providerOf(u),kind=pid==='apple.com'?'apple':'google';
  if(pid==='password'&&!$('ldelpw').value){delMsg('Enter your password to confirm.');return}
  $('ldelyes').disabled=true;delMsg('Deleting your account…');let nativeUser=false;
  try{
    if(pid==='password')await A.reauthenticateWithCredential(u,A.EmailAuthProvider.credential(u.email,$('ldelpw').value));
    else if(NATIVE){const iosApple=kind==='apple'&&PLATFORM==='ios',r=await nativeCredential(kind,iosApple);nativeUser=iosApple;
      if(iosApple&&r.code)try{await nativeAuth().revokeAccessToken({token:r.code})}catch(e){console.warn('Apple token revoke failed',e)}
      try{await A.reauthenticateWithCredential(u,r.cred)}catch(e){if(!nativeUser)throw e}}
    else{const r=await A.reauthenticateWithPopup(u,webProvider(kind));
      if(kind==='apple'){const c=A.OAuthProvider.credentialFromResult(r);if(c&&c.accessToken)try{await A.revokeAccessToken(ON.auth,c.accessToken)}catch(e){console.warn('Apple token revoke failed',e)}}}
    SY.ok=false;clearTimeout(SY.timer);if(S.kind==='online')onLeave();
    await D.remove(D.ref(ON.db,'users/'+u.uid));
    try{await A.deleteUser(u)}catch(e){if(nativeUser)await nativeAuth().deleteUser();else throw e}
    if(NATIVE)try{await nativeAuth().signOut()}catch(e){}
    try{await A.signOut(ON.auth)}catch(e){}
    store.online=null;save(true);$('ldelbox').classList.add('hide');$('ldelopen').classList.remove('hide');
    lmsg('Your account and its cloud data have been deleted. Progress on this device is still here.',true);$('lgin').classList.remove('hide');$('lout').classList.add('hide');
    if(tab==='play')playHome()}
  catch(e){if(cancelled(e))delMsg('Cancelled — your account was not deleted.');else delMsg((e&&e.code==='auth/requires-recent-login'?'Please sign out, sign in again and retry.':authErr(e))+' Your account was not deleted.')}
  finally{$('ldelyes').disabled=false}};
$('acct').onclick=()=>{if(ON.state==='failed'){ON.loading=null;fbLoad();return}if(ON.state==='ready')openLogin()};

// ---- Play tab panel ----
function onRender(){const el=$('online');if(!el)return;let h;
  if(ON.state==='off')h=`<p class="eng">Online play isn’t set up for this copy of Chess Lab. Add a Firebase project in <code>src/firebase-config.js</code> and rebuild — the README explains how.</p>`;
  else if(ON.state==='failed')h=`<p class="eng">Couldn’t connect to Firebase (${esc(ON.err)}).</p><button class="btn" id="oretry">Try again</button>`;
  else if(ON.state!=='ready'||!ON.authReady)h='<p class="eng">Connecting…</p>';
  else if(!ON.user)h=`<p class="eng">Host a game and send the code to a friend, or join theirs. Sign in so your friend can see who they’re playing.</p><button class="btn pri" id="osignin">Sign in to play online</button>`;
  else{const cur=store.online&&store.online.code;
    h=`<p class="eng">Signed in as <b>${esc(myName())}</b>. Host a game and send the code to a friend, or enter the code they sent you.</p>`+
      (cur?`<div class="shuf"><p><b>Game ${esc(cur)} in progress</b><span>Pick up where you left off.</span></p><button class="btn pri" id="oresume">Resume</button></div>`:'')+
      `<div class="ctl"><span>You play</span><div class="chips" id="ocol">${[['w','White'],['r','Random'],['b','Black']].map(([k,t])=>`<button class="chip" data-oc="${k}" aria-pressed="${ON.col===k}">${t}</button>`).join('')}</div></div>
      <button class="btn pri" id="ohost">Host a game</button>
      <form class="ojoin" id="ojoin"><input class="inp" id="ocode" placeholder="Friend’s code, e.g. K7QX2M" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Game code"><button class="btn">Join</button></form>`}
  el.innerHTML=h+`<p class="omsg" id="omsg" role="status">${esc(ON.msg)}</p>`}
function onMsg(t){ON.msg=t;const m=$('omsg');if(m)m.textContent=t;else coach('Online',t)}
$('online').addEventListener('click',e=>{const t=e.target,c=t.closest('[data-oc]');
  if(c){ON.col=c.dataset.oc;onRender();return}
  if(t.id==='osignin')openLogin();
  if(t.id==='oretry'){ON.loading=null;fbLoad();onRender()}
  if(t.id==='ohost')onHost();
  if(t.id==='oresume')onJoin(store.online.code)});
$('online').addEventListener('submit',e=>{e.preventDefault();onJoin($('ocode').value)});

// ---- hosting and joining ----
const newCode=()=>Array.from(crypto.getRandomValues(new Uint32Array(6)),x=>CODE_CH[x%CODE_CH.length]).join('');
async function onHost(){if(!ON.user)return openLogin();const me=ON.col==='r'?(Math.random()<.5?'w':'b'):ON.col;onMsg('Creating game…');
  const g={host:ON.user.uid,status:'waiting',sans:'',n:0,created:D.serverTimestamp(),[me]:ON.user.uid,[me+'Name']:myName()};
  for(let k=0;k<5;k++){const code=newCode();try{await D.set(D.ref(ON.db,'games/'+code),g);ON.msg='';onEnter(code,me);return}catch(e){if(k===4)onMsg('Couldn’t create a game: '+e.message)}}}
async function onJoin(raw){const code=String(raw||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(!CODE_RE.test(code)){onMsg('Game codes are 6 letters and numbers, like K7QX2M.');return}
  if(ON.state!=='ready'){ON.pending=code;return}
  if(!ON.user){ON.pending=code;openLogin('Sign in to join game '+code+'.');return}
  onMsg('Joining '+code+'…');const ref=D.ref(ON.db,'games/'+code),uid=ON.user.uid;let g=null;
  try{for(let k=0;k<6&&!g;k++){g=(await D.get(ref)).val();if(!g)await new Promise(r=>setTimeout(r,500))}}catch(e){onMsg('Couldn’t reach the game: '+e.message);return}
  if(!g){if(store.online&&store.online.code===code){store.online=null;save()}onMsg(`There’s no game with the code ${code}. Check it with your friend.`);if(tab==='play'&&S.kind!=='online')playHome();return}
  if(g.w===uid){onEnter(code,'w');return}if(g.b===uid){onEnter(code,'b');return}
  if(g.status!=='waiting'){onMsg(`Game ${code} already has two players.`);return}
  const seat=g.w?'b':'w';
  try{await D.update(ref,{[seat]:uid,[seat+'Name']:myName(),status:'playing'})}catch(e){onMsg(`Couldn’t join ${code} — someone else may have joined first.`);return}
  ON.msg='';onEnter(code,seat)}

// ---- the game ----
function onEnter(code,me){onLeave();ON.code=code;ON.me=me;ON.g=null;store.online={code};save();
  clearTimeout(S.timer);clearFx();endShuffle();stopReview();genStop();PL.opp='';PL.bookName='';
  S.kind='online';S.mode='play';S.c={id:'online',name:'Online game',side:me,ord:[0],lines:[['Game','','',0]]};S.i=0;S.done=false;S.sel=-1;S.preview=null;S.showHint=false;S.lock=true;
  S.L={pos:[startPos()],mv:[]};S.ply=0;S.view=0;
  tab='play';setTabs();for(const id of['home','pzhome','learnhome','playhome'])$(id).classList.add('hide');$('study').classList.remove('hide');window.scrollTo(0,0);setStudy();
  $('cname').textContent='Online game';$('cdesc').textContent='Code '+code;coach('Connecting…','Loading the game.');
  const ref=ON.ref=D.ref(ON.db,'games/'+code);
  ON.pres=D.child(ref,'on/'+me);D.onDisconnect(ON.pres).remove();D.set(ON.pres,true).catch(()=>{});
  ON.unsub=D.onValue(ref,s=>{if(ON.ref===ref)onSync(s.val())},e=>{if(ON.ref===ref)coach('Disconnected',e.message)});
  ui()}
function onLeave(){if(!ON.ref)return;if(ON.unsub)ON.unsub();if(ON.pres){D.onDisconnect(ON.pres).cancel();D.remove(ON.pres).catch(()=>{})}ON.ref=ON.pres=ON.unsub=null}
function pushOnline(m){const P=S.L.pos[S.ply];S.L.pos.push(make(P,m));S.L.mv.push({m,san:toSan(P,m)});S.ply++;S.view=S.ply;S.L.ex=null}
function onSync(g){if(S.kind!=='online')return;
  if(!g){ON.g=null;S.lock=true;S.done=true;store.online=null;save();coach('Game closed','The host cancelled this game.');ui();return}
  const first=!ON.g;ON.g=g;const sans=g.sans?g.sans.split(' '):[],cur=S.L.mv.map(x=>x.san);
  if(cur.length>sans.length||cur.some((s,i)=>s!==sans[i])){clearFx();S.L={pos:[startPos()],mv:[]};S.ply=0}
  for(let i=S.L.mv.length;i<sans.length;i++){const P=S.L.pos[S.ply],m=parseSan(P,sans[i]);if(!m)break;if(!first&&i===sans.length-1)animMove(m,P);pushOnline(m)}
  opening();
  const P=S.L.pos[S.ply];S.done=g.status==='over';S.lock=g.status!=='playing'||P.t!==ON.me;
  if(g.status==='playing'&&P.t===ON.me&&!S.done){const o=resultOf(S.L);if(o)D.update(ON.ref,{status:'over',res:o.r,how:o.how}).catch(()=>{})}
  if(S.done)onRecord(first);
  $('cname').textContent=g.status==='waiting'?'Online game':`You vs ${oppNm()}`;$('cdesc').textContent=g.status==='waiting'?'Waiting for your friend · code '+ON.code:`Online · you play ${COLN(ON.me)} · code ${ON.code}`;
  onCoach();ui()}
function onRecord(quiet){const g=ON.g,code=ON.code;if(store.online&&store.online.code===code){store.online=null;save()}
  if(store.play.games.some(x=>x.oc===code))return;const r=ON.me==='w'?g.res:1-g.res;
  store.play.games.push({elo:PL.elo,col:ON.me,r,how:g.how||'',n:S.L.mv.length,op:PL.bookName,at:Date.now(),sans:S.L.mv.map(x=>x.san).join(' '),opp:oppNm(),oc:code});
  if(store.play.games.length>60)store.play.games.shift();save();if(r===1&&!quiet)setTimeout(()=>confetti(90),250)}
function onCoach(){const g=ON.g;if(!g)return;const op=oppNm(),away=g.status==='playing'&&!(g.on&&g.on[oppCol()])?` ${op} seems to be offline — the game will continue when they come back.`:'';
  if(g.status==='waiting'){coach('Waiting for your friend',`Send them the code ${ON.code} or the invite link. The game starts as soon as they join. You play ${COLN(ON.me)}.`);return}
  if(g.status==='over'){const r=ON.me==='w'?g.res:1-g.res;
    coach(r===1?'You won!':r===0?`${op} wins`:'Draw',`${g.how||'Game over'} after ${moves(S.L.mv.length)}.${PL.bookName?' Opening: '+PL.bookName+'.':''}${g.next?` ${op} wants a rematch.`:' Tap Game review to see the best moves.'}`,r===1);return}
  const k=S.ply-1,mine=S.L.pos[S.ply].t===ON.me,offer=g.draw&&g.draw!==ON.me?` ${op} offers a draw.`:'';
  if(!mine){coach(`${op} to move`,(g.draw===ON.me?'You offered a draw. ':'')+(PL.bookName?'Opening: '+PL.bookName+'.':'')+away);return}
  coach('Your move',(k>=0?`${op} played ${num(k)}${S.L.mv[k].san}: ${lc(explain(S.L.pos[k],S.L.mv[k].m,S.L.mv[k-1]))}`:`You have the first move against ${op}.`)+offer+away)}
function onHook(){const g=ON.g;$('pl').textContent=PL.bookName||'';$('pr').textContent=`Move ${Math.max(1,Math.ceil(S.L.mv.length/2))}`;$('pbar').style.width='0';
  if(!g){$('acts').innerHTML='<button class="btn" id="o-back">Back to Play</button>';return}
  if(g.status==='waiting')$('acts').innerHTML=`<button class="btn pri" id="o-link">Copy invite link</button><button class="btn" id="o-code">Copy code ${esc(ON.code)}</button><button class="btn" id="o-cancel">Cancel game</button>`;
  else if(g.status==='over')$('acts').innerHTML=`<button class="btn pri" id="o-again">${g.next?'Join rematch':'Rematch'}</button><button class="btn" id="o-review">Game review</button><button class="btn" id="o-back">Back to Play</button>`;
  else $('acts').innerHTML=(g.draw&&g.draw!==ON.me?'<button class="btn pri" id="o-dyes">Accept draw</button><button class="btn" id="o-dno">Decline</button>':`<button class="btn" id="o-draw" ${g.draw===ON.me?'disabled':''}>${g.draw===ON.me?'Draw offered':'Offer draw'}</button>`)+'<button class="btn" id="o-resign">Resign</button>'}
const inviteLink=()=>location.href.split('#')[0]+'#join='+ON.code;
async function copy(t,label){try{await navigator.clipboard.writeText(t);coach('Copied',`${label} copied — send it to your friend.`)}catch(e){prompt('Copy this and send it to your friend:',t)}}
$('acts').addEventListener('click',async e=>{if(S.kind!=='online')return;const id=e.target.id,g=ON.g,ref=ON.ref,fail=err=>coach('Couldn’t update the game',err.message);
  if(id==='o-link')copy(inviteLink(),'Invite link');
  if(id==='o-code')copy(ON.code,'Code');
  if(id==='o-cancel'){store.online=null;save();const r=ref;onLeave();D.remove(r).catch(()=>{});playHome()}
  if(id==='o-back'){onLeave();playHome()}
  if(!g||!ref)return;
  if(id==='o-resign'&&g.status==='playing'&&confirm('Resign this game?'))D.update(ref,{status:'over',res:ON.me==='w'?0:1,how:`${COLN(ON.me)} resigned`,draw:null}).catch(fail);
  if(id==='o-draw')D.update(ref,{draw:ON.me}).catch(fail);
  if(id==='o-dno')D.update(ref,{draw:null}).catch(fail);
  if(id==='o-dyes')D.update(ref,{status:'over',res:.5,how:'Draw agreed',draw:null}).catch(fail);
  if(id==='o-review')onReview();
  if(id==='o-again')onRematch()});
async function onRematch(){const g=ON.g;if(g.next){onJoin(g.next);return}
  const code=newCode(),res=await D.runTransaction(D.child(ON.ref,'next'),c=>c||code).catch(e=>{coach('Couldn’t start a rematch',e.message);return null});
  if(!res)return;const next=res.snapshot.val();if(next!==code){onJoin(next);return}
  const me=oppCol(),uid=ON.user.uid;  // swap colours
  try{await D.set(D.ref(ON.db,'games/'+code),{host:uid,status:'playing',sans:'',n:0,created:D.serverTimestamp(),[me]:uid,[me+'Name']:myName(),[ON.me]:g[oppCol()],[ON.me+'Name']:oppNm()})}
  catch(e){coach('Couldn’t start a rematch',e.message);return}
  onEnter(code,me)}
function onReview(){const g=ON.g,sans=S.L.mv.map(x=>x.san),opp=oppNm();onLeave();
  startGame({elo:PL.elo,col:ON.me,sans,opp,review:{r:ON.me==='w'?g.res:1-g.res,how:g.how||''}});startReview()}
function onMove(m,dragged){const g=ON.g,P=S.L.pos[S.ply];if(!g||g.status!=='playing'||P.t!==ON.me||S.lock)return;
  S.sel=-1;animMove(m,P,{noSlide:dragged});pushOnline(m);opening();S.lock=true;
  const up={sans:S.L.mv.map(x=>x.san).join(' '),n:S.L.mv.length,draw:null},o=resultOf(S.L);if(o){up.status='over';up.res=o.r;up.how=o.how}
  ui();D.update(ON.ref,up).catch(e=>{coach('Move not sent',e.message+' — reloading the game.');D.get(ON.ref).then(s=>{S.L={pos:[startPos()],mv:[]};S.ply=0;ON.g=null;onSync(s.val())})})}
ui=(f=>function(){f();if(S.kind==='online')onHook()})(ui);
tryMove=(f=>function(m,d){if(S.kind==='online')return onMove(m,d);return f(m,d)})(tryMove);
$('back').onclick=(f=>function(){if(S.kind==='online'){onLeave();playHome();return}f()})($('back').onclick);
playHome=(f=>function(){f();onRender()})(playHome);
$('login').addEventListener('close',()=>{if(!ON.user&&ON.pending){ON.pending=null}});
{const m=location.hash.match(/join=([A-Za-z0-9]{6})/);if(m){ON.pending=m[1].toUpperCase();history.replaceState(null,'',location.pathname+location.search)}}
if(ON.state!=='off'){fbLoad();if(ON.pending)setTimeout(()=>playHome(),0)}
acctRender();

// ---- progress sync: while signed in, progress is also kept in users/<uid>/progress ----
// On sign-in (and when the tab comes back into view) the account's copy is merged with this
// browser's (mergeProgress in src/progress.js) and the result is saved to both. After that,
// every save() is sent to the account a moment later.
const SY={ok:false,busy:false,timer:0,last:'',err:'',at:0};
const progressJSON=()=>{const o=Object.assign({},store);delete o.online;return JSON.stringify(o)};
function syncReset(){clearTimeout(SY.timer);SY.ok=false;SY.last='';SY.err='';syncStatus()}
// Update store in place: other parts of the app keep references to its objects (e.g. puzzle stats).
function syncApply(m){for(const k of Object.keys(m)){const v=m[k],cur=store[k];
  if(['pz','learn','play'].includes(k)&&cur&&typeof cur==='object'&&v&&typeof v==='object'){for(const f of Object.keys(cur))if(!(f in v))delete cur[f];Object.assign(cur,v)}
  else if(k==='gen'&&Array.isArray(cur)&&Array.isArray(v)){const have=new Set(cur.map(g=>g.id));for(const g of v)if(g&&!have.has(g.id)){cur.push(g);try{addPZ(Object.assign({},g))}catch(e){}}}
  else store[k]=v}}
function syncRefresh(){if(!$('study').classList.contains('hide'))return;
  if(tab==='open')home();else if(tab==='pz')pzHome();else if(tab==='learn')learnHome();else if(tab==='play')playHome()}
async function syncPull(force){if(!ON.user||SY.busy||(!force&&Date.now()-SY.at<30000))return;SY.busy=true;SY.at=Date.now();const uid=ON.user.uid;syncStatus();
  try{const v=(await D.get(D.ref(ON.db,'users/'+uid+'/progress'))).val();if(!ON.user||ON.user.uid!==uid)return;
    let remote=null;try{remote=v&&v.data?JSON.parse(v.data):null}catch(e){}
    if(remote){const before=progressJSON();syncApply(mergeProgress(store,remote));save(true);if(progressJSON()!==before)syncRefresh()}
    SY.ok=true;SY.err='';SY.busy=false;await syncPush()}
  catch(e){SY.err=e.code==='PERMISSION_DENIED'||/permission/i.test(e.message)?'the database rules need updating (see README)':e.message}
  finally{SY.busy=false;syncStatus()}}
async function syncPush(){clearTimeout(SY.timer);if(!ON.user||!SY.ok)return;const data=progressJSON();if(data===SY.last)return;
  try{await D.set(D.ref(ON.db,'users/'+ON.user.uid+'/progress'),{data,t:D.serverTimestamp()});SY.last=data;SY.err=''}
  catch(e){SY.err=e.message}syncStatus()}
function syncStatus(){const el=$('losync');if(!el)return;
  el.textContent=SY.err?'Couldn’t save progress to your account: '+SY.err:SY.ok?'Your progress is saved to this account and syncs across your devices.':'Syncing your progress…';
  el.classList.toggle('ok',!SY.err)}
onSave=()=>{if(!SY.ok)return;clearTimeout(SY.timer);SY.timer=setTimeout(syncPush,1500)};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')syncPush();else syncPull()});
