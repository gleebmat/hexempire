const cupStamp={'.sv':'timestamp'};
function cupTime(at,withDate=false){
  const options={hour:'2-digit',minute:'2-digit',timeZoneName:'short'};
  if(withDate)Object.assign(options,{weekday:'short',month:'short',day:'numeric'});
  return new Intl.DateTimeFormat(gameLanguage,options).format(at);
}
function cupSchedule(time){return WeeklyCup.project(WeeklyCup.startAt(time),null,time)}
async function cupDatabase(action,fields={}){
  const owner=acc,uid=owner?.uid;
  if(!uid||!FB)throw Error('Sign in');
  const time=treasureTime(),start=fields.start||WeeklyCup.startAt(time);
  const ref=FB.db.ref('weeklyCups/'+start);
  const read=async()=>(await ref.once('value')).val()||{};
  let raw=await read();
  const value=()=>WeeklyCup.project(start,raw,treasureTime());
  let cup=value(),round=cup.rounds.at(-1);
  const lookup=()=>round?.tables.find(t=>t.seats.includes(uid));
  let table=lookup(),assigned=null;
  if(action==='enter'&&!raw.players?.[uid]){
    if(cup.stage!=='registration')throw Error('Registration closed');
    try{
      await FB.db.ref().update({['weeklyCups/'+start+'/players/'+uid]:{start,name:owner.n,at:cupStamp},['users/'+uid+'/pr/cupEntries/'+start]:true});
    }catch(error){if(!(await ref.child('players/'+uid).once('value')).val())throw error}
    raw=await read();cup=value();
  }
  if(action==='table'){
    if(cup.stage!=='playing'||!table||table.result)throw Error('No table');
    const key='m'+round.match;
    if(!table.ready[uid]&&time<=round.opens+90000){
      const arrival=ref.child('ready/'+key+'/'+uid);
      try{await arrival.set(cupStamp)}catch(error){if(!(await arrival.once('value')).val())throw error}
      raw=await read();cup=value();round=cup.rounds.at(-1);table=lookup();
    }
    if(table?.active.includes(uid)){
      const rng=Fortune.random(start+'/'+round.match+'/'+table.tid);
      for(let attempt=0;attempt<8&&!assigned;attempt++){
        const code=Array.from({length:5},()=>String.fromCharCode(65+Math.floor(rng()*26))).join('');
        // Whoever opens the room first hosts it, so the host is always a ruler who is here.
        const meta=FB.db.ref('rooms/'+code+'/meta'),candidate={start,heat:round.match,tid:table.tid,roster:table.seats,seats:table.active,host:uid,code,live:true,at:time};
        const matches=m=>m?.cup?.start===start&&m.cup.heat===round.match&&m.cup.tid===table.tid;
        const tx=await meta.transaction(m=>m?(matches(m)?m:undefined):{host:candidate.host,protocol:3,t:time,questsEnabled:false,cup:candidate});
        if(matches(tx.snapshot.val()))assigned=tx.snapshot.val().cup;
      }
      if(!assigned)throw Error('No free table');
    }
  }
  if(action==='start'){
    if(!table||fields.heat!==round.match||!table.active.includes(uid)||!/^[A-Z]{5}$/.test(fields.code||''))throw Error('No seat');
    const host=(await FB.db.ref('rooms/'+fields.code+'/meta').once('value')).val()?.cup;
    if(host?.start!==start||host.heat!==round.match||host.tid!==table.tid||host.host!==uid)throw Error('No seat');
  }
  if(action==='report'){
    const played=cup.rounds.find(r=>r.match===fields.heat)?.tables.find(t=>t.active.includes(uid));
    if(!played)throw Error('No seat');
    const dest=ref.child('votes/m'+fields.heat+'/'+uid),card=fields.scores.join(',');
    const saved=(await dest.once('value')).val();
    if(saved&&saved.card!==card)throw Error('Conflicting scorecard');
    if(!saved)try{await dest.set({at:cupStamp,card})}catch(error){if((await dest.once('value')).val()?.card!==card)throw error}
    raw=await read();cup=value();
  }
  const awardsPending=await claimCupAwards(owner,cup);
  const submitted=raw.votes?.['m'+round?.match]?.[uid];
  return {...cup,awardsPending,joined:!!raw.players?.[uid],waitingSeat:!!table?.ready[uid]&&!table.result&&!submitted,canSeat:cup.stage==='playing'&&!!table&&!table.result&&!submitted&&(table.active.includes(uid)||time<=round.opens+90000),assigned,confirmed:!!cup.rounds[fields.heat-1]?.tables.find(t=>t.seats.includes(uid))?.result};
}
function earnedMedal(cup,uid){
  const mine=cup.rows.find(p=>p.uid===uid);
  if(cup.stage!=='finished'||!mine?.games||mine.rank>cup.prizeSlots)return null;
  const rank=mine.rank,r=rank===1?4:rank===2?3:rank===3?2:rank<=Math.ceil(cup.prizeSlots/2)?1:0;
  return {rank,r};
}
async function claimCupAwards(owner,cup){
  const mine=cup.rows.find(p=>p.uid===owner.uid);if(!mine)return false;
  let pending=false;
  for(const round of cup.rounds){
    const table=round.tables.find(t=>t.seats.includes(owner.uid));
    const score=table?.result?.scores[table.seats.indexOf(owner.uid)];
    if(score==null||score<0)continue;
    const id=cup.start+'-m'+round.match;
    if(owner.pr?.treasury?.cupAwards?.[id])continue;
    // The regular match receipt includes all four competitors, including Master bots.
    const receipt=owner.pr?.results?.[['cup',cup.start,round.match,table.tid].join('-')];
    // A regular match payout may still be waiting for the connection to return.
    // Do not close this event's recovery journal until that receipt has arrived.
    if(!receipt||!Number.isInteger(receipt.pl)||receipt.pl<1||receipt.pl>4){pending=true;continue}
    const tier=[3,2,1,1][receipt.pl-1];
    await accountCommand(owner,{kind:'cupMatch',id,prizes:[Fortune.gems(Fortune.matchGems(score,receipt.pl,1)),Fortune.item('keys',tier),Fortune.item('chests',tier)]});
  }
  const medal=earnedMedal(cup,owner.uid);if(!medal||owner.pr?.treasury?.badges?.[cup.start])return pending;
  const {r,rank}=medal;
  await accountCommand(owner,{kind:'cupPrize',id:cup.start,r,rank,prizes:[Fortune.gems([75,125,200,320,500][r]),Fortune.item('keys',r),Fortune.item('chests',r)]});
  return pending;
}
async function recoverCupAwards(owner){
  if(!owner?.uid||!FB)return;
  const entries=owner.pr?.cupEntries||{};
  for(const stamp of Object.keys(entries)){
    if(acc!==owner)return;
    if(entries[stamp]==='settled'||treasureTime()<Number(stamp)+600000)continue;
    const v=await cupDatabase('status',{start:Number(stamp)});
    if(v.stage==='finished'&&!v.awardsPending&&acc===owner){
      await FB.db.ref('users/'+owner.uid+'/pr/cupEntries/'+stamp).set('settled');
      if(owner.pr?.cupEntries)owner.pr.cupEntries[stamp]='settled';
    }
  }
}
