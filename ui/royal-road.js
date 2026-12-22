/* Crown Road (monthly season track), Royal Tribute (idle income), first-victory bonus
   presentation and celebration effects. Rules live in fortune-rules.js. */
const SEASON_NAMES=['Season of Frost','Season of Embers','Season of Thaw','Season of Blossom','Season of Banners','Season of the Sun','Season of Harvest Fires','Season of Gold','Season of Vines','Season of Falling Leaves','Season of Mists','Season of Crowns'];
const seasonName=t=>gameText(SEASON_NAMES[new Date(t).getUTCMonth()]);
function seasonDesign(t){
  const list=COSMETICS.filter(x=>x.kind==='kingdoms'&&x.rarity==='legendary');
  if(!list.length)return null;const s=Fortune.season(t);return list[(Math.floor(s/100)*12+s%100)%list.length];
}
function roadState(pr=prGet()){
  const now=treasureTime(),s=Fortune.season(now),pass=pr.pass?.s===s?pr.pass:{s,g:0,claimed:{}};
  const tier=Fortune.passTier(pass.g),claimable=[];
  for(let i=1;i<=tier;i++)if(!pass.claimed?.[i])claimable.push(i);
  return {now,s,g:pass.g||0,tier,claimed:pass.claimed||{},claimable,into:(pass.g||0)%Fortune.passStep};
}
function untilText(ms){
  const h=Math.max(0,Math.floor(ms/3600000)),d=Math.floor(h/24);
  return d>=1?d+gameText('d')+' '+(h%24)+gameText('h'):h+gameText('h')+' '+Math.max(0,Math.floor(ms/60000)%60)+gameText('m');
}
function rewardChip(prizes,tier,now){
  const p=prizes[0];
  if(p.kind==='design'){const x=seasonDesign(now);return '<span class="road-design">'+(x?'<img src="'+x.art+'" alt="">':'')+'<b>'+(x?esc(x.name):gameText('Season keep'))+'</b></span>'}
  return '<span class="road-prizes">'+prizes.map(prizeMark).join('')+'</span>';
}
function roadScreen(){
  stop();G=null;scr='road';const v=roadState(),design=seasonDesign(v.now);
  const tiles=Array.from({length:Fortune.passTiers},(_,i)=>{
    const tier=i+1,open=tier<=v.tier,claimed=!!v.claimed[tier],ready=open&&!claimed;
    return '<button class="road-tier'+(open?' open':'')+(claimed?' claimed':'')+(ready?' ready':'')+(tier%5===0?' milestone':'')+(tier===Fortune.passTiers?' finale':'')+'" '+(ready?'data-road-claim="'+tier+'"':'disabled')+' style="--i:'+i+'"><small>'+tier+'</small>'+rewardChip(Fortune.passReward(tier),tier,v.now)+'<i>'+(claimed?iconSVG('check',18):ready?gameText('Claim'):'')+'</i></button>';
  }).join('');
  const pct=v.tier>=Fortune.passTiers?100:Math.round(v.into/Fortune.passStep*100);
  app.innerHTML='<section class="festival-page road-page">'+screenHead('Crown Road')+
    '<div class="road-hero">'+(design?'<img src="'+design.art+'" alt="">':'')+'<div><small>'+esc(seasonName(v.now))+' · '+gameText('ends in')+' '+untilText(Fortune.seasonEnds(v.now)-v.now)+'</small><h2>'+gameText('Tier')+' '+v.tier+' / '+Fortune.passTiers+'</h2>'+
    '<div class="road-bar"><i style="width:'+pct+'%"></i><span>'+(v.tier>=Fortune.passTiers?gameText('Road complete'):v.into+' / '+Fortune.passStep+' '+gameText('Glory'))+'</span></div>'+
    '<p>'+gameText('Every finished match earns Glory. Victories, quests and the Royal Cup earn more. Reach tier 30 for this season’s legendary keep.')+'</p>'+
    (v.claimable.length>1?'<button class="pri" data-road-all>'+gameText('Claim all')+' · '+v.claimable.length+'</button>':'')+'</div></div>'+
    '<div class="road-track">'+tiles+'</div></section>';
  app.querySelector('.road-tier.ready, .road-tier:not(.open)')?.scrollIntoView?.({block:'nearest',inline:'center'});
}
let roadBusy=false;
async function claimRoad(tiers){
  if(roadBusy||!acc)return;roadBusy=true;const owner=acc,won=[];
  try{
    for(const tier of tiers){
      const design=tier===Fortune.passTiers?seasonDesign(treasureTime())?.id:undefined;
      const r=await accountCommand(owner,{kind:'passClaim',tier,season:Fortune.season(treasureTime()),design});
      if(r)won.push(...r.prizes);
    }
  }catch{treasureMessage('Reward unavailable','Please try again.')}finally{roadBusy=false}
  if(acc!==owner||scr!=='road')return;
  roadScreen();
  if(won.length){sfx('bonus');celebrate(app.querySelector('.road-hero'));
    const merged=[];for(const p of won){const same=merged.find(m=>m.kind===p.kind&&m.r===p.r&&p.kind!=='design');if(same)same.n+=p.n;else merged.push({...p})}
    const sealTier=Math.max(...tiers);
    const cards=merged.map((p,i)=>p.kind==='design'?'<div class="ceremony-card r4 road-design-card" style="--n:'+i+'">'+rewardChip([p],30,treasureTime())+'</div>':window.ceremonyCard?ceremonyCard(p,i):prizeMark(p)).join('');
    dialog(gameText('Crown Road'),'<div class="road-seal" aria-hidden="true"><b>'+sealTier+'</b><small>'+gameText('Tier')+'</small></div><div class="ceremony-prizes road-won">'+cards+'</div><button class="pri" data-a="dismissTreasure">'+gameText('Continue')+'</button>','road-ceremony');
  }
}
app.addEventListener('click',e=>{
  const one=e.target.closest('[data-road-claim]');if(one){claimRoad([+one.dataset.roadClaim]);return}
  if(e.target.closest('[data-road-all]'))claimRoad(roadState().claimable);
});

