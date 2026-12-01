const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const origin='https://hexempire-game.web.app';
 for(const file of ['/assets/ui/treasury/cup.webp','/index.html']){
  const r=await fetch(origin+file,{method:'HEAD'});assert.equal(r.status,200);
  const cache=r.headers.get('cache-control');console.log(file+' '+cache);
  assert(cache.includes(file.includes('assets')?'max-age=86400':'no-cache'));
 }
 const browser=await chromium.launch();try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  // Live UI check uses a guest only and mutes music to avoid unnecessary transfer.
  await page.addInitScript(()=>{localStorage.setItem('hxsound','false');localStorage.setItem('hx',JSON.stringify({n:'Layout check',a:'p01'}));localStorage.setItem('hxg',JSON.stringify({d:0,guide:{offered:true,tips:{quests:true}}}))});
  await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await page.goto(origin,{waitUntil:'domcontentloaded'});
  await page.locator('[data-a=play]').waitFor();await page.locator('[data-a=play]').click();
  await page.evaluate(()=>{SOUND_ON=false;syncVolume();questsScreen()});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(900);
  const heights=await page.locator('.daily-quest').evaluateAll(cards=>cards.map(c=>c.offsetHeight));assert(Math.max(...heights)-Math.min(...heights)<=1);
  assert.equal(await page.evaluate(()=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Vienna'}).format(WeeklyCup.onDate(Date.now()))),'20:00');
  await page.screenshot({path:'output/live-quests-2026-11-22.png'});
  console.log('Live cache headers, equal mobile cards and 20:00 schedule verified.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
