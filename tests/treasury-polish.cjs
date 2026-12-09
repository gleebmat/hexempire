'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch(),p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[];
 try{
  await p.route('https://**/*',r=>r.abort());p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await p.goto(pathToFileURL(path.resolve('index.html')).href);
  await p.evaluate(()=>{S.set('hx',{n:'Treasurer',a:'p62'});S.set('hxg',{d:50000,t:2,rp:310,guide:{offered:true,tips:{shop:true,quests:true,glory:true}},treasury:{chests:{4:1},keys:{4:1}}})});
  await p.reload();await p.locator('[data-a=play]').click();
  assert(await p.evaluate(()=>COSMETICS.every(x=>x.price===0||x.price===Fortune.designPrices[Fortune.rarities.indexOf(x.rarity)])));
  assert(await p.evaluate(()=>Object.values(THEME.avMeta).every(m=>Number.isFinite(m.price)&&m.price>=0)));
  for(const [width,height] of [[320,568],[390,844],[667,375],[1920,881]]){
   await p.setViewportSize({width,height});
   for(let t=0;t<6;t++){
    await p.evaluate(t=>{prGet().t=t;A.menu()},t);
    const style=await p.evaluate(()=>({body:getComputedStyle(document.body).backgroundImage,menu:getComputedStyle($('#mv')).backgroundImage,repeat:getComputedStyle(document.body).backgroundRepeat,size:getComputedStyle(document.body).backgroundSize}));
    assert.equal(style.menu,'none');assert(style.body.includes('arena-'+t+'.webp'));assert(!style.body.includes('capital.webp'));assert(style.size.includes('cover'));
    if(width===1920&&t===2){await p.evaluate(()=>Promise.all([...app.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))));await p.screenshot({path:'output/Arena-menu-fixed.png'})}
   }
   for(const action of ['spin','particles']){
    await p.evaluate(a=>A[a](),action);
    assert.equal(await p.locator('.wheel-lights i').count(),24);
    assert.equal(await p.locator('.fortune-wheel .wheel-lights').count(),0,'Rim lights stay outside the spinning disc');
    const box=await p.locator('.fortune-machine').boundingBox();assert(Math.abs(box.width-box.height)<1);assert(box.x>=0&&box.x+box.width<=width+1);
   }
  }
  await p.setViewportSize({width:390,height:844});await p.evaluate(()=>A.particles());await p.screenshot({path:'output/Particle-wheel-mobile.png'});
  await p.evaluate(()=>A.inventory());await p.locator('[data-chest="4"]').click();
  assert((await p.locator('.chest-odds').textContent()).includes('24–32 · 100%'));
  await p.locator('[data-open-chest="4"]').click();await p.locator('.opening.ray').waitFor();
  const particles=await p.evaluate(()=>prGet().treasury.particles);assert(particles>=24&&particles<=32);
  await p.waitForFunction(n=>document.querySelector('.opened-prizes .particle-mark b')?.textContent==='+'+n,particles,{timeout:5000});
  assert(await p.locator('.reveal-scroll>h2').evaluate(e=>{const r=document.createRange();r.selectNodeContents(e);const b=e.parentElement.querySelector('.reveal-close').getBoundingClientRect();return [...r.getClientRects()].every(t=>t.right<=b.left||t.top>=b.bottom||t.bottom<=b.top)}),'Reward heading must not overlap Close');
  await p.screenshot({path:'output/Chest-particles.png'});
  await p.reload();await p.locator('[data-a=play]').click();assert.equal(await p.evaluate(()=>prGet().treasury.particles),particles);
  await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>A.spin());await p.locator('[data-a=takeSpin]').click();
  await p.locator('.spinning').waitFor();assert.equal(await p.locator('.wheel-lights').evaluate(e=>getComputedStyle(e).transform),'none');
  await p.locator('.reward-ceremony').waitFor();assert.deepEqual(errors,[]);
  console.log('Passed six arena backgrounds, four viewports, cosmetic prices, fixed wheel rims, chest particles, reveal and reload persistence.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
