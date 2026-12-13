'use strict';
// Store screenshots and preview-video footage from the real game, seeded so every run looks the same.
// node scripts/export-store-kit.cjs [shots|video]   (writes marketing/store-kit and output/store-video)
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),kit=path.join(root,'marketing/store-kit'),raw=path.join(root,'output/store-video'),mode=process.argv[2]||'shots';
const profile={d:2480,t:2,rp:3100,conquest:{b1:7,b2:7,b3:3,b4:7,b5:7,b6:3,b7:1},guide:{offered:true,tips:{shop:true,quests:true,glory:true}},treasury:{particles:46,keys:{0:3,1:2,2:1},chests:{0:2,1:3,2:1,3:1},badges:{}},cosmetics:{owned:{},hexes:{},kingdom:'kingdom-0'}};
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
    startBattle(n);stop();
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
(async()=>{const browser=await chromium.launch();try{
  if(mode==='shots'){
    const dir=path.join(kit,'screenshots');for(const f of fs.readdirSync(dir))fs.unlinkSync(path.join(dir,f));
    for(const [name,viewport,scale] of [['landscape',{width:1280,height:720},1.5],['portrait',{width:432,height:768},2.5]]){
      const {context,page}=await open(browser,viewport,{deviceScaleFactor:scale}),shot=async(id,fn,arg)=>{await page.evaluate(fn,arg);await page.waitForTimeout(1900);await page.screenshot({path:path.join(dir,name+'-'+id+'.jpg'),type:'jpeg',quality:90})};
      await shot('1-title',()=>titleScreen());
      await shot('2-conquest',()=>conquestScreen(8));
      await shot('3-auction',advance,{n:7,rounds:4,phase:'bid'});
      await shot('4-results',advance,{n:7,rounds:4,phase:'res'});
      await shot('5-placing',advance,{n:8,rounds:5,phase:'place'});
      await shot('6-victory',advance,{n:3,rounds:5,phase:'end'});
      await page.reload();await page.evaluate(()=>document.fonts.ready);await page.locator('[data-a=play]').click();
      await shot('7-menu',()=>menu());await shot('8-crown-road',()=>roadScreen());await shot('9-shop',()=>shopHub());await shot('10-quests',()=>questsScreen());
      await context.close();
    }
  }else{
    fs.rmSync(raw,{recursive:true,force:true});fs.mkdirSync(raw,{recursive:true});const marks={};
    for(const [name,size] of [['landscape',{width:1920,height:1080}],['portrait',{width:720,height:1080}]]){
      const {context,page}=await open(browser,size,{recordVideo:{dir:raw,size}}),t0=Date.now(),at=()=>((Date.now()-t0)/1000),list=[];
      const scene=async(id,seconds,fn)=>{const from=at();await fn();const left=seconds*1000-(at()-from)*1000;if(left>0)await page.waitForTimeout(left);list.push({id,from,to:at()})};
      const click=async s=>{const box=await page.locator(s).first().boundingBox();if(box){await page.mouse.move(box.x+box.width/2,box.y+box.height/2,{steps:14});await page.locator(s).first().click({force:true})}};
      await page.locator('[data-a=play]').click();await page.waitForTimeout(600);
      await scene('map',3.2,async()=>{await page.evaluate(()=>conquestScreen(7));await page.waitForTimeout(900);await click('[data-battle="8"]')});
      await scene('bid',4.2,async()=>{await page.evaluate(advance,{n:8,rounds:4,phase:'bid'});await page.waitForTimeout(700);await click('[data-up="1"]');await page.waitForTimeout(500);for(const v of [4,8,12,16]){await page.locator('#rg').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);await page.waitForTimeout(90)}await page.waitForTimeout(300);await click('[data-a=lock]');await page.evaluate(()=>stop())});
      await scene('place',4.6,async()=>{await page.evaluate(()=>{toPlace();stop();const b=best(me(),G.hold,0);window.move=b.m;G.d=(b.m[1]+5)%6;render()});await page.waitForTimeout(600);await click('[data-a=rot]');await page.waitForTimeout(300);const key=await page.evaluate(()=>move[0].join(','));await click('#bd [data-k="'+key+'"]');await page.waitForTimeout(900);await click('[data-a=conf]')});
      await scene('end',4.4,async()=>{await page.evaluate(advance,{n:3,rounds:5,phase:'end'})});
      marks[name]=list;const video=page.video();await context.close();fs.renameSync(await video.path(),path.join(raw,name+'.webm'));
    }
    fs.writeFileSync(path.join(raw,'marks.json'),JSON.stringify(marks,null,2));
  }
  console.log('Store material exported:',mode);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
