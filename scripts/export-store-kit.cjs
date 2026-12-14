'use strict';
// Plain store screenshots from the real game, seeded so every run looks the same.
// node scripts/export-store-kit.cjs   (then compose-store-shots.cjs adds the headlines)
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),kit=path.join(root,'marketing/store-kit');
const profile={d:2480,t:2,rp:3100,conquest:{b1:7,b2:7,b3:3,b4:7,b5:7,b6:3,b7:1},guide:{offered:true,tips:{shop:true,quests:true,glory:true}},treasury:{particles:46,keys:{0:3,1:2,2:1,3:1,4:1},chests:{0:2,1:3,2:1,3:1,4:1},badges:{}},cosmetics:{owned:{},kingdom:'saffrondunes-legendary-castle',
  hexes:{p:'greenvale-legendary-p',q:'greenvale-legendary-p',f:'emberwild-legendary-f',g:'saffrondunes-legendary-g',w:'ambercoast-legendary-w',m:'frostmarch-legendary-m',d:'saffrondunes-legendary-d',s:'ambercoast-legendary-s'}}};
for(const id of [...Object.values(profile.cosmetics.hexes),profile.cosmetics.kingdom])profile.cosmetics.owned[id]=1;
async function open(browser,viewport,extra={}){
  const context=await browser.newContext({viewport,locale:'en-US',...extra}),page=await context.newPage();
  await page.route('https://**/*',r=>/fonts\.(googleapis|gstatic)\.com/.test(r.request().url())?r.continue():r.abort());
  await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true;let n=8123;Math.random=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}});
  await page.goto(pathToFileURL(path.join(root,'index.html')).href);
  await page.evaluate(p=>{p.pass={s:Fortune.season(Date.now()),g:610,claimed:{1:true,2:true,3:true,4:true}};p.treasury.tributeAt=Date.now()-3*3600000;S.set('hx',{n:'Aldric',a:'p04'});S.set('hxg',p);S.set('hxsound','off')},profile);
  await page.reload();await page.evaluate(()=>document.fonts.ready);return {context,page};
}
// Plays legal moves for everyone up to the given round and leaves the battle in the requested phase.
const advance=({n,rounds,phase})=>{
  const bid=()=>{const m=me();G.ord=G.tiles.map((t,i)=>[i,best(m,t,0).g]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);G.bidv=Math.min(m.coins,14)};
  const place=()=>{const m=me(),b=best(m,G.hold,0);if(b.m){put(m,G.hold,...b.m);m.placed=G.hold}m.done=1};
  // The closing screen shows an honest three-star victory: play seeded battles until one is won.
  for(let attempt=0;attempt<150;attempt++){
    if(n)startBattle(n);else{MATCH_OPTIONS.quests=false;start()}stop();
    while(G.round<rounds){bid();lock();stop();toPlace();stop();place();fin();stop();afterSum();stop()}
    bid();if(phase!=='bid'){lock();stop()}
    if(['place','sum','end'].includes(phase)){toPlace();stop()}
    if(phase==='place'){const b=best(me(),G.hold,0);G.d=b.m[1];G.sel=G.pv=b.m[0].join(',')}
    if(['sum','end'].includes(phase)){place();fin();stop()}
    if(phase!=='end')break;
    if(battleStars(G)===7)break;
  }
  if(phase==='end'){afterSum();stop()}else render();
  document.querySelector('.round-ribbon')?.remove();
};
// node scripts/export-store-kit.cjs --y8   plain 4:3 and 16:9 gameplay pictures at twice the size (scripts/export-y8-media.py shrinks them)
async function y8(browser){
  const dir=path.join(root,'output/y8');fs.mkdirSync(dir,{recursive:true});
  for(const [name,viewport] of [['wide',{width:1280,height:720}],['standard',{width:960,height:720}]]){
    const {page,context}=await open(browser,viewport,{deviceScaleFactor:2}),shot=async(id,fn,arg)=>{await page.evaluate(fn,arg);await page.waitForTimeout(1900);await page.screenshot({path:path.join(dir,name+'-'+id+'.png')})};
    await shot('1-placing',advance,{n:0,rounds:8,phase:'place'});await shot('2-auction',advance,{n:0,rounds:7,phase:'bid'});
    await shot('3-victory',advance,{n:3,rounds:5,phase:'end'});await shot('5-results',advance,{n:0,rounds:7,phase:'res'});
    await page.reload();await page.evaluate(()=>document.fonts.ready);await page.locator('[data-a=play]').click();
    await shot('4-conquest',()=>conquestScreen(8));
    await page.evaluate(()=>{A.inventory();chestInfo(4)});await page.locator('#treasure-dialog [data-open-chest="4"]').first().click();await page.waitForTimeout(600);await shot('6-treasure',()=>{});
    await context.close();
  }
}
(async()=>{const browser=await chromium.launch();try{
  if(process.argv.includes('--y8'))return await y8(browser);
  {
    const dir=path.join(kit,'screenshots');for(const f of fs.readdirSync(dir))fs.unlinkSync(path.join(dir,f));
    for(const [name,viewport,scale] of [['landscape',{width:1280,height:720},1.5],['portrait',{width:432,height:768},2.5]]){
      const {context,page}=await open(browser,viewport,{deviceScaleFactor:scale}),shot=async(id,fn,arg)=>{await page.evaluate(fn,arg);await page.waitForTimeout(1900);await page.screenshot({path:path.join(dir,name+'-'+id+'.jpg'),type:'jpeg',quality:90})};
      await shot('1-title',()=>titleScreen());
      await shot('2-conquest',()=>conquestScreen(8));
      await shot('3-auction',advance,{n:0,rounds:7,phase:'bid'});
      await shot('4-results',advance,{n:0,rounds:7,phase:'res'});
      await shot('5-placing',advance,{n:0,rounds:8,phase:'place'});
      await shot('6-victory',advance,{n:3,rounds:5,phase:'end'});
      await page.reload();await page.evaluate(()=>document.fonts.ready);await page.locator('[data-a=play]').click();
      await shot('7-menu',()=>menu());await shot('8-crown-road',()=>roadScreen());await shot('9-shop',()=>shopHub());await shot('10-quests',()=>questsScreen());
      await shot('11-designs',()=>{SH={kind:'hexes',tab:'store',rarity:'legendary',type:'all',page:0};shopScreen()});
      // A real legendary chest, opened through the game's own button.
      await page.evaluate(()=>{A.inventory();chestInfo(4)});await page.locator('#treasure-dialog [data-open-chest="4"]').first().click();
      await page.waitForTimeout(600);await shot('12-treasure',()=>{});
      // Registration is open in the picture, a few minutes before the first match.
      await page.evaluate(()=>{closeTreasure();treasuryOffset=WeeklyCup.onDate(Date.now())-300000-Date.now();A.cup()});if(name==='landscape')await page.setViewportSize({width:960,height:540});await shot('13-cup',()=>{});
      await context.close();
    }
  }
  console.log('Store screenshots exported');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
