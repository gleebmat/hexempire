'use strict';
// One tap leads a newcomer into an online match, a real account keeps the progress, and CrazyGames
// and Y8 players use the account of their site. Only Firebase and the portal kits are substituted.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const login=require('../server/functions/portal-login.cjs');

/* A small Firebase: the database lives in this test process, so every page sees the same one. */
const data={};
const at=p=>p.split('/').filter(Boolean).reduce((o,k)=>o?.[k],data)??null;
const put=(p,v)=>{const parts=p.split('/').filter(Boolean),key=parts.pop();let o=data;for(const k of parts)o=o[k]||=(v==null?{}:{});if(v==null)delete o[key];else o[key]=JSON.parse(JSON.stringify(v).replace('{".sv":"timestamp"}',String(Date.now())))};
function fakeFirebase(){
  const callers=[],seen=new Map();let user=JSON.parse(sessionStorage.getItem('fake-user')||'null'),ready=false;
  const full=u=>u&&{...u,getIdToken:async()=>'id-'+u.uid,sendEmailVerification:async()=>{},
    linkWithCredential:async c=>{u.isAnonymous=false;u.providerData=[{providerId:'password'}];user=full(u);keep();return {user}}};
  const keep=()=>sessionStorage.setItem('fake-user',JSON.stringify(user));
  const tell=()=>callers.slice().forEach(f=>f(user));
  const become=u=>{user=full(u);keep();setTimeout(tell,20);return {user}};
  user=full(user);setTimeout(()=>{ready=true;tell()},60);
  const auth={get currentUser(){return ready?user:null},
    onAuthStateChanged(f){callers.push(f);if(ready)setTimeout(()=>callers.includes(f)&&f(user),0);return ()=>callers.splice(callers.indexOf(f),1)},
    signInAnonymously:async()=>{window.calls.push('guest');return become({uid:'guest-'+Math.random().toString(36).slice(2,8),isAnonymous:true,providerData:[]})},
    signInWithCustomToken:async t=>{window.calls.push('custom');return become({uid:t.replace('custom-',''),isAnonymous:false,providerData:[]})},
    signInWithEmailAndPassword:async()=>{throw {code:'auth/user-not-found'}},
    createUserWithEmailAndPassword:async()=>{window.calls.push('create');return become({uid:'new',isAnonymous:false,providerData:[]})},
    signOut:async()=>{window.calls.push('out');user=null;sessionStorage.removeItem('fake-user');setTimeout(tell,10)}};
  window.calls=[];
  const snap=v=>({val:()=>v,exists:()=>v!=null,child:k=>snap(v?.[k]??null),forEach:f=>Object.entries(v||{}).forEach(([key,x])=>f({...snap(x),key}))});
  const ref=(p='')=>({child:k=>ref(p+'/'+k),set:v=>dbPut(p,v),remove:()=>dbPut(p,null),update:async o=>{for(const k in o)await dbPut(p+'/'+k,o[k])},
    once:async()=>snap(p==='.info/serverTimeOffset'?0:await dbGet(p)),orderByChild(){return this},limitToLast(){return this},
    transaction:async f=>{const old=await dbGet(p),next=f(old);if(next===undefined)return {committed:false,snapshot:snap(old)};await dbPut(p,next);return {committed:true,snapshot:snap(next)}},
    on(_,f){let last;const look=async()=>{const v=await dbGet(p),text=JSON.stringify(v);if(text!==last){last=text;f(snap(v))}};seen.set(f,setInterval(look,120));look();return f},
    off(_,f){clearInterval(seen.get(f))},onDisconnect:()=>({remove:async()=>{},cancel:async()=>{}})});
  const A=()=>auth,D=()=>({ref});A.EmailAuthProvider={credential:(e,p)=>({e,p})};D.ServerValue={TIMESTAMP:{'.sv':'timestamp'}};
  window.firebase={apps:[],initializeApp(){this.apps.push(1)},auth:A,database:D};
}
/* The real server function on the same database; only the identity checks are substituted. */
const ref=(p='')=>({child:k=>ref(p+'/'+k),get:async()=>({val:()=>JSON.parse(JSON.stringify(at(p))),exists:()=>at(p)!=null}),set:async v=>put(p,v),update:async o=>{for(const k in o)put(k,o[k])},
  transaction:async f=>{const v=f(at(p));if(v===undefined)return {committed:false};put(p,v);return {committed:true}}});
const fail=(code,message)=>{throw Object.assign(Error(message),{code})};
const portal=login({db:{ref},auth:{createCustomToken:async uid=>'custom-'+uid},fail,check:{
  crazygames:async t=>{if(t!=='crazy-token')throw Error();return {uid:'cg-77',name:'KnightOfCrazy'}},
  y8:async t=>{if(t!=='y8-token')throw Error();return {uid:'y8-55',name:'LadyOfY8'}}}});
