'use strict';
// Crown Road season track, first victory of the day and Royal Tribute.
const assert=require('node:assert/strict');
let now=Date.parse('2026-12-10T12:00:00Z');
global.treasureTime=()=>now;
const Fortune=require('../ui/fortune-rules.js');
const thresholds=[0,750,2400,5400,10500,18000];
const finish=(id,pl,extra={})=>({kind:'finish',id,owner:'u',sc:500,pl,real:false,thresholds,d:100,rp:20,questGems:0,questCrowns:0,daily:null,...extra});

// First victory of the day doubles Gems once per day; Glory accumulates.
{
  const p={d:0};
  const a=Fortune.apply(p,finish('m1',1)).reward;
  assert.equal(a.firstWin,100);assert.equal(a.d,200);assert.equal(a.glory,25+45+40);
  const b=Fortune.apply(p,finish('m2',1)).reward;
  assert.equal(b.firstWin,undefined);assert.equal(b.d,100);assert.equal(b.glory,70+10);assert.equal(b.streak,2);
  assert.equal(Fortune.apply(p,finish('m2',1)).existing,true,'replay is idempotent');
  assert.equal(p.pass.g,190);
  now+=86400000;
  assert.equal(Fortune.apply(p,finish('m3',2)).reward.firstWin,undefined,'only a win counts');
  assert.equal(Fortune.apply(p,finish('m4',1)).reward.firstWin,100,'new day, new bonus');
  // A loss ends the streak; wins rebuild it and the bonus stops at +30.
  for(const id of ['s1','s2','s3','s4']){Fortune.apply(p,finish(id,1))}
  const s5=Fortune.apply(p,finish('s5',1)).reward;assert.equal(s5.streak,6);assert.equal(s5.streakGlory,30);assert.equal(s5.glory,70+30);
  // Cup matches earn double Glory.
  assert.equal(Fortune.apply(p,finish('cup-1-1-t0',4)).reward.glory,(25+12)*2);
}

// Tiers unlock every 80 Glory and are claimed once; the final tier grants the season design.
{
  const p={d:0};Fortune.passState(p,now).g=Fortune.passStep*Fortune.passTiers;
  const season=Fortune.season(now);
  assert.equal(Fortune.apply(p,{kind:'passClaim',tier:31,season}),null);
  assert.equal(Fortune.apply(p,{kind:'passClaim',tier:1,season:season-1}),null,'old seasons cannot be claimed');
  assert.deepEqual(Fortune.apply(p,{kind:'passClaim',tier:1,season}).prizes,[{kind:'gems',n:35}]);
  assert.equal(p.d,35);
  assert.equal(Fortune.apply(p,{kind:'passClaim',tier:1,season}),null,'claimed once');
  Fortune.apply(p,{kind:'passClaim',tier:5,season});assert.equal(p.treasury.chests[0],1);assert.equal(p.treasury.keys[0],1);
  Fortune.apply(p,{kind:'passClaim',tier:25,season});assert.equal(p.treasury.chests[4],1);
  assert.equal(Fortune.apply(p,{kind:'passClaim',tier:30,season,design:'kingdom-x'}).prizes[0].id,'kingdom-x');
  assert.equal(p.cosmetics.owned['kingdom-x'],1);
  // Locked tier
  const q={d:0};Fortune.passState(q,now).g=Fortune.passStep*2-1;
  assert.equal(Fortune.apply(q,{kind:'passClaim',tier:2,season}),null);
  assert(Fortune.apply(q,{kind:'passClaim',tier:1,season}));
  // A new month starts a fresh track.
  const later=Date.parse('2027-01-02T00:00:00Z');assert.equal(Fortune.passState(q,later).g,0);
}

// Royal Tribute accrues for up to eight hours at the arena's rate.
{
  const p={d:0,t:2};
  assert.equal(Fortune.apply(p,{kind:'tribute',at:now}).started,true);
  assert.equal(Fortune.apply(p,{kind:'tribute',at:now+60000}),null,'nothing to collect yet');
  const t0=now;now=t0+3600000*2;
  assert.equal(Fortune.apply(p,{kind:'tribute',at:now}).prizes[0].n,28);
  assert.equal(Fortune.apply(p,{kind:'tribute',at:now}).existing,true,'replay pays nothing');
  now=t0+3600000*32;
  assert.equal(Fortune.apply(p,{kind:'tribute',at:now}).prizes[0].n,8*14,'capped at eight hours');
  assert.equal(Fortune.apply(p,{kind:'tribute',at:now+3600000}),null,'future clock rejected');
  assert.equal(p.d,28+112);
}
console.log('Passed Crown Road tiers and claims, first-victory bonus, cup Glory, monthly reset and Royal Tribute accrual.');
