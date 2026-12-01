const assert=require('node:assert/strict'),F=require('../ui/fortune-rules.js');
const command={kind:'finish',id:'valid-match',owner:'test',sc:100,pl:2,d:192,rp:22,thresholds:[0,500,1600,3600,7000,12000]};
for(const patch of [{d:NaN},{d:-1},{sc:Infinity},{pl:0},{pl:5},{rp:'20'},{questGems:-1},{thresholds:[500,0]},{id:'__proto__'},{id:'bad/id'}]){
 const p={d:30},before=JSON.stringify(p);assert.equal(F.apply(p,{...command,...patch}),null,JSON.stringify(patch));assert.equal(JSON.stringify(p),before,'Rejected match must not mutate savings');
}
const fresh={};assert.equal(F.apply(fresh,{kind:'purchase',id:'kingdom-test',price:100}),null);assert(!Number.isNaN(fresh.d));
const p={d:30};assert(F.apply(p,command));assert.equal(p.d,222);const saved=JSON.stringify(p);assert(F.apply(p,command).existing);assert.equal(JSON.stringify(p),saved);
console.log('Malformed rewards rejected without mutating balances; missing legacy quest fields default safely; replay remains idempotent.');
