const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href;

// Two independent browser tabs use the real lobby and packet handlers. Only the
// Firebase transport is substituted; no test creates online accounts or records.
function connectTestTable(uid){
  const store='hexdomino-test-rooms',listeners=new Map();
  const load=()=>JSON.parse(localStorage.getItem(store)||'{}');
  const get=(root,path)=>path.split('/').filter(Boolean).reduce((o,k)=>o?.[k],root)??null;
  const snap=value=>({val:()=>value,exists:()=>value!==null,forEach:fn=>Object.values(value||{}).forEach(v=>fn(snap(v)))});
  function notify(old,now){
    for(const [p,callbacks] of listeners){const value=get(now,p);if(JSON.stringify(get(old,p))!==JSON.stringify(value))for(const fn of [...callbacks])fn(snap(value))}
  }
  function put(p,value){
    const old=load(),data=structuredClone(old),parts=p.split('/').filter(Boolean),key=parts.pop();
    let at=data;for(const part of parts)at=at[part]||={};
    if(value==null)delete at[key];else at[key]=value;
    localStorage.setItem(store,JSON.stringify(data));queueMicrotask(()=>notify(old,data));return Promise.resolve();
  }
  window.addEventListener('storage',e=>{if(e.key===store)notify(JSON.parse(e.oldValue||'{}'),JSON.parse(e.newValue||'{}'))});
  const ref=(p='')=>({
    child:k=>ref([p,k].filter(Boolean).join('/')),set:value=>put(p,value),remove:()=>put(p,null),
    once:()=>Promise.resolve(snap(get(load(),p))),
    transaction:async fn=>{const next=fn(get(load(),p));if(next===undefined)return{committed:false};await put(p,next);return{committed:true,snapshot:snap(next)}},
    on:(event,fn)=>{if(!listeners.has(p))listeners.set(p,new Set());listeners.get(p).add(fn);queueMicrotask(()=>{if(listeners.get(p).has(fn))fn(snap(get(load(),p)))});return fn},
    off:(event,fn)=>listeners.get(p)?.delete(fn),
    onDisconnect:()=>({remove:()=>Promise.resolve(),cancel:()=>Promise.resolve()})
  });
  FB={db:{ref}};acc={uid,n:uid,a:uid==='Host'?'p01':'p07',pr:{rp:0,t:0,d:0,o:{},guide:{offered:true,tips:{shop:true,glory:true,quests:true}}}};
  menu();
}
(async()=>{const browser=await chromium.launch();try{
 const ctx=await browser.newContext({reducedMotion:'reduce'});await ctx.route('https://**/*',r=>r.abort());
 const host=await ctx.newPage(),guest=await ctx.newPage(),errors=[];
 for(const [p,uid] of [[host,'Host'],[guest,'Guest']]){p.on('pageerror',e=>errors.push(uid+' '+e.message));await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await p.goto(url);await p.locator('[data-a=play]').waitFor();await p.evaluate(connectTestTable,uid)}
 await host.locator('[data-a=mp]').click();await host.locator('[data-mode=on]').click();await host.locator('[data-a=createroom]').click();
 const code=await host.locator('.lobby-code b').textContent();
 await guest.locator('[data-a=jnm]').click();await guest.locator('#jc').fill(code);await guest.locator('[data-a=join]').click();
 await host.waitForFunction(()=>LB.length===2);await guest.waitForFunction(()=>NET?.L?.length===2);
 await host.locator('[data-a=begin]').click();
 for(const p of [host,guest]){await p.locator('[data-pick-quest]').first().click();await p.locator('[data-a=confirmquest]').click()}
 await guest.waitForFunction(()=>G?.phase==='bid');await host.waitForFunction(()=>G?.phase==='bid');
 assert.equal(await host.evaluate(()=>G.P.length),4);
 const choice=await guest.evaluate(()=>me().questChoice);
 assert.equal(await host.evaluate(()=>G.P.find(p=>p.pid==='Guest').questChoice),choice);
 await guest.locator('.realm-board').click();await guest.waitForFunction(()=>VIEWP!=null);
 await host.evaluate(()=>bc(left));await guest.waitForTimeout(100);
 assert(await guest.locator('#kv').isVisible());await guest.keyboard.press('Escape');
 await host.evaluate(()=>{G.bidv=17;lock();bc(left)});
 assert.equal(await guest.evaluate(()=>G.P.find(p=>p.pid==='host').bid),null);
 await guest.locator('[data-a=lock]').click();await host.waitForFunction(()=>G.phase==='res');await guest.waitForFunction(()=>G.phase==='res');
 await host.evaluate(()=>stop());await guest.evaluate(()=>stop());
 assert.equal(await guest.evaluate(()=>G.res.length),4);
 await guest.keyboard.press('Escape');await guest.locator('[data-a=leavematch]').click();
 await host.waitForFunction(()=>!G.P.find(p=>p.pid==='Guest').h);
 const replacement=await host.evaluate(()=>{const p=G.P.find(p=>p.pid==='Guest');return [p.done,Object.keys(p.g).length,p.placed?.length]});
 assert.deepEqual(replacement,[1,3,2]);
 await host.locator('[data-a=skip]').click();await host.locator('[data-k]').first().click();await host.locator('[data-a=conf]').click();
 await host.waitForFunction(()=>G.phase==='sum');
 assert(await host.evaluate(()=>G.P.every(p=>p.score===score(p.g))));
 await host.keyboard.press('Escape');await host.locator('[data-a=leavematch]').click();
 assert.equal(await host.evaluate(()=>NET),null);
 // Escape also cancels a lobby lookup before its pending connection can open.
 await guest.evaluate(()=>{window.savedReady=fbReady;fbReady=(ok)=>window.testPending=ok;A.jnm();document.querySelector('#jc').value='ABCDE';A.join()});
 await guest.keyboard.press('Escape');await guest.evaluate(()=>{testPending();fbReady=savedReady});
 assert.equal(await guest.evaluate(()=>scr),'cards');assert.equal(await guest.evaluate(()=>NET),null);
 // Play a two-human Cup table with the same room messages used by a full lobby.
 const cup={start:Date.UTC(2026,10,14,10),heat:1,tid:'t0',code:'ROYAL',host:'Host',seats:['Host','Guest'],roster:['Host','Guest']};
 for(const p of [host,guest])await p.evaluate(c=>{window.testCupReports=[];festivalCall=async(action,body)=>{if(action==='report')testCupReports.push(body);return {confirmed:true}}},cup);
 await host.evaluate(async c=>{await FB.db.ref('rooms/'+c.code+'/meta').set({host:c.host,protocol:3,questsEnabled:false,cup:c});takeCupTable(c)},cup);
 await guest.evaluate(c=>takeCupTable(c),cup);await host.waitForFunction(()=>LB.length===2);
 await host.locator('[data-a=cupBegin]').click();await guest.waitForFunction(()=>G?.phase==='bid');
 assert(await guest.evaluate(()=>G.P.length===4&&G.P.filter(p=>p.h).length===2&&G.P.filter(p=>p.bot).every(p=>p.botLevel==='master')&&!G.questsEnabled));
 for(let round=1;round<=9;round++){
   await host.evaluate(()=>{G.bidv=2;lock()});await guest.locator('[data-a=lock]').click();await host.waitForFunction(()=>G.phase==='res');
   await host.evaluate(()=>toPlace());await guest.waitForFunction(()=>G.phase==='place');
   for(const page of [host,guest])await page.evaluate(()=>{const b=best(me(),G.hold,0);if(b.m){G.d=b.m[1];doPlace(b.m[0].join(','))}else A.disc()});
   await host.waitForFunction(()=>G.phase==='sum');await host.evaluate(()=>afterSum());
   await guest.waitForFunction(r=>r===9?G.phase==='end':G.round===r+1&&G.phase==='bid',round);
 }
 const receipts=await Promise.all([host,guest].map(p=>p.evaluate(()=>testCupReports[0])));
 assert.deepEqual(receipts[0],receipts[1]);assert.equal(receipts[0].scores.length,2);
 // The host closes the room first: the guest keeps the final standings.
 await host.evaluate(()=>A.cupReturn());await guest.waitForTimeout(200);
 assert.deepEqual(await guest.evaluate(()=>[scr,G?.phase]),['game','end']);
 await guest.evaluate(()=>A.cupReturn());
 const second={...cup,code:'CROWN',heat:2},seen=p=>p.waitForFunction(()=>JSON.parse(localStorage.getItem('hexdomino-test-rooms')).rooms.CROWN?.meta);
 const table=async()=>{await host.evaluate(async c=>{await FB.db.ref('rooms/'+c.code+'/meta').set({host:c.host,protocol:3,questsEnabled:false,cup:c});takeCupTable(c)},second);await seen(guest);await guest.evaluate(c=>takeCupTable(c),second);await host.waitForFunction(()=>LB.length===2);await host.locator('[data-a=cupBegin]').click();await guest.waitForFunction(()=>G?.phase==='bid')};
 await table();
 // A phone that loses its connection is shown out and sits down again by itself, still counted for the Cup.
 const seat=()=>host.evaluate(()=>{const p=G.P.find(p=>p.n.startsWith('Guest'));return [p.h,!!p.withdrawn,p.n]});
 await host.evaluate(()=>FB.db.ref('rooms/CROWN/pres/Guest').remove());
 await host.waitForFunction(()=>G.P.find(p=>p.pid==='Guest').h===1&&NET.conns.Guest,null,{timeout:5000});assert.deepEqual(await seat(),[1,false,'Guest']);
 // Dropping out while land is placed: a bot covers this round, the ruler plays the next one.
 await host.evaluate(()=>{G.bidv=1;lock()});await host.waitForFunction(()=>G.phase==='res'||me().sub);await guest.locator('[data-a=lock]').click().catch(()=>{});await host.waitForFunction(()=>G.phase==='res');
 await host.evaluate(()=>FB.db.ref('rooms/CROWN/pres/Guest').remove());await host.waitForFunction(()=>G.P.find(p=>p.pid==='Guest').back);
 await host.evaluate(()=>{toPlace();const b=best(me(),G.hold,0);if(b.m){G.d=b.m[1];doPlace(b.m[0].join(','))}else A.disc()});await host.waitForFunction(()=>G.phase==='sum');await host.evaluate(()=>afterSum());
 await guest.waitForFunction(()=>G?.phase==='bid'&&G.round===2&&!G.wait);assert.deepEqual(await seat(),[1,false,'Guest']);
 // A message left behind by a ruler who really quit never seats them again.
 await guest.evaluate(()=>A.cupReturn());await host.waitForFunction(()=>!G.P.find(p=>p.n.startsWith('Guest')).h);
 await host.evaluate(()=>FB.db.ref('rooms/CROWN/in/Nobody').set({n:1,d:'{}'}));await host.waitForTimeout(200);assert.equal((await seat())[0],0);
 // A host who disappears in the middle of a Cup match sends the guest back to the Cup page, never to a dead end.
 await host.evaluate(()=>A.cupReturn());await guest.waitForFunction(()=>!JSON.parse(localStorage.getItem('hexdomino-test-rooms')).rooms.CROWN);await table();
 await host.evaluate(()=>{const n=NET;NET=null;stop();netClose(n)});await guest.waitForFunction(()=>scr==='cup'&&!G&&!NET,null,{timeout:5000});
 assert.deepEqual(errors,[]);console.log('Passed two-browser lobby creation, joining, quest selection, hidden bids, snapshot continuity, disconnect takeover, settlement, cancellation and a full human Cup heat.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
