/* The match header must not overlap at any portrait frame width, including the ~608px frame a 1080p desktop gives the portrait shell. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const browser=await chromium.launch();try{
 const sizes=[[360,740],[390,844],[600,1000],[608,1080],[640,1000],[680,1000],[760,1000],[810,1440],[1024,768],[1440,900],[667,375]];
 for(const [w,h] of sizes){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());
  await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true;localStorage.setItem('hx',JSON.stringify({n:'Header tester',a:'p01'}));localStorage.setItem('hxg',JSON.stringify({d:100,guide:{offered:true,tips:{quests:true,shop:true,glory:true}}}))});
  await page.goto(pathToFileURL(path.resolve('index.html')).href);await page.locator('[data-a=play]').click();
  await page.evaluate(()=>{start();stop()});await page.waitForTimeout(300);
  const overlaps=await page.evaluate(()=>{
   const hd=document.querySelector('#gv>.hd'),out=[];
   const leaves=[...hd.querySelectorAll('*')].filter(e=>{if(e.closest('svg')&&e.tagName!=='svg')return false;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'&&(e.tagName==='svg'||e.tagName==='IMG'||!e.children.length)});
   for(let i=0;i<leaves.length;i++)for(let j=i+1;j<leaves.length;j++){const a=leaves[i].getBoundingClientRect(),b=leaves[j].getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>3&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3)out.push(leaves[i].tagName+'/'+leaves[j].tagName)}
   const r=hd.getBoundingClientRect();if(r.left<0||r.right>innerWidth+1)out.push('Header outside viewport');
   return out;
  });
  assert.deepEqual(overlaps,[],'Header overlap at '+w+'x'+h);assert.deepEqual(errors,[]);
  await ctx.close();
 }
 console.log('Passed match-header layout at '+sizes.length+' viewport sizes.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
