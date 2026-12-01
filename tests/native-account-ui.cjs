const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage();await p.route('https://**/*',r=>r.abort());
 await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true;window.Capacitor={isNativePlatform:()=>true,Plugins:{App:{addListener:()=>{}}}}});
 await p.goto(pathToFileURL(path.resolve('index.html')).href);
 await p.evaluate(()=>{AUTHM='in';authScreen()});assert.equal(await p.locator('[data-a=google]').count(),0);
 await p.evaluate(()=>{acc={uid:'native-test',n:'Ruler',a:'p01',pr:PR0()};FB={auth:{currentUser:{uid:acc.uid,providerData:[]}}};settingsScreen()});
 assert.equal(await p.locator('[data-a=linkGoogle]').count(),0);
 assert.equal(await p.locator('.account-delete-link').count(),1);
 console.log('Native account screens retain email/deletion access and hide unsupported Google WebView flows.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
