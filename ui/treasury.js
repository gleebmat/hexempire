const shelfArt={spin:'assets/ui/treasury/wheel.webp',calendar:'assets/icons/table/harvest.webp',throne:'assets/icons/table/receipt.webp'};
const treasureArt=(name,r)=>'assets/ui/treasury/'+name+(Number.isInteger(r)?'-'+r:'')+'.webp';
const rarityTitle=r=>rarityName[Fortune.rarities[r]],treasureTime=()=>Date.now()+treasuryOffset;
let treasuryOffset=0,treasuryClockOwner='',treasureFocus=null,treasureSerial=0;
function syncTreasureClock(){
  if(!FB||!acc?.uid||acc.uid===treasuryClockOwner)return;
  treasuryClockOwner=acc.uid;FB.db.ref('.info/serverTimeOffset').once('value').then(s=>{treasuryOffset=Number(s.val())||0}).catch(()=>{});
}
function freshRoll(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
const guestLock=fn=>navigator.locks?.request?navigator.locks.request('hexdomino-guest-profile',fn):Promise.resolve().then(fn);
function guestIdentity(owner){
  if(owner.guestId)return owner.guestId;
  const id=S.get('hxGuestKey')||Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
  S.set('hxGuestKey',id);owner.guestId=id;return id;
}
function preferenceKeys(id){return Object.keys(localStorage).filter(k=>k.startsWith('hx-pref-'+id+'-'))}
function applyPreferences(profile,keys){
  for(const journal of keys){
    const patch=S.get(journal)||{};
    for(const [path,v] of Object.entries(patch)){
      if(!/^guide\/(offered|tips\/[a-z]+)$|^cosmetics\/(hexes|kingdom)$/.test(path))continue;
      const parts=path.split('/');let branch=profile;for(const k of parts.slice(0,-1))branch=branch[k]||={};branch[parts.at(-1)]=v;
    }
  }
}
function clearJournals(keys){for(const k of keys)localStorage.removeItem(k)}
function flushPreferences(owner,id){
  return guestLock(()=>{if(S.get('hxGuestKey')!==id)return;
    const keys=preferenceKeys(id);if(!keys.length)return;
    const fresh=S.get('hxg')||copy(owner.pr||PR0());applyPreferences(fresh,keys);S.set('hxg',fresh);clearJournals(keys);
  });
}
function mergeLocalProfile(owner,p){if(acc===owner){owner.pr=p;owner.t=p.t||0}}
function copy(value){return JSON.parse(JSON.stringify(value))}
async function accountCommand(owner,cmd){
  if(!owner)throw Error('No profile');
  if(owner.uid){
    if(!FB)throw Error('Account unavailable');
    const ref=FB.db.ref('users/'+owner.uid+'/pr'),before=(await ref.once('value')).val();
    let outcome=null;
    const tx=await ref.transaction(current=>{const pr=current||(before?copy(before):PR0());outcome=Fortune.apply(pr,cmd);return outcome?pr:undefined});
    if(tx.snapshot?.val())mergeLocalProfile(owner,tx.snapshot.val());
    return tx.committed?outcome:null;
  }
  const id=guestIdentity(owner);
  return guestLock(()=>{
    if(S.get('hxGuestKey')!==id)return null;
    const p=S.get('hxg')||copy(owner.pr||PR0()),keys=preferenceKeys(id);applyPreferences(p,keys);
    const result=Fortune.apply(p,cmd);
    if(result||keys.length)S.set('hxg',p);clearJournals(keys);mergeLocalProfile(owner,p);return result;
  });
}
// Preference saves cannot replace a concurrent award, purchase or tournament receipt.
function saveProfilePreferences(){
  if(!acc)return;const owner=acc,p=prGet(),changes={};
  if(p.guide){if(p.guide.offered)changes['guide/offered']=true;for(const k of Object.keys(p.guide.tips||{}))if(p.guide.tips[k])changes['guide/tips/'+k]=true}
  if(p.cosmetics){changes['cosmetics/hexes']=copy(p.cosmetics.hexes||{});changes['cosmetics/kingdom']=p.cosmetics.kingdom||'kingdom-0'}
  if(owner.uid){if(FB&&Object.keys(changes).length)FB.db.ref('users/'+owner.uid+'/pr').update(changes).catch(()=>{});return}
  const id=guestIdentity(owner);
  const key='hx-pref-'+id+'-'+Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
  S.set(key,changes);return flushPreferences(owner,id);
};
addEventListener('storage',e=>{if(e.key==='hxg'&&acc&&!acc.uid&&e.newValue){let p;try{p=JSON.parse(e.newValue)}catch{return}if(!p||typeof p!=='object'||Array.isArray(p))return;mergeLocalProfile(acc,p);if(scr==='cards'&&!guideDialog)cardsScreen(1);if(scr==='inventory'&&!$('#treasure-dialog'))inventoryScreen()}});

A.cosmeticbuy=async()=>{const x=selectedItem(),owner=acc;if(!x||itemOwned(x))return;const button=app.querySelector('[data-a=cosmeticbuy]');if(button)button.disabled=true;try{const r=await accountCommand(owner,{kind:'purchase',id:x.id,avatar:x.kind==='avatars',price:x.price});if(acc!==owner||scr!=='shop')return;if(r){sfx('bonus');equipItem(x)}else shopScreen()}catch{if(button?.isConnected)button.disabled=false;treasureMessage('Purchase unavailable','Please try again.')}};
function prizeMark(p){
  if(p.kind==='particles')return particleMark(p.n,true);
  if(p.kind==='gems')return '<span class="prize-mark" title="Royal Gems">'+iconSVG('doubloon',23)+'<b>+'+p.n+'</b></span>';
  return '<span class="prize-mark" title="'+rarityTitle(p.r)+' · '+(p.kind==='keys'?'Keys':'Chests')+'"><img src="'+treasureArt(p.kind==='keys'?'key':'chest',p.r)+'" alt="'+rarityTitle(p.r)+' '+(p.kind==='keys'?'key':'chest')+'"><b>×'+p.n+'</b></span>';
}
function walletBar(pr){
  const t=Fortune.treasury(pr);return '<button class="royal-wallet" data-a="inventory" aria-label="Open inventory"><span>'+iconSVG('doubloon',25)+'<b>'+pr.d+'</b></span>'+particleMark(t.particles||0)+Fortune.rarities.map((_,i)=>'<span class="'+(t.keys[i]?'':'unowned')+'" title="'+rarityTitle(i)+' · Keys"><img src="'+treasureArt('key',i)+'" alt="'+rarityTitle(i)+'"><b>'+(t.keys[i]||0)+'</b></span>').join('')+'</button>';
}
function treasureShelf(pr){
  const t=Fortune.treasury(pr),today=Fortune.day(treasureTime());
  const action=(id,art,label,ready)=>'<button class="festival-link" data-a="'+id+'"><img src="'+(shelfArt[art]||treasureArt(art))+'" alt=""><span>'+label+'</span>'+(ready?'<i aria-label="Available"></i>':'')+'</button>';
  return '<footer class="treasure-shelf"><div class="shelf-title"><span>Royal treasury</span><button data-a="inventory" aria-label="Open inventory">'+iconSVG('arrowright',20)+'</button></div><div class="shelf-chests">'+Fortune.rarities.map((rarity,r)=>'<button class="shelf-chest '+(t.chests[r]?'':'unowned ')+rarity+'" data-chest="'+r+'" title="'+rarityTitle(r)+' · '+(t.chests[r]||0)+'"><img src="'+treasureArt('chest',r)+'" alt=""><span>'+rarityTitle(r)+'</span><b>×'+(t.chests[r]||0)+'</b></button>').join('')+'</div><div class="shelf-events">'+action('spin','spin','Daily spin',t.spinDay!==today)+action('gifts','calendar','Daily gifts',t.giftDay!==today)+'</div></footer>';
}
function screenHead(title,back='menu'){return '<header class="court-heading"><button class="court-back" data-a="'+back+'" aria-label="Back">'+iconSVG('back',24)+'</button><h1>'+title+'</h1></header>'}
function badgeList(badges){
  const values=Object.entries(badges||{}).filter(([k,v])=>Number.isFinite(new Date(Number(k)).getTime())&&Fortune.rarities[v?.r]&&Number.isInteger(v.rank)).sort(([a],[b])=>b.localeCompare(a));
  return values.length?values.map(([key,v])=>'<figure class="insignia"><img src="'+medalArt(v.rank)+'" alt=""><figcaption><span>Royal Cup</span> · #'+v.rank+'<small>'+new Date(Number(key)).toISOString().slice(0,10)+'</small></figcaption></figure>').join(''):'<p class="quiet">No tournament insignia yet.</p>';
}
function inventoryScreen(){
  if(!acc)return;stop();scr='inventory';const p=prGet(),t=Fortune.treasury(p);
  app.innerHTML='<section class="festival-page treasury-page">'+screenHead('Inventory')+'<button class="vault-shop-link pri" data-a="shop">'+'<img src="'+treasureArt('chest',0)+'" alt=""> <span>Shop</span></button><div class="vault-heading">'+iconSVG('doubloon',38)+'<b>'+p.d+'</b><span>Royal Gems</span></div><div class="vault-grid">'+Fortune.rarities.map((_,r)=>'<article class="relic-card '+Fortune.rarities[r]+'"><header>'+rarityTitle(r)+'</header><button class="vault-art '+(t.chests[r]?'':'unowned')+'" data-chest="'+r+'"><img src="'+treasureArt('chest',r)+'" alt="'+rarityTitle(r)+'"><b>×'+(t.chests[r]||0)+'</b></button><button class="vault-key '+(t.keys[r]?'':'unowned')+'" data-key="'+r+'"><img src="'+treasureArt('key',r)+'" alt=""><span>Keys</span><b>×'+(t.keys[r]||0)+'</b></button></article>').join('')+'</div><button class="particle-entry" data-a="particles">'+particleMark(t.particles||0)+' <span>Particle wheel</span></button><section class="insignia-shelf"><h2>Tournament insignia</h2>'+badgeList(t.badges)+'</section></section>';
}
A.inventory=inventoryScreen;
function closeTreasure(){
  const layer=$('#treasure-dialog');if(!layer)return;layer.remove();treasureSerial++;
  for(const e of app.querySelectorAll('[data-vault-inert]')){e.inert=false;delete e.dataset.vaultInert}
  if(treasureFocus?.isConnected)treasureFocus.focus({preventScroll:true});treasureFocus=null;
}
function dialog(title,content,classes=''){
  closeTreasure();treasureFocus=document.activeElement;
  for(const e of app.children)if(!e.inert){e.inert=true;e.dataset.vaultInert='1'}
  const layer=document.createElement('div');layer.id='treasure-dialog';
  layer.innerHTML='<section class="reveal-scroll '+classes+'" role="dialog" aria-modal="true" aria-labelledby="treasure-title"><button class="reveal-close" data-a="dismissTreasure" aria-label="Close">'+iconSVG('close',24)+'</button><h2 id="treasure-title">'+title+'</h2>'+content+'</section>';
  app.append(layer);layer.querySelector('button').focus({preventScroll:true});layer.onclick=e=>{if(e.target===layer)closeTreasure()};return layer;
}
function treasureMessage(title,body){return dialog(title,'<p>'+body+'</p>')}
A.dismissTreasure=closeTreasure;
function chestInfo(r,key=false){
  const t=Fortune.treasury(prGet()),kind=key?'keys':'chests',available=t[kind][r]||0,canOpen=(t.chests[r]||0)>0&&(t.keys[r]||0)>0;
  const lo=Fortune.contents[r];dialog(rarityTitle(r)+' · '+(key?'Keys':'Chests'),'<div class="relic-stage"><img src="'+treasureArt(key?'key':'chest',r)+'" alt=""></div><div class="chest-values"><span>'+prizeMark(Fortune.item('chests',r,t.chests[r]||0))+'</span><span>'+prizeMark(Fortune.item('keys',r,t.keys[r]||0))+'</span></div><p><span>Chest contents</span></p>'+chestOdds(r)+'<p class="key-cost"><span>Opening cost</span> · '+prizeMark(Fortune.item('keys',r,1))+'</p><footer><button class="pri" data-open-chest="'+r+'" '+(canOpen?'':'disabled')+'>Open chest</button><button data-sell="'+kind+'" data-r="'+r+'" '+(available?'':'disabled')+'><span>Sell one</span> · '+iconSVG('doubloon',18)+Fortune.resale[kind][r]+'</button></footer>',Fortune.rarities[r]);
}
function chestOdds(r){
  const drop=Fortune.particleDrops[r],[lo,hi]=Fortune.contents[r];
  return '<div class="chest-odds"><span>'+iconSVG('doubloon',18)+' '+lo+'–'+hi+' · 100%</span><span>'+iconSVG('particles',18)+' '+drop.min+'–'+drop.max+' · '+Math.round(drop.chance*100)+'%</span></div>';
}
function wheelLights(){return '<div class="wheel-lights" aria-hidden="true">'+Array.from({length:24},(_,i)=>'<i style="--lamp:'+i+'"></i>').join('')+'</div>'}
const wheelPoses={};
function wheelPose(screen,day,index){const p=wheelPoses[screen];return p?.day===day&&p.index===index?p.angle:-index*45}
function wheelMotion(from,index){
  const turns=4+Math.floor(freshRoll()*4),offset=(freshRoll()-.5)*26;
  const target=-index*45+offset,delta=((target-from)%360+360)%360;
  return {end:from+turns*360+delta,duration:2900+Math.floor(freshRoll()*1000)};
}
function refreshTreasury(){if(scr==='inventory')inventoryScreen();else if(scr==='cards')cardsScreen(1);else if(scr==='gifts')giftScreen();else if(scr==='spin')spinScreen();else if(scr==='supplies')supplyShop();else if(scr==='particles')particleScreen()}
function revealChest(r,reward){
  const name=Fortune.rarities[r];const kinds=['dust','leaf','wave','rune','ray'];
  const sparks=Array.from({length:16},(_,i)=>'<i style="--i:'+i+'"></i>').join('');
  const scene=dialog(rarityTitle(r)+' · '+gameText('Treasure'),'<div class="opening '+kinds[r]+'"><div class="magic">'+sparks+'</div><img class="sealed" src="'+treasureArt('chest',r)+'" alt=""><img class="unsealed" src="'+treasureArt('open',r)+'" alt=""></div><div class="opened-prizes" role="status">'+reward.prizes.map(prizeMark).join('')+'</div><button class="pri" data-a="dismissTreasure">Continue</button>',name);
  ceremonySound(r);return scene;
}
function ceremonySound(r){if(!SOUND_ON||!SFXON||!VOL)return;au();[261.63,329.63,392,523.25,659.25].slice(0,3+Math.min(r,2)).forEach((f,i)=>tn(f*(1+r*.035),.38,'sine',.045,i*.105))}
function rewardNote(scene,frequency,duration,voice,volume){
  if(!scene.isConnected||document.hidden||!SOUND_ON||!SFXON||!VOL)return;
  au();tn(frequency,duration,voice,volume,0);
}
function showReward(source,reward){
  const gift=source==='gift',sale=source==='sale';
  const title=reward.duplicate?'Duplicate · 5 particles returned':gift?'Gift collected':sale?'Item sold':source==='purchase'?'Added to inventory':'Wheel reward';
  const items=reward.prizes.map((p,i)=>{
    if(p.kind==='cosmetic'||p.kind==='particles')return particleRewardItem(p,i);
    const gem=p.kind==='gems',name=gem?gameText('Royal Gems'):gameText(rarityTitle(p.r))+' · '+gameText(p.kind==='keys'?'Keys':'Chests');
    const art=gem?iconSVG('doubloon',84):'<img alt="" src="'+treasureArt(p.kind==='keys'?'key':'chest',p.r)+'">';
    return '<div class="reward-item" style="--order:'+i+'"><div class="reward-jewel" aria-hidden="true">'+art+'</div><b>+'+p.n+'</b><span>'+esc(name)+'</span></div>';
  }).join('');
  const sparks=Array.from({length:sale?5:12},(_,i)=>'<i style="--angle:'+i*30+'deg;--drift:'+(i%3*13+38)+'px"></i>').join('');
  const visual='<div class="reward-vignette"><div class="reward-dial" aria-hidden="true"></div><div class="reward-sparks" aria-hidden="true">'+sparks+'</div><div class="gift-receipt reward-items">'+items+'</div></div>';
  const day=gift?'<small class="reward-day"><span>'+gameText('Day')+'</span> '+(reward.index+1)+' / 7</small>':'';
  const highest=Math.max(0,...reward.prizes.map(p=>p.r||0));
  const scene=dialog(title,day+visual+'<button class="pri" data-a="dismissTreasure">Continue</button>','reward-ceremony from-'+source+' '+Fortune.rarities[highest]);
  const notes=gift?[293.66,369.99,440,587.33]:sale?[659.25,880]:[392,493.88,587.33,783.99];
  notes.forEach((pitch,i)=>{const ring=()=>rewardNote(scene,pitch,i===notes.length-1?.46:.19,gift?'triangle':'sine',gift?.031:.045);if(!i)ring();else setTimeout(ring,i*(sale?95:132))});
  return scene;
}
async function spinToPrize(result,screen='spin'){
  const wheel=app.querySelector('.fortune-wheel');if(!wheel)return;
  app.querySelector('[data-a=takeSpin],[data-a=spendParticles]').disabled=true;
  const from=parseFloat(wheel.style.getPropertyValue('--end'))||0,{end,duration}=wheelMotion(from,result.index),moving=!reducedMotion(),pointer=app.querySelector('.fortune-machine .pointer');
  wheelPoses[screen]={day:Fortune.day(treasureTime()),index:result.index,angle:((end%360)+360)%360};
  if(moving){
    wheel.parentElement.classList.add('spinning');
    const turn=wheel.animate([{transform:'rotate('+from+'deg)'},{transform:'rotate('+end+'deg)'}],{duration,easing:'cubic-bezier(.14,.6,.12,1)',fill:'forwards'});
    let sector=0,frame=0,tap;
    function follow(){
      if(!wheel.isConnected||scr!==screen){turn.cancel();return}
      const progress=turn.effect.getComputedTiming().progress||0;
      wheel.style.setProperty('--turn',(from+progress*(end-from))+'deg');
      const next=Math.floor((progress*(end-from)+22.5)/45);
      if(next!==sector){sector=next;rewardNote(wheel,750,.032,'triangle',.021);tap?.cancel();tap=pointer.animate([{transform:'rotate(-13deg)'},{transform:'rotate(0deg)'}],{duration:100,easing:'ease-out'})}
      if(turn.playState==='running'||turn.pending)frame=requestAnimationFrame(follow);
    }
    frame=requestAnimationFrame(follow);await turn.finished.catch(()=>{});cancelAnimationFrame(frame);
    if(!wheel.isConnected||scr!==screen)return;
    wheel.children[result.index].classList.add('winning-sector');await new Promise(done=>setTimeout(done,750));
  }
  if(!wheel.isConnected||scr!==screen)return;
  if(screen==='particles'){particleScreen();showParticleResult(result)}else{spinScreen();showReward('spin',result)}
}
function giftScreen(){
  scr='gifts';const t=Fortune.treasury(prGet()),today=Fortune.day(treasureTime()),idx=Fortune.giftIndex(t,today),taken=t.giftDay===today;
  app.innerHTML='<section class="festival-page calendar-page">'+screenHead('Daily gifts')+'<div class="festival-hero"><img src="'+treasureArt('calendar')+'" alt=""><div><h2>Seven dawns</h2><p>Visit on consecutive UTC days. After day seven, a new book opens.</p></div></div><div class="gift-grid">'+Fortune.gifts.map((rewards,i)=>'<article class="'+(i===idx?'current':'')+'"><b><span>Day</span> '+(i+1)+'</b><div>'+rewards.map(prizeMark).join('')+'</div>'+(i<idx||i===idx&&taken?iconSVG('check',22):'')+'</article>').join('')+'</div><button class="pri festival-action" data-a="takeGift" '+(taken?'disabled':'')+'>'+(taken?'Collected today':'Collect gift')+'</button></section>';
}
function spinScreen(){
  scr='spin';const t=Fortune.treasury(prGet()),today=Fortune.day(treasureTime()),used=t.spinDay===today;
  app.innerHTML='<section class="festival-page wheel-page">'+screenHead('Daily spin')+'<div class="wheel-court"><div class="fortune-machine">'+wheelLights()+'<i class="pointer"></i><div class="fortune-wheel" style="--end:'+wheelPose('spin',today,used?t.spinIndex:0)+'deg">'+Fortune.spinForDay(today).map((p,i)=>'<div class="wheel-prize" style="--slot:'+i+'">'+prizeMark(p)+'</div>').join('')+'<b class="wheel-hub">'+iconSVG('crown',38)+'</b></div></div><div class="wheel-copy"><h2>Wheel of Fortune</h2><p>One free spin each UTC day. Every sector has an equal chance.</p><button class="pri" data-a="takeSpin" '+(used?'disabled':'')+'>'+(used?'Collected today':'Spin the wheel')+'</button>'+(used?'<div class="wheel-result">'+prizeMark(t.spinPrize||Fortune.spin[t.spinIndex])+'</div>':'')+'</div></div></section>';
}
let fortuneBusy=false;
async function playerReward(cmd,after){
  if(fortuneBusy)return;fortuneBusy=true;const owner=acc,screen=scr,token=treasureSerial;
  try{
    const result=await accountCommand(owner,cmd);if(acc!==owner||scr!==screen||treasureSerial!==token)return;
    closeTreasure();if(!result){refreshTreasury();return}await after(result);
  }catch{if(acc===owner&&scr===screen)treasureMessage('Treasury unavailable','Please try again.')}finally{fortuneBusy=false}
}
Object.assign(A,{gifts:giftScreen,spin:spinScreen,
  takeGift:()=>playerReward({kind:'gift',day:Fortune.day(treasureTime()),roll:0},v=>{giftScreen();showReward('gift',v)}),
  takeSpin:()=>playerReward({kind:'spin',day:Fortune.day(treasureTime()),roll:freshRoll()},spinToPrize)
});
app.addEventListener('click',e=>{
  const b=e.target.closest('[data-chest],[data-key],[data-open-chest],[data-sell]');if(!b||b.disabled)return;
  if(b.hasAttribute('data-chest'))return chestInfo(+b.dataset.chest);
  if(b.hasAttribute('data-key'))return chestInfo(+b.dataset.key,true);
  const sell=b.hasAttribute('data-sell'),r=+(sell?b.dataset.r:b.dataset.openChest);
  playerReward({kind:sell?'sell':'open',stock:sell?b.dataset.sell:'chests',r,roll:freshRoll(),expected:Fortune.treasury(prGet()).serial||0},v=>{refreshTreasury();if(sell)showReward('sale',v);else revealChest(r,v)});
});
document.addEventListener('keydown',e=>{const box=$('#treasure-dialog');if(!box||e.key!=='Tab')return;const buttons=[...box.querySelectorAll('button:not(:disabled)')],i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()},true);
function settleCrownScores(){
  for(const p of G.P){p.terrainScore=score(p.g);p.questCrowns=!G.deal&&p.questDone?(questById(p.questChoice)?.crowns||0):0;
    const d=G.deal,groups=d?groupSizes(p.g):{},eligible=d&&Object.entries(groups).some(([k,n])=>p.g[k]?.t===d.resource&&n>=d.target);
    p.dealCrowns=d&&(p.questDone||eligible)?d.bounty:0;p.score=p.terrainScore+p.questCrowns+p.dealCrowns;
  }
}
function roundHerald(){
  const p=me(),order=[...G.P].sort((a,b)=>b.score-a.score),above=order.filter(x=>x.score>p.score).at(-1),remaining=ROUNDS-G.round;
  const title=!remaining?'The final harvest':remaining===1?'One round to go':G.round>1&&G.previousLeaders?.length&&!G.previousLeaders.includes(G.P.indexOf(order[0]))?'A new leader':above?'The chase is on':order.filter(x=>x.score===p.score).length>1?'The crown is contested':'You hold the lead';
  return '<div class="round-herald" role="status"><img src="'+treasureArt('badge',above?1:3)+'" alt=""><div><b>'+title+'</b><small>'+(above?iconSVG('crown',18)+' '+(above.score-p.score)+' <span>to the next ruler</span>':'')+(remaining>1?(above?' · ':'')+remaining+' <span>rounds left</span>':'')+'</small></div></div>';
}
function finalCourt(){
  const m=me(),order=[...G.P].sort((a,b)=>b.score-a.score),r=G.rew;
  const ranks=order.map(p=>{const rank=1+order.filter(x=>x.score>p.score).length;return '<div tabindex="0" role="button" data-pv="'+G.P.indexOf(p)+'" class="finish-place '+(p.me?'self':'')+'"><b>#'+rank+'</b>'+playerPortrait(p,34)+'<strong class="ruler-name">'+esc(p.n.replace(' (bot)',''))+(p.me?' <em>'+gameText('You')+'</em>':!p.h?iconSVG('robot',17):'')+'</strong><small>'+(p.questCrowns?'+'+p.questCrowns+' '+gameText('Quest crowns'):'')+(p.dealCrowns?' +'+p.dealCrowns+' '+gameText('Charter bonus'):'')+'</small><span>'+iconSVG('crown',22)+' '+p.score+'</span></div>'}).join('');
  const leaders=order.filter(x=>x.score===order[0].score).map(x=>esc(x.n.replace(' (bot)',''))).join(' · ');
  const finds=(r?.drops||[]).map(prizeMark).join('');
  const base=r&&!r.practice?'<div class="victory-loot"><span>'+prizeMark(Fortune.gems(r.d))+'<small>Royal Gems</small></span><span>'+iconSVG('renown',23)+' +'+r.rp+' <small>Renown</small></span></div>'+(finds?'<div class="lucky-finds"><small>Treasure found</small>'+finds+'</div>':''):'';
  return '<section class="session-finale"><div class="final-banner"><img src="'+treasureArt('badge',m.score===order[0].score?4:2)+'" alt=""><div><small>Final reckoning</small><h1>'+(G.tutorial?'Your first harvest':m.score===order[0].score?(order[1]?.score===m.score?'Shared coronation':'Your kingdom prevails'):'The royal standings')+'</h1><span class="finish-champion ruler-name">'+iconSVG('crown',19)+' '+leaders+'</span></div></div><div class="finish-list">'+ranks+'</div>'+base+(r?.questGems?'<small class="included-quest"><span>Quest Gems included</span> · +'+r.questGems+'</small>':'')+(r?.up?'<b class="arena-promotion">'+tierBadge(r.t1,30)+' <span>New arena</span> · '+ARENAS[r.t1]+'</b>':'')+(r?.practice?'<small>Practice result</small>':'')+(G.cup?'<small class="cup-status">'+gameText(G.cupStatus||'Cup result awaiting confirmation')+'</small>':'')+(G.rewardError?'<button data-a="retrySpoils">Retry rewards</button>':'')+'<footer><button class="pri" data-a="'+(G.cup?'cupReturn':G.deal?'dealReturn':'again')+'">'+(G.cup?'Royal Cup':G.deal?'Daily Deal':'Play again')+'</button><button data-a="menu">Main menu</button></footer></section>';
}
const safeReceiptKey=owner=>'hx-payout-'+(owner.uid||'guest-'+guestIdentity(owner));
function queueReceipt(owner,cmd){S.set(safeReceiptKey(owner)+'-'+cmd.id,cmd)}
function clearReceipt(owner,id){try{localStorage.removeItem(safeReceiptKey(owner)+'-'+id)}catch{}}
async function finishReceipt(owner,cmd,g){
  const result=await accountCommand(owner,cmd);
  if(!result)return;clearReceipt(owner,cmd.id);
  if(acc===owner&&G===g&&g){g.rew=result.reward;g.rewardError=false;render()}
  if(cmd.daily&&owner.uid&&!result.practice)publishDaily(owner,cmd).catch(()=>{});
}
function settleMatchRewards(){
  if(!acc||!G||G.aw||G.tutorial||G.phase!=='end')return;
  const owner=acc,g=G,p=me(),sc=p.score,pl=1+g.P.filter(x=>x.score>sc).length,real=g.P.some(x=>!x.me&&(x.h||x.pid&&!x.bot)),f=real?1:(g.botReward??ECON.botF);
  g.aw=1;const cmd={kind:'finish',id:g.matchId,owner:owner.uid||'local',sc,pl,real,thresholds:TIERS.map(t=>t.rp),d:Fortune.matchGems(sc,pl,f),rp:Math.max(1,Math.round((ECON.base[pl-1]+Math.min(32,Math.floor(sc/60)))*f)),questGems:p.questDone?(questById(p.questChoice)?.gems||0):0,questCrowns:p.questCrowns||0,daily:g.deal?{day:g.deal.day}:null};
  if(g.conquest){const scale=ROUNDS/9;cmd.d=Math.max(1,Math.round(cmd.d*scale));cmd.rp=Math.max(1,Math.round(cmd.rp*scale));if(scale<1)cmd.scale=scale;cmd.conquest={n:g.conquest.n,stars:battleStars(g)}}
  queueReceipt(owner,cmd);g.payout=finishReceipt(owner,cmd,g).catch(()=>{g.aw=0;g.rewardError=true;if(G===g)render()});
  if(g.cup)submitCupResult(g);return g.payout;
};
A.retrySpoils=()=>awardGame();
const cardsWithFortune=cardsScreen;
cardsScreen=function(ns){
  if(acc&&!acc.uid){const id=guestIdentity(acc),keys=preferenceKeys(id);if(keys.length){applyPreferences(prGet(),keys);flushPreferences(acc,id)}}
  cardsWithFortune(ns);if(!acc||scr!=='cards')return;syncTreasureClock();
  if(!ns&&acc.uid)recoverCupAwards(acc).catch(()=>{});
  if(!ns){const owner=acc,prefix=safeReceiptKey(owner)+'-';for(const k of Object.keys(localStorage))if(k.startsWith(prefix)){const cmd=S.get(k);if(cmd?.kind==='finish')finishReceipt(owner,cmd,null).catch(()=>{})}}
};
setInterval(()=>{if(!acc||G||fortuneBusy||window.hexAdBusy||$('#treasure-dialog')||guideDialog)return;const today=Fortune.day(treasureTime());if(document.body.dataset.festivalDay!=today){document.body.dataset.festivalDay=today;if(scr==='gifts')giftScreen();if(scr==='spin')spinScreen();if(scr==='particles')particleScreen();if(scr==='deal')dealScreen();if(scr==='cards')cardsScreen(1)}},15000);

const signOutOfCourt=A.lo;
A.lo=()=>{if(acc&&!acc.uid){const id=guestIdentity(acc);clearJournals(preferenceKeys(id));clearJournals(Object.keys(localStorage).filter(k=>k.startsWith(safeReceiptKey(acc)+'-')));localStorage.removeItem('hxGuestKey')}return signOutOfCourt()};
