/* Online play on every site: one tap makes a hidden guest account, a real account keeps the
   progress for good. CrazyGames and Y8 players use the account of that site. */
const PORTAL_LOGIN='https://us-central1-hexempire-game.cloudfunctions.net/portalLogin',Y8_APP='6b1f1e5ad2338c4cb7d63d3a';
const portalName={crazygames:'CrazyGames',y8:'Y8'}[window.HEXDOMINO_PORTAL?.provider]||'';
const inTime=(promise,ms)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(Error('Too slow')),ms))]);
const guestAccount=()=>{const user=FB?.auth?.currentUser;return !!(acc?.uid&&user?.isAnonymous&&user.uid===acc.uid)};
const unnamed=n=>!n||['Ruler','Player',gameText('Ruler'),gameText('Player')].includes(n);
const guestName=()=>gameText('Ruler').slice(0,10)+' '+(100+rnd(900));

/* The player of the game site: {id, token()} or null for a guest. */
const portalPlayer=(()=>{
  if(portalName==='CrazyGames'){
    const kit=async()=>{await window.hexPortalReady;return window.CrazyGames?.SDK?.user};
    return {
      async who(){const user=await kit(),player=user&&await user.getUser();return player?{id:player.__dangerousUserId||player.username,token:()=>user.getUserToken({signingKeyType:'IN_GAME_AUTH'})}:null},
      // After a sign-in ui/portal-store.js starts the game again with the saved progress of that account.
      async login(){await (await kit()).showAuthPrompt()},
      available:()=>window.CrazyGames?.SDK?.user?.isUserAccountAvailable!==false
    };
  }
  if(portalName!=='Y8')return null;
  let kit=null,changed=null;
  const answer=new Promise((resolve,reject)=>{
    const start=()=>{
      if(kit||!window.y8?.sdk)return;kit=window.y8.sdk();kit.init({appId:Y8_APP,autoLogin:true});
      kit.onAuth((user,error)=>{resolve(user||null);const tell=changed;changed=null;tell?.(user,error)});
    };
    addEventListener('y8sdk.ready',start);
    const script=document.createElement('script');script.src='https://cdn.y8.com/minimal-sdk/2-0/y8.min.js';script.async=true;
    script.onload=()=>window.y8?.emitReadyEvent?.();script.onerror=()=>reject(Error('Y8 kit unavailable'));document.head.append(script);
  });
  answer.catch(()=>{});
  const player=()=>{const user=kit?.getUser();return user?{id:String(user.pid),token:async()=>kit.getAccessToken()||(await kit.refreshToken()).access_token}:null};
  return {
    async who(){await inTime(answer,4000);return player()},
    // Y8 opens its window only when this is the first thing a click does.
    login(){if(!kit)return Promise.reject(Error('Y8 kit unavailable'));const done=new Promise((resolve,reject)=>{changed=(user,error)=>user?resolve():reject(error||Error('Cancelled'))});kit.login();return done},
    available:()=>true
  };
})();

