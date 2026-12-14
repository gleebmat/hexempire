/* Browser release: keep account IDs, inventory IDs and storage keys stable. */
const RELEASE='2026.11.23', SUPPORT_EMAIL='glebsmailbox@gmail.com';
const portalBuild=['crazygames','y8'].includes(window.HEXDOMINO_PORTAL?.provider);
const menuOrder=['qm','quests','bots','cup','shop','particles','hof','mk','jn'];
CARDS.sort((a,b)=>{const rank=c=>menuOrder.includes(c.id)?menuOrder.indexOf(c.id):99;return rank(a)-rank(b)});
const practiceCard=CARDS.find(c=>c.id==='bots');practiceCard.t='Practice';practiceCard.s='vs 3 Bots';
// Daily Deal remains available in the shop; the nine main cards have a clear order.
CARDS.splice(0,CARDS.length,...CARDS.filter(c=>c.id!=='deal'));
const releaseCards=cardsScreen;
cardsScreen=function(ns){releaseCards(ns);const top=app.querySelector('.mtop');if(top&&!portalBuild)top.insertAdjacentHTML('beforeend','<button class="rate-game" data-a="feedback" title="'+gameText('Rate the game')+'" aria-label="'+gameText('Rate the game')+'">'+iconSVG('scroll',23)+'</button>')};
function feedbackScreen(message=''){
  scr='feedback';
  const rating=(name,title)=>'<fieldset><legend>'+gameText(title)+'</legend><div class="rating-options">'+[1,2,3,4,5].map(n=>'<label><input required type="radio" name="'+name+'" value="'+n+'"><span>'+n+'</span></label>').join('')+'</div><small>1 · '+gameText(name==='Return'?'Very unlikely':name==='Interest'?'Not interesting':'Poor')+' — 5 · '+gameText(name==='Return'?'Very likely':name==='Interest'?'Very interesting':'Excellent')+'</small></fieldset>';
  app.innerHTML='<section class="feedback-page">'+screenHead('Rate the game')+'<form id="feedback-form">'+rating('Experience','Overall experience')+rating('Learning','Easy to learn')+rating('Interest','How interesting is the game?')+rating('Return','Would you play again tomorrow?')+'<label>'+gameText('Optional comment')+'<textarea name="Comment" maxlength="2000" rows="4"></textarea></label><input name="website" class="honey" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="feedback-note">Your answers are sent to the developer through FormSubmit. Do not include passwords or private information. <a href="privacy.html" target="_blank" rel="noopener">'+gameText('Privacy')+'</a></p><p role="status" id="feedback-status">'+esc(message)+'</p><button class="pri" type="submit">'+gameText('Send feedback')+'</button><p class="developer-contact">You can reach the developer by email:<br><a class="email-fallback" href="mailto:'+SUPPORT_EMAIL+'?subject=HexEmpire%20feedback">'+SUPPORT_EMAIL+'</a></p></form></section>';
  $('#feedback-form').onsubmit=async e=>{
    e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form));if(data.website)return;
    const button=form.querySelector('[type=submit]'),status=$('#feedback-status');button.disabled=true;
    try{
      const response=await fetch('https://formsubmit.co/ajax/'+SUPPORT_EMAIL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:'HexEmpire beta feedback',Experience:data.Experience,Learning:data.Learning,Interest:data.Interest,ReturnTomorrow:data.Return,Comment:data.Comment||'',Version:RELEASE,Language:gameLanguage}),signal:AbortSignal.timeout(15000)});
      const result=await response.json();if(!response.ok||!(result.success===true||result.success==='true'))throw Error('Delivery unavailable');
      form.replaceChildren();const thanks=document.createElement('p');thanks.textContent=gameText('Thank you')+' — '+gameText('Feedback submitted.');form.append(thanks);
    }catch{status.textContent=gameText('Could not send. Please try again or use the email link below.');button.disabled=false}
  };
}
A.feedback=()=>feedbackScreen();

