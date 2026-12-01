const fs=require('node:fs'),auth=require('../tmp/festival-tools/node_modules/firebase-tools/lib/auth');
(async()=>{
 const a=auth.getGlobalDefaultAccount(),t=await auth.getAccessToken(a.tokens.refresh_token,[]),url='https://hexdomino-6eea1-default-rtdb.europe-west1.firebasedatabase.app';
 const headers={Authorization:'Bearer '+t.access_token};
 const response=await fetch(url+'/.settings/rules.json',{headers:{...headers,'X-Firebase-ETag':'true'}});if(!response.ok)throw Error('Could not read current rules');
 const etag=response.headers.get('etag');
 const current=await response.json(),before=JSON.stringify(current);fs.writeFileSync('tmp/rules-before-daily-live.json',JSON.stringify(current,null,2));
 const patch=JSON.parse(fs.readFileSync('server/weekly-cup.rules.json'));
 function merge(a,b){for(const[k,v]of Object.entries(b)){if(v&&typeof v==='object'&&!Array.isArray(v))merge(a[k]||={},v);else a[k]=v}}
 merge(current,patch);
 // The rules endpoint may omit ETags. Re-read immediately before publication
 // and abort if anything changed since the fresh read; never use an old backup.
 const check=await fetch(url+'/.settings/rules.json',{headers});if(!check.ok||JSON.stringify(await check.json())!==before)throw Error('Rules changed during preparation; publication cancelled');
 const saved=await fetch(url+'/.settings/rules.json',{method:'PUT',headers:{...headers,'Content-Type':'application/json',...(etag?{'if-match':etag}:{})},body:JSON.stringify(current)});
 if(!saved.ok)throw Error('Rules not published: '+saved.status+' '+await saved.text());
 const Cup=require('../ui/weekly-cup.js'),Fortune=require('../ui/fortune-rules.js');const service=require('../server/functions/daily-cup.cjs')({db:null,Cup,Fortune});
 const calendar=await fetch(url+'/cupCalendar.json',{method:'PATCH',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(service.calendar(Date.now()))});if(!calendar.ok)throw Error('Calendar publication failed');
 console.log('Fresh remote rules rechecked and merged. Daily calendar published; account records untouched.');
})().catch(e=>{console.error(e.message);process.exitCode=1});
