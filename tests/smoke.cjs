/* Run with Node and Playwright; see README.md for the optional bundled runtime. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'output');
fs.mkdirSync(output, { recursive: true });
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
new vm.Script(source.match(/<script>([\s\S]*?)<\/script>/)[1]);
assert(!source.includes('function potential('), 'Tile gain calculator should be removed');

async function settle(page) {
  await page.waitForFunction(() => !document.querySelector('#gv')?.getAnimations({subtree:true}).some(a=>a.playState==='running'&&a.effect?.getTiming().iterations!==Infinity));
}
async function geometry(page, label) {
  await settle(page);
  const failures = await page.evaluate(() => {
    const failures=[];
    const rect=e=>e.getBoundingClientRect();
    const contained=(p,c,t=2)=>c.left>=p.left-t&&c.top>=p.top-t&&c.right<=p.right+t&&c.bottom<=p.bottom+t;
    const viewport={left:0,top:0,right:innerWidth,bottom:innerHeight};
    if(document.documentElement.scrollWidth>innerWidth)failures.push('Document overflows horizontally');
    const root=document.querySelector('#gv'),cs=getComputedStyle(root);
    if(cs.backgroundImage!=='none'||cs.borderTopWidth!=='0px')failures.push('Outer game frame is still visible');
    for(const e of document.querySelectorAll('#gv>.hd,#gv>.session-finale,#gv .auction-window,#gv .realm-preview,#gv .row>.stage,#gv .row>aside')) {
      if(!contained(viewport,rect(e)))failures.push('Surface outside viewport: '+e.className);
    }
    for(const row of document.querySelectorAll('#gv .pr1,#gv .tr:not(.rsh)')) {
      for(const child of row.children){if(getComputedStyle(child).display==='none')continue;const items=getComputedStyle(child).display==='contents'?[...child.children]:[child];for(const item of items)if(!contained(rect(row),rect(item),3))failures.push('Row clips '+item.className)}
    }
    for(const button of document.querySelectorAll('#gv button,#kv button')) {
      if(button.offsetWidth===0)continue;
      const b=rect(button);
      for(const child of button.children)if(!contained(b,rect(child)))failures.push('Button clips icon: '+(button.dataset.a||button.ariaLabel));
      for(const n of button.childNodes)if(n.nodeType===Node.TEXT_NODE&&n.textContent.trim()){
        const r=document.createRange();r.selectNodeContents(n);
        if(!contained(b,r.getBoundingClientRect()))failures.push('Button clips label: '+n.textContent.trim());
      }
      if(button.classList.contains('wide')&&getComputedStyle(button).justifyContent!=='center')failures.push('Uncentered action');
    }
    if(document.querySelector('.pt,.nx'))failures.push('Future gain hint is visible');
    return failures;
  });
  assert.deepEqual(failures, [], label+': '+failures.join(', '));
}

(async()=>{
  const browser=await chromium.launch({headless:true, ...(process.env.TEST_BROWSER?{executablePath:process.env.TEST_BROWSER}:{})});
  const report={syntax:'passed',layouts:[],fullMatches:0,simulatedMatches:0,errors:[]};
  try {
    const context=await browser.newContext({viewport:{width:1440,height:900}});
    const page=await context.newPage();
    page.on('pageerror',e=>report.errors.push(e.message));
    await page.route('https://**/*',r=>r.abort()); // Explicitly offline: no accounts or remote data are changed.
    await page.addInitScript(()=>{
      localStorage.clear();localStorage.setItem('hxm',JSON.stringify('off'));
      let seed=0x51A7;Math.random=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
    });
    await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await page.goto(pathToFileURL(path.join(root,'index.html')).href);
    await page.locator('[data-a=choice]').click();
    await page.locator('[data-a=guest]').click();
    await page.locator('#nm').fill('Test Kingdom');
    await page.locator('[data-a=save]').click();await page.locator('[data-guide-skip]').click();await page.evaluate(()=>{guideState().tips={shop:true,quests:true,glory:true};prSave()});
    await page.evaluate(()=>setInterface('classic'));
    await page.locator('[data-a=carR]').click();
    await page.waitForFunction(()=>document.querySelector('#car').scrollLeft>100);
    await page.evaluate(()=>setInterface('medieval'));
    await page.locator('[data-a=go]').click();
    await page.locator('[data-a=beginbots]').click();
    await page.evaluate(()=>stop());
    await geometry(page,'desktop bidding');
    await page.screenshot({path:path.join(output,'desktop-auction.png')});
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#match-exit').count(),1);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#match-exit').count(),0);
    await page.locator('[data-a=exitmatch]').click();
    await page.locator('[data-a=staymatch]').click();
    assert.equal(await page.evaluate(()=>document.querySelector('#gv').inert),false);

    // An ordinary reorder must neither replay entrances nor move the realm.
    const realm=await page.locator('.realm-preview').boundingBox();
    await page.locator('[data-dn="0"]').click();
    assert.equal(await page.locator('.surface-enter-left,.surface-enter-right').count(),0);
    assert.deepEqual(await page.locator('.realm-preview').boundingBox(),realm);
    await page.locator('#rg').fill('7');

    // Viewer keeps the existing DOM, selection and bid; close restores keyboard focus.
    await page.evaluate(()=>window.testGameRoot=document.querySelector('.auction-layout'));
    await page.locator('.opp').first().click();
    assert.equal(await page.evaluate(()=>document.querySelector('#gv').inert),true);
    await page.waitForTimeout(350);
    await page.screenshot({path:path.join(output,'desktop-kingdom-viewer.png')});
    await page.locator('[data-a=kvnext]').click();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>!!document.activeElement.closest('#kv')),true);
    await page.keyboard.press('Escape');
    await page.waitForSelector('#kv',{state:'detached'});
    assert.equal(await page.evaluate(()=>window.testGameRoot===document.querySelector('.auction-layout')&&G.bidv===7&&!document.querySelector('#gv').inert),true);

    // Inspect every phase at several actual CSS viewport sizes, without page scaling.
    for(const [width,height] of [[1440,900],[1280,720],[1024,768],[844,390],[667,375],[1920,1080]]){
      await page.setViewportSize({width,height});
      await page.evaluate(()=>{start();stop();for(let r=1;r<9;r++){lock();toPlace();const m=me(),b=best(m,G.hold,0);if(b.m){put(m,G.hold,...b.m);m.placed=G.hold}m.done=1;fin();afterSum();stop()}});
      for(const phase of ['bid','res','place','sum','end']){
        if(phase==='res')await page.evaluate(()=>{lock();stop()});
        if(phase==='place')await page.evaluate(()=>{toPlace();stop()});
        if(phase==='sum')await page.evaluate(()=>{const m=me(),r=best(m,G.hold,0);if(r.m){put(m,G.hold,...r.m);m.placed=G.hold;m.done=1}fin();stop()});
        if(phase==='end')await page.evaluate(()=>{G.round=9;afterSum();stop()});
        await geometry(page,`${width}x${height} ${phase}`);
        if(width===844||width===1440)await page.screenshot({path:path.join(output,`${width===844?'landscape':'desktop'}-${phase}.png`)});
      }
      report.layouts.push(`${width}x${height}: all five phases`);
    }

    // A full match uses the real click path and waits for the finishing hold.
    await page.setViewportSize({width:1440,height:900});
    await page.evaluate(()=>{start();stop()});
    for(let round=1;round<=9;round++){
      await page.locator('[data-a=lock]').click();await page.evaluate(()=>stop());
      assert.equal(await page.evaluate(()=>new Set(G.P.map(p=>p.got)).size),4);
      await page.locator('[data-a=skip]').click();await page.evaluate(()=>stop());
      await settle(page);
      const move=await page.evaluate(()=>{const r=best(me(),G.hold,0);return r.m});
      if(move){
        await page.evaluate(move=>{G.d=move[1];render()},move);
        await page.locator(`[data-k="${move[0].join(',')}"]`).click();
        assert.equal(await page.locator('#bd .preview-piece').count(),2);
        await page.locator('[data-a=conf]').click();
        assert.equal(await page.evaluate(()=>document.querySelectorAll('#bd [data-k]').length),0,'Settled board must not accept another tile');
        const state=await page.evaluate(()=>JSON.stringify(me().g));
        await page.keyboard.press('r');
        assert.equal(await page.evaluate(()=>JSON.stringify(me().g)),state);
      }else await page.locator('[data-a=disc]').click();
      await page.waitForFunction(()=>G.phase==='sum');await page.evaluate(()=>stop());
      assert.equal(await page.evaluate(()=>G.P.every(p=>p.score===score(p.g)&&Object.keys(p.g).length<=19&&p.coins>=0)),true);
      await page.locator('[data-a=skip]').click();await page.evaluate(()=>stop());
    }
    assert.equal(await page.evaluate(()=>G.phase),'end');report.fullMatches++;

    // Multiple shuffled decks cover timeout placement, dead ends, accounting and rewards.
    const simulations=await page.evaluate(async()=>{
      const results=[];
      for(let seed=1;seed<=24;seed++){
        let state=seed;Math.random=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296};
        start();stop();
        let stuck=0;
        for(let round=1;round<=9;round++){
          G.bidv=round%2?7:0;lock();stop();
          if(new Set(G.P.map(p=>p.got)).size!==4)throw Error('Duplicate tile');
          for(const p of G.P){const expected=Math.ceil(p.bid*[1,.5,.25,0][p.choiceRank-1]);if(p.paid!==expected||p.refunded!==p.bid-p.paid)throw Error('Payment mismatch')}
          toPlace();stop();
          if(!canPlace(me()))stuck++;
          autoPlace();stop();fin();stop();
          for(const p of G.P){if(p.score!==score(p.g)||Object.keys(p.g).length>19||p.coins<0)throw Error('Invalid kingdom');if(Object.keys(p.g).some(k=>!inR(...k.split(',').map(Number))))throw Error('Outside board')}
          afterSum();stop();
        }
        await G.payout;if(G.phase!=='end'||!G.rew)throw Error('Missing final reward');
        const pr=JSON.stringify(prGet());awardGame();if(JSON.stringify(prGet())!==pr)throw Error('Double reward');
        results.push({seed,stuck,scores:G.P.map(p=>p.score)});
      }
      return results;
    });
    report.simulatedMatches=simulations.length;
    report.deadEndMatches=simulations.filter(r=>r.stuck).length;
    // Deliberately isolate the last two holes: neither a manual nor a timed move can fit.
    await page.evaluate(()=>{start();lock();toPlace();stop();const m=me();m.g=Object.fromEntries(cells.filter(([q,r])=>!(r===0&&Math.abs(q)===2)).map(([q,r])=>[K(q,r),q===0&&r===0?{c:1}:{t:'f',r:1}]));m.score=score(m.g);render()});
    assert.equal(await page.locator('#bd [data-k]').count(),0);
    assert.equal(await page.locator('[data-a=disc]').count(),1);
    await page.locator('[data-a=disc]').click();
    await page.waitForFunction(()=>G.phase==='sum');await page.evaluate(()=>stop());
    assert.equal(await page.evaluate(()=>me().gain),0);
    report.blockedBoard='discard passed';
    await page.evaluate(()=>{start();stop();G.ord=[3,2,1,0];G.bidv=7;tmo();stop()});
    assert.deepEqual(await page.evaluate(()=>me().rank),[3,2,1,0]);
    report.bidTimeout='ranking and bid preserved';
    await page.evaluate(()=>{start();stop();G.P.forEach((p,i)=>{p.h=1;p.sub=1;p.bid=7;p.rank=[0,1,2,3];p.score=i*20});resolve();stop()});
    assert.deepEqual(await page.evaluate(()=>G.res.map(({p})=>[p.score,p.paid])),[[0,7],[20,4],[40,2],[60,0]]);
    report.auctionTie='lower score first; all four payment rates passed';
    // Reduced motion and drawer dismiss continue to work without entrance animations.
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(()=>{start();stop()});
    await page.locator('.opp').first().click();await page.keyboard.press('Escape');
    assert.equal(await page.locator('#kv').count(),0);
    await page.evaluate(()=>{start();lock();toPlace();autoPlace();stop();window.staleGame=G;start();lock();toPlace();stop()});
    await page.waitForTimeout(1150);
    assert.equal(await page.evaluate(()=>G.phase),'place','Old match timeout must not finish a new match');
    await page.evaluate(()=>{stop();menu()});
    await page.locator('[data-a=settings]').click();await page.locator('[data-a=sback]').click();
    await page.evaluate(()=>shopScreen('mine'));
    assert((await page.locator('.slot').count())>0);
    assert.deepEqual(report.errors,[]);
    fs.writeFileSync(path.join(output,'test-report.json'),JSON.stringify(report,null,2));
    console.log(JSON.stringify(report,null,2));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