/* Royal Tribute */
function tributeView(){
  const pr=prGet(),t=Fortune.treasury(pr),now=treasureTime(),rate=Fortune.tributeRate(pr.t||0);
  const due=Fortune.tributeDue(pr,now),cap=rate*Fortune.tributeHours,full=t.tributeAt?Math.max(0,t.tributeAt+Fortune.tributeHours*3600000-now):0;
  return {due,cap,rate,full,started:!!t.tributeAt};
}
function tributeScreen(){
  stop();G=null;scr='tribute';
  if(acc&&!Fortune.treasury(prGet()).tributeAt){const owner=acc;startTribute(owner).then(()=>{if(acc===owner&&scr==='tribute'&&Fortune.treasury(prGet()).tributeAt)tributeScreen()})}
  const v=tributeView();
  app.innerHTML='<section class="festival-page tribute-page">'+screenHead('Royal Tribute')+
    '<div class="tribute-hall"><img src="'+treasureArt('throne')+'" alt=""><div class="tribute-coffer'+(v.due>=v.cap?' full':'')+'"><small>'+gameText('Collected by your kingdom')+'</small><b data-tribute-due>'+iconSVG('doubloon',34)+' <span>'+v.due+'</span></b>'+
    '<div class="road-bar"><i style="width:'+Math.round(v.due/v.cap*100)+'%"></i><span>'+v.due+' / '+v.cap+'</span></div>'+
    '<p>'+v.rate+' '+gameText('Royal Gems per hour')+' · '+gameText('up to')+' '+Fortune.tributeHours+gameText('h')+'. '+gameText('Higher arenas collect faster.')+'</p>'+
    '<p class="tribute-full">'+(!v.started?gameText('Your coffers begin to fill now.'):v.full?gameText('Coffers full in')+' '+untilText(v.full):gameText('The coffers are full'))+'</p>'+
    '<button class="pri" data-tribute-collect '+(v.due<1?'disabled':'')+'>'+gameText('Collect tribute')+'</button></div></div></section>';
  const n=++tributeView.serial;(function tick(){if(scr!=='tribute'||n!==tributeView.serial)return;const x=tributeView(),b=app.querySelector('[data-tribute-due] span');if(b&&+b.textContent!==x.due){b.textContent=x.due;app.querySelector('[data-tribute-collect]').disabled=x.due<1}setTimeout(tick,1000)})();
}
tributeView.serial=0;
let tributeBusy=false;
async function startTribute(owner){
  if(!owner||tributeBusy||Fortune.treasury(owner.pr||{}).tributeAt)return;tributeBusy=true;
  try{await accountCommand(owner,{kind:'tribute',at:treasureTime()})}catch{}finally{tributeBusy=false}
}
app.addEventListener('click',async e=>{
  const b=e.target.closest('[data-tribute-collect]');if(!b||b.disabled||tributeBusy)return;
  const owner=acc,from=b.getBoundingClientRect();b.disabled=true;tributeBusy=true;
  try{const r=await accountCommand(owner,{kind:'tribute',at:treasureTime()});
    if(acc===owner&&scr==='tribute'){const n=r?.prizes?.[0]?.n||0;tributeScreen();if(n){sfx('bonus');coinShower(from,Math.min(24,6+n/10));floatText(from,'+'+n)}}
  }catch{treasureMessage('Tribute unavailable','Please try again.')}finally{tributeBusy=false}
});

