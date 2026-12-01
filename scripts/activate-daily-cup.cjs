const fs=require('node:fs');
const auth=require('../tmp/festival-tools/node_modules/firebase-tools/lib/auth');
(async()=>{
 const a=auth.getGlobalDefaultAccount();if(!a)throw Error('Firebase sign-in required');
 const t=await auth.getAccessToken(a.tokens.refresh_token,[]);
 const headers={Authorization:'Bearer '+t.access_token,'Content-Type':'application/json'};
 const base='https://hexempire-game-default-rtdb.europe-west1.firebasedatabase.app';
 async function req(url,method='GET',body){const r=await fetch(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});const v=await r.json();if(!r.ok)throw Error(r.status+' '+JSON.stringify(v));return v}
 if(process.argv.includes('--logs')){const v=await req('https://logging.googleapis.com/v2/entries:list','POST',{resourceNames:['projects/hexempire-game'],filter:'(resource.type="cloud_scheduler_job" OR resource.labels.service_name="settledailyroyalcup")',orderBy:'timestamp desc',pageSize:12});console.log(JSON.stringify((v.entries||[]).map(e=>({at:e.timestamp,severity:e.severity,status:e.httpRequest?.status,message:e.textPayload||e.jsonPayload?.status||e.jsonPayload?.debugInfo,type:e.jsonPayload?.['@type']}))));return}
 const billing=await req('https://cloudbilling.googleapis.com/v1/projects/hexempire-game/billingInfo');
 console.log(JSON.stringify({billingEnabled:billing.billingEnabled}));
 const Cup=require('../ui/weekly-cup.js'),Fortune=require('../ui/fortune-rules.js');
 const service=require('../server/functions/daily-cup.cjs')({db:null,Cup,Fortune});
 if(process.argv.includes('--calendar')){
  const now=Date.now(),old=await req(base+'/cupCalendar.json'),next=service.calendar(now),patch={...next};
  fs.writeFileSync('output/cup-calendar-before-2026-11-22.json',JSON.stringify(old));
  for(const stamp of Object.keys(old||{}))if(Number(stamp)>now&&!next[stamp])patch[stamp]=null;
  await req(base+'/cupCalendar.json','PATCH',patch);
  console.log('Published 20:00 Vienna calendar; historical dates preserved.');
 }
 if(process.argv.includes('--verify')||process.argv.includes('--run')){
  const f=await req('https://cloudfunctions.googleapis.com/v2/projects/hexempire-game/locations/us-central1/functions');
  console.log(JSON.stringify((f.functions||[]).map(x=>({name:x.name.split('/').pop(),state:x.state,min:x.serviceConfig?.minInstanceCount,max:x.serviceConfig?.maxInstanceCount,memory:x.serviceConfig?.availableMemory}))));
  const j=await req('https://cloudscheduler.googleapis.com/v1/projects/hexempire-game/locations/us-central1/jobs');
  if(process.argv.includes('--run')){const job=(j.jobs||[]).find(x=>x.name.includes('settleDailyRoyalCup'));if(!job)throw Error('Scheduled job missing');await req('https://cloudscheduler.googleapis.com/v1/'+job.name+':run','POST',{});console.log('Requested one live settlement check.')}
  console.log(JSON.stringify({lastCalendarCheck:await req(base+'/festivalPrivate/dailyCupCalendar.json')}));
  console.log(JSON.stringify((j.jobs||[]).map(x=>({name:x.name.split('/').pop(),schedule:x.schedule,timeZone:x.timeZone,state:x.state,lastAttemptTime:x.lastAttemptTime,status:x.status}))));
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});
