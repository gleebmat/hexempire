/* Migration staging only. Secrets and player records stay in memory, never logs. */
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{createHash}=require('node:crypto');
const checkpoint=path.resolve(__dirname,'../output/firebase-migration-checkpoint.json');
const stable=v=>v&&typeof v==='object'?Array.isArray(v)?v.map(stable):Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
const digest=v=>createHash('sha256').update(JSON.stringify(stable(v))).digest('hex');
const auth=require('../tmp/festival-tools/node_modules/firebase-tools/lib/auth');
const SOURCE='hexdomino-6eea1',TARGET='hexempire-game';
const oldDB='https://hexdomino-6eea1-default-rtdb.europe-west1.firebasedatabase.app',newDB='https://hexempire-game-default-rtdb.europe-west1.firebasedatabase.app';
(async()=>{
 const account=auth.getGlobalDefaultAccount();if(!account)throw Error('Sign in with Firebase CLI first');
 const token=await auth.getAccessToken(account.tokens.refresh_token,[]);
 async function req(url,method='GET',body,headers={}){const r=await fetch(url,{method,headers:{Authorization:'Bearer '+token.access_token,'Content-Type':'application/json',...headers},body:body===undefined?undefined:JSON.stringify(body)});const text=await r.text();let value;try{value=JSON.parse(text)}catch{value={}};if(!r.ok)throw Error(method+' '+url.replace(/\?.*/, '')+' returned '+r.status+' '+(value.error?.message||value.error||''));return value}
 const admin='https://identitytoolkit.googleapis.com/admin/v2/projects/';
 const sourceConfig=await req(admin+SOURCE+'/config');
 let targetConfig;try{targetConfig=await req(admin+TARGET+'/config')}catch(e){console.log('Target Auth configuration unavailable: '+e.message)}
 console.log(JSON.stringify({sourceHashAvailable:!!sourceConfig.signIn?.hashConfig?.signerKey,targetAuth:!!targetConfig}));
 if(process.argv.includes('--billing')){const b=await req('https://cloudbilling.googleapis.com/v1/projects/'+TARGET+'/billingInfo');console.log(JSON.stringify({billingEnabled:!!b.billingEnabled}));}
 if(process.argv.includes('--verify')){
  const google=await req(admin+TARGET+'/defaultSupportedIdpConfigs/google.com');
  const a=await req(oldDB+'/.json'),b=await req(newDB+'/.json');
  assert.deepEqual(b,a,'Source and target data differ');
  assert(google.enabled,'Google provider is disabled');
  const prior=fs.existsSync(checkpoint)?JSON.parse(fs.readFileSync(checkpoint)):{};
  fs.writeFileSync(checkpoint,JSON.stringify({...prior,source:SOURCE,target:TARGET,dataHash:digest(b),verifiedAt:new Date().toISOString()},null,2));
  console.log(JSON.stringify({databaseMatches:true,googleEnabled:true,emailEnabled:targetConfig.signIn.email.enabled,profiles:Object.keys(b?.users||{}).length}));
 }
 if(process.argv.includes('--create-db')){
  await req('https://firebasedatabase.googleapis.com/v1beta/projects/'+TARGET+'/locations/europe-west1/instances?databaseId=hexempire-game-default-rtdb','POST',{type:'DEFAULT_DATABASE'});
  console.log('Default European database created.');
 }
 if(!process.argv.includes('--stage'))return;
 const config=await req(admin+TARGET+'/config?updateMask=signIn.email,authorizedDomains','PATCH',{signIn:{email:{enabled:true,passwordRequired:true}},authorizedDomains:[...new Set([...(targetConfig?.authorizedDomains||[]),'hexempire-game.web.app','hexempire-game.firebaseapp.com','hexempire.swiftmural8.chatgpt.site'])]});
 console.log('Email authentication configured; source remains unchanged.');
 if(!process.argv.includes('--copy'))return;
 if(fs.existsSync(checkpoint))assert(!JSON.parse(fs.readFileSync(checkpoint)).sourceReadOnly,'Migration complete: refusing to overwrite the live target');
 let sourceRules, frozen=false, copied=false;
 try {
 const targetData=await req(newDB+'/.json');
 assert(!targetData||process.argv.includes('--resync'),'Target is not empty; refusing overwrite');
 if(process.argv.includes('--cutover')){
  const saved=JSON.parse(fs.readFileSync(checkpoint));
  assert(!saved.sourceReadOnly,'Cutover already completed; do not overwrite the live target');
  assert.equal(saved.target,TARGET);assert.equal(saved.dataHash,digest(targetData),'Target changed since verification; reconcile before cutover');
  sourceRules=await req(oldDB+'/.settings/rules.json');
  fs.writeFileSync(path.resolve(__dirname,'../output/firebase-source-rules-backup.json'),JSON.stringify(sourceRules,null,2));
  const lock=v=>Array.isArray(v)?v.map(lock):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,k==='.write'?false:lock(x)])):v;
  const locked=lock(sourceRules);locked.rules['.write']=false;
  await req(oldDB+'/.settings/rules.json','PUT',locked);frozen=true;
 }
 const serverRequire=require('node:module').createRequire(require('node:path').resolve(__dirname,'../server/functions/package.json'));
 const {initializeApp}=serverRequire('firebase-admin/app');
 const {getAuth}=serverRequire('firebase-admin/auth');
 const credential={getAccessToken:async()=>({access_token:token.access_token,expires_in:3600})};
 const src=getAuth(initializeApp({credential,projectId:SOURCE},'migration-source'));
 const dst=getAuth(initializeApp({credential,projectId:TARGET},'migration-target'));
 const oldUsers=[];let page;
 do{const batch=await src.listUsers(1000,page);oldUsers.push(...batch.users);page=batch.pageToken}while(page);
 assert(oldUsers.every(u=>!u.providerData.some(p=>p.providerId==='password')||u.passwordHash),'Password hashes unavailable; refusing an incomplete account migration');
 const existing=await dst.listUsers(1000);assert(existing.users.every(u=>oldUsers.some(x=>x.uid===u.uid)),'New unrelated accounts exist: stop for reconciliation');
 const h=sourceConfig.signIn.hashConfig;
 const users=oldUsers.map(u=>({uid:u.uid,email:u.email,emailVerified:u.emailVerified,displayName:u.displayName,photoURL:u.photoURL,disabled:u.disabled,providerData:u.providerData,customClaims:u.customClaims,...(u.passwordHash?{passwordHash:Buffer.from(u.passwordHash,'base64'),passwordSalt:Buffer.from(u.passwordSalt||'','base64')}:{})}));
 const result=await dst.importUsers(users,{hash:{algorithm:'SCRYPT',key:Buffer.from(h.signerKey,'base64'),saltSeparator:Buffer.from(h.saltSeparator||'','base64'),rounds:h.rounds,memoryCost:h.memoryCost}});
 assert.equal(result.failureCount,0,'Account import failed');
 const data=await req(oldDB+'/.json'),rules=sourceRules||await req(oldDB+'/.settings/rules.json');
 await req(newDB+'/.json','PUT',data);await req(newDB+'/.settings/rules.json','PUT',rules);
 assert.deepEqual(await req(newDB+'/.json'),data,'Copied database differs');
 const migrated=(await dst.listUsers(1000)).users;
 assert.deepEqual(migrated.map(u=>u.uid).sort(),oldUsers.map(u=>u.uid).sort());
 for(const before of oldUsers){const after=migrated.find(u=>u.uid===before.uid);assert.equal(after.email,before.email);assert.deepEqual(after.providerData,before.providerData);assert.equal(after.passwordHash,before.passwordHash);assert.equal(after.passwordSalt,before.passwordSalt);assert.deepEqual(after.customClaims,before.customClaims);}
 copied=true;
 fs.writeFileSync(checkpoint,JSON.stringify({source:SOURCE,target:TARGET,dataHash:digest(data),accounts:users.length,sourceReadOnly:frozen,verifiedAt:new Date().toISOString()},null,2));
 console.log(JSON.stringify({accountsMigrated:users.length,databaseVerified:true,sourceReadOnly:frozen}));
 } finally {if(frozen&&!copied){await req(oldDB+'/.settings/rules.json','PUT',sourceRules);console.log('Source writes restored after incomplete migration.')}}
})().catch(e=>{console.error(e.name==='AssertionError'?'Migration verification stopped; private comparison values are not logged.':e.message);process.exitCode=1});
