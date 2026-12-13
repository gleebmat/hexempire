const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'output');
const file = name => pathToFileURL(path.join(root,name)).href;

(async()=>{
  const browser = await chromium.launch({headless:true,...(process.env.TEST_BROWSER?{executablePath:process.env.TEST_BROWSER}:{})});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const errors=[],missing=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>{if(r.url().startsWith('file:') && r.failure()?.errorText!=='net::ERR_ABORTED')missing.push(r.url())});
    await page.route('https://**/*',r=>r.abort());
    await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await page.goto(file('index.html'));
    await page.evaluate(()=>{S.set('hx',{n:'Rowan',a:'p07'});S.set('hxg',{d:65000,rp:380,t:2,o:{},guide:{offered:true,tips:{shop:true,quests:true,glory:true}}});S.set('hxm','off')});
    await page.reload();
    await page.locator('[data-a=play]').click();

    const rules=await page.evaluate(()=>{
      const deckCounts=[];
      for(let i=0;i<36;i++){
        const deck=mkDeck(),halves=deck.flat(),counts={};
        for(const h of halves)counts[h.t]=(counts[h.t]||0)+1;
        if(deck.length!==36 || deck.some(t=>t.length!==2 || !t.some(h=>h.r)) || counts.s!==6 || counts.f!==14 || counts.w!==14 || counts.g!==14 || counts.m!==7 || counts.d!==5 || (counts.p||0)+(counts.q||0)!==12)throw Error('Unexpected deck');
        deckCounts.push(halves.map(h=>h.t).join(''));
      }
      const six={'0,0':{t:'s',r:0}};
      D.forEach(([q,r],i)=>{six[K(q,r)]=i===5?{t:'p',r:0}:{t:['f','g','w','m','d'][i],r:1}});
      const allFive=mult(six),payout=score(six),breakdown=parts(six);
      const local={'0,0':{t:'s',r:0},'1,0':{t:'f',r:1},'2,0':{t:'f',r:1},'1,-1':{t:'s',r:0},'0,-1':{t:'w',r:1},'0,1':{c:1}};
      const isolated={'0,0':{t:'s',r:0},'1,0':{t:'w',r:1},'-1,0':{t:'w',r:1}};
      return {shuffles:new Set(deckCounts).size,allFive,payout,breakdown,m:mult(local),s:score(local),group:questProgress(questById('forest3'),{g:local}),isolated:groupSizes(isolated),workshopOnly:score({'0,0':{t:'s',r:0}})};
    });
    assert.equal(rules.shuffles,36);
    assert.deepEqual(Object.values(rules.allFive),[2,2,2,2,2]);
    assert.equal(rules.payout,920);
    assert.deepEqual(rules.breakdown,{f:80,g:100,w:100,m:240,d:400});
    assert.deepEqual(rules.m,{'1,0':4,'2,0':4,'0,-1':3});
    assert.equal(rules.s,545);
    assert.equal(rules.group,4);
    assert.deepEqual(rules.isolated,{'1,0':3,'-1,0':3});
    assert.equal(rules.workshopOnly,0);

    const catalog=await page.evaluate(()=>COSMETICS.filter(x=>x.biome).map(x=>({id:x.id,path:x.art,type:x.type,rarity:x.rarity,biome:x.biome})));
    assert.equal(catalog.length,280);
    assert.equal(new Set(catalog.map(x=>x.id)).size,280);
    const hashes=catalog.map(x=>createHash('sha256').update(fs.readFileSync(path.join(root,x.path))).digest('hex'));
    assert.equal(new Set(hashes).size,280);
    for(const biome of new Set(catalog.map(x=>x.biome))){
      for(const rarity of ['usual','unusual','rare','epic','legendary'])
        assert.equal(new Set(catalog.filter(x=>x.biome===biome && x.rarity===rarity).map(x=>x.type)).size,8);
    }

    await page.locator('[data-a=shop]').click();
    await page.locator('[data-category=hexes]').click();
    await page.locator('#biome-filter').selectOption('reedfen');
    await page.locator('[data-rarity=legendary]').click();
    assert.equal(await page.locator('.item-card').count(),7);
    for(const type of ['p','s','w']){
      await page.locator('#terrain-filter').selectOption(type);
      assert.equal(await page.locator('.item-card').count(),1);
      await page.locator('[data-a=cosmeticbuy]').click();await page.locator('[data-a=cosmeticequip]:disabled').waitFor();
    }
    await page.locator('[data-a=shophub]').click();
    await page.locator('[data-category=kingdoms]').click();
    await page.locator('#biome-filter').selectOption('frostmarch');
    await page.locator('[data-rarity=epic]').click();
    await page.locator('[data-a=cosmeticbuy]').click();await page.locator('[data-a=cosmeticequip]:disabled').waitFor();
    assert.equal(await page.evaluate(()=>prGet().d),33320);
    await page.reload();await page.locator('[data-a=play]').click();
    await page.locator('[data-a=go]').click();await page.locator('[data-a=beginbots]').click();
    await page.evaluate(()=>{stop();G.tiles[0]=[{t:'s',r:0},{t:'w',r:1}];render()});
    const wearing=await page.evaluate(()=>({slots:mySkins(),p:$('#p-p image').getAttribute('href'),q:$('#p-q image').getAttribute('href'),s:$('#p-s image').getAttribute('href'),castle:!!document.querySelector('.realm-board [data-keep="frostmarch-epic-castle"]')}));
    assert.equal(wearing.p,wearing.q);
    assert.equal(wearing.s,'assets/biomes/reedfen/legendary-s.webp');
    assert.equal(wearing.castle,true);
    await page.locator('.workshop-rule summary').click();
    assert.match(await page.locator('.workshop-rule[open] p').textContent(),/matching hex in every resource group/);
    await page.locator('.workshop-rule summary').click();
    const before=await page.evaluate(()=>JSON.stringify(me().g));
    await page.evaluate(()=>{
      lock();toPlace();stop();
      const m=me();m.g={'0,0':{c:1},'1,0':{t:'f',r:1},'0,-1':{t:'w',r:1}};
      G.hold=m.hold=[{t:'s',r:0},{t:'p',r:0}];G.d=1;G.pv=G.sel=null;
      window.previewChimes=0;const old=sfx;sfx=k=>{if(k==='bonus')previewChimes++;old(k)};
      render();
    });
    const base=await page.evaluate(()=>score(me().g));
    await page.locator('[data-k="1,-1"]').click();
    assert.equal(await page.evaluate(()=>window.previewChimes),1);
    assert.equal(await page.evaluate(()=>score(me().g)),base);
    assert.equal(await page.locator('#bd .bonus-particles').count(),2);
    assert.equal(await page.locator('#bd .corner-number text').allTextContents().then(a=>a.filter(s=>s==='×2').length),2);
    await page.locator('[data-a=rot]').click();
    assert.equal(await page.evaluate(()=>G.sel),'1,-1');
    assert.equal(await page.evaluate(()=>window.previewChimes),2);
    assert.equal(await page.evaluate(()=>score(me().g)),base);
    await page.locator('[data-a=conf]').click();
    assert.equal(await page.evaluate(()=>score(me().g)),180);
    assert.equal(await page.evaluate(()=>me().g['1,-1'].t),'s');
    assert.notEqual(await page.evaluate(()=>JSON.stringify(me().g)),before);

    const net=await page.evaluate(()=>{
      stop();G=null;NET={host:1,code:'BIOME',conns:{},db:{ref:()=>({set:()=>Promise.resolve()})}};
      LB=[{n:acc.n,a:acc.a,id:'host'}];
      let packet;
      onHost({peer:'guest',send:p=>packet=p},{t:'hello',protocol:3,n:'Guest',a:'p02',skins:{castle:'ambercoast-legendary-castle',s:'reedfen-rare-s',w:'not-in-catalog'}});
      A.addbot();A.addbot();A.begin();stop();
      const remote=G.P.find(p=>p.pid==='guest');
      remote.g['1,0']={t:'s',r:0};
      const hostView=board(remote,40),hostId=me().pid;bc(0);
      NET={host:0,hc:{send(){}}};onClient(packet);stop();
      const host=G.P.find(p=>p.pid===hostId);
      const clientView=board(host,40);
      NET=null;
      return {skins:remote.skins,remoteKeep:hostView.includes('data-keep="ambercoast-legendary-castle"'),remoteWorkshop:hostView.includes('design-reedfen-rare-s'),myKeepAtPeer:clientView.includes('data-keep="frostmarch-epic-castle"')};
    });
    assert.deepEqual(net,{skins:{s:'reedfen-rare-s',castle:'ambercoast-legendary-castle'},remoteKeep:true,remoteWorkshop:true,myKeepAtPeer:true});

    for(const mode of ['medieval']){
      await page.evaluate(m=>{menu();setInterface(m)},mode);
      const cards=await page.locator('#car>.mcard>b').allTextContents();
      assert.deepEqual(cards,['Conquest','Quick Match','Quests','Practice','Crown Road','Royal Cup','Shop','Particle wheel','Hall of Fame','Create Lobby','Join Lobby']);
      await page.locator('[data-a=carR]').click();await page.waitForFunction(()=>$('#car').scrollLeft>70);
      await page.locator('#car .mcard').first().focus();await page.keyboard.press('ArrowRight');
      assert.equal(await page.evaluate(()=>document.activeElement.textContent.includes('Quick Match')),true);
      await page.evaluate(()=>{MATCH_OPTIONS.quests=false;start();stop();G.P.forEach((p,i)=>{p.h=1;p.bid=7;p.rank=[0,1,2,3];p.sub=1;p.score=i*10});resolve();stop()});
      assert.deepEqual(await page.locator('.results .pd b').allTextContents(),['7','4','2','0']);
      assert.deepEqual(await page.locator('.results .rsh span').allTextContents(),['Ruler','Wanted','Won','Paid']);
      assert.equal(await page.locator('.results .bd').count(),0);
      assert.equal(await page.locator('.realm-board').evaluate(el=>getComputedStyle(el).backgroundImage),'none');
      assert.equal(await page.locator('.realm-preview').evaluate(el=>getComputedStyle(el).backgroundImage),'none');
    }
    await page.evaluate(()=>{menu();setInterface('medieval');start();stop();const m=me();m.g={'0,0':{c:1},'-1,0':{t:'f',r:1},'-1,1':{t:'g',r:1},'0,1':{t:'s',r:0},'1,0':{t:'w',r:1},'1,-1':{t:'w',r:1},'0,-1':{t:'m',r:1}};m.score=score(m.g);G.tiles=[[{t:'s',r:0},{t:'w',r:1}],[{t:'f',r:1},{t:'g',r:1}],[{t:'m',r:1},{t:'p',r:0}],[{t:'d',r:1},{t:'w',r:1}]];render()});
    for(const [w,h] of [[1440,900],[844,390],[667,375]]){
      await page.setViewportSize({width:w,height:h});await page.waitForTimeout(700);
      const widths=await page.locator('.bidw .tl .tf').evaluateAll(a=>a.map(e=>e.firstElementChild.getBoundingClientRect().width));
      assert(Math.min(...widths)>38,'Auction hex width at '+w+': '+widths);
      if(w===667){
        await page.locator('.workshop-rule summary').click();
        assert.equal(await page.locator('.workshop-rule p').evaluate(e=>{const r=e.getBoundingClientRect();return r.width>100&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}),true);
        await page.locator('.workshop-rule summary').click();
      }
      await page.screenshot({path:path.join(output,'workshop-table-'+w+'.png')});
    }
    await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await page.goto(file('tile-gallery.html'));
    for(const id of new Set(catalog.map(x=>x.biome))){
      await page.locator('[data-biome="'+id+'"]').click();
      await page.waitForFunction(()=>[...document.querySelectorAll('.tile img')].length===40 && [...document.querySelectorAll('.tile img')].every(i=>i.complete&&i.naturalWidth===224));
    }
    await page.locator('[data-rarity=legendary][data-slot=castle]').click();
    await page.waitForFunction(()=>[...document.querySelectorAll('dialog img')].every(i=>i.complete&&i.naturalWidth>0));
    assert.equal(await page.locator('dialog').isVisible(),true);
    assert.equal(await page.locator('dialog img').last().evaluate(e=>getComputedStyle(e).clipPath),'none');
    await page.keyboard.press('Escape');
    await page.setViewportSize({width:1330,height:1000});await page.locator('[data-biome=reedfen]').click();await page.waitForTimeout(400);
    await page.screenshot({path:path.join(output,'biome-artbook.png'),fullPage:true});
    assert.deepEqual(errors,[]);
    assert.deepEqual(missing,[]);
    console.log('Passed: 280 distinct textures, 36 decks, shared wildcard groups, quest measurements, preview chimes, paid amounts, ownership, remote skins, illustrated gallery, carousel parity and mobile hex sizes.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
