// A brand-new ruler's "Play online" starts the guided warm-up once; it can be skipped and leads into the queue.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({args:['--mute-audio']});try{
  const p=await b.newPage({viewport:{width:1280,height:720}}),bad=[];p.on('pageerror',e=>bad.push(e.message));
  await p.route('https://**/*',r=>r.abort());await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});
  await p.goto(pathToFileURL(path.resolve('index.html')).href);await p.locator('[data-a=qm]').click();
  await p.locator('.coach-line .warmup-skip').waitFor();
  assert.equal(await p.evaluate(()=>G.warmup&&G.conquest.n===1&&G.coach),true);
  assert.match(await p.locator('.coach-line').innerText(),/Goal: the most crowns/);
  assert.equal(await p.evaluate(()=>localStorage.getItem('hxwarm')),'true');
  assert.deepEqual(await p.evaluate(()=>[$('#gv').classList.contains('first-round'),getComputedStyle(document.querySelector('.goal-tracker')).display]),[true,'none'],'round one hides the star goals');
  assert.deepEqual(await p.evaluate(()=>{const off={...TM};NET={};const quick={...TM};NET.cup={};const cup={...TM};NET=null;return [off.bid,quick.bid,quick.place,cup.bid]}),[30,20,20,30],'online quick matches use shorter turns, the Cup keeps its own');
  await p.evaluate(()=>{for(let k=0;k<30&&G.phase!=='end';k++){if(G.phase==='bid'){G.bidv=5;lock()}else if(G.phase==='res')toPlace();else if(G.phase==='place'){const m=me(),x=best(m,G.hold,0);if(x.m){put(m,G.hold,...x.m);m.placed=G.hold}m.done=1;fin()}else if(G.phase==='sum')afterSum();stop()}render()});
  await p.locator('footer button.pri[data-a=qm]').waitFor();
  assert.equal(await p.evaluate(()=>newRuler()),false,'the warm-up is offered only once');
  assert.deepEqual(bad,[]);console.log('Passed: the first "Play online" is a skippable guided warm-up with the goal, ending in "Find rivals online", shown once; calmer first round and shorter online turns.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
