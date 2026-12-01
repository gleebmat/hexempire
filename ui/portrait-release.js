// A once-per-local-day invitation, shown only when returning to the main menu.
let cupInviteFocus=null;
function closeCupInvitation(){const el=document.getElementById('cup-invitation');if(!el)return;el.remove();app.inert=false;if(cupInviteFocus?.isConnected)cupInviteFocus.focus({preventScroll:true})}
function maybeCupInvitation(){
 if(window.HEX_TEST_NO_INVITE||scr!=='cards'||G||guideDialog||document.getElementById('cup-invitation')||portalBuild)return;
 const localDay=new Date().toLocaleDateString('en-CA'),key='hx-cup-invitation-'+(acc?.uid||'guest');
 if(S.get(key)===localDay)return;
 const today=WeeklyCup.onDate(treasureTime()),stamp=treasureTime()>today+600000?WeeklyCup.nextStart(today):today;
 S.set(key,localDay);cupInviteFocus=document.activeElement;app.inert=true;
 const el=document.createElement('div');el.id='cup-invitation';
 el.innerHTML='<section role="dialog" aria-modal="true" aria-labelledby="cup-invite-title"><img src="'+treasureArt('cup')+'" alt=""><h2 id="cup-invite-title">'+gameText('Royal Cup')+'</h2><p>'+gameText('Daily tournament')+' · <time>'+esc(cupTime(stamp))+'</time></p><p>'+gameText('New opponents each match. Master bots fill empty seats. Total crowns decide the medals.')+'</p><p>'+gameText('Tournament insignia')+' · '+gameText('Royal Gems')+' ×2</p><button class="pri" data-cup-open>'+gameText('Royal Cup')+'</button><button data-cup-dismiss>'+gameText('Continue')+'</button></section>';
 el.onclick=e=>{if(e.target.closest('[data-cup-open]')){closeCupInvitation();A.cup()}else if(e.target===el||e.target.closest('[data-cup-dismiss]'))closeCupInvitation()};
 el.onkeydown=e=>{if(e.key==='Escape'||e.key==='Enter'&&e.target===el){e.preventDefault();e.stopPropagation();closeCupInvitation()}if(e.key==='Tab'){const buttons=[...el.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()}};
 document.body.append(el);el.querySelector('button').focus();
}
const portraitMenu=cardsScreen;
cardsScreen=function(...args){portraitMenu(...args);if(!args[0])setTimeout(maybeCupInvitation,900)};
// Native Android may grant orientation locking; ordinary browsers can decline it.
if(window.Capacitor?.isNativePlatform?.())screen.orientation?.lock?.('portrait').catch(()=>{});
if(window.Capacitor?.isNativePlatform?.()){
 document.documentElement.classList.add('native-android');
 // Google OAuth cannot run in an embedded WebView. Email and guest access remain.
 const nativeAuth=authScreen;authScreen=function(...args){nativeAuth(...args);app.querySelectorAll('.google-signin,[data-a="linkGoogle"]').forEach(el=>el.remove())};
}
const accountSettings=settingsScreen;
settingsScreen=function(...args){accountSettings(...args);if(window.Capacitor?.isNativePlatform?.())app.querySelectorAll('[data-a="linkGoogle"]').forEach(el=>el.remove());if(acc?.uid&&!portalBuild){const pane=app.querySelector('.pn')||app.firstElementChild;if(pane)pane.insertAdjacentHTML('beforeend','<a class="account-delete-link" href="account-deletion.html" target="_blank" rel="noopener">Request account deletion</a>')}};
// Fullscreen keeps the portrait host rather than stretching the inner game.
const portraitFullscreen=A.full;
A.full=()=>{if(window.parent!==window){try{const doc=window.parent.document;if(doc.fullscreenElement)return doc.exitFullscreen?.();return doc.documentElement.requestFullscreen?.().catch(()=>{})}catch{}}return portraitFullscreen()};
// Portal builds: the host page provides fullscreen (CrazyGames prohibits custom in-game fullscreen buttons).
if(portalBuild){document.documentElement.classList.add('portal-build');A.full=()=>{}}
// Portal builds offer only fully translated languages (CrazyGames requires accurate translations); Beta packs stay on the own website.
if(portalBuild&&typeof extraLanguageNames==='object'){for(const id of Object.keys(extraLanguageNames))delete gameLanguages[id];if(!Object.hasOwn(gameLanguages,gameLanguage))useLanguage('en')}
