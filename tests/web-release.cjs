'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[];
 try{
  await p.route('https://**/*',r=>r.abort());p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await p.goto(pathToFileURL(path.resolve('index.html')).href);
  await p.evaluate(()=>{S.set('hx',{n:'Elin',a:'p62'});S.set('hxg',{d:10000,t:2,rp:310,guide:{offered:true,tips:{shop:true,glory:true,quests:true}},treasury:{particles:40}})});
  await p.reload();await p.locator('[data-a=play]').click();
  assert.equal(await p.locator('script[src*="crazygames-sdk"]').count(),0,'Standalone must not load advertising SDK');
  const previews=await p.evaluate(()=>{
   for(const item of COSMETICS){
    const div=document.createElement('div');div.innerHTML=designPreview(item);
    if(!div.querySelector('svg.design-preview'))return item.id;
    if(item.kind==='kingdoms'){
     const m=SKIN_LAYOUTS[item.id],[l,t,r,b]=m.box;
     if(!(r>l&&b>t&&l>=0&&r<=m.width&&b<=m.height))return item.id;
     if(!div.querySelector('path[fill^="url"]')||!div.querySelector('[data-keep]'))return item.id;
    }
   }return true;
  });assert.equal(previews,true,'All catalog designs render with a full hex foundation');
  await p.evaluate(()=>{SH={kind:'kingdoms',tab:'store',rarity:'all',type:'all',page:0};shopScreen()});
  assert(await p.locator('.item-art .design-preview').count()>0);await p.screenshot({path:'output/Kingdom-shop-web.png'});
  await p.evaluate(()=>A.particles());assert(await p.locator('.wheel-prize .hex-preview').count()>=2);
  const ownership=await p.evaluate(()=>{
   const day=Fortune.day(treasureTime()),i=particleSectors(day).findIndex(x=>x.kind==='cosmetic'&&!x.avatar),prize=particleSectors(day)[i],p={d:10000,treasury:{particles:20}};
   Fortune.apply(p,{kind:'purchase',id:prize.id,price:100,avatar:false});
   const result=Fortune.apply(p,{kind:'particleSpin',day,expected:0,roll:(i+.2)/8});
   return [result.duplicate,p.treasury.particles,Object.keys(p.cosmetics.owned).length];
  });assert.deepEqual(ownership,[true,15,1],'Shop-owned rewards refund half the cost');
  assert(await p.evaluate(()=>{const turns=new Set(),durations=new Set();for(let i=0;i<80;i++){const x=wheelMotion(-90,i%8);turns.add(x.end);durations.add(x.duration);const delta=((x.end+(i%8)*45+180)%360+360)%360-180;if(Math.abs(delta)>13.01)return false}return turns.size>70&&durations.size>30}));
  for(const [width,height] of [[320,568],[390,844],[667,375],[1366,768]]){
   await p.setViewportSize({width,height});await p.evaluate(()=>{A.menu();showGuide('offer',()=>{})});
   assert(await p.locator('.guide-scroll').evaluate(e=>{const b=e.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1&&b.top>=0&&b.bottom<=innerHeight+1&&e.scrollWidth<=e.clientWidth+1}));
   if(width===390)await p.screenshot({path:'output/Tutorial-web.png'});await p.keyboard.press('Escape');
  }
  // Drive actual SDK callbacks through the adapter; do not fake a successful reward.
  await p.evaluate(async()=>{
   closeGuide();A.inventory();window.adRequests=[];window.adEvents=[];
   window.CrazyGames={SDK:{environment:'crazygames',init:async()=>{},game:{gameplayStart:()=>adEvents.push('start'),gameplayStop:()=>adEvents.push('stop')},ad:{requestAd:(type,cb)=>adRequests.push({type,cb})}}};
   await GameAds.init({provider:'crazygames',ads:true});
   SOUND_ON=true;SFXON=true;mus=false;
  });
  await p.locator('[data-a=watchChest]').click();assert.equal(await p.evaluate(()=>adRequests[0].type),'rewarded');
  assert(await p.evaluate(()=>app.inert));await p.evaluate(()=>adRequests[0].cb.adStarted());assert.equal(await p.evaluate(()=>SOUND_ON),false);
  await p.evaluate(()=>{adRequests[0].cb.adFinished();adRequests[0].cb.adFinished()});await p.locator('.from-ad').waitFor();
  assert.deepEqual(await p.evaluate(()=>[prGet().treasury.chests[0],prGet().treasury.keys[0],prGet().treasury.ads.count,SOUND_ON,app.inert]),[1,1,1,true,false]);
  await p.keyboard.press('Escape');assert.equal(await p.locator('[data-a=watchChest]').count(),0,'Cooldown hides ad offer');
  await p.evaluate(()=>{window.testClock=Date.now()+240000;Date.now=()=>testClock;A.inventory()});
  await p.locator('[data-a=watchChest]').click();await p.evaluate(()=>adRequests[1].cb.adError({code:'unfilled'}));await p.locator('#treasure-dialog').waitFor();
  assert.equal(await p.evaluate(()=>prGet().treasury.chests[0]),1);assert.equal(await p.evaluate(()=>app.inert),false);
  await p.keyboard.press('Escape');await p.evaluate(()=>{testClock+=240000;A.inventory()});
  await p.locator('[data-a=watchChest]').click();await p.evaluate(()=>{adRequests[2].cb.adStarted();adRequests[2].cb.adError({code:'adblock'})});await p.locator('#treasure-dialog').waitFor();
  assert.equal(await p.evaluate(()=>SOUND_ON),true);assert.equal(await p.evaluate(()=>prGet().treasury.keys[0]),1);await p.keyboard.press('Escape');
  const caps=await p.evaluate(()=>{const p={},at=treasureTime(),day=Fortune.day(at),c={kind:'adChest',day,at,id:'receipt-first'};const first=Fortune.apply(p,c);Fortune.apply(p,c);Fortune.apply(p,{...c,at:at+180000,id:'receipt-second'});Fortune.apply(p,{...c,at:at+360000,id:'receipt-third'});const fourth=Fortune.apply(p,{...c,at:at+540000,id:'receipt-fourth'});return [!!first,p.treasury.chests[0],fourth]});assert.deepEqual(caps,[true,3,null]);
  await p.evaluate(()=>{A.menu();start();stop();G.phase='end';G.tutorial=true;GameAds.afterMatch(G)});assert.equal(await p.evaluate(()=>G.adBreakConsidered),undefined);
  await p.evaluate(()=>{G.tutorial=false;G.cup={live:true};GameAds.afterMatch(G)});assert.equal(await p.evaluate(()=>G.adBreakConsidered),undefined);
  await p.evaluate(()=>{delete G.cup;testClock+=240000;GameAds.afterMatch(G)});await p.waitForFunction(()=>adRequests.some(x=>x.type==='midgame'));
  await p.evaluate(()=>adRequests.at(-1).cb.adError({code:'adsDisabled'}));assert.equal(await p.evaluate(()=>GameAds.available()),false);
  assert.deepEqual(errors,[]);console.log('Passed all skin previews, purchased duplicate refunds, randomized stops, tutorial layouts, ad completion/error/mute/replay/cap and match boundaries.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