const crazyKit=`(()=>{let who=localStorage.getItem('who');const hear=[],bag=()=>JSON.parse(localStorage.getItem('bag-'+(who||'guest'))||'{}');
window.CrazyGames={SDK:{environment:'crazygames',init:async()=>{},game:{settings:{},isInstantMultiplayer:localStorage.getItem('instant')==='1',inviteParams:localStorage.getItem('invite')?{room:localStorage.getItem('invite')}:null,inviteLink:o=>'https://www.crazygames.com/game/hexempire?room='+o.room,updateRoom:r=>{window.shared=r},leftRoom(){window.shared=null},addJoinRoomListener(f){window.friendJoins=f},addSettingsChangeListener(){},loadingStart(){},loadingStop(){},gameplayStart(){},gameplayStop(){}},ad:{},
user:{isUserAccountAvailable:true,systemInfo:{locale:'en-US'},getUser:async()=>who?{username:who,__dangerousUserId:'77'}:null,getUserToken:async o=>{if(o.signingKeyType!=='IN_GAME_AUTH')throw 1;return 'crazy-token'},addAuthListener:f=>hear.push(f),
showAuthPrompt:async()=>{localStorage.setItem('who','KnightOfCrazy');hear.forEach(f=>f({username:'KnightOfCrazy'}))}},
data:{getItem:k=>bag()[k]??null,setItem(k,v){const b=bag();b[k]=v;localStorage.setItem('bag-'+(who||'guest'),JSON.stringify(b))}}}}})()`;
const y8Kit=`(()=>{let user=sessionStorage.getItem('y8')?{pid:55,nickname:'LadyOfY8'}:null,cb;const kit={init:o=>{window.y8App=o.appId;setTimeout(()=>cb(user),30)},onAuth:f=>cb=f,getUser:()=>user,getAccessToken:()=>user?'y8-token':null,
login(){sessionStorage.setItem('y8',1);user={pid:55,nickname:'LadyOfY8'};setTimeout(()=>cb(user),50)}};window.y8={sdk:()=>kit,emitReadyEvent(){dispatchEvent(new Event('y8sdk.ready'))}}})()`;