/* Changes the proof of the game site into the HexEmpire account of that player. */
async function enterWithPortal(player,stillWanted=()=>true){
  if(!stillWanted())return;const guest=FB.auth.currentUser,headers={'Content-Type':'application/json'};
  if(guest?.isAnonymous)headers.Authorization='Bearer '+await guest.getIdToken();
  const proof=await player.token();if(!stillWanted())return;
  const response=await fetch(PORTAL_LOGIN,{method:'POST',headers,body:JSON.stringify({data:{provider:portalName.toLowerCase(),token:proof}}),signal:AbortSignal.timeout(15000)});
  const result=(await response.json()).result;if(!response.ok||!result?.token)throw Error('Sign-in refused');
  // From here on the server may have moved the guest's progress, so the player always follows it, but never in the middle of a match.
  while(G||NET||Q)await new Promise(done=>setTimeout(done,1000));
  REG={n:result.name,a:acc?.a||'p01'};try{await FB.auth.signInWithCustomToken(result.token)}catch(e){REG=null;throw e}
  S.set('hxportal',{id:player.id,uid:result.uid});
}
/* At the start of a visit the account follows whoever is signed in on the game site. */
async function followPortal(user,stillWanted){
  const player=await portalPlayer.who(),last=S.get('hxportal');
  if(!player){if(user&&!user.isAnonymous)await FB.auth.signOut();return}
  if(user&&last?.id===player.id&&last.uid===user.uid)return;
  await enterWithPortal(player,stillWanted);
}
let firstUser=null;
const hookAccounts=hookAuth;
hookAuth=function(){
  firstUser=new Promise(resolve=>{
    const listen=()=>{hookAccounts();FB.auth.onAuthStateChanged(resolve)};
    if(!portalPlayer)return listen();
    let done=false,off=null;
    off=FB.auth.onAuthStateChanged(async user=>{
      if(done)return;done=true;off?.();let wanted=true;
      try{await inTime(followPortal(user,()=>wanted),6000)}catch{}finally{wanted=false}
      listen();
    });
  });
};

/* One tap: whoever is not signed in gets a hidden guest account, then the wish is carried out. */
function goOnline(wish){
  if(acc?.uid&&FB)return wish();
  if(pendingRoom)return;
  if(!acc){acc=S.get('hx')||{n:'',a:THEME.free[rnd(THEME.free.length)]};acc.pr=Object.assign(PR0(),S.get('hxg')||{});acc.t=acc.pr.t}
  if(unnamed(acc.n))acc.n=guestName();S.set('hx',{n:acc.n,a:acc.a});
  const attempt=connecting('Opening the gates…'),active=()=>pendingRoom===attempt;
  const proceed=()=>{if(!active())return;pendingRoom=null;if(!acc?.uid)return netErr('Could not reach the online service. Check the internet connection and try again.');wish()};
  const failed=e=>{AUTHCB=null;if(!active())return;pendingRoom=null;if(e==='load'||e==='nocfg')return fbFail(e);netErr(e?.code?authErr(e):'Could not reach the online service. Check the internet connection and try again.')};
  fbReady(async()=>{
    try{
      const user=await (firstUser||Promise.resolve(null));
      if(!active())return;if(acc?.uid)return proceed();
      AUTHCB=proceed;if(user)return;
      const player=portalPlayer&&await portalPlayer.who().catch(()=>null);
      if(!active())return;
      // When the site's sign-in is refused or too slow, the player still plays, as a guest.
      if(player)try{return await enterWithPortal(player,active)}catch{if(!active())return;AUTHCB=proceed}
      REG={n:acc.n,a:acc.a};await FB.auth.signInAnonymously();
    }catch(e){failed(e)}
  },failed);
}
const online=action=>(...args)=>goOnline(()=>action(...args));

/* Quick matches use one set of rules, so everyone who waits can meet everyone else. */
const openLobby=A.mp,searchRivals=A.findroom;
A.mp=()=>{MATCH_OPTIONS.quests=S.get('hxquestmode')===true;openLobby()};
A.qm=A.findroom=online(()=>{MATCH_OPTIONS.quests=false;searchRivals()});
A.createroom=online(A.createroom);
// The typed code is read before the page changes.
A.join=()=>{const code=$('#jc')?.value||'';if(!/^[a-z]{5}$/i.test(code.trim()))return joinLobby(code);goOnline(()=>joinLobby(code))};
A.joinCup=online(()=>{A.cup();return cupAction('enter')});

