/* The draw is reconstructed from immutable, server-timestamped entries and scorecards.
   All participants therefore see the same tables, including after a reconnect. */
const WeeklyCup = (() => {
  const minute=60000, day=86400000, week=7*day, zone='Europe/Vienna';
  const rules=typeof Fortune!=='undefined'?Fortune:require('./fortune-rules.js');
  const localDate=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
  const localClock=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  // A full match lasts at most ~12 minutes (9 × 76 s phases plus quest/lobby time).
  // A shorter deadline keeps one abandoned table from stalling every other table.
  const checkIn=90000, matchLimit=16*minute, grace=2*minute;
  const parts=(format,time)=>Object.fromEntries(format.formatToParts(time).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
  function onDate(time,offset=0){
    const p=parts(localDate,time),date=new Date(Date.UTC(p.year,p.month-1,p.day+offset));
    const wall=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate(),20);
    let utc=wall;
    // Convert 20:00 local wall time to UTC. This hour is never ambiguous at DST changes.
    for(let i=0;i<2;i++){const c=parts(localClock,utc);utc+=wall-Date.UTC(c.year,c.month-1,c.day,c.hour,c.minute)}
    return utc;
  }
  const nextStart=start=>onDate(start,1),previousStart=start=>onDate(start,-1);
  function startAt(time){
    const today=onDate(time);return time<today-15*minute?previousStart(today):today;
  }
  function draw(ids,start,match,history){
    const rng=rules.random('cup/draw/'+start+'/'+match),pool=[...ids].sort(),tables=[];
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    while(pool.length){
      const seats=[pool.pop()];
      while(seats.length<4&&pool.length){
        const cost=id=>seats.reduce((n,other)=>n+(history.get([id,other].sort().join('/'))||0),0);
        let best=0;
        for(let i=1;i<pool.length;i++)if(cost(pool[i])<cost(pool[best]))best=i;
        seats.push(pool.splice(best,1)[0]);
      }
      for(const a of seats)for(const b of seats)if(a<b){const k=a+'/'+b;history.set(k,(history.get(k)||0)+1)}
      tables.push(seats);
    }
    return tables;
  }
  // `limit` is the table deadline; `now` is the moment being projected.
  function resultFor(seats,active,votes,opens,limit,now){
    const closes=Math.min(limit,now),counts=new Map(),cards=new Map(),majority=Math.floor(active.length/2)+1;
    let strict=null;
    for(const uid of [...active].sort((a,b)=>(votes[a]?.at||0)-(votes[b]?.at||0))){
      const vote=votes[uid];if(!vote||vote.at<opens||vote.at>closes||typeof vote.card!=='string')continue;
      const scores=vote.card.split(',').map(Number);
      if(scores.length!==seats.length||scores[seats.indexOf(uid)]<0||!scores.every((v,i)=>Number.isSafeInteger(v)&&v>=-1&&v<=50000&&(active.includes(seats[i])||v===-1)))continue;
      const count=1+(counts.get(vote.card)||0);counts.set(vote.card,count);
      if(!cards.has(vote.card))cards.set(vote.card,{first:vote.at,scores,voters:[]});
      cards.get(vote.card).voters.push(vote.at);
      if(!strict&&count>=majority)strict={at:vote.at,scores};
    }
    // Players who left mid-match are marked -1 on the scorecard and cannot vote.
    // After a grace period, a majority of the rulers who stayed may confirm.
    // The card is void if a ruler it calls absent submitted any vote by then.
    let fallback=null;
    for(const card of cards.values()){
      const at=Math.min(card.first+grace,limit);
      if(at>closes||fallback&&fallback.at<=at)continue;
      const present=seats.filter((id,i)=>active.includes(id)&&card.scores[i]>=0);
      const support=card.voters.filter(t=>t<=at).length;
      const disputed=seats.some((id,i)=>card.scores[i]<0&&votes[id]&&votes[id].at>=opens&&votes[id].at<=at);
      if(present.length&&support>=Math.floor(present.length/2)+1&&!disputed)fallback={at,scores:card.scores};
    }
    if(strict&&fallback)return strict.at<=fallback.at?strict:fallback;
    return strict||fallback;
  }
  function project(start,raw,time){
    const players=raw?.players||{},ids=Object.keys(players),history=new Map();
    const rows=ids.map(uid=>({uid,name:players[uid].name,crowns:0,games:0})),byId=new Map(rows.map(row=>[row.uid,row]));
    let opens=start+10*minute,stage=time<start-15*minute?'waiting':time<opens?'registration':'playing';
    const rounds=[],present=new Set();
    if(stage==='playing')for(let match=1;match<=5;match++){
      const closes=opens+matchLimit,ready=raw?.ready?.['m'+match]||{},votes=raw?.votes?.['m'+match]||{};
      // From match 2, only rulers who took a seat earlier are drawn. Registrants who
      // never arrived no longer split the field into half-empty tables.
      const pool=match===1?ids:ids.filter(id=>present.has(id));
      const tables=draw(pool,start,match,history).map((seats,i)=>{
        const arrived=seats.filter(id=>ready[id]>=opens&&ready[id]<=Math.min(time,opens+checkIn));
        const active=arrived.length===seats.length||time>=opens+checkIn?arrived:[];
        active.forEach(id=>present.add(id));
        const seatedAt=arrived.length===seats.length?Math.max(...arrived.map(id=>ready[id])):opens+checkIn;
        const result=resultFor(seats,active,votes,seatedAt,closes,time);
        if(result)seats.forEach((id,j)=>{if(result.scores[j]>=0){const row=byId.get(id);row.crowns+=result.scores[j];row.games++}});
        return {tid:'t'+i,seats,active,result,ready,ended:result?.at||(!active.length&&time>=opens+checkIn?opens+checkIn:closes)};
      });
      rounds.push({match,opens,closes,tables});
      const ended=tables.length?Math.max(...tables.map(t=>t.ended)):opens;
      if(time<ended)break;
      if(match===5){stage='finished';break}
      opens=ended;
    }
    rows.sort((a,b)=>b.crowns-a.crowns||b.games-a.games||(a.uid<b.uid?-1:1));
    rows.forEach((p,i)=>{p.rank=i&&rows[i-1].crowns===p.crowns?rows[i-1].rank:i+1});
    return {start,stage,rounds,heat:rounds.length,rows,entrants:ids.length,prizeSlots:Math.min(ids.length,Math.max(ids.length<4?1:3,Math.ceil(ids.length/10))),next:stage==='finished'?nextStart(start):stage==='registration'?start+10*minute:rounds.at(-1)?.closes||start-15*minute};
  }
  return {minute,day,week,zone,onDate,nextStart,previousStart,startAt,project};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=WeeklyCup;
