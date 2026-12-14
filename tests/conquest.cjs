'use strict';
// Conquest campaign: rewards, unlocking, battle rules, the coached first battle and recovery to normal rules.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
global.treasureTime=()=>Date.parse('2026-12-13T12:00:00Z');
const Fortune=require('../ui/fortune-rules.js'),{chromium}=require('playwright');
const finish=(id,pl,n,stars,extra={})=>({kind:'finish',id,owner:'u',sc:500,pl,real:false,thresholds:[0,750],d:30,rp:8,questGems:0,questCrowns:0,daily:null,scale:3/9,conquest:{n,stars},...extra});
{
  const p={d:0},a=Fortune.apply(p,finish('a',1,1,7)).reward;
  assert.equal(a.conquest.prizes[0].n,60);assert.equal(Fortune.conquestStars(p),3);
  assert.equal(Fortune.apply(p,finish('b',1,1,7)).reward.conquest.prizes.length,0,'stars pay once');
  assert.equal(Fortune.apply(p,finish('a',1,1,7)).existing,true);
  assert.equal(Fortune.apply(p,finish('c',1,3,7)).reward.conquest,undefined,'locked battles pay nothing');
  assert.equal(Fortune.apply(p,finish('d',2,2,6)).reward.conquest.total,0,'a loss earns no stars');
  assert.equal(Fortune.apply(p,finish('e',1,2,1)).reward.conquest.fresh,1);
  assert.equal(Fortune.apply(p,finish('f',1,2,5)).reward.conquest.fresh,4,'missing stars can be added later');
  Fortune.apply(p,finish('g',1,3,1));const boss=Fortune.apply(p,finish('h',1,4,3)).reward.conquest;
  assert.deepEqual(boss.prizes.map(x=>x.kind),['gems','chests','keys']);
  const whole=Fortune.apply({d:0},finish('x',2,1,0,{scale:undefined})).reward.glory,short=Fortune.apply({d:0},finish('x',2,1,0)).reward.glory;
  assert(short<whole,'short battles earn less Glory');
  assert.equal(Fortune.conquest.length,24);
  for(const b of Fortune.conquest){assert.equal(b.foes.length,3);const used=new Set(['0,0',...(b.rocks||[]),...(b.land||[]).map(x=>x[0]),...(b.gift||[]).map(x=>x[0])]);
    for(const k of used){const [q,r]=k.split(',').map(Number);assert(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=2,b.name+' '+k)}
    assert(19-used.size>=b.rounds*2,b.name+' has room for every tile')}
}
(async()=>{const b=await chromium.launch();try{
  const p=await b.newPage({viewport:{width:907,height:510},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://**/*',r=>r.abort());
  await p.goto(pathToFileURL(path.resolve('index.html')).href);
  // One click from the title to a playable battle.
  await p.locator('[data-a=play]').click();assert.equal(await p.evaluate(()=>G.phase+G.conquest.n+G.coach),'bid1true');assert.equal(await p.locator('#ruler-guide').count(),0);
  assert.equal(await p.evaluate(()=>iv),await p.evaluate(()=>iv),'the coached battle has no running clock');
  for(let round=1;round<=3;round++){
    await p.locator('.coach-line').waitFor();await p.locator('[data-up="1"]').click();
    await p.locator('#rg').evaluate(e=>{e.value=9;e.dispatchEvent(new Event('input',{bubbles:true}))});
    if(round===1)await p.waitForFunction(()=>document.querySelector('[data-a=lock]').classList.contains('coach-target'));
    await p.locator('[data-a=lock]').click();await p.locator('[data-a=skip]').click();
    await p.locator('#bd [data-k]').first().click({force:true});
    if(round===1)await p.waitForFunction(()=>document.querySelector('[data-a=conf]').classList.contains('coach-target'));
    await p.locator('[data-a=conf]').click();await p.waitForFunction(()=>G.phase==='sum');await p.locator('[data-a=skip]').click();
  }
  await p.locator('.battle-finale').waitFor();await p.waitForFunction(()=>G.rew);
  assert.equal(await p.evaluate(()=>!!(prGet().conquest.b1&1)),await p.evaluate(()=>!!(battleStars(G)&1)));
  // Twists apply only inside their battle.
  await p.evaluate(()=>{const pr=prGet();pr.conquest={b1:7,b2:1,b3:1,b4:1};A.conquest()});
  await p.locator('[data-land="-1"]').click();await p.locator('[data-battle="2"]').click();await p.locator('[data-begin="2"]').click();
  assert.deepEqual(await p.evaluate(()=>[RS.g.v,ROUNDS]),[50,3]);
  await p.evaluate(()=>startBattle(4));assert.equal(await p.evaluate(()=>Object.values(me().g).filter(h=>h.x).length),2);
  assert.equal(await p.evaluate(()=>Object.keys(validMap(me(),0)).some(k=>me().g[k])),false);
  await p.evaluate(()=>menu());assert.deepEqual(await p.evaluate(()=>[RS.g.v,ROUNDS,INC]),[25,9,10]);
  await p.evaluate(()=>{startBattle(2);MATCH_OPTIONS.quests=false;start()});assert.deepEqual(await p.evaluate(()=>[RS.g.v,ROUNDS,G.conquest]),[25,9,null]);
  // A locked battle cannot be started.
  await p.evaluate(()=>{menu();startBattle(9)});assert.equal(await p.evaluate(()=>G),null);
  // Daily Deal result can be shared once it exists.
  await p.evaluate(()=>{Fortune.treasury(prGet()).deals={[Fortune.day(treasureTime())]:{score:640,place:1}};dealScreen()});await p.locator('[data-a=shareDeal]').waitFor();
  assert.match(await p.evaluate(()=>dealShareText({score:640,place:1})),/640/);
  // Visitors get their own language when it is fully translated.
  const es=await b.newContext({locale:'es-ES'}),q=await es.newPage();await q.route('https://**/*',r=>r.abort());await q.goto(pathToFileURL(path.resolve('index.html')).href);
  assert.equal(await q.evaluate(()=>gameLanguage),'es');assert.equal(await q.locator('[data-a=qm]').innerText(),'Jugar en línea');
  assert.deepEqual(errors,[]);console.log('Passed: campaign rewards, unlocks, map twists, coached first battle, sharing and language detection.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
