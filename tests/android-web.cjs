const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width:360,height:800},deviceScaleFactor:3,isMobile:true,hasTouch:true,reducedMotion:'reduce',userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('https://**/*',r=>r.abort());await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await p.goto(pathToFileURL(path.resolve('index.html')).href);
 await p.locator('[data-a=choice]').tap();await p.locator('[data-a=guest]').tap();await p.locator('#nm').fill('Touch Ruler');await p.locator('[data-a=save]').tap();
 await p.locator('[data-guide-next]').tap();await p.locator('[data-guide-next]').tap();await p.locator('[data-dn="0"]').tap();await p.locator('[data-a=lock]').tap();await p.locator('[data-guide-next]').tap();await p.locator('[data-a=skip]').tap();await p.locator('[data-guide-next]').tap();
 assert((await p.locator('#bd').boundingBox()).width>280,'Portrait board must be playable');
 await p.locator('[data-k]').first().tap();await p.locator('[data-a=conf]').tap();await p.waitForFunction(()=>G.phase==='sum');await p.locator('[data-guide-next]').tap();await p.locator('[data-a=skip]').tap();
 for(let i=0;i<5;i++)await p.locator('[data-guide-next]').tap();assert.equal(await p.evaluate(()=>scr),'cards');
 for(const lang of ['en','de','ar'])for(const [width,height]of [[360,800],[800,360]]){
  await p.setViewportSize({width,height});await p.evaluate(lang=>{useLanguage(lang);A.menu()},lang);
  for(const action of ['settings','feedback','quests','shop','inventory','particles','glory','hof']){
   await p.evaluate(a=>A[a](),action);await p.waitForTimeout(150);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),lang+' '+action+' page width');await p.evaluate(()=>navigateBack());
  }
 }
 await p.setViewportSize({width:360,height:800});await p.evaluate(()=>{useLanguage('en');A.menu();window.storageBefore=JSON.stringify(prGet());dispatchEvent(new StorageEvent('storage',{key:'hxg',newValue:'{broken'}));dispatchEvent(new StorageEvent('storage',{key:'hxg',newValue:'null'}));});assert(await p.evaluate(()=>JSON.stringify(prGet())===storageBefore));
 assert.deepEqual(errors,[]);console.log('Android browser emulation: touch-only tutorial, portrait board, 48 translated menu/layout combinations and damaged storage events passed.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
