const fs=require('fs'),auth=require('../tmp/festival-tools/node_modules/firebase-tools/lib/auth');
(async()=>{const out=[];for(const a of auth.getAllAccounts()){
 const token=await auth.getAccessToken(a.tokens.refresh_token,[]),headers={Authorization:'Bearer '+token.access_token};
 async function get(url){const r=await fetch(url,{headers});const v=await r.json();return r.ok?v:{unavailable:r.status,message:v.error?.message}}
 const report={account:a.user.email};
 const projects=await get('https://cloudresourcemanager.googleapis.com/v1/projects');report.projects=[];
 for(const p of projects.projects||[]){const b=await get('https://cloudbilling.googleapis.com/v1/projects/'+p.projectId+'/billingInfo');report.projects.push({id:p.projectId,name:p.name,state:p.lifecycleState,billingEnabled:b.billingEnabled,billingAccount:b.billingAccountName})}
 const accounts=await get('https://cloudbilling.googleapis.com/v1/billingAccounts');report.billing=[];
 for(const b of accounts.billingAccounts||[]){const budgets=await get('https://billingbudgets.googleapis.com/v1/'+b.name+'/budgets');report.billing.push({name:b.name,displayName:b.displayName,open:b.open,masterBillingAccount:b.masterBillingAccount,budgets})}
 report.billingError=accounts.unavailable;out.push(report);
 }fs.writeFileSync('output/billing-audit.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out));
})().catch(e=>{console.error(e.message);process.exitCode=1});
