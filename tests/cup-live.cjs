'use strict';
// A whole Royal Cup through the real screens: registration, check-in, five matches, medals.
// Every ruler has a separate browser. The database is a local stand-in that enforces the
// published rules, server time, transactions and disconnects. Nothing online is touched.
// Takes about ten minutes, so it is run by hand: node tests/cup-live.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium,webkit,devices}=require('playwright');
const Cup=require('../ui/weekly-cup.js'),Fortune=require('../ui/fortune-rules.js'),root=path.resolve(__dirname,'..');
const copy=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));

/* ---- published rules ---- */
const signedIn='auth != null',own='auth != null && auth.uid == $uid';
const rules={users:{$uid:{'.write':own,'.read':own}},queue:{'.read':signedIn,$uid:{'.write':own}},match:{$uid:{'.read':own,'.write':signedIn}},rooms:{$code:{'.read':signedIn,'.write':signedIn}}};
const merge=(a,b)=>{for(const [k,v] of Object.entries(b))if(v&&typeof v==='object'&&!Array.isArray(v))merge(a[k]||={},v);else a[k]=v;return a};
for(const f of ['weekly-cup','festival','standings']){const r=JSON.parse(fs.readFileSync(path.join(root,'server',f+'.rules.json')));merge(rules,r.rules||r)}

