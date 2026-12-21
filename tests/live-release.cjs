const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const ready=async()=>{await p.locator('[data-a=play]').waitFor();await p.evaluate(()=>document.fonts.ready);};
 await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});const response=await p.goto('https://hexempire-game.web.app/game.html',{waitUntil:'domcontentloaded',timeout:60000});await ready();assert.equal(response.status(),200);assert.equal(await p.title(),'HexEmpire');
 assert.equal(await p.evaluate(()=>getCfg().projectId),'hexempire-game');
 assert.equal((await p.request.get('https://hexempire-game.web.app/assets/ui/favicon.svg')).status(),200);
 await p.evaluate(()=>{S.set('hx',{n:'Release check',a:'p01'});S.set('hxg',{d:0,guide:{offered:true,tips:{quests:true,shop:true,glory:true}}})});await p.reload({waitUntil:'domcontentloaded'});await ready();await p.locator('[data-a=play]').click();
 for(const [w,h]of [[1440,900],[390,844],[667,375]]){await p.setViewportSize({width:w,height:h});await p.evaluate(()=>questsScreen());await p.waitForTimeout(850);assert.equal(await p.locator('.daily-quest').count(),5);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:`output/HexEmpire-live-quests-${w}.png`});await p.evaluate(()=>feedbackScreen());assert.equal(await p.locator('fieldset').count(),4);assert(await p.getByText('You can reach the developer by email:',{exact:false}).isVisible());await p.screenshot({path:`output/HexEmpire-live-feedback-${w}.png`});}
 await p.setViewportSize({width:800,height:360});await p.evaluate(()=>{acc.n='AlexandertheGreatKing';prGet().d=1234567;A.menu()});await p.waitForTimeout(800);
 assert(await p.locator('.mtop').evaluate(e=>e.getBoundingClientRect().right<=innerWidth));
 assert(await p.locator('.carousel').evaluate(e=>{const r=e.getBoundingClientRect();return [...e.querySelectorAll('.mcard>b')].every(b=>b.getBoundingClientRect().bottom<=r.bottom+2)}));
 await p.screenshot({path:'output/HexEmpire-live-audit-menu.png'});
 await p.setViewportSize({width:360,height:800});await p.evaluate(()=>{MATCH_OPTIONS.quests=false;start();stop();lock();toPlace();stop()});
 await p.waitForTimeout(1500); // Inspect the settled scene, after the phase transition.
 assert((await p.locator('#bd').boundingBox()).width>280);await p.screenshot({path:'output/HexEmpire-live-audit-placement.png'});
 await p.evaluate(()=>{menu();A.auth()});assert.equal(await p.locator('[data-a=google]').count(),1);
 assert.deepEqual(errors,[]);console.log('Live Hosting, new-project config, favicon, four survey questions, quest cards and three real-font layouts passed. No accounts or feedback submitted.');
}finally{await b.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
