// CrazyGames package: progress goes through the portal's Data module, with and without the portal kit.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const kit=`(()=>{const listeners={},store=()=>JSON.parse(localStorage.getItem('portal-'+(localStorage.getItem('who')||'guest'))||'{}');
window.CrazyGames={SDK:{environment:'crazygames',init:()=>new Promise(r=>setTimeout(r,150)),
 game:{settings:{muteAudio:location.search.includes('mute')},addSettingsChangeListener:f=>listeners.settings=f,loadingStart(){},loadingStop(){window.portalLoaded=true},gameplayStart(){},gameplayStop(){},happytime(){}},
 user:{getUser:async()=>localStorage.getItem('who')?{username:localStorage.getItem('who')}:null,addAuthListener:f=>listeners.auth=f,systemInfo:{locale:'en-US'}},
 data:{getItem:k=>store()[k]??null,setItem(k,v){const s=store();s[k]=v;localStorage.setItem('portal-'+(localStorage.getItem('who')||'guest'),JSON.stringify(s))}}}};window.kitListeners=listeners})()`;
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hx-portal-'));
  execFileSync('python',['-c','import sys,zipfile;zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])',path.resolve('output/HexEmpire-crazygames-basic.zip'),dir]);
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
  const server=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
  const base='http://localhost:'+server.address().port+'/',b=await chromium.launch({args:['--mute-audio']});
  async function open(context,withKit,query=''){
    const p=await context.newPage();p.bad=[];p.on('pageerror',e=>p.bad.push(e.message));
    await p.route('https://**/*',r=>withKit&&r.request().url().includes('crazygames-sdk')?r.fulfill({contentType:'text/javascript',body:kit}):r.abort());
    await p.goto(base+query);await p.waitForFunction(()=>!document.querySelector('#portal-splash')&&document.querySelector('.logo img'));return p;
  }
  try{
    let c=await b.newContext(),p=await open(c,true);
    await p.evaluate(()=>{S.set('hx-probe',{gold:7})});
    assert.equal(await p.evaluate(()=>localStorage.getItem('hx-probe')),null,'nothing may be saved outside the portal');
    assert.deepEqual(await p.evaluate(()=>Object.keys(HexStore).includes('hx-probe')),true);
    await p.reload();await p.waitForFunction(()=>!document.querySelector('#portal-splash')&&document.querySelector('.logo img'));
    assert.deepEqual(await p.evaluate(()=>S.get('hx-probe')),{gold:7},'progress survives a reload');
    // The portal's mute switch wins over the in-game button.
    await p.waitForFunction(()=>kitListeners.settings);await p.evaluate(()=>{SOUND_ON=true;kitListeners.settings({muteAudio:true});A.sound()});assert.equal(await p.evaluate(()=>SOUND_ON),false);
    await p.evaluate(()=>kitListeners.settings({muteAudio:false}));assert.equal(await p.evaluate(()=>SOUND_ON),true);
    // Signing in loads the account's own progress and leaves the guest's untouched.
    await p.evaluate(()=>{localStorage.setItem('who','Ruler');localStorage.setItem('portal-Ruler',JSON.stringify({hexempire:JSON.stringify({'hx-probe':'{"gold":99}'})}))});
    await Promise.all([p.waitForNavigation(),p.evaluate(()=>{kitListeners.auth({username:'Ruler'})})]);
    await p.waitForFunction(()=>!document.querySelector('#portal-splash')&&document.querySelector('.logo img'));
    assert.deepEqual(await p.evaluate(()=>S.get('hx-probe')),{gold:99});assert.deepEqual(p.bad,[]);await c.close();
    c=await b.newContext();p=await open(c,true,'?mute');await p.waitForFunction(()=>kitListeners.settings);assert.equal(await p.evaluate(()=>SOUND_ON),false,'starts muted');await c.close();
    c=await b.newContext();p=await open(c,false);await p.evaluate(()=>S.set('hx-probe',5));assert.equal(await p.evaluate(()=>localStorage.getItem('hx-probe')),'5','without the kit the browser keeps it');assert.deepEqual(p.bad,[]);
    console.log('Passed CrazyGames saves: Data module, reload, account change, portal mute and play without the kit.');
  }finally{await b.close();server.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
