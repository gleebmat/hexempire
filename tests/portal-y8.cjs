// Y8 package: only the Y8 login and the game's own online service, no outside link; the match clock and the sound rest while the player is elsewhere.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hx-y8-'));
  execFileSync('python',['-c','import sys,zipfile;zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])',path.resolve('output/HexEmpire-y8.zip'),dir]);
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
  const server=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
  const b=await chromium.launch({args:['--mute-audio']});
  try{
    const p=await b.newPage({viewport:{width:1280,height:720},locale:'de-DE'}),bad=[],outside=new Set();
    p.on('pageerror',e=>bad.push(e.message));p.on('request',r=>{const u=new URL(r.url());if(!['localhost'].includes(u.hostname)&&u.protocol.startsWith('http')&&!/^https:..[a-z.]*y8\.com/.test(r.frame().url()))outside.add(u.hostname)});
    await p.addInitScript(()=>{window.focused=true;Document.prototype.hasFocus=()=>window.focused});
    await p.goto('http://localhost:'+server.address().port+'/');await p.waitForSelector('.logo img');
    assert.equal(await p.evaluate(()=>gameLanguage),'de','follows the browser language');
    assert.equal(await p.locator('[data-a=choice]').count(),0,'no sign-in on the title');
    await p.locator('[data-a=play]').click();await p.waitForFunction(()=>!!G);
    await p.evaluate(()=>{A.portalGuest();startBattle(1);G.coach=null;stop();window.ticks=[];const t=tick;tick=l=>{ticks.push(l);return t(l)};timer(20,()=>{})});
    await p.waitForFunction(()=>ticks.length>2);
    await p.evaluate(()=>{window.focused=false;dispatchEvent(new Event('blur'))});await p.waitForFunction(()=>window.hexPaused===true);
    const before=await p.evaluate(()=>ticks.length);await p.waitForTimeout(2300);
    assert.equal(await p.evaluate(()=>ticks.length),before,'the clock stands still');
    assert.equal(await p.evaluate(()=>!musicAudio||musicAudio.paused),true,'the music is silent');
    await p.evaluate(()=>{setMusicMode('menu');sfx('click')});assert.equal(await p.evaluate(()=>musicAudio.paused&&AC.state!=='running'),true,'nothing wakes it');
    await p.evaluate(()=>{window.focused=true;dispatchEvent(new Event('focus'))});await p.waitForFunction(n=>ticks.length>n&&!musicAudio.paused,before);
    await p.evaluate(()=>{stop();G=null;A.credits()});assert.equal(await p.locator('a').count(),0,'credits are plain text');
    assert.match(await p.locator('.credits').innerText(),/incompetech\.com[\s\S]*creativecommons\.org\/licenses\/by\/4\.0/);
    await p.evaluate(()=>menu());assert.deepEqual(await p.locator('.mcard').evaluateAll(l=>l.slice(0,2).map(x=>x.dataset.card)),['qm','cup'],'online and the tournament come first');assert.equal(await p.locator('.mtop .keep-progress').innerText(),'Anmelden');assert.equal(await p.locator('.google-signin,#pw').count(),0);
    await p.evaluate(()=>settingsScreen());assert.equal(await p.locator('a,[data-a=full]:visible,[data-a=linkGoogle]').count(),0);
    assert.deepEqual([...outside].filter(h=>!/^fonts\.(googleapis|gstatic)\.com$|^www\.gstatic\.com$|^cdn\.y8\.com$|\.y8\.com$|^(identitytoolkit|securetoken)\.googleapis\.com$|firebasedatabase\.app$/.test(h)),[],'talks only to Y8 and the online service');assert.deepEqual(bad,[]);
    console.log('Passed Y8 package: guest play, browser language, pause and silence without focus, plain credits, only Y8 and the online service outside.');
  }finally{await b.close();server.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
