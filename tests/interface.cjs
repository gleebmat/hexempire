const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
for(const file of ['ui/polish.js','ui/medieval.js'])new vm.Script(fs.readFileSync(path.join(root,file),'utf8'));
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.TEST_BROWSER?{executablePath:process.env.TEST_BROWSER}:{})});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],broken=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>{if(r.url().startsWith('file:')&&r.failure()?.errorText!=='net::ERR_ABORTED')broken.push(r.url())});
  await page.route('https://**/*',r=>r.abort());
  await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await page.goto(pathToFileURL(path.join(root,'index.html')).href);
  await page.evaluate(()=>{S.set('hx',{n:'Aldric',a:'p01'});S.set('hxg',{d:4000,rp:360,t:2,o:{},guide:{offered:true,tips:{shop:true,quests:true,glory:true}}})});
  await page.reload();await page.locator('[data-a=play]').click();
  assert.equal(await page.evaluate(()=>UI_MODE),'medieval');
  await page.locator('.rpw').click();assert.equal(await page.locator('.arena').count(),6);
  assert.equal(await page.locator('.arena.current h2').textContent(),'Ironhold');
  assert.equal(await page.locator('.road-score b').textContent(),'360');
  assert((await page.locator('[data-arena="3"]').textContent()).includes('5400'));
  await page.locator('[data-a=menu]').click();await page.locator('.rpw').click();assert.equal(await page.locator('.realm-road').count(),1);
  await page.evaluate(()=>{menu();prGet().t=5;prGet().rp=2500;gloryScreen()});
  assert.equal(await page.locator('.arena.current h2').textContent(),'Golden Throne');assert((await page.locator('.road-summary').textContent()).includes('Golden Throne'));
  await page.evaluate(()=>{prGet().t=2;prGet().rp=360;S.set('hxg',prGet());menu();NET={host:1,code:'ROYAL',questsEnabled:false,conns:{},db:{ref:()=>({set:()=>Promise.resolve()})}};LB=[{n:acc.n,a:acc.a,id:'host'}];A.addbot();A.addbot();A.addbot()});
  const levels=['amateur','medium','master'];
  for(let i=0;i<3;i++)await page.locator('[data-lobby-bot]').nth(i).selectOption(levels[i]);
  assert.deepEqual(await page.evaluate(()=>LB.filter(p=>p.bot).map(p=>p.botLevel)),levels);
  await page.locator('[data-a=begin]').click();await page.evaluate(()=>stop());
  assert(Math.abs(await page.evaluate(()=>G.botReward)-7/12)<.00001);
  assert.deepEqual(await page.evaluate(()=>G.P.filter(p=>p.bot).map(p=>p.botLevel).sort()),[...levels].sort());
  const lobbyReward=await page.evaluate(async()=>{const m=me();m.score=1000;G.P.filter(p=>!p.me).forEach(p=>p.score=0);G.phase='end';await awardGame();return{gems:G.rew.d-(G.rew.firstWin||0),real:G.rew.real,t:prGet().t}});
  // First place: (220 base + 120 score bonus) at the mixed bots' 7/12 rate.
  assert.deepEqual(lobbyReward,{gems:169,real:false,t:2});
  await page.evaluate(()=>{NET=null;menu();MATCH_OPTIONS.quests=false;start();stop();G.bidv=13;render()});
  const before=await page.evaluate(()=>JSON.stringify({P:G.P,bid:G.bidv,phase:G.phase,pr:prGet()}));
  await page.evaluate(()=>setInterface('classic'));assert.equal(await page.evaluate(()=>document.documentElement.dataset.ui),'medieval');
  await page.evaluate(()=>setInterface('medieval'));assert.equal(await page.evaluate(()=>JSON.stringify({P:G.P,bid:G.bidv,phase:G.phase,pr:prGet()})),before);
  await page.locator('.realm-board').click();assert.equal(await page.evaluate(()=>VIEWP===G.P.indexOf(me())),true);await page.keyboard.press('Escape');await page.waitForSelector('#kv',{state:'detached'});
  await page.evaluate(()=>{NET=null;menu();S.set('hxui','classic')});assert.equal(await page.evaluate(()=>UI_MODE),'medieval');
  await page.reload();await page.locator('[data-a=play]').click();assert.equal(await page.evaluate(()=>UI_MODE),'medieval');
  const layouts=[];
  for(const mode of ['medieval'])for(const [w,h]of [[1440,900],[1280,720],[844,390],[667,375]]){
   await page.setViewportSize({width:w,height:h});
   await page.evaluate(mode=>{setInterface(mode);questsScreen()},mode);
   const issues=await page.evaluate(()=>{
    const out=[],inside=(a,b)=>b.left>=a.left-2&&b.right<=a.right+2&&b.top>=a.top-2&&b.bottom<=a.bottom+2;
    const list=document.querySelector('.daily-quest-list');
    if(!['auto','scroll'].includes(getComputedStyle(list).overflowY))out.push('Quest list cannot scroll');
    if(getComputedStyle(list).scrollbarColor==='auto')out.push('Default scrollbar');
    for(const card of document.querySelectorAll('.daily-quest')){
     if(getComputedStyle(card).flexShrink!=='0')out.push('Quest can shrink');
     for(const child of card.children)if(!inside(card.getBoundingClientRect(),child.getBoundingClientRect()))out.push('Quest child clips: '+child.className.baseVal||child.className);
    }
    return out;
   });assert.deepEqual(issues,[],`${mode} quests ${w}x${h}`);
   await page.locator('.daily-quest').last().scrollIntoViewIfNeeded();
   await page.locator('.daily-quest-list').evaluate(e=>{e.scrollTop=e.scrollHeight;e.scrollLeft=e.scrollWidth});
   assert.equal(await page.locator('.daily-quest').last().evaluate(e=>{const a=e.getBoundingClientRect(),b=e.parentElement.getBoundingClientRect();return a.bottom<=b.bottom+2}),true);
   await page.evaluate(()=>{const list=document.querySelector('.daily-quest-list');list.scrollTop=0});
   await page.screenshot({path:path.join(root,'output',`${mode}-quests-${w}.png`)});
   await page.evaluate(()=>menu());await page.waitForTimeout(900);
   assert.equal(await page.locator('.quest-emblem').evaluate(e=>e.complete&&e.naturalWidth>0),true);
   await page.screenshot({path:path.join(root,'output',`${mode}-menu-${w}.png`)});
   await page.locator('.rpw').click();await page.screenshot({path:path.join(root,'output',`${mode}-glory-${w}.png`)});
   await page.evaluate(()=>{menu();A.shop()});await page.waitForTimeout(750);
   assert.equal(await page.locator('.category-card').evaluateAll(elements=>elements.every(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.left>=0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1})),true);
   await page.screenshot({path:path.join(root,'output',`${mode}-shop-${w}.png`)});
   await page.locator('[data-category=hexes]').click();await page.screenshot({path:path.join(root,'output',`${mode}-collection-${w}.png`)});
   layouts.push({mode,w,h});
  }
  for(const mode of ['medieval'])for(const w of [844,667]){
   await page.setViewportSize({width:w,height:390});await page.evaluate(mode=>{NET=null;menu();setInterface(mode);MATCH_OPTIONS.quests=true;start();stop();selectPlayerQuest(me(),availableQuests(me())[0].id);stop()},mode);await page.waitForTimeout(850);
   const clipped=await page.evaluate(()=>[...document.querySelectorAll('.pr1')].flatMap(row=>{const r=row.getBoundingClientRect();return [...row.children].filter(e=>getComputedStyle(e).display!=='none').filter(e=>{const c=e.getBoundingClientRect();return c.left<r.left-3||c.right>r.right+3||c.top<r.top-3||c.bottom>r.bottom+3}).map(e=>e.className)}));assert.deepEqual(clipped,[],`${mode} quest bid ${w}`);
  }
  await page.evaluate(()=>{stop();G=null});
  await page.evaluate(()=>{menu();setInterface('medieval');A.settings()});assert.equal(await page.locator('[data-theme-choice]').count(),0);assert.equal(await page.evaluate(()=>UI_MODE),'medieval');
  // A timestamp just before a fade starts must still produce a legal volume.
  await page.evaluate(()=>{mus=true;musicMode='menu';syncMusic();musicMode='game';syncMusic()});await page.waitForTimeout(900);
  assert.deepEqual(errors,[]);assert.deepEqual(broken,[]);
  fs.writeFileSync(path.join(root,'output','interface-report.json'),JSON.stringify({arenas:6,lobbyDifficulty:levels,lobbyReward,themeState:'preserved',themePersistence:'passed',layouts,errors,broken},null,2));
  console.log('Passed: arena progression, lobby difficulty and rewards, medieval-only migration, persistence, quest/menu/shop layouts and local assets.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
