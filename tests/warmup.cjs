// The title prepares the battle graphics unseen, cleans up after itself, and idle battle screens do not repaint.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch();try{
  const url=pathToFileURL(path.resolve('index.html')).href,open=async()=>{const p=await b.newPage({viewport:{width:907,height:510}});p.bad=[];p.on('pageerror',e=>p.bad.push(e.message));await p.route('https://**/*',r=>r.abort());await p.goto(url);return p};
  let p=await open();const frame=p.locator('iframe[aria-hidden]');await frame.waitFor({state:'attached'});
  assert.deepEqual(await frame.evaluate(f=>{const s=getComputedStyle(f);return [s.pointerEvents,+s.opacity<.01,f.tabIndex]}),['none',true,-1]);
  await p.waitForFunction(()=>document.querySelector('iframe[aria-hidden]')?.contentDocument.querySelector('#gv'));
  assert.equal(await frame.evaluate(f=>f.contentDocument.documentElement.getAttribute('style')===document.documentElement.getAttribute('style')),true,'same look as the game');
  await frame.waitFor({state:'detached',timeout:20000});assert.equal(await p.evaluate(()=>scr+!!G),'titlefalse');assert.deepEqual(p.bad,[]);await p.close();
  // A player who starts at once is not held up by it.
  p=await open();await p.locator('iframe[aria-hidden]').waitFor({state:'attached'});await p.locator('[data-a=play]').click();assert.equal(await p.locator('iframe[aria-hidden]').count(),0);assert.equal(await p.evaluate(()=>G.phase),'bid');
  // Endless effects in a battle may only change what needs no repaint.
  const endless=()=>p.evaluate(()=>[...new Set(document.getAnimations().filter(a=>a.effect.getTiming().iterations===Infinity&&a.effect.target.closest('#gv')).flatMap(a=>a.effect.getKeyframes().flatMap(Object.keys)))].filter(k=>!/^(offset|computedOffset|easing|composite|opacity|transform)$/.test(k)));
  assert.deepEqual(await endless(),[]);await p.locator('[data-up="1"]').click();await p.locator('[data-a=lock]').click();await p.locator('[data-a=skip]').click();await p.locator('#bd polygon.v').first().waitFor({state:'attached'});assert.deepEqual(await endless(),[]);assert.deepEqual(p.bad,[]);
  console.log('Passed: battle graphics prepared on the title, removed afterwards, and no endless repaint in a battle.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
