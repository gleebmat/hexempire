'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(),p=await b.newPage({reducedMotion:'reduce'}),errors=[];
 try{
  await p.route('https://**/*',r=>r.abort());p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await p.goto(pathToFileURL(path.resolve('index.html')).href);
  await p.evaluate(()=>{S.set('hx',{n:'Isolde',a:'p07'});S.set('hxe','off');S.set('hxm','off');S.set('hxg',{d:10,t:2,guide:{offered:true,tips:{}},treasury:{particles:40}})});
  await p.reload();await p.locator('[data-a=play]').click();await p.locator('[data-a=settings]').click();
  assert.equal(await p.locator('[data-a=mus],[data-a=sfxt]').count(),0);
  await p.locator('[data-a=sound]').click();assert(await p.evaluate(()=>mus&&SFXON&&SOUND_ON));
  await p.locator('[data-a=sback]').click();await p.locator('[data-card=particles]').click();
  const daily=await p.evaluate(()=>{const d=Fortune.day(treasureTime()),s=particleSectors(d);
   return [s.length,s.filter(x=>x.kind==='empty').length,JSON.stringify(s)!==JSON.stringify(particleSectors(d+1))]});
  assert.deepEqual(daily,[8,1,true]);
  const accounting=await p.evaluate(()=>{
   const profile={d:0,t:0},command={kind:'finish',id:'',owner:'test',d:10,rp:1,pl:2,sc:150,questGems:0,thresholds:[0,100]};
   for(let i=0;i<80;i++){
    command.id='particle-test-'+i;
    const earned=Fortune.apply(profile,command).reward.drops.find(x=>x.kind==='particles');
    if(!earned)continue;
    const initial=profile.treasury.particles;Fortune.apply(profile,command);
    if(profile.treasury.particles!==initial||initial!==earned.n)return false;
    profile.treasury.particles=20;
    const spend={kind:'particleSpin',day:Fortune.day(treasureTime()),roll:.7,expected:0};
    if(!Fortune.apply(profile,spend))return false;
    const left=profile.treasury.particles;
    return !Fortune.apply(profile,spend)&&profile.treasury.particles===left&&!Fortune.apply(profile,{...spend,expected:1,day:spend.day-1});
   }
   return false;
  });
  assert(accounting,'Match replay, double spend and daily rollover');
  for(const [w,h] of [[320,568],[390,844],[667,375],[1366,768]]){
   await p.setViewportSize({width:w,height:h});
   for(const screen of ['spin','particles']){
    await p.evaluate(s=>A[s](),screen);
    assert(await p.locator('.fortune-wheel').evaluate(e=>{const r=e.getBoundingClientRect();return Math.abs(r.width-r.height)<1&&r.width>100&&r.width<=innerWidth}));
   }
  }
  await p.screenshot({path:'output/Particle-wheel.png'});
  for(const [kind,balance] of [['cosmetic',30],['cosmetic',25],['empty',15],['keys',5]]){
   await p.evaluate(k=>{const day=Fortune.day(treasureTime());freshRoll=()=>(particleSectors(day).findIndex(x=>x.kind===k)+.5)/8},kind);
   await p.locator('[data-a=spendParticles]').click();await p.locator('#treasure-dialog').waitFor();
   assert.equal(await p.evaluate(()=>prGet().treasury.particles),balance);
   await p.keyboard.press('Escape');
  }
  assert(await p.locator('[data-a=spendParticles]').isDisabled());
  await p.reload();await p.locator('[data-a=play]').click();await p.locator('.royal-wallet').click();assert.equal(await p.locator('.particle-entry .particle-mark b').textContent(),'5');
  assert.deepEqual(errors,[]);
  console.log('Passed master audio migration, both wheel circles at four sizes, daily pool, award, duplicate, empty, key, saved balance and insufficient particles.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
