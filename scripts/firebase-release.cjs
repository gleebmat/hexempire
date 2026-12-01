/* Uses existing Firebase CLI credentials in memory; never logs tokens or player data. */
const fs=require('node:fs');
const auth=require('../tmp/festival-tools/node_modules/firebase-tools/lib/auth');
(async()=>{
 const account=auth.getGlobalDefaultAccount();if(!account)throw Error('Firebase sign-in required');
 const token=await auth.getAccessToken(account.tokens.refresh_token,[]);
 const project='hexdomino-6eea1',origin='hexempire.swiftmural8.chatgpt.site';
 async function request(url,method='GET',body){const r=await fetch(url,{method,headers:{Authorization:'Bearer '+token.access_token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const data=await r.json();if(!r.ok)throw Error(method+' '+r.status+' '+(data.error?.message||'Request failed'));return data}
 const base='https://identitytoolkit.googleapis.com/admin/v2/projects/'+project;
 const config=await request(base+'/config');
 if(process.argv.includes('--configure')){
  await request(base+'/config?updateMask=authorizedDomains','PATCH',{authorizedDomains:[...new Set([...(config.authorizedDomains||[]),origin])]});
 }
 if(process.argv.includes('--rename')){await request('https://firebase.googleapis.com/v1beta1/projects/'+project+'?updateMask=displayName','PATCH',{displayName:'HexEmpire'});}
 let google;try{google=await request(base+'/defaultSupportedIdpConfigs/google.com')}catch{}
 if(process.argv.includes('--audit')){
  const data=await request('https://hexdomino-6eea1-default-rtdb.europe-west1.firebasedatabase.app/users.json?orderBy=%22%24key%22&limitToFirst=3');
  const rows=Object.values(data||{}),profiles=rows.map(x=>x.pr).filter(Boolean);
  console.log(JSON.stringify({sampledAccounts:rows.length,profiles:profiles.length,withSpins:profiles.filter(p=>Number.isInteger(p.treasury?.spinDay)).length,withGifts:profiles.filter(p=>Number.isInteger(p.treasury?.giftDay)).length,withInventory:profiles.filter(p=>p.treasury).length,withMatchReceipts:profiles.filter(p=>p.results).length,invalidBalances:profiles.filter(p=>typeof p.d!=='number'||p.d<0).length}));
 }
 console.log(JSON.stringify({emailPassword:config.signIn?.email?.enabled,googleEnabled:!!google?.enabled,siteAuthorized:(config.authorizedDomains||[]).includes(origin)||process.argv.includes('--configure')}));
})();
