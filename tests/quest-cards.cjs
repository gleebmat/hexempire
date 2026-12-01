const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());
 await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await page.goto(pathToFileURL(path.resolve('index.html')).href);await page.evaluate(()=>{S.set('hx',{n:'Card tester',a:'p01'});S.set('hxg',{d:1000,guide:{offered:true,tips:{quests:true,shop:true,glory:true}}})});await page.reload();await page.locator('[data-a=play]').click();
 const logic=await page.evaluate(()=>{
  const grid={'0,0':{t:'s'},'1,0':{t:'f',r:1},'-1,0':{t:'f',r:1},'0,1':{t:'g',r:1},'1,-1':{t:'w',r:1},'-1,1':{t:'s'}};
  const result=type=>measureCommission({type,resource:'f'}, {g:grid});
  for(const lang of Object.keys(gameLanguages)){useLanguage(lang);for(const q of QUEST_POOL){if(!gameText(q.name)||!gameText(q.description))throw Error('Empty translation')}}useLanguage('en');
  return {count:QUEST_POOL.length,unique:new Set(QUEST_POOL.map(q=>q.id)).size,min:Math.min(...QUEST_POOL.map(q=>q.crowns)),max:Math.max(...QUEST_POOL.map(q=>q.crowns)),retired:QUEST_POOL.some(q=>['score','border','resources'].includes(q.type)),trades:result('workshopTrades'),chain:result('workshopChain'),forge:result('forgeGroup'),noResource:measureCommission({type:'forgeGroup',resource:'f'},{g:{'0,0':{t:'s'},'1,0':{t:'s'}}})};
 });assert.deepEqual(logic,{count:50,unique:50,min:100,max:220,retired:false,trades:3,chain:2,forge:4,noResource:0});
 for(const [w,h] of [[1440,900],[390,844],[320,568],[667,375]]){
  await page.setViewportSize({width:w,height:h});
  for(const mode of ['hall','selection']){
   await page.evaluate(mode=>{NET=null;menu();if(mode==='hall')questsScreen();else{MATCH_OPTIONS.quests=true;start();stop()}},mode);await page.waitForTimeout(850);await page.waitForFunction(()=>!document.getAnimations().some(a=>a.playState==='running'&&a.effect?.target?.closest?.('.daily-quest,.quest-option')));
   assert.equal(await page.locator('.daily-quest,.quest-option').count(),5);
   const issues=await page.evaluate(()=>{
    const heights=[...document.querySelectorAll('.daily-quest,.quest-option')].map(e=>e.getBoundingClientRect().height);
    const out=Math.max(...heights)-Math.min(...heights)>1?['Unequal card heights']:[],panel=document.querySelector('.daily-quests,.quest-selection'),r=panel.getBoundingClientRect();
    if(r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push('Panel outside viewport');
    for(const card of panel.querySelectorAll('.daily-quest,.quest-option')){const b=card.getBoundingClientRect();for(const e of card.querySelectorAll('h2,p,.quest-rewards,.quest-diagram')){const a=e.getBoundingClientRect();if(a.left<b.left-1||a.right>b.right+1||a.top<b.top-1||a.bottom>b.bottom+1)out.push('Clipped '+e.className)}}
    return out;
   });assert.deepEqual(issues,[],mode+' '+w);
   await page.screenshot({path:path.resolve('output',`quest-cards-${mode}-${w}.png`)});
   await page.locator('.daily-quest,.quest-option').last().scrollIntoViewIfNeeded();
   if(mode==='selection'){await page.locator('[data-pick-quest]').last().click();await page.locator('[data-a=confirmquest]').click();await page.evaluate(()=>stop());assert.equal(await page.evaluate(()=>G.phase),'bid')}
  }
 }
 assert.deepEqual(errors,[]);console.log('Passed 50 quests, workshop combinations, all language fallbacks, card containment and selection at four viewport sizes.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