/* Hub: shelf links with notification dots, carousel card, tribute clock start. */
const shelfWithoutRoad=treasureShelf;
treasureShelf=function(pr){
  const html=shelfWithoutRoad(pr),v=roadState(pr),due=Fortune.tributeDue(pr,treasureTime()),rate=Fortune.tributeRate(pr.t||0),fresh=!Fortune.treasury(pr).tributeAt;
  const link=(id,art,label,ready,count)=>'<button class="festival-link" data-a="'+id+'"><img src="'+(shelfArt[art]||treasureArt(art))+'" alt=""><span>'+gameText(label)+'</span>'+(ready?'<i aria-label="Available">'+(count>1?count:'')+'</i>':'')+'</button>';
  return html.replace('<div class="shelf-events">','<div class="shelf-events">'+link('road','badge-4','Crown Road',v.claimable.length>0,v.claimable.length)+link('tribute','throne','Tribute',fresh||due>=rate));
};
CARDS.splice(3,0,{id:'road',t:'Crown Road',s:'Season rewards',a:'road',art:'badge-4'});
const cardsWithoutRoad=cardsScreen;
cardsScreen=function(...args){
  const card=CARDS.find(c=>c.id==='road');
  if(card&&acc){const v=roadState();card.s=gameText('Tier')+' '+v.tier+' / '+Fortune.passTiers+(v.claimable.length?' · '+v.claimable.length+' '+gameText('to claim'):'')}
  cardsWithoutRoad(...args);
};
Object.assign(A,{road:roadScreen,tribute:tributeScreen});

/* Result screen: first victory, Glory and Crown Road progress, celebration. */
const courtWithoutRoad=finalCourt;
finalCourt=function(){
  let html=courtWithoutRoad();const r=G?.rew;
  if(r&&!r.practice&&(r.glory||r.firstWin)){
    const from=r.passFrom||0,to=from+(r.glory||0),t0=Fortune.passTier(from),t1=Fortune.passTier(to),step=Fortune.passStep;
    const pct=g=>Fortune.passTier(g)>=Fortune.passTiers?100:Math.round(g%step/step*100);
    const streak=r.streak>1?'<b class="first-victory win-streak">'+iconSVG('trophy',20)+' '+gameText('Win streak')+' ×'+r.streak+(r.streakGlory?' · +'+r.streakGlory+' '+gameText('Glory'):'')+'</b>':'';
    const honours=streak+(r.firstWin?'<b class="first-victory">'+iconSVG('crown',22)+' '+gameText('First victory of the day')+' · '+prizeMark(Fortune.gems(r.firstWin))+'</b>':'');
    const extra=(honours?'<div class="finale-honours">'+honours+'</div>':'')+
      (r.glory?'<div class="finale-road" data-a="road" role="button"><span>'+gameText('Crown Road')+' · '+gameText('Tier')+' '+t1+'</span><div class="road-bar"><i style="--from:'+(t1>t0?0:pct(from))+'%;width:'+pct(to)+'%"></i><span>+'+r.glory+' '+gameText('Glory')+'</span></div>'+(t1>t0?'<em>'+gameText('New tier unlocked!')+'</em>':'')+'</div>':'');
    html=html.replace('<footer>',extra+'<footer>');
  }
  return html;
};
let celebratedMatch=null;
const renderWithCelebration=render;
render=function(...args){
  const out=renderWithCelebration(...args);
  if(G&&G.phase==='bid'&&!G.tutorial&&scr==='game')roundRibbon();
  if(G?.phase==='end'&&G.matchId!==celebratedMatch&&app.querySelector('.session-finale')){
    celebratedMatch=G.matchId;const m=me(),top=Math.max(...G.P.map(p=>p.score));
    if(m&&m.score===top&&!G.tutorial)setTimeout(()=>celebrate(app.querySelector('.final-banner')),300);
    countUp(app.querySelector('.session-finale'));
  }
  return out;
};

