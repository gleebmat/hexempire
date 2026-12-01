const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const root=path.resolve('.'),out=path.join(root,'output/trailer-desktop');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const browser=await chromium.launch();const clips=[];
 try{for(const id of ['auction','build','workshop','quests']){
  const context=await browser.newContext({viewport:{width:1920,height:1080},recordVideo:{dir:path.join(out,'raw'),size:{width:1920,height:1080}}});
  const began=Date.now(),p=await context.newPage();
  await p.route('https://**/*',r=>r.abort());await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true;let seed=27591;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}});
  await p.goto(pathToFileURL(path.join(root,'index.html')).href);
  await p.evaluate(()=>{S.set('hx',{n:'Aldric',a:'p04'});S.set('hxg',{d:6200,t:3,rp:6200,guide:{offered:true,tips:{shop:true,quests:true,glory:true}}});S.set('hxsound',false)});
  await p.reload();await p.locator('[data-a=play]').click();
  await p.evaluate(id=>{
   SOUND_ON=false;syncVolume();NET=null;closeCupInvitation();MATCH_OPTIONS.quests=false;
   if(id==='quests'){questsScreen();return}
   start();stop();
   if(id==='auction'){G.bidv=8;render();return}
   // Advance a seeded practice match through legal moves. No server/account writes.
   for(let n=0;n<5;n++){lock();stop();toPlace();stop();const m=me(),b=best(m,G.hold,0);if(b.m){put(m,G.hold,...b.m);m.placed=G.hold}m.done=1;fin();afterSum();stop()}
   lock();stop();toPlace();stop();
   if(id==='workshop'){
    // An isolated rules demonstration, rendered with the actual board and scoring.
    const m=me();m.g={'0,0':{t:'c',c:1},'-1,0':{t:'f',r:1},'-2,1':{t:'f',r:1},'0,1':{t:'g',r:1},'1,0':{t:'g',r:1},'1,-1':{t:'w',r:1},'2,-1':{t:'w',r:1}};
    G.hold=[{t:'s',r:0},{t:'p',r:0}];G.d=5;m.done=0;G.wait=false;G.sel=null;G.pv=null;
   }
   const move=best(me(),G.hold,0).m;window.trailerMove=move;if(move)G.d=move[1];render();
  },id);
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(900);
  const start=(Date.now()-began)/1000;
  await p.screenshot({path:path.join(out,id+'-start.png')});
  if(id==='auction'){
   await sleep(700);await p.evaluate(()=>reorderBid(2,0));await sleep(850);
   await p.locator('#rg').fill('18');await sleep(900);await p.locator('[data-a=lock]').click();await p.evaluate(()=>stop());await sleep(4000);
  }else if(id==='build'||id==='workshop'){
   await sleep(800);const move=await p.evaluate(()=>window.trailerMove);
   if(!move)throw Error('No legal demonstration placement');
   await p.locator('[data-k="'+move[0].join(',')+'"]').click();await sleep(1700);
   await p.locator('[data-a=conf]').click();await sleep(id==='build'?5500:3500);
  }else{await sleep(2500);const cards=p.locator('.daily-quest');if(await cards.count()>3)await cards.nth(3).scrollIntoViewIfNeeded();await sleep(4000)}
  await p.screenshot({path:path.join(out,id+'-end.png')});
  const video=p.video();await context.close();await video.saveAs(path.join(out,id+'.webm'));
  clips.push({id,start,duration:(Date.now()-began)/1000-start});fs.writeFileSync(path.join(out,'captures.json'),JSON.stringify(clips,null,2));console.log('Captured desktop '+id,flush=true);
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
