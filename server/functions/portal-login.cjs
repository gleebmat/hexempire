'use strict';
/* Players of a game site keep one HexEmpire account: the site confirms who they are, then the
   player receives a sign-in token for the account that belongs to that site identity. */
const {createHash}=require('node:crypto');
const CRAZY_GAME=227259, CRAZY_KEYS='https://userportal.crazygames.com/.well-known/jwks.json';
const Y8_APP='6b1f1e5ad2338c4cb7d63d3a', Y8_PROFILE='https://account.y8.com/api/profile';
const accountId=(site,id)=>site+'-'+(/^[\w-]{1,100}$/.test(id)?id:createHash('sha256').update(id).digest('hex').slice(0,40));
const playerName=value=>String(value||'').replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,20)||'Ruler';

let crazyKeys;
async function crazyGamesPlayer(token){
  const {createRemoteJWKSet,jwtVerify}=require('jose');
  crazyKeys||=createRemoteJWKSet(new URL(CRAZY_KEYS));
  const {payload}=await jwtVerify(token,crazyKeys,{algorithms:['RS256']});
  // Without this check a token from any other game could open an account here.
  if(String(payload.gameId)!==String(CRAZY_GAME)||!payload.userId||!payload.exp)throw Error('Token of another game');
  return {uid:accountId('cg',String(payload.userId)),name:playerName(payload.username)};
}
async function y8Player(token){
  const response=await fetch(Y8_PROFILE,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('Profile refused');
  const profile=await response.json();
  if(profile.client_id!==Y8_APP||!profile.pid)throw Error('Token of another game');
  return {uid:accountId('y8',String(profile.pid)),name:playerName(profile.nickname)};
}

module.exports=({db,auth,fail,check={crazygames:crazyGamesPlayer,y8:y8Player}})=>async request=>{
  const {provider,token}=request.data||{};
  if(!Object.hasOwn(check,provider)||typeof token!=='string'||!/^[\w.~+/=-]{1,8192}$/.test(token))fail('invalid-argument','Unknown sign-in.');
  let player;try{player=await check[provider](token)}catch{fail('unauthenticated','The sign-in was not confirmed.')}
  const {uid,name}=player,account=db.ref('users/'+uid);
  // The proof of entry comes first: progress may only move when the player can follow it.
  const entry=await auth.createCustomToken(uid);
  // A guest who signs in brings the progress along, unless the account already has its own.
  const guest=request.auth?.token?.firebase?.sign_in_provider==='anonymous'?request.auth.uid:null;
  const old=guest&&(await db.ref('users/'+guest).get()).val();
  if(old){
    if(old.pr)delete old.pr.cupEntries;
    let moved=false;
    const result=await account.transaction(v=>{moved=!v;return v||{...old,n:name}});
    if(result.committed&&moved)await db.ref().update({['users/'+guest]:null,['standings/'+guest]:null});
  }
  if((await account.child('n').get()).exists())await account.child('n').set(name);
  return {token:entry,uid,name};
};