/* Accounts that last. */
function guestBecameAccount(name,portrait){
  const user=FB.auth.currentUser;if(!user||user.uid!==acc?.uid)return;
  if(name)acc.n=String(name).slice(0,20);if(portrait&&AVG[portrait])acc.a=portrait;
  FB.db.ref('users/'+user.uid).update({n:acc.n,a:acc.a}).then(()=>acc.st?.p&&publishStanding(user.uid,acc.st)).catch(()=>{});
  REG=null;menu();treasureMessage(gameText('Your progress is safe'),gameText('Sign in with this account on any device to continue.'));
}
async function portalSignIn(){
  let waiting=portalPlayer.login();
  if(portalName==='CrazyGames'){try{await waiting}catch{}return}
  try{await waiting;busy('Opening the gates…');scr='auth';await new Promise((ok,fail)=>fbReady(ok,fail));await firstUser;
    const player=await portalPlayer.who();if(player)await enterWithPortal(player);
    if(FB.auth.currentUser?.uid===acc?.uid)menu();
  }catch(e){REG=null;if(scr==='auth')menu();if(e?.message==='Sign-in refused')treasureMessage(gameText('Sign in'),gameText('Please try again.'))}
}
const signInPage=A.auth;
A.auth=()=>portalPlayer?portalSignIn():signInPage();
A.keep=()=>{if(portalPlayer)return portalSignIn();AUTHM='up';if(guestAccount())draft.n=unnamed(acc.n.replace(/ \d{3}$/,''))?'':acc.n;authScreen()};
const signOut=A.lo;A.lo=()=>guestAccount()?A.keep():signOut();
const authPage=authScreen;
authScreen=function(message){
  if(portalPlayer)return menu();
  authPage(message);scr='auth';
  if(guestAccount())app.querySelector('[data-a=doauth]')?.insertAdjacentHTML('beforebegin','<p class="how keep-note">'+gameText(AUTHM==='up'?'Everything you have won so far stays yours.':'Signing in opens the progress of that account instead of your guest progress.')+'</p>');
};

/* Online first, the daily tournament second, on the title and in the menu. */
CARDS.find(c=>c.id==='qm').t='Play online';CARDS.find(c=>c.id==='qm').s='Real rivals, one tap';
for(const card of CARDS)card.on=0;
for(const id of ['jn','mk','conquest','cup','qm']){const at=CARDS.findIndex(c=>c.id===id);if(at>=0)CARDS.unshift(CARDS.splice(at,1)[0])}
const nextCup=()=>{const now=treasureTime(),today=WeeklyCup.onDate(now);return now>today+600000?WeeklyCup.nextStart(today):today};
const cupBanner=()=>'<button class="cup-banner" data-a="cup"><img src="'+medalArt(1)+'" alt=""><span><b>'+gameText('Royal Cup')+'</b><small>'+gameText('Daily tournament')+' · '+esc(cupTime(nextCup()))+'</small></span></button>';
const titleBeforeOnline=titleScreen;
titleScreen=function(){
  titleBeforeOnline();const play=app.querySelector('[data-a=play]');if(!play)return;
  play.classList.remove('pri');play.insertAdjacentHTML('beforebegin','<button class="pri big play-online" data-a="qm">'+iconSVG('crown',30)+' '+gameText('Play online')+'</button>'+cupBanner());
  // New players begin with the first battle of the campaign, everyone else opens the menu.
  play.lastChild.textContent=' '+gameText(acc||S.get('hx')?'Main menu':'Conquest');
  const buttons=document.createElement('div');buttons.className='title-more';play.before(buttons);
  buttons.append(...app.querySelectorAll('#title .tbox>button:not(.play-online):not(.cup-banner)'));
};
const cupFromTitle=A.cup;
A.cup=()=>{if(!acc){acc=S.get('hx')||{n:guestName(),a:'p01'};S.set('hx',{n:acc.n,a:acc.a});acc.pr=Object.assign(PR0(),S.get('hxg')||{})}cupFromTitle()};
const menuBeforeOnline=cardsScreen;
cardsScreen=function(...args){
  menuBeforeOnline(...args);if(scr!=='cards')return;
  const button=app.querySelector('.mtop [data-a=lo],.mtop [data-a=auth],.mtop [data-a=setup]');if(!button)return;
  const guest=!acc.uid||guestAccount();
  if(portalPlayer&&(!guest||!portalPlayer.available()))return button.remove();
  if(guest&&(portalPlayer||acc.uid)){button.dataset.a='keep';button.classList.add('keep-progress');button.textContent=gameText(portalPlayer?'Sign in':'Save');button.title=gameText(portalPlayer?'Log in with '+portalName:'Save progress')}
};
const settingsBeforeOnline=settingsScreen;
settingsScreen=function(...args){
  settingsBeforeOnline(...args);if(acc?.uid&&!guestAccount())return;
  if(guestAccount())app.querySelectorAll('[data-a=linkGoogle]').forEach(b=>b.remove());
  if(portalPlayer&&!portalPlayer.available())return;
  app.querySelector('[data-a=sback]')?.insertAdjacentHTML('beforebegin','<button data-a="keep">'+gameText(portalPlayer?'Log in with '+portalName:'Save progress')+'</button>');
};
const queueView=qView;
qView=function(){const fresh=scr!=='queue';queueView();if(!fresh||scr!=='queue')return;const cancel=app.querySelector('[data-a=qcancel]');cancel?.insertAdjacentHTML('afterend','<p class="how queue-cup"><img src="'+medalArt(1)+'" alt=""> '+gameText('Royal Cup')+' · '+gameText('Daily tournament')+' · '+esc(cupTime(nextCup()))+'</p>')};

