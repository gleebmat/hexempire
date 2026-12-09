'use strict';
// Royal Cup edge cases: players who leave mid-match, no-shows and stalled tables.
const assert=require('node:assert/strict');
const Cup=require('../ui/weekly-cup.js');
const start=Date.parse('2026-12-10T19:00Z'),opens=start+600000,minute=60000;
const players=ids=>Object.fromEntries(ids.map(uid=>[uid,{name:uid}]));

// 1. Two humans; one leaves mid-match. The remaining ruler's card marks them -1.
{
  const raw={players:players(['a','b']),ready:{m1:{a:opens+1000,b:opens+2000}},votes:{m1:{}}};
  const seats=Cup.project(start,raw,opens+3000).rounds[0].tables[0].seats;
  const card=seats.map(id=>id==='a'?120:-1).join(',');
  raw.votes.m1.a={at:opens+8*minute,card};
  // Strict majority (2 of 2) is impossible; the table settles after the grace period.
  let cup=Cup.project(start,raw,opens+8*minute+60000);
  assert.equal(cup.rounds[0].tables[0].result,null,'not before the grace period');
  cup=Cup.project(start,raw,opens+8*minute+120000);
  const result=cup.rounds[0].tables[0].result;
  assert(result,'confirmed by the ruler who stayed');
  assert.equal(result.at,opens+8*minute+120000);
  assert.equal(cup.rows.find(r=>r.uid==='a').crowns,120);
  assert.equal(cup.rows.find(r=>r.uid==='b').games,0);
  assert.equal(cup.rounds.length,2,'match 2 opens without waiting for the deadline');
}

// 2. A ruler marked absent who did vote voids that card (no forged withdrawals).
{
  const raw={players:players(['a','b']),ready:{m1:{a:opens+1000,b:opens+2000}},votes:{m1:{}}};
  const seats=Cup.project(start,raw,opens+3000).rounds[0].tables[0].seats;
  raw.votes.m1.a={at:opens+8*minute,card:seats.map(id=>id==='a'?300:-1).join(',')};
  raw.votes.m1.b={at:opens+8*minute+30000,card:seats.map(id=>id==='a'?300:200).join(',')};
  const cup=Cup.project(start,raw,opens+10*minute);
  assert.equal(cup.rounds[0].tables[0].result,null,'disputed cards need a strict majority');
}

// 3. Strict majority still settles immediately.
{
  const raw={players:players(['a','b','c']),ready:{m1:{a:opens+1000,b:opens+1000,c:opens+1000}},votes:{m1:{}}};
  const seats=Cup.project(start,raw,opens+2000).rounds[0].tables[0].seats,card=seats.map((_,i)=>100+i).join(',');
  raw.votes.m1.a={at:opens+9*minute,card};raw.votes.m1.b={at:opens+9*minute+5000,card};
  const cup=Cup.project(start,raw,opens+9*minute+6000);
  assert.equal(cup.rounds[0].tables[0].result.at,opens+9*minute+5000);
}

// 4. Registrants who never arrived are not drawn again after match 1.
{
  const ids=Array.from({length:8},(_,i)=>'u'+i),raw={players:players(ids),ready:{m1:{}},votes:{m1:{}}};
  const first=Cup.project(start,raw,opens+1000).rounds[0];
  // Only one table's rulers arrive; the other table is empty after check-in.
  const seated=first.tables[0].seats;
  seated.forEach(id=>raw.ready.m1[id]=opens+1000);
  const card=seated.map((_,i)=>50+i).join(',');
  seated.forEach((id,i)=>raw.votes.m1[id]={at:opens+10*minute+i,card});
  const cup=Cup.project(start,raw,opens+11*minute);
  assert.equal(cup.rounds.length,2);
  const second=cup.rounds[1];
  assert.deepEqual(second.tables.flatMap(t=>t.seats).sort(),[...seated].sort(),'only present rulers are drawn');
}

// 5. A table nobody reports for ends at the 16-minute deadline, not 25.
{
  const raw={players:players(['a']),ready:{m1:{a:opens+1000}},votes:{}};
  const cup=Cup.project(start,raw,opens+16*minute);
  assert.equal(cup.rounds.length,2);assert.equal(cup.rounds[1].opens,opens+16*minute);
}

// 6. Everyone leaves: remaining matches resolve at once and the Cup finishes.
{
  const raw={players:players(['a','b']),ready:{},votes:{}};
  const cup=Cup.project(start,raw,opens+2*minute);
  assert.equal(cup.stage,'finished');
}
console.log('Passed Cup resilience: early-leaver confirmation, forged-withdrawal guard, strict majority, no-show draws, 16-minute deadline and empty events.');
