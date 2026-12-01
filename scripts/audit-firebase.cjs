// Read-only production audit. Never print credentials or individual player records.
const auth=require('../tmp/festival-tools/node_modules/firebase-tools/lib/auth');
(async()=>{const account=auth.getGlobalDefaultAccount(),token=await auth.getAccessToken(account.tokens.refresh_token,[]),base='https://hexempire-game-default-rtdb.europe-west1.firebasedatabase.app';
 const get=async url=>{const r=await fetch(url,{headers:{Authorization:'Bearer '+token.access_token}});if(!r.ok)throw Error('Audit request failed: '+r.status);return r.json()};
 const rules=await get(base+'/.settings/rules.json'),users=await get(base+'/users.json'),calendar=await get(base+'/cupCalendar.json');
 const profiles=Object.values(users||{}).map(u=>u.pr),valid=n=>n==null||Number.isSafeInteger(n)&&n>=0;
 const writeRules=v=>v&&typeof v==='object'?Object.entries(v).reduce((n,[k,x])=>n+(k==='.write'&&x!==false?1:writeRules(x)),0):0;
 const report={accounts:profiles.length,missingProfiles:profiles.filter(p=>!p).length,invalidBalances:profiles.filter(p=>p&&!valid(p.d??0)).length,invalidRenown:profiles.filter(p=>p&&!valid(p.rp??0)).length,invalidInventory:profiles.filter(p=>p&&['keys','chests'].some(k=>Object.values(p.treasury?.[k]||{}).some(n=>!valid(n)))).length,calendarDates:Object.keys(calendar||{}).length,rootRead:rules.rules['.read']??false,rootWrite:rules.rules['.write']??false,clientProfileWrites:!!rules.rules.users?.['$uid']?.pr?.['.write']};
 const anonymous=await fetch(base+'/users.json');report.anonymousUserListDenied=anonymous.status===401||anonymous.status===403;
 delete report.clientProfileWrites;report.clientUserWriteRules=writeRules(rules.rules.users);
 require('node:fs').writeFileSync('output/production-audit.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
})().catch(e=>{console.error(e.message);process.exitCode=1});