/* A short ribbon announces each new round over the board. Decorative only. */
let ribbonKey=null;
function roundRibbon(){
  const key=G.matchId+'/'+G.round;if(key===ribbonKey)return;ribbonKey=key;
  if(quietMotion()||document.hidden)return;
  document.querySelector('.round-ribbon')?.remove();
  const last=G.round>=ROUNDS,el=document.createElement('div');
  el.className='round-ribbon'+(last?' last':'');el.setAttribute('aria-hidden','true');
  el.innerHTML='<span>'+(last?gameText('Final round'):gameText('Round')+' '+G.round+' / '+ROUNDS)+'</span><small>'+gameText(G.round===1?'The bidding opens':last?'Every crown counts':'Place your bids')+'</small>';
  document.body.appendChild(el);setTimeout(()=>el.remove(),1900);
}

/* Effects */
const quietMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function celebrate(anchor){
  if(quietMotion())return;
  const box=document.createElement('div');box.className='confetti-burst';box.setAttribute('aria-hidden','true');
  const colors=['#f4c95d','#e8a93a','#c0392b','#2f8f5b','#3a6fb0','#fff3c4'];
  for(let i=0;i<70;i++){const s=document.createElement('i');s.style.cssText='--x:'+(Math.random()*2-1).toFixed(2)+';--r:'+Math.floor(Math.random()*720)+'deg;--d:'+(900+Math.random()*1300|0)+'ms;--delay:'+(Math.random()*250|0)+'ms;left:'+(30+Math.random()*40)+'%;background:'+colors[i%colors.length];box.append(s)}
  (anchor?.closest('section')||document.body).append(box);setTimeout(()=>box.remove(),2800);
}
function coinShower(rect,count,icon='doubloon',reach=1){
  if(quietMotion()||!rect)return;
  for(let i=0;i<count;i++){const c=document.createElement('span');c.className='coin-fly';c.innerHTML=iconSVG(icon,22);
    c.style.cssText='left:'+(rect.left+rect.width/2)+'px;top:'+(rect.top)+'px;--dx:'+((Math.random()*2-1)*140*reach|0)+'px;--dy:'+((-80-Math.random()*160)*reach|0)+'px;--delay:'+(i*35)+'ms';
    document.body.append(c);setTimeout(()=>c.remove(),1400+i*35)}
}
function floatText(rect,text){
  if(!rect)return;const f=document.createElement('b');f.className='float-gain';f.textContent=text;
  f.style.cssText='left:'+(rect.left+rect.width/2)+'px;top:'+rect.top+'px';document.body.append(f);setTimeout(()=>f.remove(),1500);
}
function countUp(root){
  if(!root||quietMotion())return;
  for(const b of root.querySelectorAll('.victory-loot .prize-mark b, .first-victory .prize-mark b')){
    const m=/^([+×]?)(\d+)$/.exec(b.textContent.trim());if(!m)continue;const end=+m[2],t0=performance.now();if(end<5)continue;
    (function step(t){const k=Math.min(1,(t-t0)/900),e=1-Math.pow(1-k,3);if(!b.isConnected)return;b.textContent=m[1]+Math.round(end*e);if(k<1)requestAnimationFrame(step)})(t0);
  }
}
