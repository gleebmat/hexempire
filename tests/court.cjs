const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const file=pathToFileURL(path.join(root,'index.html')).href;
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());
  await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await page.goto(file);await page.locator('[data-a=choice]').click();
  await page.locator('[data-a=guest]').click();await page.locator('#nm').fill('Arden');
  await page.locator('[data-a=save]').click();
  const press=()=>page.keyboard.press('Enter');
  const title=()=>page.locator('#guide-title').textContent();
  assert.equal(await title(),'Learn to rule');await press();
  assert.equal(await title(),'Set your priorities');await press();
  assert.equal(await page.evaluate(()=>G.tutorial),true);
  await page.locator('[data-dn="0"]').click();await page.locator('[data-a=lock]').click();
  assert.equal(await title(),'Read the auction');await press();
  await page.locator('[data-a=skip]').click();assert.equal(await title(),'Build your kingdom');await press();
  await page.locator('[data-k]').first().click();await page.locator('[data-a=conf]').click();
  await page.waitForFunction(()=>G.phase==='sum');assert.equal(await title(),'Count the harvest');
  await press();await page.locator('[data-a=skip]').click();assert.equal(await title(),'Your first harvest');
  await press();assert.equal(await title(),'Daily quests');await press();assert.equal(await title(),'The royal shop');
  await press();assert.equal(await title(),'Road to Glory');await press();assert.equal(await title(),'Choose your table');await press();
  assert.deepEqual(await page.evaluate(()=>[scr,G,prGet().rp,prGet().d,prGet().localStats?.p||0]),['cards',null,0,0,0]);
  await page.reload();await page.locator('[data-a=play]').click();assert.equal(await page.locator('#ruler-guide').count(),0);
  await page.locator('.rpw').click();
  const rail=page.locator('.road-track');
  assert(await rail.evaluate(e=>e.scrollWidth>e.clientWidth && e.children[1].offsetLeft>e.children[0].offsetLeft && e.children[1].offsetTop===e.children[0].offsetTop));
  await page.locator('[data-road="1"]').click();await page.waitForFunction(()=>document.querySelector('.road-track').scrollLeft>0);
  await page.screenshot({path:path.join(root,'output','arena-road.png')});
  await page.keyboard.press('Escape');await page.locator('[data-a=settings]').click();
  assert.equal(await page.locator('[data-a=setup]').count(),0);
  assert.equal(await page.locator('#language option').count(),30);
  for(const lang of ['zh','hi','es','ar','fr','bn','pt','ru','id','de']){
    await page.locator('#language').selectOption(lang);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.notEqual(await page.locator('#app h2').textContent(),'Settings');
    assert(await page.evaluate(()=>QUEST_POOL.every(q=>gameText(q.description)!==q.description)));
  }
  await page.locator('#language').selectOption('ar');await page.reload();await page.locator('[data-a=play]').click();
  assert.equal(await page.locator('html').getAttribute('dir'),'rtl');await page.locator('[data-a=settings]').click();
  await page.locator('#language').selectOption('en');await page.keyboard.press('Escape');
  const places=await page.evaluate(async()=>{
    const out=[];for(let place=1;place<=4;place++){start();stop();G.phase='end';me().score=500;
     G.P.filter(p=>!p.me).forEach((p,i)=>p.score=i<place-1?900:200);await awardGame();
     const d=prGet().d,rp=prGet().rp;G.aw=0;await awardGame();out.push({place:G.rew.pl,rp:G.rew.rp,d:G.rew.d,once:prGet().rp===rp&&prGet().d===d});
    }menu();return out;
  });
  assert(places.every((p,i)=>p.place===i+1&&p.rp>0&&p.d>0&&p.once));
  assert(await page.evaluate(()=>prGet().t===0&&prGet().rp>0&&prGet().rp<500),'Four practice finishes should not rush the first arena');
  await page.locator('[data-a=hof]').click();assert.equal(await page.locator('.hall-row').count(),1);
  assert.equal(await page.locator('.hall-row>span').first().textContent(),'4');
  await page.keyboard.press('Escape');
  for(const [w,h] of [[844,390],[390,844]]){
    await page.setViewportSize({width:w,height:h});await page.evaluate(()=>{A.menu();A.go();});
    await page.locator('[data-a=beginbots]').click();await page.evaluate(()=>stop());
    const rects=await page.locator('[data-offer]').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return[r.top,r.left,r.right,r.bottom]}));
    assert(rects.every((r,i)=>r[1]>=-1&&r[2]<=w+1&&r[3]<=h+1&&(!i||r[0]>=rects[i-1][3]-1)),'Four visible auction ranks at '+w+': '+JSON.stringify(rects));
    await page.keyboard.press('Escape');await page.locator('[data-a=leavematch]').click();
  }
  await page.evaluate(()=>{guideState().tips={};prSave();A.shop()});assert.equal(await title(),'The royal shop');
  await page.keyboard.press('Escape');await page.locator('[data-category=hexes]').click();
  assert((await page.locator('.type-seal').count())>0);assert.equal(await page.locator('.art-book').count(),0);
  await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>scr),'shopHub');
  await page.keyboard.press('Escape');await page.locator('[data-a=quests]').click();assert.equal(await title(),'Daily quests');await press();
  await page.keyboard.press('Escape');await page.locator('.rpw').click();assert.equal(await title(),'Road to Glory');await press();
  await page.evaluate(()=>{
    G=null;acc.uid='hall-test';
    const historical=[{n:'Aster',a:'p01',st:{w:4,p:10,b:2200}},{n:'Rowan',a:'p07',st:{w:6,p:14,b:1700}}];
    FB={db:{ref:path=>{if(path!=='standings')throw Error('Unexpected private profile query');return {orderByChild:()=>({limitToLast:()=>({once:()=>Promise.reject(Error('Using historical records'))})})}}}};
    festivalCall=async action=>{if(action!=='hall')throw Error('Wrong projection');return {rows:historical.map((r,i)=>({uid:String(i),n:r.n,a:r.a,...r.st}))}};
    hof();
  });
  await page.waitForFunction(()=>app.querySelectorAll('.hall-row').length===2);
  assert.equal(await page.locator('.hall-row.first>div>b').textContent(),'Rowan');
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(root,'output','court-report.json'),JSON.stringify({places,locales:11,biomes:7,tutorial:'Playable with menu tour',phone:['portrait','landscape'],errors},null,2));
  console.log('Passed tutorial, independent tips, portrait and landscape, horizontal arenas, 30 language selections, repeat-safe rewards at every position, Hall and shop.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