(async()=>{
  // The server takes only its own sites and tokens of sane size, and never trusts a refused one.
  await assert.rejects(portal({data:{provider:'steam',token:'x'}}),{code:'invalid-argument'});
  await assert.rejects(portal({data:{provider:'constructor',token:'x'}}),{code:'invalid-argument'});
  await assert.rejects(portal({data:{provider:'y8',token:''}}),{code:'invalid-argument'});
  await assert.rejects(portal({data:{provider:'y8',token:'forged'}}),{code:'unauthenticated'});

  const servers=[],b=await chromium.launch({args:['--mute-audio']});
  const serve=dir=>{const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
    const s=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);servers.push(s);return 'http://localhost:'+s.address().port+'/'};
  const temp=[],unpack=name=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hx-online-'));temp.push(dir);execFileSync('python',['-c','import sys,zipfile;zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])',path.resolve('output/HexEmpire-'+name+'.zip'),dir]);return serve(dir)};
  const bad=[];
  // The tour that newcomers are offered in the menu is declined.
  const declineTour=async p=>{await p.locator('#ruler-guide').waitFor();await p.keyboard.press('Escape');
    // CrazyGames keeps Escape for its own fullscreen, so the window stays until its button is used.
    if(await p.evaluate(()=>window.HEXDOMINO_PORTAL?.provider==='crazygames')){assert.equal(await p.locator('#ruler-guide').count(),1);await p.locator('[data-guide-skip]').click()}
    await p.locator('#ruler-guide').waitFor({state:'detached'})};
  async function visit(base,{size={width:1280,height:720}}={}){
    const c=await b.newContext({viewport:size,locale:'en-US',reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad.push(e.message));
    await p.exposeFunction('dbGet',at);await p.exposeFunction('dbPut',(k,v)=>{put(k,v)});
    await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true;if(!window.HEX_TEST_NEW_RULER)localStorage.setItem('hxwarm','true')});await p.addInitScript(fakeFirebase);
    await p.route('https://**/*',async r=>{const u=r.request().url();
      if(u.includes('crazygames-sdk'))return r.fulfill({contentType:'text/javascript',body:crazyKit});
      if(u.includes('cdn.y8.com'))return r.fulfill({contentType:'text/javascript',body:y8Kit});
      if(u.endsWith('/portalLogin')){const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:cors});
        const id=(await r.request().allHeaders()).authorization?.replace('Bearer id-','');
        try{return r.fulfill({headers:cors,json:{result:await portal({data:r.request().postDataJSON().data,auth:id&&{uid:id,token:{firebase:{sign_in_provider:'anonymous'}}}})}})}catch(e){return r.fulfill({status:401,headers:cors,json:{error:{message:e.message}}})}}
      return r.abort()});
    await p.goto(base);await p.locator('[data-a=qm]').waitFor();return p;
  }
  try{
    const own=serve(path.resolve('.'));
    // Two newcomers on the website: one tap each, then they sit at the same table.
    const one=await visit(own),two=await visit(own,{size:{width:390,height:844}});
    for(const p of [one,two]){assert.deepEqual(await p.locator('#title button').evaluateAll(l=>l.map(x=>x.dataset.a)),['qm','cup','play','choice','settings']);await p.evaluate(()=>{QT.fill=1500})}
    await one.locator('[data-a=qm]').click();await one.locator('#qs').waitFor();await two.locator('[data-a=qm]').click();
    for(const p of [one,two]){await p.waitForFunction(()=>G?.phase==='bid',null,{timeout:30000});assert.deepEqual(await p.evaluate(()=>calls),['guest'])}
    assert.equal(await one.evaluate(()=>G.P.filter(x=>x.h||x.pid&&!x.bot).length),2);assert.equal(await one.evaluate(()=>G.matchId),await two.evaluate(()=>G.matchId));
    const names=await one.evaluate(()=>G.P.filter(x=>x.h||x.pid&&!x.bot).map(x=>x.n));for(const name of names)assert.match(name,/^Ruler \d{3}$/);
    await two.close();
    // The guest turns into a lasting account with the same player ID and the same treasure.
    await one.evaluate(()=>{NET=null;G=null;stop();acc.pr.d=321;menu()});const uid=await one.evaluate(()=>acc.uid);put('users/'+uid+'/pr/d',321);
    await declineTour(one);assert.equal(await one.locator('.mtop [data-a=lo]').count(),0,'a guest cannot sign out and lose everything');
    await one.locator('.keep-progress').click();await one.locator('.keep-note').waitFor();
    await one.locator('#newname').fill('Aldric');await one.locator('#un').fill('someone@example.org');await one.locator('#pw').fill('long-enough');await one.locator('[data-a=doauth]').click();
    await one.waitForFunction(()=>acc.n==='Aldric'&&scr==='cards');assert.deepEqual(await one.evaluate(()=>[acc.uid,calls.includes('create'),guestAccount()]),[uid,false,false]);
    assert.equal(at('users/'+uid+'/n'),'Aldric');assert.equal(at('users/'+uid+'/pr/d'),321);await one.evaluate(()=>closeTreasure());assert.equal(await one.locator('.mtop [data-a=lo]').count(),1);
    await one.reload();await one.waitForFunction(()=>scr==='title'&&acc?.n==='Aldric');await one.close();

    // Friends: one link brings a friend to the private table, and the group plays on together.
    const host=await visit(own);await host.evaluate(()=>{navigator.clipboard.writeText=async x=>{window.copied=x};A.createroom()});await host.locator('[data-a=invite]').click();
    await host.waitForFunction(()=>window.copied);const link=await host.evaluate(()=>copied),code=await host.evaluate(()=>NET.code);assert.equal(link,'https://hexempire-game.web.app/?room='+code);assert.equal(await host.locator('[data-a=invite]').innerText(),'Link copied');
    await host.screenshot({path:'output/online/lobby.png'});
    const friend=await visit(own,{size:{width:390,height:844}});await friend.goto(own+'?room='+code);await friend.waitForFunction(()=>scr==='lobby');await friend.screenshot({path:'output/online/lobby-phone.png'});
    await host.waitForFunction(()=>LB.length===2);await host.locator('[data-a=begin]').click();
    const both=async f=>{for(const p of [host,friend])await p.waitForFunction(f,null,{timeout:15000})};
    await both(()=>G?.phase==='bid');const first=await host.evaluate(()=>G.matchId);
    await host.evaluate(()=>{stop();G.phase='end';G.round=9;render();bc(0)});await both(()=>G?.phase==='end');
    await friend.locator('[data-a=again]').click();await friend.waitForFunction(()=>scr==='lobby');await host.evaluate(()=>bc(0));await friend.waitForTimeout(400);assert.equal(await friend.evaluate(()=>scr),'lobby','the finished match does not come back');
    await host.locator('[data-a=again]').click();await host.waitForFunction(()=>scr==='lobby');assert.equal(await host.evaluate(()=>LB.length),2,'bots leave, friends stay');
    await host.locator('[data-a=begin]').click();await both(()=>G?.phase==='bid');assert.notEqual(await friend.evaluate(()=>G.matchId),first);
    await host.evaluate(()=>A.leave());await friend.waitForFunction(()=>scr==='err');await friend.close();

    // CrazyGames friends: the site learns about the table, and its invitations lead straight to it.
    const party=unpack('crazygames-basic'),leader=await visit(party);await leader.evaluate(()=>A.createroom());await leader.waitForFunction(()=>window.shared);
    const table=await leader.evaluate(()=>shared);assert.deepEqual(table,{roomId:table.roomId,isJoinable:true,inviteParams:{room:table.roomId}});
    const guest2=await visit(party);await guest2.evaluate(c=>friendJoins({room:c}),table.roomId);await guest2.waitForFunction(()=>scr==='lobby');
    const guest3=await visit(party);await guest3.evaluate(c=>localStorage.setItem('invite',c),table.roomId);await guest3.reload();await guest3.waitForFunction(()=>typeof scr!=='undefined'&&scr==='lobby',null,{timeout:15000});
    await leader.waitForFunction(()=>LB.length===3);await leader.locator('[data-a=begin]').click();await leader.waitForFunction(()=>shared.isJoinable===false);
    await leader.evaluate(()=>A.leave());await leader.waitForFunction(()=>shared===null);for(const p of [host,leader,guest2,guest3])await p.close();

    // CrazyGames: a guest plays online at once; signing in on the site brings the progress along.
    const crazy=await visit(unpack('crazygames-basic'),{size:{width:800,height:450}});
    assert.equal(await crazy.locator('[data-a=choice],.google-signin').count(),0,'no outside sign-in');
    await crazy.evaluate(()=>S.set('hxwarm',true));await crazy.locator('[data-a=qm]').click();await crazy.locator('#qs').waitFor();await crazy.locator('[data-a=qcancel]').click();await declineTour(crazy);
    const guest=await crazy.evaluate(()=>acc.uid);put('users/'+guest+'/pr/d',555);
    await Promise.all([crazy.waitForNavigation(),crazy.locator('.keep-progress').click()]);
    await crazy.waitForFunction(()=>window.acc!==0&&typeof acc!=='undefined'&&acc?.uid==='cg-77'&&scr==='title');
    assert.deepEqual([at('users/cg-77/n'),at('users/cg-77/pr/d'),at('users/'+guest)],['KnightOfCrazy',555,null]);
    await crazy.locator('[data-a=play]').click();assert.equal(await crazy.locator('.mtop .pn2').innerText(),'KnightOfCrazy');assert.equal(await crazy.locator('.mtop [data-a=keep],.mtop [data-a=lo]').count(),0);
    await crazy.reload();await crazy.waitForFunction(()=>typeof acc!=='undefined'&&acc?.uid==='cg-77'&&scr==='title');assert.deepEqual(await crazy.evaluate(()=>calls),[],'the next visit needs no new sign-in');
    // The leader of a CrazyGames party gets a private table at once, also with a lasting account.
    await crazy.evaluate(()=>localStorage.setItem('instant','1'));await crazy.reload();await crazy.waitForFunction(()=>typeof scr!=='undefined'&&scr==='lobby'&&!!NET?.host,null,{timeout:15000}).catch(async e=>{console.log(await crazy.evaluate(()=>[scr,!!pendingRoom,acc?.uid,typeof AUTHCB]));throw e});assert.equal(await crazy.evaluate(()=>acc.uid),'cg-77');await crazy.evaluate(()=>localStorage.removeItem('instant'));
    await crazy.evaluate(()=>localStorage.removeItem('who'));await crazy.reload();await crazy.waitForFunction(()=>typeof scr!=='undefined'&&scr==='title');assert.equal(await crazy.evaluate(()=>acc?.uid||null),null,'signed out on the site means signed out here');await crazy.close();

    // Y8: guest play first, then the Y8 button; whoever is signed in on Y8 is recognised at the start.
    const y8=await visit(unpack('y8'));assert.equal(await y8.evaluate(()=>y8App),'6b1f1e5ad2338c4cb7d63d3a');
    await y8.evaluate(()=>S.set('hxwarm',true));await y8.locator('[data-a=qm]').click();await y8.locator('#qs').waitFor();await y8.locator('[data-a=qcancel]').click();await declineTour(y8);
    await y8.locator('.keep-progress').click();await y8.waitForFunction(()=>acc?.uid==='y8-55'&&scr==='cards');assert.equal(await y8.locator('.mtop .pn2').innerText(),'LadyOfY8');
    await y8.evaluate(()=>{sessionStorage.removeItem('fake-user')});await y8.reload();await y8.waitForFunction(()=>typeof acc!=='undefined'&&acc?.uid==='y8-55'&&scr==='title');assert.deepEqual(await y8.evaluate(()=>calls),['custom']);
    await y8.locator('[data-a=cup]').click();await y8.waitForFunction(()=>scr==='cup');await y8.close();
    assert.deepEqual(bad,[]);
    console.log('Passed online play: one tap to a shared table, friends by link, guest to lasting account, CrazyGames and Y8 accounts, refused tokens.');
  }finally{await b.close();for(const s of servers)s.close();for(const d of temp)fs.rmSync(d,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