// Real email accounts coexist with legacy name-based accounts; neither is renamed.
const oldAuthScreen=authScreen;
authScreen=function(msg){
  if(portalBuild)return A.portalGuest();
  oldAuthScreen(msg);const input=$('#un');input.maxLength=254;input.placeholder=AUTHM==='up'?gameText('Email address'):gameText('Email address or old player name');input.setAttribute('aria-label',input.placeholder);input.autocomplete='username';
  if(AUTHM==='up')input.insertAdjacentHTML('beforebegin','<input id="newname" maxlength="20" placeholder="'+gameText('Your name')+'" aria-label="'+gameText('Your name')+'" value="'+esc(draft.n||'')+'">');
  const submit=app.querySelector('[data-a=doauth]');submit.insertAdjacentHTML('afterend','<button class="google-signin" data-a="google">'+gameText('Continue with Google')+'</button>'+(AUTHM==='up'?'':'<button data-a="resetPassword">'+gameText('Forgot password?')+'</button>')+'<a href="privacy.html" target="_blank" rel="noopener">'+gameText('Privacy')+'</a>');
};
A.doauth=()=>{
  const identity=$('#un').value.trim(),password=$('#pw').value;draft.un=identity;draft.pw=password;
  const email=identity.includes('@')?identity:identity.toLowerCase()+'@hexdomino.game',up=AUTHM==='up';
  if(up&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity))return authScreen('Enter your email address.');
  if(!up&&!identity.includes('@')&&!/^[A-Za-z0-9_]{3,14}$/.test(identity))return authScreen('Enter your email address or old player name.');
  if(password.length<6)return authScreen('The password needs at least 6 characters.');
  draft.n=($('#newname')?.value.trim()||draft.n||'Ruler').slice(0,20);REG=up?{n:draft.n,a:draft.a||'p01'}:null;
  busy(up?'Writing your name in the royal book…':'Opening the gates…');
  fbReady(()=>{
    // A guest who creates an account keeps the same player ID and everything won so far.
    const guest=up&&FB.auth.currentUser?.isAnonymous?FB.auth.currentUser:null,look={...REG};
    const action=guest?guest.linkWithCredential(firebase.auth.EmailAuthProvider.credential(email,password)):up?FB.auth.createUserWithEmailAndPassword(email,password):FB.auth.signInWithEmailAndPassword(email,password);
    action.then(result=>{draft.pw='';if(up)result.user.sendEmailVerification().catch(()=>{});if(guest)guestBecameAccount(look.n,look.a)}).catch(e=>{REG=null;authScreen(e.code==='auth/email-already-in-use'?'An account already uses that email. Sign in instead.':authErr(e))});
  },e=>authScreen(String(e)));
};
A.google=()=>{if(portalBuild)return;fbReady(()=>{const provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});const guest=FB.auth.currentUser?.isAnonymous?FB.auth.currentUser:null;
  // A Google account that already plays HexEmpire opens its own progress.
  const entry=guest?guest.linkWithPopup(provider).then(result=>guestBecameAccount(result.user.providerData?.[0]?.displayName),e=>{if(e.code!=='auth/credential-already-in-use'||!e.credential)throw e;return FB.auth.signInWithCredential(e.credential)}):FB.auth.signInWithPopup(provider);
  entry.catch(e=>authScreen(authErr(e)))},e=>authScreen(String(e)))};
A.resetPassword=()=>{const email=$('#un').value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return authScreen('Enter your email address first. Old player-name accounts need support.');fbReady(()=>FB.auth.sendPasswordResetEmail(email).then(()=>authScreen('If that email has an account, a reset link is on its way.')).catch(e=>authScreen(authErr(e))),e=>authScreen(String(e)))};
const settingsBeforeAccountLink=settingsScreen;
settingsScreen=function(){settingsBeforeAccountLink();const user=FB?.auth?.currentUser;
  if(!portalBuild&&acc?.uid&&user?.uid===acc.uid&&!user.providerData?.some(p=>p.providerId==='google.com'))app.querySelector('[data-a=sback]')?.insertAdjacentHTML('beforebegin','<button data-a="linkGoogle">Link Google to this account</button>');
};
A.linkGoogle=async()=>{const user=FB?.auth?.currentUser;if(!user||user.uid!==acc?.uid)return;
  try{await user.linkWithPopup(new firebase.auth.GoogleAuthProvider());settingsScreen();treasureMessage('Google linked','Your account and saved progress are unchanged.')}
  catch(e){treasureMessage('Could not link Google',e.code==='auth/credential-already-in-use'?'That Google account already belongs to another profile. Sign in with your existing method; no progress has been moved.':authErr(e))}
};

// Portal builds know no outside login: ui/online.js uses the account of CrazyGames or Y8.
A.portalGuest=()=>{if(!acc){acc=S.get('hx')||{n:'Ruler',a:'p01'};acc.pr=Object.assign(PR0(),S.get('hxg')||{})}menu()};
if(portalBuild){A.play=A.portalGuest;choiceScreen=A.portalGuest}
// Refresh daily views when a tab stays open over midnight. Never replace a match.
let visibleDay=Fortune.day(treasureTime());
function refreshDailyView(){const now=Fortune.day(treasureTime());if(now===visibleDay||G||fortuneBusy)return;visibleDay=now;({cards:()=>cardsScreen(true),spin:spinScreen,gifts:giftScreen,particles:particleScreen,deal:dealScreen,quests:questsScreen,shopHub:shopHub}[scr])?.()}
setInterval(refreshDailyView,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDailyView()});

// Measure the full translated copy, then give every commission the same height.
// Runs only when cards change or the viewport changes; no network requests.
let questSizeFrame=0;
function sizeQuestCards(){
  cancelAnimationFrame(questSizeFrame);
  questSizeFrame=requestAnimationFrame(()=>{
    const cards=[...app.querySelectorAll('.daily-quest,.quest-option')];
    if(!cards.length)return;
    cards.forEach(card=>{card.style.height='auto';card.style.alignSelf='start'});
    const height=Math.ceil(Math.max(...cards.map(card=>Math.max(card.offsetHeight,card.scrollHeight+4))));
    cards.forEach(card=>{card.style.height=height+'px'});
  });
}
new MutationObserver(sizeQuestCards).observe(app,{childList:true,subtree:true,characterData:true});
window.addEventListener('resize',sizeQuestCards);
document.fonts?.ready.then(sizeQuestCards);
