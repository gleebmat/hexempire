'use strict';
// A guest who creates an account keeps the campaign; signing in to an existing account never changes it.
const assert=require('node:assert'),{chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const browser=await chromium.launch();try{
  const run=async({existing,refuse})=>{
    const page=await (await browser.newContext({viewport:{width:1280,height:720}})).newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**/*',r=>r.abort());await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    await page.evaluate(()=>{S.set('hx',{n:'Guest',a:'p04'});S.set('hxg',{d:777,rp:120,t:0,conquest:{b1:7,b2:3}})});await page.reload();
    const result=await page.evaluate(async({existing,refuse})=>{
      let stored=existing,writes=0,changed=u=>heard.forEach(f=>f(u));const heard=[];
      const ref=()=>({transaction:f=>{writes++;const next=f(stored);if(refuse&&next.pr.d===777)return Promise.reject({code:'PERMISSION_DENIED'});stored=JSON.parse(JSON.stringify(next));return Promise.resolve({snapshot:{val:()=>stored}})},on(){},once:()=>Promise.resolve({val:()=>null}),off(){}});
      FB={auth:{onAuthStateChanged:f=>{heard.push(f)}},db:{ref}};REG={n:'Newcomer',a:'p02'};hookAuth();changed({uid:'u1'});
      await new Promise(r=>setTimeout(r,300));return {stored,writes,local:S.get('hxg'),gems:acc.pr.d,uid:acc.uid,stars:Fortune.conquestStars(acc.pr)};
    },{existing,refuse});
    await page.close();assert.deepStrictEqual(errors,[]);return result;
  };
  const fresh=await run({existing:null});
  assert.equal(fresh.gems,777);assert.equal(fresh.stars,5);assert.equal(fresh.stored.n,'Newcomer');assert.equal(fresh.local,null);
  const old=await run({existing:{n:'Veteran',a:'p01',st:{p:4,w:2,b:9},pr:{d:50,rp:10,t:0,o:{}}}});
  assert.equal(old.gems,50);assert.equal(old.stars,0);assert.equal(old.stored.n,'Veteran');assert.equal(old.local.d,777);
  const refused=await run({existing:null,refuse:true});
  assert.equal(refused.gems,0);assert.equal(refused.uid,'u1');assert.equal(refused.local.d,777);
  console.log('Passed: new accounts keep guest progress once, existing accounts stay untouched, refusal falls back to a new profile.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