/* ---- database ---- */
let data={},offset=0;const now=()=>Date.now()+offset,split=p=>p.split('/').filter(Boolean),denied=[];
const at=(tree,keys)=>keys.reduce((o,k)=>o==null||typeof o!=='object'?undefined:o[k],tree);
// Firebase keeps no nulls, empty branches or arrays.
function clean(v,time){
  if(v==null)return undefined;if(typeof v!=='object')return v;if(v['.sv']==='timestamp')return time;
  const o={};for(const [k,x] of Object.entries(v)){if(/[.#$/[\]]/.test(k))throw Error('Invalid key '+k);const c=clean(x,time);if(c!==undefined)o[k]=c}
  return Object.keys(o).length?o:undefined;
}
function read(v){
  if(v==null)return null;if(typeof v!=='object')return v;
  const keys=Object.keys(v);
  if(keys.every(k=>/^(0|[1-9]\d*)$/.test(k))&&Math.max(...keys)<keys.length*2){const a=[];for(const k of keys)a[k]=read(v[k]);return a}
  return Object.fromEntries(keys.map(k=>[k,read(v[k])]));
}
function write(tree,keys,value){
  if(!keys.length)return value||{};
  const next={...(tree&&typeof tree==='object'?tree:{})},child=write2(next[keys[0]],keys.slice(1),value);
  if(child===undefined)delete next[keys[0]];else next[keys[0]]=child;return next;
}
function write2(tree,keys,value){if(!keys.length)return value;const n=write(tree,keys,value);return Object.keys(n).length?n:undefined}
const snapshot=(tree,keys)=>({val:()=>{const v=at(tree,keys);return v===undefined?null:v},exists:()=>at(tree,keys)!==undefined,child:p=>snapshot(tree,[...keys,...split(String(p))]),parent:()=>snapshot(tree,keys.slice(0,-1)),hasChildren:list=>{const v=at(tree,keys);return !!v&&typeof v==='object'&&(list||[]).every(k=>v[k]!==undefined)},isNumber:()=>typeof at(tree,keys)==='number',isString:()=>typeof at(tree,keys)==='string'});
const compiled=new Map();
function allowed(rule,{uid,before,after,keys,vars,time}){
  if(typeof rule==='boolean')return rule;
  const names=Object.keys(vars),id=names+rule;
  if(!compiled.has(id))compiled.set(id,Function('auth','now','root','data','newData','query',...names,'return !!('+rule.replace(/\.matches\(/g,'.match(')+')'));
  try{return compiled.get(id)({uid},time,snapshot(before,[]),snapshot(before,keys),snapshot(after,keys),{orderByChild:'rank',limitToLast:20},...names.map(n=>vars[n]))}catch{return false}
}
const step=(node,key)=>{if(!node)return{};if(node[key]!==undefined&&key[0]!=='.')return{node:node[key]};const wild=Object.keys(node).find(k=>k[0]==='$');return wild?{node:node[wild],wild}:{}};
function mayRead(uid,keys){
  let node=rules,vars={};
  for(let i=0;i<=keys.length;i++){
    if(node?.['.read']!==undefined&&allowed(node['.read'],{uid,before:data,after:data,keys:keys.slice(0,i),vars,time:now()}))return true;
    if(i<keys.length){const s=step(node,keys[i]);if(s.wild)vars={...vars,[s.wild]:keys[i]};node=s.node}
  }
  return false;
}
function mayWrite(uid,keys,after,time){
  let node=rules,vars={},granted=false;const check=(n,k,v)=>n?.['.validate']===undefined||at(after,k)===undefined||allowed(n['.validate'],{uid,before:data,after,keys:k,vars:v,time});
  for(let i=0;i<=keys.length;i++){
    const here=keys.slice(0,i);
    if(node?.['.write']!==undefined&&allowed(node['.write'],{uid,before:data,after,keys:here,vars,time}))granted=true;
    if(!check(node,here,vars))return false;
    if(i<keys.length){const s=step(node,keys[i]);if(s.wild)vars={...vars,[s.wild]:keys[i]};node=s.node}
  }
  const deep=(n,k,v)=>{const value=at(after,k);if(!n||!value||typeof value!=='object')return true;return Object.keys(value).every(key=>{const s=step(n,key),next=s.wild?{...v,[s.wild]:key}:v;return check(s.node,[...k,key],next)&&deep(s.node,[...k,key],next)})};
  return granted&&deep(node,keys,vars);
}
const clients=new Map();
function commit(uid,changes,admin=false){
  const time=now();let after=data;
  for(const [p,v] of Object.entries(changes))after=write(after,split(p),clean(v,time));
  if(!admin)for(const p of Object.keys(changes))if(!mayWrite(uid,split(p),after,time)){denied.push(uid+' '+p);const e=Error('PERMISSION_DENIED: Permission denied');throw e}
  const before=data;data=after;
  for(const c of clients.values())for(const [id,keys] of c.listeners){const v=at(data,keys);if(JSON.stringify(at(before,keys))!==JSON.stringify(v))c.emit(id,read(v))}
}
function drop(c){if(!c)return;clients.delete(c.conn);for(const p of c.leaving)try{commit(c.uid,{[p]:null})}catch{}}
async function serve(uid,page,conn,op,p,v,extra){
  if(op==='hello'){for(const c of [...clients.values()])if(c.page===page)drop(c);clients.set(conn,{conn,uid,page,listeners:new Map(),leaving:new Set(),emit:(id,value)=>page.evaluate(([i,x])=>window.__emit?.(i,x),[id,value]).catch(()=>{})});return offset}
  const c=clients.get(conn);if(!c)throw Error('disconnected');const keys=split(p);
  await new Promise(r=>setTimeout(r,20+Math.random()*60)); // a normal connection is not instant
  if(op==='get'||op==='on'){if(!mayRead(uid,keys)){denied.push(uid+' read '+p);throw Error('PERMISSION_DENIED: Permission denied')}if(op==='on')c.listeners.set(extra,keys);return read(at(data,keys))}
  if(op==='off')return c.listeners.delete(extra);
  if(op==='set')return commit(uid,{[p]:v});
  if(op==='update')return commit(uid,Object.fromEntries(Object.entries(v).map(([k,x])=>[p+'/'+k,x])));
  if(op==='swap'){const current=read(at(data,keys));if(JSON.stringify(current)!==extra)return{current};commit(uid,{[p]:v});return{done:true,current:read(at(data,keys))}}
  if(op==='leave')return c.leaving.add(p);
  if(op==='stay')return c.leaving.delete(p);
}
/* ---- the Firebase code inside the page ---- */
function fakeFirebase({uid}){
  const conn=Math.random().toString(36).slice(2),handlers=new Map();let serial=0,opened=null;
  const ask=async(...a)=>{await(opened||=window.__db(conn,'hello'));return window.__db(conn,...a)};
  const plain=v=>{const walk=x=>{if(x===undefined)throw Error('value argument contains undefined');if(typeof x==='function'||typeof x==='number'&&!isFinite(x))throw Error('invalid value');if(x&&typeof x==='object')Object.values(x).forEach(walk)};walk(v);return JSON.parse(JSON.stringify(v))};
  // Firebase returns gaps in a list as real gaps; the bridge between test and page fills them with undefined.
  const gaps=v=>{if(v&&typeof v==='object')for(const k of Object.keys(v))if(Array.isArray(v)&&v[k]===undefined)delete v[k];else gaps(v[k]);return v};
  const snap=v=>({val:()=>v==null?null:structuredClone(gaps(v)),exists:()=>v!=null,forEach:fn=>{Object.values(v||{}).forEach(x=>fn(snap(x)))}});
  window.__emit=(id,v)=>handlers.get(id)?.(snap(v));
  const ref=(p='')=>({
    child:k=>ref(p+'/'+k),once:async()=>{if(p==='.info/serverTimeOffset')return snap(await(opened||=window.__db(conn,'hello')));return snap(await ask('get',p))},
    set:async v=>{await ask('set',p,plain(v))},update:async v=>{await ask('update',p,plain(v))},remove:async()=>{await ask('set',p,null)},
    // Like the real SDK: the first attempt may see null before the server value is known.
    transaction:async fn=>{
      let current=null;
      for(let i=0;i<25;i++){
        const next=fn(current==null?null:structuredClone(gaps(current)));
        if(next===undefined){if(i||current!=null)return{committed:false,snapshot:snap(current)};current=await ask('get',p);if(current==null)return{committed:false,snapshot:snap(null)};continue}
        const r=await ask('swap',p,plain(next),JSON.stringify(current));if(r.done)return{committed:true,snapshot:snap(r.current)};current=r.current;
      }
      throw Error('maxretry');
    },
    on:(type,fn)=>{const id=conn+(++serial);handlers.set(id,fn);fn.__id=id;ask('on',p,null,id).then(v=>handlers.get(id)?.(snap(v))).catch(()=>{});return fn},
    off:(type,fn)=>{handlers.delete(fn?.__id);ask('off',p,null,fn?.__id).catch(()=>{})},
    onDisconnect:()=>({remove:async()=>{await ask('leave',p)},cancel:async()=>{await ask('stay',p)}}),
    orderByChild:()=>ref(p),limitToLast:()=>ref(p)
  });
  const database=()=>({ref});database.ServerValue={TIMESTAMP:{'.sv':'timestamp'}};
  const auth=()=>({onAuthStateChanged:fn=>{setTimeout(()=>fn({uid}),30)},signOut:async()=>{}});
  window.firebase={apps:[],initializeApp(){this.apps.push(1)},auth,database};window.HEX_TEST_NO_INVITE=true;
}

/* ---- rulers ---- */
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const errors=[],seen=[],began=Date.now(),say=(...a)=>console.log(String(Math.round((Date.now()-began)/1000)).padStart(4)+'s',...a);
async function ruler(browser,uid,name,options){
  const ctx=await browser.newContext({reducedMotion:'reduce',...options}),page=await ctx.newPage();await ctx.route('https://**/*',r=>r.abort());
  page.on('pageerror',e=>errors.push(name+': '+e.message));
  await page.exposeFunction('__db',(conn,...a)=>serve(uid,page,conn,...a));await page.addInitScript(fakeFirebase,{uid});
  page.on('close',()=>{for(const c of [...clients.values()])if(c.page===page)drop(c)});
  commit(uid,{['users/'+uid]:{n:name,a:'p01',st:{p:0,w:0,b:0},pr:{d:100,rp:0,t:0,guide:{offered:true,tips:{shop:true,glory:true,quests:true}}}}},true);
  const r={uid,name,page,ctx,gone:false,matches:new Set(),notes:[]};
  r.open=async()=>{await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await page.waitForFunction(()=>typeof acc!=='undefined'&&acc?.uid&&typeof scr!=='undefined'&&scr!=='load',null,{timeout:60000});if(await page.locator('[data-a=play]').count())await page.locator('[data-a=play]').first().click().catch(()=>{});await page.evaluate(()=>A.cup())};
  await r.open();return r;
}
// One decision for whatever is on the screen, through the visible controls.
async function act(r){
  const s=await r.page.evaluate(()=>({scr,phase:G?.phase,wait:!!G?.wait,heat:G?.cup?.heat,round:G?.round,status:G?.cupStatus,any:G?.phase==='place'&&!G.wait?canPlace(me()):null,text:scr==='err'?app.textContent.slice(0,120):''}));
  const key=s.scr+'/'+(s.phase||'');if(r.last!==key+s.heat+s.round){r.last=key+s.heat+s.round;r.notes.push(key+':'+(s.heat||''))}
  if(s.scr==='err'){if(!r.errAt){r.errAt=true;say(r.name,'sees',s.text)}await r.page.evaluate(()=>A.cup());return s}
  r.errAt=false;const click=sel=>r.page.locator(sel).first().click({timeout:3000}).catch(()=>{});
  if(s.phase==='bid'&&!s.wait){await r.page.locator('#rg').evaluate(e=>{e.value=Math.floor(Math.random()*(+e.max/2));e.dispatchEvent(new Event('input',{bubbles:true}))}).catch(()=>{});await click('[data-a=lock]')}
  else if(s.phase==='place'&&!s.wait){if(s.any){const spot=r.page.locator('#bd [data-k]').first();if(!await r.page.evaluate(()=>!!G?.sel))await spot.click({force:true,timeout:3000}).catch(()=>{});await click('[data-a=conf]:not([disabled])')}else await click('[data-a=disc]')}
  else if(['res','sum'].includes(s.phase))await click('[data-a=skip]');
  if(s.phase==='end'&&s.heat)r.matches.add(s.heat);
  return s;
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const start=Cup.onDate(Date.now());offset=start+9*Cup.minute-Date.now(); // one minute before the first match
  commit('',{['cupCalendar/'+start]:true},true);
  const blink=await chromium.launch(),safari=await webkit.launch(),all=[];
  try{
    const people=[['Anna',safari,devices['iPhone 14']],['Boris',blink,{viewport:{width:1366,height:700}}],['Clara',blink,devices['Pixel 7']],['Dario',safari,{viewport:{width:1280,height:720}}],['Elena',blink,devices['Pixel 7 landscape']],['Farid',blink,{viewport:{width:1600,height:900}}]];
    const absent='u-absent';commit('',{['users/'+absent]:{n:'Ghost',a:'p02'}},true);
    for(const [i,[name,browser,options]] of people.entries()){const {defaultBrowserType,...o}=options;all.push(await ruler(browser,'u-'+i+name,name,o))}
    for(const r of all){await r.page.locator('[data-a=enrolCup]').click();await r.page.waitForFunction(()=>lastCup?.joined,null,{timeout:15000})}
    commit(absent,{['weeklyCups/'+start+'/players/'+absent]:{start,name:'Ghost',at:{'.sv':'timestamp'}}});
    assert.throws(()=>commit(all[0].uid,{['weeklyCups/'+start+'/players/'+absent]:null}),/PERMISSION/,'nobody can remove a rival');
    assert.throws(()=>commit(all[0].uid,{['weeklyCups/'+start+'/votes/m1/'+all[1].uid]:{at:{'.sv':'timestamp'},card:'0,0'}}),/PERMISSION/,'nobody can vote for a rival');
    assert.throws(()=>commit(all[0].uid,{['weeklyCups/'+start+'/ready/m1/'+all[0].uid]:{'.sv':'timestamp'}}),/PERMISSION/,'no seat before the Cup opens');
    denied.length=0;say('registered',Object.keys(data.weeklyCups[start].players).length);await all[0].page.screenshot({path:path.join(root,'output/cup-live-entry.png')});
    const cup=()=>Cup.project(start,copy(data.weeklyCups[start]),now());let shown=0,left=null,reloaded=false,hostLost='',lobbyShot=false;const limit=Date.now()+45*60000;
    while(cup().stage!=='finished'){
      assert(Date.now()<limit,'the Cup must finish');
      const c=cup();if(c.rounds.length!==shown){shown=c.rounds.length;if(shown)say('match',shown,c.rounds.at(-1).tables.map(t=>t.seats.map(s=>s.replace(/^u-\d?/,'')).join('+')).join(' | '))}
      for(const r of all.filter(r=>!r.gone)){
        const s=await act(r);
        if(s.scr==='lobby'&&!lobbyShot){lobbyShot=true;await r.page.screenshot({path:path.join(root,'output/cup-live-lobby.png')})}
        // Farid closes the browser in match 2; Clara reloads in the middle of match 3.
        if(r.name==='Farid'&&s.heat===2&&s.round===2&&!left){left=r;r.gone=true;await r.ctx.close();say('Farid leaves')}
        if(r.name==='Clara'&&s.heat===3&&s.round===2&&s.phase==='bid'&&!reloaded){reloaded=true;say('Clara reloads');await r.open()}
        // Match 4: one host vanishes. The others must get a new table instead of waiting for nobody.
        if(!hostLost&&s.heat===4&&s.round===2&&s.phase==='bid'&&await r.page.evaluate(()=>!!NET?.host&&Object.keys(NET.conns).length>0)){hostLost=r.name;say(r.name,'(host) reloads');await r.open()}
      }
      await new Promise(r=>setTimeout(r,250));
    }
    const final=cup();say('finished',final.rows.map(r=>r.rank+'. '+r.name+' '+r.crowns+' ('+r.games+')').join(', '));
    assert.equal(final.rounds.length,5);assert(left&&reloaded&&hostLost);
    const points=(name,match)=>{const t=final.rounds[match-1].tables.find(t=>t.seats.some(id=>id.endsWith(name)));return t.result?.scores[t.seats.findIndex(id=>id.endsWith(name))]};
    say('Clara match 3',points('Clara',3),'| host',hostLost,'match 4',points(hostLost,4));
    assert(points('Clara',3)>=0,'a ruler who reloads keeps the match');
    for(const round of final.rounds)for(const t of round.tables)if(t.active.length)assert(t.result||round.match===2||round.match===3,'match '+round.match+' needs a result');
    assert.equal(final.rows.find(r=>r.uid===absent).games,0);
    // Everybody returns to the Cup page, sees the same ranking and receives every reward exactly once.
    const prizes=()=>all.filter(r=>!r.gone).map(r=>{const t=data.users[r.uid].pr.treasury||{};return{name:r.name,awards:Object.keys(t.cupAwards||{}).length,badge:t.badges?.[start]}});
    const until=Date.now()+90000;
    while(Date.now()<until){for(const r of all.filter(r=>!r.gone)){const s=await act(r);if(s.phase==='end'||s.scr!=='cup')await r.page.evaluate(()=>A.cupReturn())}if(prizes().every((p,i)=>p.awards===final.rows.find(x=>x.name===p.name).games))break;await new Promise(r=>setTimeout(r,1500))}
    say('rewards',JSON.stringify(prizes()));
    for(const r of all.filter(r=>!r.gone)){
      // The page asks for the newest ranking every few seconds.
      await r.page.waitForFunction(()=>lastCup?.stage==='finished',null,{timeout:20000});
      const text=await r.page.evaluate(()=>[...document.querySelectorAll('.cup-ranking [data-show-ruler]')].map(e=>e.querySelector('.ruler-name').textContent+' '+parseInt(e.querySelector('strong').textContent)));
      assert.deepEqual(text,final.rows.map(x=>x.name+' '+x.crowns),r.name+' sees the final ranking');
    }
    for(const p of prizes()){const row=final.rows.find(x=>x.name===p.name);assert.equal(p.awards,row.games,p.name+' match rewards');assert.equal(!!p.badge,row.rank<=final.prizeSlots,p.name+' medal')}
    await all[0].page.screenshot({path:path.join(root,'output/cup-live-final.png')});await all[1].page.screenshot({path:path.join(root,'output/cup-live-final-wide.png')});
    say('denied',JSON.stringify([...new Set(denied)].slice(0,12)),'errors',JSON.stringify([...new Set(errors)]));
    assert.deepEqual(errors,[]);assert.deepEqual(denied,[],'the game never asks for something the rules forbid');
    console.log('Royal Cup played through: registration, 5 matches, a no-show, a leaver, a reload, medals');
  }catch(e){for(const r of all.filter(r=>!r.gone)){console.error(r.name,r.notes.slice(-12).join(' '));await r.page.screenshot({path:path.join(root,'output/cup-live-fail-'+r.name+'.png')}).catch(()=>{})}console.error('denied',[...new Set(denied)].slice(0,12),'errors',[...new Set(errors)]);throw e}
  finally{await blink.close();await safari.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
