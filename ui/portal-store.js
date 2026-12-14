/* CrazyGames package only: progress lives in the portal's Data module, which follows the player's
   CrazyGames account. The packaging script points the game's storage here and marks the game scripts
   as waiting, because saved progress must be loaded before they run. */
window.HexStore=window.localStorage;
(async()=>{
  const KEY='hexempire',within=(promise,ms)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(Error('Portal timeout')),ms))]);
  const splash=document.createElement('div');splash.id='portal-splash';splash.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:#10261e';
  splash.innerHTML='<img src="assets/ui/emblem-96.png" width="96" height="96" alt="">';document.body.append(splash);
  const sdk=window.CrazyGames?.SDK;
  try{
    if(!sdk)throw Error('Portal kit unavailable');
    window.hexPortalReady=sdk.init();await within(window.hexPortalReady,6000);
    try{sdk.game.loadingStart()}catch{}
    const saved=JSON.parse(sdk.data.getItem(KEY)||'{}');
    let frozen=false;
    // One entry holds every key, so a save is always complete and stays far below the 1 MB limit.
    const write=()=>{if(!frozen)sdk.data.setItem(KEY,JSON.stringify(saved))};
    const api={
      getItem:k=>Object.hasOwn(saved,k)?saved[k]:null,
      setItem(k,v){saved[k]=String(v);write()},
      removeItem(k){if(Object.hasOwn(saved,k)){delete saved[k];write()}},
      clear(){for(const k of Object.keys(saved))delete saved[k];write()}
    };
    // Object.keys(HexStore) lists the saved keys, as it does for localStorage.
    window.HexStore=new Proxy(saved,{get:(target,k)=>Object.hasOwn(api,k)?api[k]:target[k]});
    // A guest who signs in gets the progress of that account: stop writing the guest's and start again.
    try{
      const before=(await within(sdk.user.getUser(),2500))?.username;
      sdk.user.addAuthListener(user=>{if(user?.username!==before){frozen=true;location.reload()}});
    }catch{}
  }catch{/* Without the portal the game keeps its progress in this browser. */}
  if(document.readyState==='loading')await new Promise(done=>document.addEventListener('DOMContentLoaded',done,{once:true}));
  let waiting=[];
  for(const old of document.querySelectorAll('script[type="text/hexempire"]')){
    const script=document.createElement('script');script.async=false;
    if(old.dataset.src){script.src=old.dataset.src;waiting.push(new Promise(done=>{script.onload=script.onerror=done}));document.body.append(script)}
    else{await Promise.all(waiting);waiting=[];script.textContent=old.textContent;document.body.append(script)}
  }
  splash.remove();try{sdk?.game.loadingStop()}catch{}
})();
