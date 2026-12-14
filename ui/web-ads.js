/* CrazyGames v3 adapter. Ordinary web builds load no advertising SDK. */
ICONS.video='<rect x="3" y="6" width="26" height="20" rx="4" fill="#73512b" stroke="#f2d393" stroke-width="2"/><path d="m13 11 9 5-9 5z" fill="#fff0c6"/>';
const GameAds=(()=>{
  let sdk=null,enabled=false,busy=false,playing=false,ready=false,lastAd=0,generation=0;
  const emit=(name)=>{try{sdk?.game?.[name]?.()}catch{}};
  function sync(){
    if(!ready)return;
    const next=!!G&&G.phase!=='end'&&!guideDialog&&!document.hidden&&!$('#match-exit')&&!busy;
    if(next!==playing){playing=next;emit(next?'gameplayStart':'gameplayStop')}
  }
  async function init(config=window.HEXDOMINO_PORTAL){
    const token=++generation;enabled=false;ready=false;sdk=null;
    if(config?.provider!=='crazygames')return false;
    try{
      if(!window.CrazyGames?.SDK)await new Promise((resolve,reject)=>{
        const script=document.createElement('script');script.src='https://sdk.crazygames.com/crazygames-sdk-v3.js';script.async=true;
        const timer=setTimeout(()=>{script.remove();reject(Error('SDK timeout'))},8000);
        script.onload=()=>{clearTimeout(timer);resolve()};script.onerror=()=>{clearTimeout(timer);reject(Error('SDK unavailable'))};document.head.append(script);
      });
      const candidate=window.CrazyGames.SDK;
      await Promise.race([window.hexPortalReady||candidate.init(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Init timeout')),8000))]);
      if(token!==generation||!['crazygames','local'].includes(candidate.environment))return false;
      sdk=candidate;ready=true;enabled=config.ads===true;if(typeof detectLanguage==='function')detectLanguage([candidate.user?.systemInfo?.locale]);followPortalSound();sync();refreshButtons();return true;
    }catch{return false}
  }
  // The mute switch of the portal outranks the sound button of the game.
  let portalMuted=false;
  function followPortalSound(){
    const game=sdk.game,apply=settings=>{
      const muted=settings?.muteAudio===true;if(muted===portalMuted)return;portalMuted=muted;
      SOUND_ON=!muted&&S.get('hxsound')!=='off'&&(S.get('hxsound')!==null||S.get('hxm')!=='off');syncVolume();syncMusic();
    };
    const button=A.sound;A.sound=()=>{if(!portalMuted)button()};
    try{apply(game.settings);game.addSettingsChangeListener?.(apply)}catch{}
  }
  function available(){return ready&&enabled&&!busy}
  function eligible(){
    if(!acc||G&&G.phase!=='end'||G?.cup?.live||!available())return false;
    const ads=Fortune.treasury(prGet()).ads||{},now=treasureTime();
    return (ads.day!==Fortune.day(now)||(ads.count||0)<3)&&now-(ads.lastAt||0)>=180000&&now-lastAd>=180000;
  }
  function soundPause(){
    const state={on:SOUND_ON,sfx:SFXON,music:mus};SOUND_ON=false;SFXON=false;mus=false;
    if(musicAudio){musicAudio.muted=true;musicAudio.pause()}
    if(MG&&AC){MG.gain.cancelScheduledValues(AC.currentTime);MG.gain.value=0}
    return ()=>{SOUND_ON=state.on;SFXON=state.sfx;mus=state.music;if(MG)MG.gain.value=SOUND_ON&&SFXON?VOL:0;syncMusic()};
  }
  function request(kind){
    if(!available()||G&&G.phase!=='end')return Promise.resolve(false);
    busy=true;window.hexAdBusy=true;sync();const layer=document.createElement('div'),wasInert=app.inert;
    layer.className='advert-break';layer.setAttribute('role','status');layer.textContent=gameText('Advertisement');document.body.append(layer);app.inert=true;
    return new Promise(resolve=>{
      let settled=false,started=false,restore=null;
      const finish=success=>{
        if(settled)return;settled=true;clearTimeout(timer);layer.remove();app.inert=wasInert;restore?.();busy=false;window.hexAdBusy=false;
        if(started)lastAd=treasureTime();sync();refreshButtons();resolve(success);
      };
      const timer=setTimeout(()=>finish(false),90000);
      try{const pending=sdk.ad.requestAd(kind,{
        adStarted:()=>{if(!settled&&!started){started=true;layer.hidden=true;restore=soundPause()}},
        adFinished:()=>finish(true),
        adError:error=>{if(error?.code==='adsDisabled')enabled=false;finish(false)}
      });pending?.catch?.(()=>finish(false))}catch{finish(false)}
    });
  }
  function rewardButton(){return eligible()?'<button class="ad-chest-button" data-a="watchChest">'+iconSVG('video',20)+'<span>'+gameText('Watch ad')+'</span><img src="'+treasureArt('chest',0)+'" alt="'+gameText('Usual chest')+'"><b>+</b><img src="'+treasureArt('key',0)+'" alt="'+gameText('Usual key')+'"></button>':''}
  function refreshButtons(){
    for(const node of app.querySelectorAll('[data-ad-slot]'))node.innerHTML=rewardButton();
  }
  async function watchChest(){
    if(!eligible())return;const owner=acc,id=crypto.randomUUID(),identity=owner.uid||guestIdentity(owner);
    if(!await request('rewarded')){if(acc===owner)treasureMessage(gameText('No ad available'),gameText('Try again later. Your items are unchanged.'));return}
    const at=treasureTime(),command={kind:'adChest',id,at,day:Fortune.day(at)},key='hx-ad-receipt-'+identity+'-'+id;
    S.set(key,command);
    try{
      const result=await accountCommand(owner,command);localStorage.removeItem(key);
      if(acc===owner){refreshTreasury();if(result&&!result.existing)showReward('ad',result)}
    }catch{if(acc===owner)treasureMessage(gameText('Reward saved'),gameText('Your reward will be retried when you return to the menu.'))}
  }
  async function recover(){
    const owner=acc;if(!owner)return;const prefix='hx-ad-receipt-'+(owner.uid||guestIdentity(owner))+'-';
    for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
      try{const result=await accountCommand(owner,S.get(key));localStorage.removeItem(key);if(result&&acc===owner)refreshButtons()}catch{return}
    }
  }
  function afterMatch(game){
    if(!available()||game.tutorial||game.cup?.live||game.adBreakConsidered)return;
    game.adBreakConsidered=true;
    // Results and the fanfare are shown first. Never attach ads to navigation.
    setTimeout(async()=>{
      if(G!==game||game.phase!=='end'||document.hidden||guideDialog||$('#treasure-dialog')||treasureTime()-lastAd<180000)return;
      await request('midgame');
    },4500);
  }
  const observer=new MutationObserver(()=>{sync();if(G?.phase==='end')afterMatch(G)});
  observer.observe(app,{childList:true,subtree:true});
  observer.observe(document.body,{childList:true});
  document.addEventListener('visibilitychange',sync);
  // The portal celebrates with the player: used for a first-time three-star or land victory.
  const celebrateMoment=()=>{if(ready)emit('happytime')};
  return {celebrateMoment,init,available,eligible,rewardButton,refreshButtons,watchChest,recover,afterMatch,isBusy:()=>busy};
})();
A.watchChest=GameAds.watchChest;
const inventoryWithoutAds=inventoryScreen;
inventoryScreen=function(){inventoryWithoutAds();const page=app.querySelector('.treasury-page');if(page)page.insertAdjacentHTML('beforeend','<div data-ad-slot>'+GameAds.rewardButton()+'</div>')};A.inventory=inventoryScreen;
const cardsWithoutAds=cardsScreen;
cardsScreen=function(ns){cardsWithoutAds(ns);if(!ns)GameAds.recover()};
GameAds.init();