/* Friends: a private table can be shared with a link, and the group stays together after the match. */
const portalGame=()=>portalName==='CrazyGames'&&window.CrazyGames?.SDK?.game||null;
const roomCode=value=>/^[a-z]{5}$/i.test(String(value||''))?String(value).toUpperCase():'';
function inviteLink(){
  if(portalName==='CrazyGames')try{return portalGame().inviteLink({room:NET.code})}catch{return ''}
  // Y8 allows no links out of the game: there the friends type the code.
  return portalName?'':'https://hexempire-game.web.app/?room='+NET.code;
}
const privateTable=()=>!!NET&&!NET.cup&&!NET.q&&!NET.quick;
const lobbyBeforeFriends=lobbyView;
lobbyView=function(){
  lobbyBeforeFriends();if(scr!=='lobby'||!privateTable())return;
  const copy=app.querySelector('.lobby-code [data-a=copy]');if(!copy||portalName==='Y8')return;
  copy.dataset.a='invite';copy.textContent=gameText('Invite friends');
};
A.invite=async()=>{
  const link=NET&&inviteLink(),button=app.querySelector('[data-a=invite]');if(!link||!button)return;
  try{await navigator.clipboard.writeText(link);button.textContent=gameText('Link copied')}
  catch{const field=document.createElement('input');field.readOnly=true;field.value=link;field.className='invite-link';field.setAttribute('aria-label',gameText('Invite friends'));button.replaceWith(field);field.focus();field.select()}
};
const leaveAfterMatch=A.again;
A.again=()=>{
  const n=NET;if(!n||G?.phase!=='end'||n.cup)return leaveAfterMatch();
  // After a quick match the search starts again with one tap.
  if(!privateTable()){A.leave();return A.qm()}
  if(n.closed)return A.leave();
  stop();n.over=G.matchId;G=null;
  if(n.host){LB=LB.filter(p=>p.id==='host'||!p.bot&&n.pres[p.id]);lobbyBC()}else lobbyView();
};
function joinFriend(value){
  const code=roomCode(value);if(!code||NET?.code===code)return;
  if(Q)qLeave(true);if(NET)A.leave();else if(G){stop();G=null}
  pendingRoom=null;goOnline(()=>joinLobby(code));
}
(async()=>{
  if(portalName!=='CrazyGames'){const code=roomCode(new URLSearchParams(location.search).get('room'));if(!code)return;history.replaceState(null,'',location.pathname);return setTimeout(()=>joinFriend(code))}
  try{await inTime(Promise.resolve(window.hexPortalReady),8000)}catch{return}
  const game=portalGame();if(!game)return;
  // CrazyGames shows the table to friends of the player and brings them to it.
  let shared='';
  setInterval(()=>{
    const room=privateTable()?{roomId:NET.code,isJoinable:!G&&(NET.host?LB:NET.L||[]).length<4,inviteParams:{room:NET.code}}:null,text=JSON.stringify(room);
    if(text===(shared||'null'))return;shared=text;try{room?game.updateRoom(room):game.leftRoom()}catch{}
  },700);
  try{game.addJoinRoomListener(params=>joinFriend(params?.room))}catch{}
  const invited=roomCode(game.inviteParams?.room);
  if(invited)joinFriend(invited);else if(game.isInstantMultiplayer)A.createroom();
})();

