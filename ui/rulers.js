function charterQuest(d){
  const resource=RS[d.resource].n;
  return {id:'daily-charter',name:d.name,type:'group',resource:d.resource,target:d.target,crowns:d.bounty,gems:0,
    description:'Connect '+d.target+' '+resource+' hexes in one group. Workshops count.'};
}
function soundFinalStandings(game){
  if(game.finaleHeard)return;game.finaleHeard=true;
  // The next Cup draw opens as soon as every table reports, with a 90-second check-in.
  // Keep trying to return; after 40 seconds return even over a reward dialog or a hidden tab.
  if(game.cup?.live){const began=Date.now();(function back(){
    if(G!==game||game.phase!=='end')return;
    const waited=Date.now()-began;
    if(waited>=14000&&(waited>=40000||!document.hidden&&!$('#treasure-dialog'))){$('#treasure-dialog')?.remove();A.cupReturn();return}
    setTimeout(back,2000);
  })()}
  if(!SOUND_ON||!SFXON||!VOL)return;
  const win=me().score===Math.max(...game.P.map(p=>p.score));
  const melody=win?[392,523.25,659.25,783.99,1046.5]:[293.66,392,493.88,587.33,783.99];
  melody.forEach((pitch,i)=>setTimeout(()=>{
    if(G!==game||G.phase!=='end'||document.hidden||!SOUND_ON||!SFXON||!VOL)return;
    au();tn(pitch,i===4?.72:.26,'triangle',.065,0);
    tn(pitch/2,i===4?.8:.32,'sine',.047,0);
  },[0,140,300,555,765][i]));
}
function playerPortrait(p,size){
  const index=G?.P.indexOf(p)??-1;
  const attr=index>=0?'data-ruler-player="'+index+'"':'data-ruler-seat="'+esc(p.id||'host')+'"';
  return '<button class="portrait-link" '+attr+' aria-label="'+esc(gameText('Player profile')+' · '+p.n)+'">'+av(p.a,size,p.t)+'</button>';
}
function medalTable(badges){
  const records=Object.entries(badges||{}).filter(([date,v])=>Number.isFinite(+date)&&Number.isInteger(v?.rank)&&Fortune.rarities[v.r]).sort((a,b)=>b[0]-a[0]);
  return '<table class="ruler-medals"><caption>'+gameText('Tournament medals')+'</caption><thead><tr><th>'+gameText('Royal Cup')+'</th><th>'+gameText('Rank')+'</th><th>'+gameText('Medal')+'</th></tr></thead><tbody>'+records.map(([date,v])=>'<tr><td>'+esc(new Intl.DateTimeFormat(gameLanguage,{year:'numeric',month:'short',day:'numeric'}).format(+date))+'</td><td>#'+v.rank+'</td><td><img src="'+medalArt(v.rank)+'" alt="'+esc(rarityTitle(v.r))+'"></td></tr>').join('')+'</tbody></table>';
}
function medalArt(rank){return treasureArt('medal',Math.max(1,Math.min(10,rank)))}
function rulerPage(view){
  const t=Math.min(5,Math.max(0,Number(view.t)||0)),arena=ARENAS[t];
  const designs=(view.designs||[]).map(id=>DESIGNS.get(id)).filter(Boolean);
  return '<div class="ruler-banner" data-backdrop="'+t+'"><div class="ruler-portrait">'+av(view.a,94,t)+'</div><div><h3 class="ruler-name">'+esc(view.n)+'</h3><p>'+tierBadge(t,25)+' '+gameText(arena)+'</p></div></div>'+
    (view.local?'<button class="ruler-road" data-a="rulerRoad">'+iconSVG('renown',22)+' '+prGet().rp+' · '+gameText('Road to Glory')+' ›</button>':'')+
    medalTable(view.badges)+(designs.length?'<div class="ruler-designs">'+[...new Set(designs)].map(x=>'<figure><img src="'+x.art+'" alt=""><figcaption>'+esc(x.name)+'</figcaption></figure>').join('')+'</div>':'');
}
async function inspectRuler(uid,name,known={}){
  const local=uid==='self'||!!uid&&uid===acc?.uid;
  const fallback={n:name,a:known.a||'p01',t:known.t||0,local};
  if(local){const c=cosmeticProfile();Object.assign(fallback,{n:acc.n,a:acc.a,t:prGet().t,badges:Fortune.treasury(prGet()).badges,designs:[c.kingdom,...Object.values(c.hexes)]})}
  const layer=dialog(gameText('Player profile'),'<div data-showcase>'+rulerPage(fallback)+'</div>','ruler-profile');
  if(local||!uid||!FB||!acc?.uid)return;
  const fields=['n','a','pr/t','pr/treasury/badges','pr/cosmetics/kingdom','pr/cosmetics/hexes','pr/cupEntries'];
  try{
    const [n,a,t,saved,castle,tiles,entries]=await Promise.all(fields.map(async f=>(await FB.db.ref('users/'+uid+'/'+f).once('value')).val()));
    const badges={...saved},view={...fallback,n:n||name,a:a||fallback.a,t:t??fallback.t,badges,designs:[castle,...Object.values(tiles||{})]};
    if(layer.isConnected)layer.querySelector('[data-showcase]').innerHTML=rulerPage(view);
    // A visitor can see a medal before its winner next signs in to collect it.
    for(const [key,status] of Object.entries(entries||{})){
      const stamp=Number(key);
      if(!layer.isConnected)return;
      if(badges[key]||status==='settled'||!Number.isSafeInteger(stamp)||WeeklyCup.startAt(stamp)!==stamp||stamp>treasureTime())continue;
      const raw=(await FB.db.ref('weeklyCups/'+stamp).once('value')).val();
      const medal=earnedMedal(WeeklyCup.project(stamp,raw,treasureTime()),uid);
      if(medal&&layer.isConnected){badges[key]=medal;layer.querySelector('[data-showcase]').innerHTML=rulerPage(view)}
    }
  }catch{if(layer.isConnected)layer.querySelector('[data-showcase]').insertAdjacentHTML('beforeend','<p role="status">'+gameText('Showcase unavailable.')+'</p>')}
}
A.myRuler=()=>inspectRuler('self',acc.n);
A.rulerRoad=()=>{closeTreasure();A.glory()};
app.addEventListener('click',e=>{
  const b=e.target.closest('[data-ruler-player],[data-ruler-seat]');if(!b)return;
  e.stopImmediatePropagation();
  const p=b.hasAttribute('data-ruler-player')?G?.P[+b.dataset.rulerPlayer]:(NET?.host?LB:NET?.L)?.find(x=>x.id===b.dataset.rulerSeat);
  if(!p)return;
  const id=p.pid||p.id,uid=p.me||id==='host'&&NET?.host?'self':p.bot?null:id==='host'?NET?.hostUid||NET?.cup?.host:id;
  inspectRuler(uid,p.n.replace(' (bot)',''),p);
},true);
function supplyShop(){
  stop();G=null;scr='supplies';const p=prGet(),t=Fortune.treasury(p),serial=t.serial||0;
  const stock=(kind,r)=>{
    const price=Fortune.supplyPrice(kind,r),art=kind==='keys'?'key':'chest';
    return '<article class="supply-item"><img src="'+treasureArt(art,r)+'" alt=""><div><strong>'+gameText(kind==='keys'?'Keys':'Chests')+'</strong><small>'+gameText('Owned')+' ×'+(t[kind][r]||0)+'</small></div><button class="pri" data-stock="'+kind+'" data-tier="'+r+'" data-serial="'+serial+'" '+(p.d<price?'disabled':'')+' aria-label="'+esc(gameText('Buy')+' '+rarityTitle(r)+' '+gameText(kind==='keys'?'Keys':'Chests')+' · '+price)+'">'+iconSVG('doubloon',22)+price+'</button></article>';
  };
  app.innerHTML='<section class="festival-page supply-shop">'+screenHead('Keys & chests','shophub')+'<div class="supply-balance">'+iconSVG('doubloon',25)+' '+p.d+'</div>'+Fortune.rarities.map((rarity,r)=>'<section class="supply-tier '+rarity+'"><h2>'+rarityTitle(r)+'</h2><div>'+stock('chests',r)+stock('keys',r)+'</div>'+chestOdds(r)+'</section>').join('')+'</section>';
}
app.addEventListener('click',e=>{
  const b=e.target.closest('[data-stock]');if(!b||b.disabled)return;
  playerReward({kind:'supply',stock:b.dataset.stock,r:+b.dataset.tier,expected:+b.dataset.serial},v=>{supplyShop();showReward('purchase',v)});
});
