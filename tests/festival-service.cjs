'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),Cup=require('../server/functions/cup.cjs');
// Exercise the deployed handlers with a transactional database double and a controlled UTC clock.
const data={},start=Date.UTC(2026,10,14,10);let now=start,scheduled;
const clone=v=>v==null?null:JSON.parse(JSON.stringify(v));
function get(parts){return clone(parts.reduce((o,k)=>o?.[k],data))}
function set(parts,value){let o=data;for(const k of parts.slice(0,-1))o=o[k]||={};o[parts.at(-1)]=clone(value)}
function snap(parts){return {val:()=>get(parts),exists:()=>get(parts)!=null,child:p=>snap([...parts,...p.split('/')]),forEach:fn=>Object.keys(get(parts)||{}).forEach(k=>fn(Object.assign(snap([...parts,k]),{key:k})))}}
function ref(p){const parts=p.split('/').filter(Boolean);const r={get:async()=>snap(parts),set:async v=>set(parts,v),child:key=>ref(p+'/'+key),transaction:async fn=>{const next=fn(get(parts));if(next===undefined)return{committed:false,snapshot:snap(parts)};set(parts,next);return{committed:true,snapshot:snap(parts)}},orderByChild:()=>r,limitToLast:()=>r};return r}
const handlers={},mockRequire=name=>({
 'firebase-functions/v2/https':{onCall:(opt,fn)=>fn,HttpsError:class extends Error{}},
 'firebase-functions/v2/scheduler':{onSchedule:(opt,fn)=>{scheduled=fn;return fn}},
 'firebase-admin/app':{initializeApp(){}},'firebase-admin/auth':{getAuth:()=>({})},'./portal-login.cjs':()=>async()=>{},'firebase-admin/database':{getDatabase:()=>({ref})},
 './cup.cjs':Cup,'./daily-cup.cjs':require('../server/functions/daily-cup.cjs'),'./shared/weekly-cup.js':require('../ui/weekly-cup.js'),'./shared/fortune-rules.js':require('../ui/fortune-rules.js'),'node:crypto':require('node:crypto')
})[name];
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../server/functions/index.cjs'),'utf8'),{require:mockRequire,exports:handlers,process:{env:{}},Date:class extends Date{static now(){return now}}});
const call=(uid,action,fields={})=>handlers.royalFestival({auth:uid?{uid}:null,data:{action,...fields}});
(async()=>{
  await assert.rejects(call(null,'status'));assert.equal((await call('u0','status')).stage,'registration');
  const ids=['u0','u1','u2','u3','u4'];
  await Promise.all(ids.map((uid,i)=>{set(['users',uid],{n:'Ruler '+i,a:'p01',pr:{d:10,t:0,cosmetics:{kingdom:'jadehighlands-epic-castle',hexes:{f:'greenvale-rare-f'}}},st:{p:1,b:80,w:1}});return call(uid,'enter',{name:'Ruler '+i})}));
  assert.equal((await call('u0','status')).entrants,ids.length);
  for(let heat=1;heat<=5;heat++){
    now=start+Cup.entryTime+(heat-1)*Cup.heatTime+2000;
    await assert.rejects(call('late','enter',{name:'Late'}));await assert.rejects(call('outsider','table',{start}));
    for(const uid of ids)await call(uid,'table',{start});
    const tables=new Map();
    for(const uid of ids){const {assigned:c}=await call(uid,'table',{start});assert(c.seats.includes(uid));assert.equal(get(['rooms',c.code,'meta']).protocol,3);tables.set(c.tid,c)}
    for(const c of tables.values()){
      const scores=c.roster.map(uid=>600-ids.indexOf(uid)*80);
      await assert.rejects(call(c.seats[1],'start',{start,heat}));await call(c.host,'start',{start,heat});
      const before=get(['users',c.host,'pr']).d;
      await call(c.host,'report',{start,heat,scores});assert.equal(get(['users',c.host,'pr']).d,before);
      for(const uid of c.seats.slice(1))await call(uid,'report',{start,heat,scores});
      const paid=get(['users',c.host,'pr']).d;assert(paid>before);
      await call(c.host,'report',{start,heat,scores});assert.equal(get(['users',c.host,'pr']).d,paid);
    }
  }
  now=start+Cup.entryTime+Cup.heatTime*5+Cup.minute;await scheduled();const totals=get(['users']);await scheduled();assert.deepEqual(get(['users']),totals);
  const {rows}=await call('u0','status');assert.equal(rows[0].games,5);
  const display=await call('u4','showcase',{other:'u0'});assert(display.badges[start]);assert.deepEqual(Object.keys(display).sort(),['badges','designs']);assert(!JSON.stringify(display).includes('cupAwards'));
  const hall=await call('u4','hall');assert.equal(hall.rows.length,5);assert(!JSON.stringify(hall).includes('treasury'));
  const day=Math.floor(now/86400000);set(['users','u0','pr','treasury','deals',String(day)],{score:700});await call('u0','dailyResult',{day});
  set(['users','u0','pr','treasury','deals',String(day)],{score:2000});assert.equal((await call('u0','dailyResult',{day})).rows[0].score,700);
  // A missing player does not prevent the other three from starting or voting.
  now=start+Cup.week;for(const uid of ids.slice(0,4))await call(uid,'enter',{name:uid});
  now+=Cup.entryTime;for(const uid of ids.slice(0,3))assert.equal((await call(uid,'table')).assigned,null);
  now+=90001;const partial=(await call('u0','table')).assigned;assert.equal(partial.seats.length,3);await call(partial.host,'start',{start:partial.start,heat:1});
  const scores=partial.roster.map(id=>partial.seats.includes(id)?500:-1);for(const uid of partial.seats)await call(uid,'report',{heat:1,scores});
  const standings=(await call('u0','status')).rows;assert.equal(standings.find(p=>p.name==='u3').games,0);assert.equal(standings[0].games,1);
  console.log('Passed authenticated registration, real room assignment, five scored heats, majority confirmation, payouts, permanent insignia, privacy, no-shows and first-score boards.');
})().catch(e=>{console.error(e);process.exitCode=1});
