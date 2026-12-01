'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const Cup=require('../ui/weekly-cup.js'),Fortune=require('../ui/fortune-rules.js');
const service=require('../server/functions/daily-cup.cjs')({db:null,Cup,Fortune});
const utc=s=>Date.parse(s);
for(const [date,expected] of [
 ['2026-01-01T12:00Z','2026-01-01T19:00Z'],
 ['2026-03-28T12:00Z','2026-03-28T19:00Z'],
 ['2026-03-29T12:00Z','2026-03-29T18:00Z'],
 ['2026-10-24T12:00Z','2026-10-24T18:00Z'],
 ['2026-10-25T12:00Z','2026-10-25T19:00Z']
])assert.equal(Cup.onDate(utc(date)),utc(expected));
assert.equal(Cup.nextStart(utc('2026-03-28T19:00Z'))-utc('2026-03-28T19:00Z'),23*3600000);
assert.equal(Cup.nextStart(utc('2026-10-24T18:00Z'))-utc('2026-10-24T18:00Z'),25*3600000);
const start=utc('2026-11-15T19:00Z');
assert.equal(Cup.startAt(start-900001),Cup.previousStart(start));
assert.equal(Cup.startAt(start-900000),start);
assert.equal(Cup.project(start,null,start+599999).stage,'registration');
assert.equal(Cup.project(start,null,start+600000).stage,'finished');
const cal=service.calendar(utc('2026-03-27T00:00Z'),5);
assert.equal(Object.keys(cal).length,5);assert(cal[utc('2026-03-29T18:00Z')]);

function tournament(stamp,count){
 const ids=Array.from({length:count},(_,i)=>'user'+i),raw={players:Object.fromEntries(ids.map(uid=>[uid,{name:uid}])),ready:{},votes:{}};
 let now=stamp+600000,previous;
 const receipts=Object.fromEntries(ids.map(uid=>[uid,{d:0,rp:33,t:1,custom:{keep:'yes'},results:{}}]));
 for(let match=1;match<=5;match++){
  const projected=Cup.project(stamp,raw,now),round=projected.rounds.at(-1),key='m'+match;
  assert.equal(round.match,match);assert.equal(round.tables.length,Math.ceil(count/4));
  assert.deepEqual([...round.tables.flatMap(t=>t.seats)].sort(),[...ids].sort());
  if(count===31)assert.equal(round.tables.filter(t=>t.seats.length===3).length,1);
  const draw=round.tables.map(t=>t.seats.join('/')).join('.');if(count>4)assert.notEqual(draw,previous);previous=draw;
  raw.ready[key]=Object.fromEntries(ids.map(uid=>[uid,now+500]));raw.votes[key]={};
  for(const table of round.tables){
   const scores=table.seats.map(uid=>100+ids.indexOf(uid)),card=scores.join(',');
   for(const uid of table.seats){
    raw.votes[key][uid]={card,at:now+120000};
    const pl=1+scores.filter(s=>s>100+ids.indexOf(uid)).length;
    receipts[uid].results[['cup',stamp,match,table.tid].join('-')]={pl,d:Fortune.matchGems(100+ids.indexOf(uid),pl,1)};
   }
  }
  now+=120000;
 }
 const cup=Cup.project(stamp,raw,now);assert.equal(cup.stage,'finished');
 for(const row of cup.rows){assert.equal(row.crowns,5*(100+ids.indexOf(row.uid)));assert.equal(row.games,5)}
 return {cup,raw,now,receipts};
}
for(const count of [1,4,20,31,100]){
 const {cup,receipts}=tournament(start,count);
 if(count===20||count===100)assert.equal(cup.prizeSlots,count===20?3:10);
 for(const uid of Object.keys(receipts)){
  const p=receipts[uid],first=service.creditProfile(p,cup,uid);assert.equal(first.pending,false);
  const saved=JSON.stringify(p);service.creditProfile(p,cup,uid);assert.equal(JSON.stringify(p),saved,'Repeated settlement must not duplicate prizes');
  assert.equal(p.rp,33);assert.equal(p.custom.keep,'yes');assert.equal(p.cupEntries[start],'settled');
 }
}
// Historical weekly records still reconstruct from their original timestamp.
assert.equal(tournament(utc('2026-11-14T10:00Z'),31).cup.rows[0].crowns,650);
const {cup,receipts}=tournament(start,4),uid='user3',p=receipts[uid],key=Object.keys(p.results)[0],savedReceipt=p.results[key];
delete p.results[key];assert(service.creditProfile(p,cup,uid).pending);assert.notEqual(p.cupEntries?.[start],'settled');
p.results[key]=savedReceipt;assert.equal(service.creditProfile(p,cup,uid).pending,false);assert.equal(p.cupEntries[start],'settled');
assert.equal(Object.keys(p.treasury.cupAwards).length,5);