for(const line of `
Play online|在线对战|ऑनलाइन खेलें|Jugar en línea|العب عبر الإنترنت|Jouer en ligne|অনলাইনে খেলুন|Jogar online|Играть онлайн|Main online|Online spielen
Real rivals, one tap|真实对手，一键开战|असली प्रतिद्वंद्वी, एक टैप|Rivales reales, un toque|خصوم حقيقيون بلمسة واحدة|De vrais rivaux, en un geste|আসল প্রতিদ্বন্দ্বী, এক ট্যাপে|Rivais reais, um toque|Живые соперники в одно касание|Lawan nyata, sekali ketuk|Echte Gegner, ein Tipp
Save progress|保存进度|प्रगति सहेजें|Guardar progreso|حفظ التقدّم|Sauvegarder|অগ্রগতি সংরক্ষণ|Salvar progresso|Сохранить прогресс|Simpan progres|Fortschritt sichern
Save|保存|सहेजें|Guardar|حفظ|Sauver|সংরক্ষণ|Salvar|Сохранить|Simpan|Sichern
Log in with Y8|使用 Y8 登录|Y8 से लॉग इन करें|Entrar con Y8|تسجيل الدخول عبر Y8|Se connecter avec Y8|Y8 দিয়ে লগ ইন|Entrar com Y8|Войти через Y8|Masuk dengan Y8|Mit Y8 anmelden
Log in with CrazyGames|使用 CrazyGames 登录|CrazyGames से लॉग इन करें|Entrar con CrazyGames|تسجيل الدخول عبر CrazyGames|Se connecter avec CrazyGames|CrazyGames দিয়ে লগ ইন|Entrar com CrazyGames|Войти через CrazyGames|Masuk dengan CrazyGames|Mit CrazyGames anmelden
Invite friends|邀请好友|दोस्तों को बुलाएँ|Invitar amigos|ادعُ أصدقاءك|Inviter des amis|বন্ধুদের ডাকুন|Convidar amigos|Пригласить друзей|Undang teman|Freunde einladen
Link copied|链接已复制|लिंक कॉपी हुआ|Enlace copiado|تم نسخ الرابط|Lien copié|লিংক কপি হয়েছে|Link copiado|Ссылка скопирована|Tautan disalin|Link kopiert
Your progress is safe|你的进度已保存|आपकी प्रगति सुरक्षित है|Tu progreso está a salvo|تقدّمك محفوظ|Votre progression est sauvegardée|আপনার অগ্রগতি সুরক্ষিত|Seu progresso está salvo|Ваш прогресс сохранён|Progres Anda aman|Dein Fortschritt ist gesichert
Sign in with this account on any device to continue.|在任何设备上登录此账号即可继续。|जारी रखने के लिए किसी भी डिवाइस पर इस खाते से साइन इन करें।|Inicia sesión con esta cuenta en cualquier dispositivo para continuar.|سجّل الدخول بهذا الحساب على أي جهاز للمتابعة.|Connectez-vous avec ce compte sur n’importe quel appareil pour continuer.|চালিয়ে যেতে যেকোনো ডিভাইসে এই অ্যাকাউন্টে সাইন ইন করুন।|Entre com esta conta em qualquer aparelho para continuar.|Войдите в этот аккаунт на любом устройстве, чтобы продолжить.|Masuk dengan akun ini di perangkat mana pun untuk melanjutkan.|Melde dich mit diesem Konto auf jedem Gerät an, um weiterzuspielen.
Everything you have won so far stays yours.|你目前赢得的一切都会保留。|अब तक जीता हुआ सब कुछ आपका रहेगा।|Todo lo que has ganado sigue siendo tuyo.|كل ما ربحته حتى الآن يبقى لك.|Tout ce que vous avez gagné reste à vous.|এ পর্যন্ত যা জিতেছেন সব আপনারই থাকবে।|Tudo o que você ganhou continua seu.|Всё, что вы уже выиграли, останется у вас.|Semua yang sudah Anda menangkan tetap milik Anda.|Alles, was du bisher gewonnen hast, bleibt dir erhalten.
Signing in opens the progress of that account instead of your guest progress.|登录后将使用该账号的进度，而不是访客进度。|साइन इन करने पर अतिथि प्रगति की जगह उस खाते की प्रगति खुलेगी।|Al iniciar sesión se abre el progreso de esa cuenta en lugar del de invitado.|تسجيل الدخول يفتح تقدّم ذلك الحساب بدل تقدّمك كضيف.|La connexion ouvre la progression de ce compte à la place de celle d’invité.|সাইন ইন করলে অতিথি অগ্রগতির বদলে ওই অ্যাকাউন্টের অগ্রগতি খুলবে।|Ao entrar, abre-se o progresso dessa conta em vez do progresso de convidado.|При входе откроется прогресс этого аккаунта вместо гостевого.|Masuk akan membuka progres akun itu, bukan progres tamu Anda.|Beim Anmelden öffnet sich der Fortschritt dieses Kontos statt deines Gast-Fortschritts.
Could not reach the online service. Check the internet connection and try again.|无法连接在线服务。请检查网络后重试。|ऑनलाइन सेवा तक नहीं पहुँच सके। इंटरनेट जाँचें और फिर प्रयास करें।|No se pudo conectar con el servicio en línea. Revisa tu conexión e inténtalo de nuevo.|تعذّر الوصول إلى الخدمة. تحقّق من الاتصال وحاول مجددًا.|Service en ligne injoignable. Vérifiez votre connexion et réessayez.|অনলাইন পরিষেবায় পৌঁছানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।|Não foi possível acessar o serviço online. Verifique a conexão e tente de novo.|Не удалось связаться с сервером. Проверьте интернет и попробуйте снова.|Layanan online tidak terjangkau. Periksa koneksi lalu coba lagi.|Der Online-Dienst ist nicht erreichbar. Prüfe die Verbindung und versuche es erneut.
Guests play online at once. An account keeps your progress on every device.|访客可立即在线对战。账号可在所有设备上保留进度。|अतिथि तुरंत ऑनलाइन खेल सकते हैं। खाता हर डिवाइस पर प्रगति रखता है।|Los invitados juegan en línea al instante. Una cuenta guarda tu progreso en todos los dispositivos.|يلعب الضيوف عبر الإنترنت فورًا. الحساب يحفظ تقدّمك على كل جهاز.|Les invités jouent en ligne tout de suite. Un compte garde votre progression sur tous vos appareils.|অতিথিরা সঙ্গে সঙ্গে অনলাইনে খেলতে পারেন। অ্যাকাউন্ট সব ডিভাইসে অগ্রগতি রাখে।|Convidados jogam online na hora. Uma conta guarda seu progresso em todos os aparelhos.|Гости сразу играют онлайн. Аккаунт хранит прогресс на всех устройствах.|Tamu langsung bermain online. Akun menyimpan progres di semua perangkat.|Gäste spielen sofort online. Ein Konto behält deinen Fortschritt auf jedem Gerät.
`.trim().split('\n')){
  const words=line.split('|'),langs=['en','zh','hi','es','ar','fr','bn','pt','ru','id','de'];
  if(words.length!==langs.length)throw Error('Incomplete message: '+words[0]);
  phraseTable.set(words[0].toLowerCase(),Object.fromEntries(langs.map((lang,i)=>[lang,words[i]])));
}
