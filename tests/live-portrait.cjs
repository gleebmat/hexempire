const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const origin='https://hexempire-game.web.app';
 for(const file of ['/assets/ui/treasury/cup.webp','/index.html','/game.html','/ui/portrait-release.js','/account-deletion.html']){
  const r=await fetch(origin+file,{method:'HEAD'});assert.equal(r.status,200,file);
  assert(r.headers.get('cache-control').includes(file.includes('assets')?'max-age=86400':'no-cache'),file+' cache');
 }
 const browser=await chromium.launch();
 try{
  for(const mobile of [true,false]){
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:768},isMobile:mobile,hasTouch:mobile});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true;localStorage.setItem('hxsound','false')});
   await page.goto(origin,{waitUntil:'domcontentloaded'});
   await page.locator('iframe#game').waitFor();
   const frame=await (await page.locator('iframe#game').elementHandle()).contentFrame();
   await frame.waitForURL(/\/game\.html$/);
   await frame.locator('[data-a=play]').waitFor();
   const box=await page.locator('iframe').boundingBox();assert(box.width<=box.height,'Portrait frame');
   await frame.evaluate(()=>{acc={n:'Release check',a:'p01',pr:PR0()};guideState().offered=true;guideState().tips={shop:true,quests:true,glory:true};SOUND_ON=false;syncVolume();menu()});
   for(const action of ['quests','cup','inventory','shop']){
    await frame.evaluate(a=>{menu();A[a]()},action);
    assert(await frame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),action+' overflow');
    if(action==='quests'){
     const h=await frame.locator('.daily-quest').evaluateAll(nodes=>nodes.map(e=>e.offsetHeight));
     assert.equal(h.length,5);assert(Math.max(...h)-Math.min(...h)<=1,'Equal quest cards');
    }
    if(action==='cup'){
     assert.equal(await frame.evaluate(()=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Vienna'}).format(WeeklyCup.onDate(Date.now()))),'20:00');
     await page.screenshot({path:'output/HexEmpire-live-portrait-'+(mobile?'phone':'desktop')+'.png'});
    }
    if(action==='inventory')assert.equal(await frame.locator('.vault-shop-link').count(),1);
   }
   assert.deepEqual(errors,[]);
   await page.close();
  }
  console.log('Live portrait desktop/phone, quest heights, Cup schedule, inventory shortcut and cache headers passed. Guest-only checks; no account records modified.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
