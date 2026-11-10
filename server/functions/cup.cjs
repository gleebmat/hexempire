'use strict';
const {createHash}=require('node:crypto');
const minute=60000,week=7*24*60*minute,entryTime=10*minute,heatTime=18*minute;
const hash=s=>createHash('sha256').update(s).digest('hex');
function weekStart(t){const d=new Date(t);const start=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-(d.getUTCDay()+1)%7,10);return t<start?start-week:start}
function clock(t,start=weekStart(t)){
  const elapsed=t-start,end=start+entryTime+5*heatTime;
  if(elapsed<0)return {stage:'waiting',next:start,heat:0,end};
  if(elapsed<entryTime)return {stage:'registration',next:start+entryTime,heat:0,end};
  if(t>=end)return {stage:'finished',next:start+week,heat:5,end};
  const heat=1+Math.floor((elapsed-entryTime)/heatTime);
  return {stage:'playing',heat,next:start+entryTime+heat*heatTime,end};
}
function state(start){return {start,players:{},rounds:{}}}
function enrol(s,uid,name,now){if(clock(now,s.start).stage!=='registration')return false;s.players||={};s.players[uid]||={name:String(name||'Ruler').slice(0,20)};return true}
const prizeCount=n=>Math.min(n,Math.max(n<4?1:3,Math.ceil(n*.10)));
function tableSizes(n){if(n<2)return [];const k=Math.ceil(n/4);return Array.from({length:k},(_,i)=>Math.floor(n/k)+(i<n%k?1:0))}
function pair(s,h){
  const ids=Object.keys(s.players||{}),seen=new Map();
  const pairKey=(a,b)=>[a,b].sort().join('/');
  for(const round of Object.values(s.rounds||{}))for(const t of Object.values(round))for(const a of t.seats)for(const b of t.seats)if(a<b){const k=pairKey(a,b);seen.set(k,(seen.get(k)||0)+1)}
  ids.sort((a,b)=>hash(s.start+'/'+h+'/'+a).localeCompare(hash(s.start+'/'+h+'/'+b)));
  const out={};
  tableSizes(ids.length).forEach((size,index)=>{
    const seats=[ids.shift()];
    while(seats.length<size){
      let best=0,cost=Infinity;
      ids.forEach((id,i)=>{const v=seats.reduce((n,p)=>n+(seen.get(pairKey(p,id))||0),0);if(v<cost){cost=v;best=i}});
      seats.push(ids.splice(best,1)[0]);
    }
    out['t'+index]={seats};
  });
  return out;
}
function advance(s,now){
  const c=clock(now,s.start);s.rounds||={};
  for(let h=1;h<=c.heat;h++)if(!s.rounds['h'+h])s.rounds['h'+h]=pair(s,h);
  return s;
}
function tableFor(s,uid,h){return Object.entries(s.rounds?.['h'+h]||{}).find(([,t])=>t.seats.includes(uid))}
function checkIn(s,uid,h,now){
  const c=clock(now,s.start),t=tableFor(s,uid,h)?.[1];
  if(!t||c.stage!=='playing'||c.heat!==h||t.scores)return false;
  if(t.active)return t.active.includes(uid);
  (t.ready||={})[uid]=true;
  const arrived=t.seats.filter(id=>t.ready[id]),opens=s.start+entryTime+(h-1)*heatTime;
  if(arrived.length===t.seats.length||arrived.length>=2&&now>=opens+90000)t.active=arrived;
  return true;
}
function report(s,uid,h,scores,now){
  const c=clock(now,s.start),found=tableFor(s,uid,h);
  if(!found||!Number.isInteger(h)||h<1||h>5||!Array.isArray(scores)||scores.length!==found[1].seats.length)return false;
  const t=found[1];
  if(t.scores)return true;
  const until=s.start+entryTime+h*heatTime;
  if(c.heat<h||now>=until+minute||!scores.every(n=>Number.isSafeInteger(n)&&n>=-1&&n<=50000))return false;
  const voters=t.active||t.seats;
  if(!t.started||!voters.includes(uid)||scores[t.seats.indexOf(uid)]<0||t.seats.some((id,i)=>!voters.includes(id)&&scores[i]!==-1))return false;
  const votes=t.votes||={};if(votes[uid]&&JSON.stringify(votes[uid])!==JSON.stringify(scores))return false;
  votes[uid]=scores;
  const count=Object.values(votes).filter(a=>JSON.stringify(a)===JSON.stringify(scores)).length;
  if(count>=Math.floor(voters.length/2)+1){t.scores=scores;delete t.votes}
  return true;
}
function ranking(s){
  const rows=Object.entries(s.players||{}).map(([uid,p])=>({uid,name:p.name,points:0,games:0,crowns:0}));
  const map=new Map(rows.map(p=>[p.uid,p]));
  for(const ts of Object.values(s.rounds||{}))for(const t of Object.values(ts))if(t.scores)t.seats.forEach((id,i)=>{
    const v=t.scores[i];if(v<0)return;const p=map.get(id),higher=t.scores.filter(x=>x>v).length;
    p.points+=Math.round(1+9*(1-higher/((t.active||t.seats).length-1)));p.crowns+=v;p.games++;
  });
  rows.sort((a,b)=>b.points-a.points||b.games-a.games||b.crowns-a.crowns||a.uid.localeCompare(b.uid));
  rows.forEach((p,i)=>{const prev=rows[i-1];p.rank=prev&&prev.points===p.points&&prev.games===p.games&&prev.crowns===p.crowns?prev.rank:i+1});return rows;
}
function prize(s,p){
  const slots=prizeCount(Object.keys(s.players||{}).length);
  if(!p.games||p.rank>slots)return null;
  const r=p.rank===1?4:p.rank===2?3:p.rank===3?2:p.rank<=Math.ceil(slots/2)?1:0;
  return {r,rank:p.rank,gems:[75,125,200,320,500][r]};
}
module.exports={minute,week,entryTime,heatTime,weekStart,clock,state,enrol,advance,tableFor,checkIn,report,ranking,prize,prizeCount};
