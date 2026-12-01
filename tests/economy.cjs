'use strict';
const assert=require('node:assert/strict'),F=require('../ui/fortune-rules.js');
const samples=20000,report=[];
for(const rate of [.25,.5,1])for(let place=1;place<=4;place++){
 assert(F.matchGems(0,place,rate)>0);
 assert(F.matchGems(50000,place,rate)<=520*rate);
 assert(F.matchGems(1000,place,rate)<=F.matchGems(2500,place,rate));
 assert.equal(F.matchGems(2500,place,rate),F.matchGems(50000,place,rate),'Large boards do not inflate shop currency');
}
for(let r=0;r<5;r++){
 const rule=F.particleDrops[r],pair=F.supplyPrice('chests',r)+F.supplyPrice('keys',r);
 let drops=0,total=0;
 for(let i=0;i<samples;i++){
  const roll=(i+.5)/samples,prizes=F.chestLoot(r,roll,i),particles=prizes.find(p=>p.kind==='particles');
  assert(prizes[0].n>=F.contents[r][0]&&prizes[0].n<=F.contents[r][1]);
  if(particles){drops++;total+=particles.n;assert(particles.n>=rule.min&&particles.n<=rule.max)}
 }
 assert(Math.abs(drops/samples-rule.chance)<.015,'Observed drop probability');
 assert(Math.abs(total/samples-rule.chance*(rule.min+rule.max)/2)<.2,'Observed particle yield');
 const p={d:pair,treasury:{keys:{},chests:{}}};
 assert(F.apply(p,{kind:'supply',stock:'chests',r,expected:0}));
 assert(F.apply(p,{kind:'supply',stock:'keys',r,expected:1}));
 assert.equal(p.d,0);
 const open={kind:'open',stock:'chests',r,expected:2,roll:.37};
 const result=F.apply(p,open),saved=JSON.stringify(p);
 assert(result);assert(!F.apply(p,open));assert.equal(JSON.stringify(p),saved);
 assert.equal(p.treasury.particles||0,result.prizes.find(v=>v.kind==='particles')?.n||0);
 assert.equal(p.treasury.chests[r],0);assert.equal(p.treasury.keys[r],0);
 const averageGems=(F.contents[r][0]+F.contents[r][1])/2;
 const spinCost=(pair-averageGems)*10/(total/samples);
 assert(spinCost>280&&spinCost<370,'Similar particle purchasing power across rarities');
 assert(pair>F.contents[r][1]+F.resale.keys[r]+F.resale.chests[r],'No guaranteed gem resale loop');
 assert(F.designPrices[0]>spinCost*2,'Direct guaranteed purchase costs more than expected random cosmetic');
 report.push({rarity:F.rarities[r],pair,dropRate:Math.round(drops/samples*1000)/10,meanParticles:total/samples,netGemsPerSpin:Math.round(spinCost)});
}
console.log('Passed chest drops, probability distribution, purchases, retry safety and economy bounds.',JSON.stringify(report));
