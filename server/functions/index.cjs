'use strict';
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {onSchedule}=require('firebase-functions/v2/scheduler');
const {initializeApp}=require('firebase-admin/app');
const {getDatabase}=require('firebase-admin/database');
const {getAuth}=require('firebase-admin/auth');
const {createHash}=require('node:crypto');
const Cup=require('./cup.cjs');
const config=JSON.parse(process.env.FIREBASE_CONFIG||'{}');
initializeApp({databaseURL:process.env.FESTIVAL_DATABASE_URL||config.databaseURL||'https://hexempire-game-default-rtdb.europe-west1.firebasedatabase.app'});
const db=getDatabase(), eventRef=start=>db.ref('festivalPrivate/cups/'+start);
const DailyCup=require('./daily-cup.cjs')({db,Cup:require('./shared/weekly-cup.js'),Fortune:require('./shared/fortune-rules.js')});
exports.settleDailyRoyalCup=onSchedule({schedule:'*/5 19-23 * * *',timeZone:'Europe/Vienna',region:'us-central1',maxInstances:1,minInstances:0,memory:'256MiB',cpu:'gcf_gen1',timeoutSeconds:120},()=>DailyCup.tick());
const fail=(code,message)=>{throw new HttpsError(code,message)};
const validId=id=>typeof id==='string'&&/^[\w-]{1,128}$/.test(id);
const objectValues=x=>Object.values(x||{});
function codeFor(text){const bytes=createHash('sha256').update(text).digest();return Array.from(bytes.subarray(0,5),n=>String.fromCharCode(65+n%26)).join('')}
async function ensureRoom(start,h,tid,table){
  const c=table.cup,ref=eventRef(start).child('rounds/h'+h+'/'+tid),tag=start+'/'+h+'/'+tid;

  for(let i=0;i<12;i++){
    const code=c?.code||codeFor(tag+'/'+i),seats=table.active||table.seats,cup={start,heat:h,tid,roster:table.seats,seats,host:seats[0],code};
    const room=db.ref('rooms/'+code+'/meta'),existing=await room.transaction(v=>{
      if(v&&v.cup&&(v.cup.start===start&&v.cup.heat===h&&v.cup.tid===tid))return v;
      if(v)return;return {host:cup.host,protocol:3,t:Date.now(),questsEnabled:false,cup};
    });
    if(!existing.committed)continue;
    await ref.child('cup').transaction(v=>v||cup);return cup;
  }
  fail('unavailable','No table could be reserved.');
}
async function credit(uid,key,build,badge){
  // Canonical awards are server-private. The profile receipt makes retries safe.
  const pr=db.ref('users/'+uid+'/pr');
  await pr.transaction(p=>{
    p||={d:0,rp:0,t:0};const t=p.treasury||={};t.cupAwards||={};
    if(t.cupAwards[key])return p;t.cupAwards[key]=true;
    p.d=(p.d||0)+build.gems;
    for(const kind of ['keys','chests'])if(Number.isInteger(build[kind])){t[kind]||={};const r=build[kind];t[kind][r]=(t[kind][r]||0)+1}
    if(badge){t.badges||={};t.badges[badge.start]={r:badge.r,rank:badge.rank}}
    return p;
  });
  if(badge)await db.ref('festivalPrivate/badges/'+uid+'/'+badge.start).set({r:badge.r,rank:badge.rank});
}
async function pay(s,now){
  const ranked=Cup.ranking(s),tasks=[];
  for(const [h,round] of Object.entries(s.rounds||{}))for(const [id,t] of Object.entries(round))if(t.scores&&!t.paid){
    tasks.push(async()=>{await Promise.all(t.seats.map((uid,i)=>{
      const sc=t.scores[i];if(sc<0)return;
      const place=1+t.scores.filter(v=>v>sc).length,gems=Math.round([160,130,110,95][place-1]+sc*1.35/place);
      const r=[3,2,1,1][place-1];return credit(uid,s.start+'-'+h+'-'+id,{gems,keys:r,chests:r});
    }));await eventRef(s.start).child('rounds/'+h+'/'+id+'/paid').set(true)});
  }
  // Allow the last table its full report grace before freezing the podium.
  if(now>=Cup.clock(now,s.start).end+Cup.minute&&!s.closed){
    for(const p of ranked){const prize=Cup.prize(s,p);if(prize)tasks.push(()=>credit(p.uid,s.start+'-podium',{gems:prize.gems,keys:prize.r,chests:prize.r},{...prize,start:s.start}))}
  }
  for(let i=0;i<tasks.length;i+=12)await Promise.all(tasks.slice(i,i+12).map(task=>task()));
  if(now>=Cup.clock(now,s.start).end+Cup.minute&&!s.closed)await eventRef(s.start).child('closed').set(true);
}
// Players of CrazyGames and Y8 sign in with their account there; the site itself confirms the player.
const portalLogin=require('./portal-login.cjs');
exports.portalLogin=onCall({invoker:'public',region:'us-central1',maxInstances:4,minInstances:0,memory:'256MiB',cpu:1,concurrency:40,timeoutSeconds:30},request=>portalLogin({db,auth:getAuth(),fail})(request));
// Browsers must be able to reach the endpoint; the sign-in check below decides who may play.
exports.royalFestival=onCall({invoker:'public',region:'us-central1',maxInstances:2,minInstances:0,memory:'256MiB',cpu:'gcf_gen1',timeoutSeconds:60},async request=>{
  const uid=request.auth?.uid;if(!validId(uid))fail('unauthenticated','Sign in to enter the festival.');
  const a=request.data||{},now=Date.now(),start=Cup.weekStart(now),h=a.heat;
  if(a.action==='hall'){
    const snapshot=await db.ref('users').orderByChild('st/w').limitToLast(20).get(),rows=[];
    snapshot.forEach(node=>{const n=node.child('n').val(),a=node.child('a').val(),st=node.child('st').val();
      if(typeof n==='string'&&st&&[st.p,st.w,st.b].every(x=>Number.isSafeInteger(x)&&x>=0)&&st.p>0)rows.push({uid:node.key,n:n.slice(0,20),a,p:st.p,w:st.w,b:st.b});
    });return {rows};
  }
  if(a.action==='showcase'){
    if(!validId(a.other))fail('invalid-argument','Unknown ruler.');
    const [badges,skins]=await Promise.all([db.ref('festivalPrivate/badges/'+a.other).get(),db.ref('users/'+a.other+'/pr/cosmetics').get()]);
    const c=skins.val()||{};return {badges:badges.val()||{},designs:[c.kingdom,...objectValues(c.hexes)].filter(validId).slice(0,9)};
  }
  if(a.action==='dailyBoard'||a.action==='dailyResult'){
    const day=Math.floor(now/86400000);
    if(a.action==='dailyResult'){
      if(!Number.isSafeInteger(a.day)||a.day>day||a.day<day-1)fail('invalid-argument','This charter has expired.');
      const [p,n]=await Promise.all([db.ref('users/'+uid+'/pr/treasury/deals/'+a.day).get(),db.ref('users/'+uid+'/n').get()]);
      const result=p.val();if(!result||!Number.isSafeInteger(result.score)||result.score<0||result.score>50000)fail('failed-precondition','Finish the ranked deal first.');
      await db.ref('festivalPrivate/daily/'+a.day+'/'+uid).transaction(v=>v||{name:String(n.val()||'Ruler').slice(0,20),score:result.score});
    }
    const snapshot=await db.ref('festivalPrivate/daily/'+day).orderByChild('score').limitToLast(20).get();
    return {rows:objectValues(snapshot.val()).sort((x,y)=>y.score-x.score)};
  }
  if(!['status','enter','table','start','report'].includes(a.action))fail('invalid-argument','Unknown festival action.');
  if(a.start!=null&&a.start!==start)fail('failed-precondition','This tournament has ended.');
  const ref=eventRef(start);
  const snap=await ref.get();
  if(!snap.exists()&&a.action==='status')return {start,...Cup.clock(now,start),entrants:0,joined:false,rows:[],prizeSlots:0};
  const tx=await ref.transaction(raw=>{
    const s=Cup.advance(raw||snap.val()||Cup.state(start),now);
    if(a.action==='enter'&&!Cup.enrol(s,uid,a.name,now))return;
    if(a.action==='table'&&!Cup.checkIn(s,uid,Cup.clock(now,start).heat,now))return;
    if(a.action==='report'&&!Cup.report(s,uid,h,a.scores,now))return;
    if(a.action==='start'){
      const table=Cup.tableFor(s,uid,h)?.[1];
      if(!table?.active||table.active[0]!==uid||Cup.clock(now,start).heat!==h||Cup.clock(now,start).stage!=='playing')return;
      table.started=true;
    }
    return s;
  });
  if(!tx.committed)fail('failed-precondition','This action is unavailable.');
  const s=tx.snapshot.val(),clock=Cup.clock(now,start),players=s.players||{},found=Cup.tableFor(s,uid,clock.heat),rank=Cup.ranking(s);
  let assigned=null;
  if(a.action==='table'){
    if(!found||clock.stage!=='playing'||found[1].scores)fail('failed-precondition','No available heat.');
    if(found[1].active)assigned=await ensureRoom(start,clock.heat,...found);
  }
  if(a.action==='report')await pay(s,now);
  return {start,...clock,entrants:Object.keys(players).length,prizeSlots:Object.keys(players).length?Cup.prizeCount(Object.keys(players).length):0,joined:!!players[uid],waitingSeat:!!found?.[1].ready?.[uid]&&!found?.[1].scores,canSeat:!!found&&clock.stage==='playing'&&!found[1].scores&&(!found[1].active||found[1].active.includes(uid)),confirmed:!!found?.[1].scores,assigned,rows:rank.slice(0,25).map(({name,games,points,rank})=>({name,games,points,rank})),mine:rank.find(p=>p.uid===uid)||null};
});
exports.settleRoyalCup=onSchedule({schedule:'*/5 10-12 * * 6',timeZone:'UTC',region:'us-central1',maxInstances:1},async()=>{
  const now=Date.now(),start=Cup.weekStart(now);
  for(const stamp of [start,start-Cup.week]){
    const ref=eventRef(stamp),before=(await ref.get()).val();if(!before||before.closed)continue;
    const s=(await ref.transaction(v=>Cup.advance(v||before,now))).snapshot.val();if(s)await pay(s,now);
  }
});
