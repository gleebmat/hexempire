'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch();
 try {
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());
  await page.addInitScript(()=>{const real=setInterval;window.auditIntervals=[];window.setInterval=(fn,ms,...rest)=>{if(ms===15000)auditIntervals.push(fn);return real(fn,ms,...rest)}});
  await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await page.goto(pathToFileURL(path.resolve('index.html')).href);
  await page.evaluate(()=>{
    const t=Fortune.day(treasureTime());
    S.set('hx',{n:'Aster',a:'p01'});S.set('hxg',{d:100,rp:0,t:0,guide:{offered:true,tips:{}},treasury:{giftDay:t-1,giftIndex:5}});
  });
  await page.reload();await page.locator('[data-a=play]').click();
  await page.evaluate(()=>{window.notes=[];SOUND_ON=true;SFXON=true;VOL=.5;mus=false;const note=tn;tn=(...args)=>{notes.push(args);note(...args)};window.expectedSlot=Fortune.spinForDay(Fortune.day(treasureTime())).findIndex(p=>p.kind==='keys');freshRoll=()=>(expectedSlot+.1)/8});
  await page.locator('[data-a=spin]').click();await page.locator('[data-a=takeSpin]').click();
  await page.locator('.spinning').waitFor();
  assert(await page.evaluate(()=>{const wheel=document.querySelector('.fortune-wheel');delete document.body.dataset.festivalDay;for(const fn of auditIntervals)fn();return wheel.isConnected&&document.querySelector('.fortune-wheel')===wheel}),'Daily refresh must not replace an active wheel');
  await page.locator('.winning-sector').waitFor({state:'attached'});
  assert.equal(await page.locator('.winning-sector').evaluate(e=>e.style.getPropertyValue('--slot')),String(await page.evaluate(()=>expectedSlot)));
  await page.locator('.from-spin .reward-item').waitFor();await page.waitForTimeout(750);
  assert.equal(await page.locator('.reward-jewel img').getAttribute('src'),await page.evaluate(()=>treasureArt('key',Fortune.spinForDay(Fortune.day(treasureTime()))[expectedSlot].r)));
  assert(await page.evaluate(()=>notes.filter(a=>a[0]===750).length>=8&&notes.some(a=>a[0]===783.99)));
  await page.screenshot({path:'output/Spin-prize.png'});await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  await page.locator('[data-a=gifts]').click();await page.locator('[data-a=takeGift]').click();await page.locator('.from-gift').waitFor();await page.waitForTimeout(900);
  assert.equal(await page.locator('.reward-item').count(),3);
  assert.equal((await page.locator('.reward-day').textContent()).trim(),'Day 7 / 7');
  assert.deepEqual(await page.locator('.reward-item>b').allTextContents(),['+55','+1','+1']);
  for(const size of [{width:390,height:844},{width:667,height:375}]){
   await page.setViewportSize(size);
   assert(await page.locator('.reward-ceremony').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&e.scrollWidth<=e.clientWidth&&[...e.querySelectorAll('.reward-item')].every(c=>c.getBoundingClientRect().width>=60)}));
  }
  await page.screenshot({path:'output/Daily-gift-prizes.png'});
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await page.locator('.reward-item').first().evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.evaluate(()=>{SOUND_ON=false;notes.length=0;showReward('gift',{index:6,prizes:Fortune.gifts[6]})});await page.waitForTimeout(600);assert.equal(await page.evaluate(()=>notes.length),0);
  // Dismissing a reward or switching off effects cancels its remaining notes.
  for(const action of ['dismiss','mute effects']){
   await page.evaluate(action=>{
    SOUND_ON=true;SFXON=true;notes.length=0;
    showReward('gift',{index:6,prizes:Fortune.gifts[6]});
    if(action==='dismiss')closeTreasure();else SFXON=false;
   },action);
   await page.waitForTimeout(550);
   assert.equal(await page.evaluate(()=>notes.length),1);
  }
  await page.evaluate(async()=>{
   closeTreasure();spinScreen();
   await spinToPrize({index:5,prizes:[Fortune.spin[5]]});
  });
  assert.equal(await page.locator('.from-spin .reward-item img').getAttribute('src'),'assets/ui/treasury/key-2.webp');
  assert.deepEqual(errors,[]);console.log('Passed wheel stop, pointer ticks, award fanfare, seventh-day items, portrait and landscape fit, reduced motion and mute.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
