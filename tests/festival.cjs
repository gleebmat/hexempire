'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const F=require('../ui/fortune-rules.js'),Cup=require('../server/functions/cup.cjs');
let festivalServer=null;const stamp=Date.UTC(2026,10,14,10),root=path.resolve(__dirname,'..'),out=path.join(root,'output');
function rules(){
  assert.equal(Cup.weekStart(stamp),stamp);assert.equal(Cup.weekStart(stamp-1),stamp-Cup.week);
  assert.equal(Cup.clock(stamp+599999).stage,'registration');assert.equal(Cup.clock(stamp+600000).heat,1);
  assert.equal(Cup.clock(stamp+600000+5*Cup.heatTime).stage,'finished');
  for(const n of [1,2,3,5,9,20,100]){
    const s=Cup.state(stamp);
    for(let i=0;i<n;i++){assert(Cup.enrol(s,'u'+i,'Name '+i,stamp));Cup.enrol(s,'u'+i,'Name '+i,stamp+1)}
    assert(!Cup.enrol(s,'late','Late',stamp+600000));assert.equal(Object.keys(s.players).length,n);
    for(let h=1;h<=5;h++){
      const time=stamp+Cup.entryTime+(h-1)*Cup.heatTime+1000;Cup.advance(s,time);
      const tables=Object.values(s.rounds['h'+h]);const ids=tables.flatMap(t=>t.seats);
      assert.equal(new Set(ids).size,n===1?0:n);
      for(const t of tables){assert(t.seats.length>=2&&t.seats.length<=4);t.started=true;
        const scores=t.seats.map((uid,i)=>400-i*50);
        assert(!Cup.report(s,'outside',h,scores,time));assert(!Cup.report(s,t.seats[0],h,[50001],time));
        for(const [i,uid] of t.seats.entries()){assert(Cup.report(s,uid,h,scores,time));if(i===0)assert.equal(t.scores,undefined)}
        assert.deepEqual(t.scores,scores);assert(Cup.report(s,t.seats[0],h,scores,time+1));
      }
    }
    if(n>1)assert(Cup.ranking(s).every(p=>p.games===5));
    if(n===20||n===100)assert.equal(Cup.prizeCount(n),n===20?3:10);
  }
  assert.equal(new Set(Array.from({length:30},(_,i)=>F.deal((20000+i)*F.dayMs).name)).size,30);
  const p={d:0};for(let i=0;i<8;i++){const g=F.apply(p,{kind:'gift',day:100+i,roll:0});assert.equal(g.index,i%7);assert(!F.apply(p,{kind:'gift',day:100+i,roll:0}))}
  assert.equal(F.apply(p,{kind:'gift',day:120,roll:0}).index,0);
  for(let i=0;i<8;i++){const result=F.apply(p,{kind:'spin',day:190+i,roll:(i+.2)/8});assert.equal(result.index,i);assert(!F.apply(p,{kind:'spin',day:190+i,roll:.6}))}
  for(let r=0;r<5;r++){const p={d:0,treasury:{chests:{[r]:2},keys:{[(r+1)%5]:1}}};let c={kind:'open',r,stock:'chests',expected:0,roll:0};assert(!F.apply(p,c));p.treasury.keys[r]=1;assert(F.apply(p,c));assert(!F.apply(p,c));assert.equal(p.d,F.contents[r][0]);assert.equal(p.treasury.chests[r],1);assert(F.apply(p,{kind:'sell',stock:'chests',r,expected:1}));assert.equal(p.treasury.chests[r],0)}
}
async function run(){
  rules();const browser=await chromium.launch(),ctx=await browser.newContext({viewport:{width:1280,height:760},reducedMotion:'reduce'}),errors=[];
  try{
    // Serve over HTTP: under file:// a reloaded tab can get separate localStorage in headless Chromium, which made the two-tab claim race report false double claims.
    const server=require('node:http').createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}const t={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.json':'application/json'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r)});
    await new Promise(r=>server.listen(0,'127.0.0.1',r));festivalServer=server;
    const url='http://127.0.0.1:'+server.address().port+'/index.html';await ctx.route('https://**/*',r=>r.abort());
    await ctx.addInitScript(()=>{if(localStorage.getItem('festival-seed'))return;localStorage.setItem('festival-seed','1');localStorage.setItem('hx',JSON.stringify({n:'Isolde',a:'p07'}));localStorage.setItem('hxg',JSON.stringify({d:4800,rp:300,t:2,o:{},guide:{offered:true,tips:{shop:true,quests:true,glory:true}},treasury:{chests:{0:4,1:1,2:1,3:1,4:1},keys:{0:3,1:2,2:1,3:1,4:1}}}));localStorage.setItem('hxui','"classic"');localStorage.setItem('hxm','"off"')});
    const page=await ctx.newPage(),second=await ctx.newPage();
    for(const p of [page,second]){p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await p.goto(url+'?ui=classic');await p.locator('[data-a=play]').click()}
    assert.equal(await page.evaluate(()=>UI_MODE),'medieval');
    // Reload while another tab holds the wallet lock. A dismissed arena tip is already durable.
    await second.evaluate(()=>new Promise(held=>navigator.locks.request('hexdomino-guest-profile',()=>new Promise(release=>{window.releasePreferenceLock=release;held()}))));
    await page.evaluate(()=>{const disk=S.get('hxg');delete disk.guide.tips.glory;S.set('hxg',disk);guideState().tips.glory=true;prSave()});
    await page.reload();await page.locator('[data-a=play]').click();await page.locator('.rpw').click();
    assert.equal(await page.locator('#ruler-guide').count(),0);assert(await page.evaluate(()=>guideState().tips.glory));
    await second.evaluate(()=>releasePreferenceLock());await page.keyboard.press('Escape');
    const capture=async(file)=>{await page.evaluate(()=>Promise.all([...app.querySelectorAll('img')].filter(x=>x.src).map(i=>i.decode().catch(()=>{}))));await page.screenshot({path:path.join(out,file)})};
    await capture('Festival-main-menu.png');
    await page.locator('[data-a=inventory]').first().click();assert.equal(await page.locator('.vault-art').count(),5);await capture('Festival-treasury.png');
    await page.locator('[data-chest="4"]').click();await page.locator('[data-open-chest="4"]').click();await page.locator('.opening.ray').waitFor();assert.equal(await page.locator('.unsealed').getAttribute('src'),'assets/ui/treasury/open-4.webp');await capture('Festival-legendary.png');await page.keyboard.press('Escape');await page.keyboard.press('Escape');
    // Race independent tabs for the same calendar claim and consume one matched pair.
    const d=await page.evaluate(()=>Fortune.day(treasureTime()));
    const commands=(p,command)=>p.evaluate(c=>accountCommand(acc,c),command);
    const before=await page.evaluate(()=>S.get('hxg').d);
    const simultaneous=await Promise.all([page,second].map(p=>commands(p,{kind:'gift',day:d,roll:0})));assert.equal(simultaneous.filter(Boolean).length,1);assert.equal(await page.evaluate(()=>S.get('hxg').d),before+10);
    const seq=await page.evaluate(()=>Fortune.treasury(S.get('hxg')).serial);
    const open=await Promise.all([page,second].map(p=>commands(p,{kind:'open',r:0,stock:'chests',expected:seq,roll:.5})));assert.equal(open.filter(Boolean).length,1);
    await page.locator('[data-a=spin]').click();await page.locator('[data-a=takeSpin]').click();await page.locator('#treasure-dialog .gift-receipt').waitFor();await page.keyboard.press('Escape');assert.equal(await page.locator('[data-a=takeSpin]').isDisabled(),true);await capture('Festival-wheel.png');
    await page.reload();await page.locator('[data-a=play]').click();await page.locator('[data-a=spin]').click();assert.equal(await page.locator('[data-a=takeSpin]').isDisabled(),true);await page.keyboard.press('Escape');
    await page.locator('[data-a=settings]').click();await page.locator('#language').selectOption('de');assert.equal((await page.locator('#app h2').innerText()).trim(),'Einstellungen');assert.equal(await page.locator('[data-theme-choice]').count(),0);await page.keyboard.press('Escape');await page.locator('[data-a=inventory]').first().click();assert.equal(await page.locator('#app h1').innerText(),'Inventar');await page.keyboard.press('Escape');await page.locator('[data-a=settings]').click();await page.locator('#language').selectOption('en');
    const sound=await page.evaluate(()=>{let calls=0;const real=tn;tn=(...a)=>{calls++;return real(...a)};A.sound();if(!SOUND_ON)A.sound();sfx('click');const audible=calls;app.querySelector('[data-a=sound]').click();app.querySelector('[data-a=sback]').click();sfx('bonus');ceremonySound(4);const after=calls,muted=musicAudio?.muted!==false&&(!MG||MG.gain.value===0);tn=real;return {audible,after,muted}});assert(sound.audible>0);assert.equal(sound.after,sound.audible);assert(sound.muted);
    await page.evaluate(()=>A.deal());await page.locator('.market-offer .pri').first().waitFor();await capture('Festival-daily-deal.png');
    async function finish(p){return p.evaluate(async()=>{A.startdeal();stop();const deals=[],bids=[];for(let r=1;r<=9;r++){deals.push(G.tiles.map(pair=>pair.map(h=>h.t).join('')).join('/'));G.bidv=3;lock();stop();bids.push(G.res.map(x=>x.p.paid));toPlace();stop();const b=best(me(),G.hold,0);if(b.m)put(me(),G.hold,...b.m);me().done=1;fin();stop();afterSum();stop()}await G.payout;return {deals,bids,score:me().score,rew:G.rew}})}
    const first=await finish(page),secondRun=await finish(second);assert.deepEqual(first.deals,secondRun.deals);assert.deepEqual(first.bids,secondRun.bids);assert.equal(first.score,secondRun.score);assert(first.rew.rp>0);assert(secondRun.rew.practice);await capture('Festival-final.png');
    for(const [w,h] of [[390,844],[667,375]]){
      await page.setViewportSize({width:w,height:h});await page.evaluate(()=>A.menu());await capture('Festival-menu-'+w+'.png');
      for(const fn of ['inventory','gifts','spin','deal','cup','shop']){
        await page.evaluate(fn=>A[fn](),fn);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),fn+' clips');
      }
      await page.evaluate(()=>A.menu());await page.locator('[data-a=inventory]').first().click();await page.locator('[data-key="0"]').click();await page.locator('[data-sell=keys]').click();await page.locator('#treasure-dialog .gift-receipt').waitFor();await page.keyboard.press('Escape');await page.keyboard.press('Escape');
    }
    await page.evaluate(()=>A.hof());await page.locator('[data-show-ruler]').first().click();assert.equal(await page.locator('[data-showcase]').count(),1);assert.equal(await page.locator('[data-showcase] .royal-wallet').count(),0);
    assert.deepEqual(errors,[]);console.log('Passed treasury, five chest tiers, simultaneous claims, daily determinism, sound, German, mobile views and five-heat tournaments for 2–100 rulers.');
  }finally{await browser.close();festivalServer?.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
