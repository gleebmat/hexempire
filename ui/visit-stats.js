/* Anonymous counts per day and site: how many browsers opened the game, and how many online and Royal Cup games were played,
   and how many new players started and finished their very first match.
   Nothing about the player is sent: only a number goes up by one. Test browsers and local copies are not counted. */
(()=>{
  const portal=window.HEXDOMINO_PORTAL?.provider,host=location.hostname;
  const site=portal==='crazygames'?'crazygames':portal==='y8'?'y8'
    :window.Capacitor?.isNativePlatform?.()?'android'
    :/itch\.(zone|io)$/.test(host)?'itch'
    :/^hexempire-game\.(web\.app|firebaseapp\.com)$/.test(host)?'web':'';
  if(!site||navigator.webdriver)return;
  const day=()=>new Date().toISOString().slice(0,10);
  const count=event=>{try{fbReady(()=>FB.db.ref(`stats/${day()}/${site}/${event}`).set(firebase.database.ServerValue.increment(1)).catch(()=>{}),()=>{})}catch{}};
  const key='hxstat-open';let seen='';try{seen=localStorage.getItem(key)||''}catch{}
  if(seen!==day()){try{localStorage.setItem(key,day())}catch{}setTimeout(()=>count('open'),4000)}
  const counted=new WeakSet();
  setInterval(()=>{try{if(typeof G==='undefined'||!G||!NET||counted.has(G)||!(G.round>=1))return;counted.add(G);count(NET.cup?'cup':'online')}catch{}},3000);
  // A device's very first match of any kind: once when it starts, once if it reaches the end.
  let first='',firstGame=null;try{first=localStorage.getItem('hxstat-first')||''}catch{}
  const mark=(state,event)=>{first=state;try{localStorage.setItem('hxstat-first',state)}catch{}count(event)};
  if(first!=='done')setInterval(()=>{try{
    if(typeof G==='undefined'||!G)return;
    if(!first&&G.round>=1){firstGame=G;mark('started','first')}
    else if(first==='started'&&G===firstGame&&G.phase==='end')mark('done','firstend');
  }catch{}},2000);
})();