// Browser recovery must likewise keep an event open when a regular receipt is missing.
const source=fs.readFileSync(require.resolve('../ui/cup-online.js'),'utf8');
const sandbox={Intl,WeeklyCup:Cup,Fortune,acc:null,FB:null,treasureTime:()=>start+2*3600000};
vm.createContext(sandbox);vm.runInContext(source,sandbox);
const missing={uid:'user0',pr:{d:0}};
sandbox.accountCommand=async(owner,cmd)=>Fortune.apply(owner.pr,cmd);
(async()=>{
 assert.equal(await sandbox.claimCupAwards(missing,cup),true);
 missing.pr.results=receipts.user0.results;
 assert.equal(await sandbox.claimCupAwards(missing,cup),false);
 assert.equal(Object.keys(missing.pr.treasury.cupAwards).length,5);
 const rules=JSON.parse(fs.readFileSync('server/weekly-cup.rules.json'));
 assert(rules.rules.weeklyCups.$cup.players.$uid.start['.validate'].includes("root.child('cupCalendar')"));
 // Exercise the scheduled writer through a small transactional database double.
 const fixture=tournament(start,4),store={weeklyCups:{[start]:fixture.raw},users:Object.fromEntries(Object.entries(fixture.receipts).map(([id,pr])=>[id,{pr}]))};
 const reads=[];
 const at=path=>path.split('/').filter(Boolean),read=path=>at(path).reduce((p,k)=>p?.[k],store)??null;
 const write=(path,value)=>{const keys=at(path);let node=store;for(const k of keys.slice(0,-1))node=node[k]||={};node[keys.at(-1)]=value};
 const db={ref(path){return {child(k){return db.ref(path+'/'+k)},async get(){reads.push(path);return {val:()=>structuredClone(read(path))}},async set(v){write(path,structuredClone(v))},async update(v){for(const [k,x] of Object.entries(v))write(path+'/'+k,structuredClone(x))},async transaction(fn){const next=fn(structuredClone(read(path)));if(next!==undefined)write(path,next);return {committed:next!==undefined,snapshot:{val:()=>read(path)}}},orderByKey(){return this},startAt(){return this},endAt(){return this}}}};
 const writer=require('../server/functions/daily-cup.cjs')({db,Cup,Fortune});
 await writer.tick(fixture.now);
 assert.equal(store.cupResults[start].rows[0].crowns,515);
 assert.equal(store.festivalPrivate.dailyCupSettlement[start].complete,true);
 assert.equal(Object.keys(store.cupCalendar).length,400);
 const balances=JSON.stringify(store.users);reads.length=0;await writer.tick(fixture.now+300000);assert.equal(JSON.stringify(store.users),balances);assert(!reads.some(path=>path.startsWith('weeklyCups/')),'Settled tournaments must not be downloaded again');
 console.log('Passed daily20:00 Vienna/DST schedule, registration, calendar, five reshuffles for1–100 players, historical records, duplicate-safe rewards and delayed-receipt recovery.');
})().catch(e=>{console.error(e);process.exitCode=1});
