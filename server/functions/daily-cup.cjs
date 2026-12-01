'use strict';

// The shared draw reconstructs the same majority-confirmed result on every client
// and on the server. It is not a replacement for authoritative move validation.
module.exports=function createDailyCupService({db,Cup,Fortune}){
  function calendar(now,days=400){
    const dates={};let start=Cup.onDate(now);
    for(let i=0;i<days;i++){dates[String(start)]=true;start=Cup.nextStart(start)}
    return dates;
  }
  function medal(cup,uid){
    const row=cup.rows.find(p=>p.uid===uid);
    if(cup.stage!=='finished'||!row?.games||row.rank>cup.prizeSlots)return null;
    const rank=row.rank,r=rank===1?4:rank===2?3:rank===3?2:rank<=Math.ceil(cup.prizeSlots/2)?1:0;
    return {rank,r};
  }
  function creditProfile(profile,cup,uid){
    if(!profile)return {profile,pending:true};
    const p=profile,t=Fortune.treasury(p);let pending=false;
    for(const round of cup.rounds){
      const table=round.tables.find(t=>t.seats.includes(uid));
      const score=table?.result?.scores[table.seats.indexOf(uid)];
      if(score==null||score<0)continue;
      const id=cup.start+'-m'+round.match;
      if(t.cupAwards?.[id])continue;
      const receipt=p.results?.[['cup',cup.start,round.match,table.tid].join('-')];
      if(!receipt||!Number.isInteger(receipt.pl)||receipt.pl<1||receipt.pl>4){pending=true;continue}
      const tier=[3,2,1,1][receipt.pl-1];
      // Use the current reward table, not an arbitrary amount supplied in a receipt.
      const gems=Fortune.matchGems(score,receipt.pl,1);
      Fortune.apply(p,{kind:'cupMatch',id,prizes:[Fortune.gems(gems),Fortune.item('keys',tier),Fortune.item('chests',tier)]});
    }
    const award=medal(cup,uid);
    if(award&&!t.badges[cup.start]){
      const {r,rank}=award;
      Fortune.apply(p,{kind:'cupPrize',id:cup.start,r,rank,prizes:[Fortune.gems([75,125,200,320,500][r]),Fortune.item('keys',r),Fortune.item('chests',r)]});
    }
    if(cup.stage==='finished'&&!pending)(p.cupEntries||={})[cup.start]='settled';
    return {profile:p,pending};
  }
  async function settle(start,raw,now){
    const cup=Cup.project(Number(start),raw,now),pending=[];
    if(cup.stage==='waiting'||cup.stage==='registration')return {cup,pending};
    for(const row of cup.rows){
      let missing=false;
      await db.ref('users/'+row.uid+'/pr').transaction(profile=>{
        const result=creditProfile(profile,cup,row.uid);missing=result.pending;
        return result.profile||undefined;
      });
      if(missing)pending.push(row.uid);
    }
    if(cup.stage==='finished'){
      // Public display data only; inventories and balances remain in private profiles.
      await db.ref('cupResults/'+start).set({start:Number(start),finishedAt:now,entrants:cup.entrants,prizeSlots:cup.prizeSlots,rows:cup.rows});
      await db.ref('festivalPrivate/dailyCupSettlement/'+start).set({at:now,pending:pending.length,complete:!pending.length});
    }
    return {cup,pending};
  }
  async function tick(now=Date.now()){
    const today=String(Cup.onDate(now));
    const meta=db.ref('festivalPrivate/dailyCupCalendar');
    if((await meta.child('day').get()).val()!==today){
      await db.ref('cupCalendar').update(calendar(now));
      await meta.set({day:today,at:now});
    }
    // A bounded recent window also catches a missed scheduler run. Older pending
    // awards remain recoverable through the player's existing cupEntries journal.
    // Read tiny calendar keys first, never download all completed scorecards.
    const recent=await db.ref('cupCalendar').orderByKey().startAt(String(now-7*Cup.day)).endAt(String(now)).get();
    const entries=Object.keys(recent.val()||{}).filter(start=>Number(start)>=now-7*Cup.day&&Number(start)<=now);
    for(const start of entries){
      const complete=(await db.ref('festivalPrivate/dailyCupSettlement/'+start+'/complete').get()).val();
      if(complete)continue;
      const raw=(await db.ref('weeklyCups/'+start).get()).val();
      if(raw)await settle(start,raw,now);
    }
    return {checked:entries.length};
  }
  return {calendar,medal,creditProfile,settle,tick};
};
