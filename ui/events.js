CARDS.splice(2,0,{id:'deal',t:'Daily Deal',s:'A new charter each day',a:'deal',art:'deal'},{id:'cup',t:'Royal Cup',s:'Five matches for the crown',a:'cup',art:'cup'});
function dailyOffer(deal){
  const list=COSMETICS.filter(x=>x.biome&&x.price>0&&(deal.id%6===5?x.kind==='kingdoms':x.type===deal.resource));
  const x=list[(deal.day*11+deal.id)%list.length],discount=[20,25,30,35,40,45][Math.floor(deal.id/5)];
  return {x,discount,price:Math.max(1,Math.floor(x.price*(100-discount)/100))};
}
function offerCard(d){
  const {x,discount,price}=dailyOffer(d),p=prGet(),owned=itemOwned(x);
  return '<article class="market-offer"><img src="'+x.art+'" alt=""><div><small>Merchant’s pick</small><h3>'+esc(x.name)+'</h3><p><span>'+rarityName[x.rarity]+'</span> · <span>'+TERRAIN_NAMES[x.type]+'</span></p></div><div><b>−'+discount+'%</b><del>'+x.price+'</del><button class="pri" data-deal-buy="'+d.day+'" '+(owned||p.d<price?'disabled':'')+'>'+(owned?'Owned':iconSVG('doubloon',21)+' '+price)+'</button></div></article>';
}
function dealScreen(){
  stop();G=null;scr='deal';const d=Fortune.deal(treasureTime()),done=Fortune.treasury(prGet()).deals?.[d.day];
  app.innerHTML='<section class="festival-page deal-page">'+screenHead('Daily Deal')+'<div class="festival-hero"><img src="'+treasureArt('deal')+'" alt=""><div><small>Daily charter</small><h2>'+d.name+'</h2><p><span>Build a connected group</span> · '+iconSVG(d.resource,24)+' ×'+d.target+' · '+prizeMarkScore(d.bounty)+'</p></div></div><div class="charter-terms"><span>'+iconSVG('coin',23)+' '+d.purse+' <span>starting purse</span></span><span>'+iconSVG('robot',23)+' '+d.rivals.map(v=>gameText(BOT_LEVELS[v].name)).join(' / ')+'</span></div><div class="daily-start"><button class="pri" data-a="startdeal">'+(done?'Practice deal':'Play daily deal')+'</button><span>'+(done?iconSVG('crown',23)+' '+done.score:'<span>Your first finish sets today’s score.</span>')+'</span></div>'+offerCard(d)+'<section class="daily-ranking"><h3>Daily standings</h3><div data-daily-board>'+(done?'<b>'+esc(acc.n)+' · '+done.score+'</b>':'<small>Your result appears after the match.</small>')+'</div></section></section>';
  if(acc.uid){const node=app.querySelector('[data-daily-board]');festivalCall('dailyBoard').then(v=>{if(node.isConnected&&v.rows?.length)node.innerHTML=v.rows.map((x,i)=>'<p><b>#'+(i+1)+'</b><span class="ruler-name">'+esc(x.name)+'</span>'+iconSVG('crown',18)+x.score+'</p>').join('')}).catch(()=>{})}
}
const prizeMarkScore=n=>'<span class="crown-prize">'+iconSVG('crown',23)+' +'+n+'</span>';
function startDeal(){
  const d=Fortune.deal(treasureTime());preparingDeal=d;dealRandom=Fortune.random(d.seed);
  const L=[{n:acc.n,a:acc.a,t:prGet().t,h:1,me:1},...d.rivals.map((level,i)=>({n:['Rowan','Isolde','Aldric'][i]+' (bot)',a:['p04','p07','p10'][i],t:1,bot:1,botLevel:level}))];
  try{start(L)}finally{preparingDeal=null}
}
Object.assign(A,{deal:dealScreen,startdeal:startDeal,dealReturn:dealScreen});
app.addEventListener('click',async e=>{
  const btn=e.target.closest('[data-deal-buy]');if(!btn||btn.disabled)return;
  const d=Fortune.deal(treasureTime());if(d.day!==+btn.dataset.dealBuy)return scr==='shopHub'?shopHub():dealScreen();
  const {x,price}=dailyOffer(d);if(itemOwned(x))return;const owner=acc,target=scr;btn.disabled=true;
  try{const r=await accountCommand(owner,{kind:'purchase',id:x.id,avatar:false,price});if(acc!==owner||scr!==target)return;if(r)sfx('bonus');if(target==='shopHub')shopHub();else dealScreen()}catch{btn.disabled=false;treasureMessage('Purchase unavailable','Please try again.')}
});
const unstockedShop=shopHub;
shopHub=function(){unstockedShop();const parent=app.querySelector('.boutique');if(parent)parent.insertAdjacentHTML('beforeend',offerCard(Fortune.deal(treasureTime())))};
A.shop=A.shophub=shopHub;
async function festivalCall(action,fields={}){
  if(['status','enter','table','start','report'].includes(action))return cupDatabase(action,fields);
  const user=FB?.auth?.currentUser,project=getCfg()?.projectId;
  if(!user||user.uid!==acc?.uid||!project||!/^[a-z0-9-]+$/.test(project))throw Error('Sign in');
  const token=await user.getIdToken(),controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8500);
  try{
    const response=await fetch('https://us-central1-'+project+'.cloudfunctions.net/royalFestival',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({data:{action,...fields}}),signal:controller.signal});
    if(!response.ok)throw Error('Festival unavailable');const data=await response.json();if(!data.result)throw Error('Festival unavailable');return data.result;
  }finally{clearTimeout(timeout)}
}
const publishDaily=(owner,cmd)=>acc===owner?festivalCall('dailyResult',{day:cmd.daily.day}):Promise.resolve();
let cupViewId=0,lastCup=null,cupPending=false;
function cupScreen(){
  stop();G=null;scr='cup';const n=++cupViewId,owner=acc;lastCup=null;
  function show(v,failed=false){
    if(scr!=='cup'||n!==cupViewId||owner!==acc)return;lastCup=v;
    const registration=v.stage==='registration',active=v.stage==='playing',when=new Date(v.stage==='finished'?v.next:v.start);
    const action=!owner.uid?'auth':failed?'cup':registration&&!v.joined?'enrolCup':v.canSeat?'seatCup':null;
    const label=!owner.uid?'Sign in to compete':failed?'Retry':registration&&!v.joined?'Enter tournament':v.waitingSeat?'Waiting for the table':v.canSeat?'Take your seat':v.joined?'Registered':active?'Registration closed':'Next tournament';
    const stamp=when.getTime(),time=cupTime(stamp,true);
    app.innerHTML='<section class="festival-page tournament-page">'+screenHead('Royal Cup')+'<div class="festival-hero"><img src="'+treasureArt('cup')+'" alt=""><div><small>Daily tournament</small><h2>Royal Cup</h2><p>'+esc(time)+'</p></div></div><div class="cup-facts"><span>'+iconSVG('auction',27)+' 5 <span>matches</span></span><span>'+iconSVG('doubloon',27)+' ×2 <span>match Gems</span></span><span><img src="'+medalArt(1)+'" alt=""> <span>Tournament insignia</span></span></div><p class="cup-rules"><span>Registration</span> · '+esc(cupTime(stamp-900000))+' – '+esc(cupTime(stamp+600000))+'<br><span>New opponents each match. Master bots fill empty seats. Total crowns decide the medals.</span></p><div class="cup-enter"><button class="pri" '+(action?'data-a="'+action+'"':'disabled')+'>'+label+'</button><span>'+(failed?'Tournament service unavailable.':v.entrants!=null?v.entrants+' '+gameText('entrants')+' · '+v.prizeSlots+' '+gameText('prize places'):'')+'</span></div>'+(v.joined&&active?'<h3><span>Match</span> '+v.heat+' / 5</h3>':'')+'<div class="cup-ranking">'+(v.rows||[]).map(p=>'<div role="button" tabindex="0" data-show-ruler="'+esc(p.uid)+'"><b>#'+p.rank+'</b><span class="ruler-name">'+esc(p.name)+'</span><strong>'+p.crowns+' '+iconSVG('crown',18)+'</strong></div>').join('')+'</div></section>';
  }
  const base=cupSchedule(treasureTime());show(base);
  if(!owner.uid)return;
  async function refresh(){
    if(scr!=='cup'||n!==cupViewId)return;
    if(document.hidden){setTimeout(refresh,15000);return}
    let v;try{v=await festivalCall('status');show(v);
      if(v.joined&&v.canSeat&&scr==='cup'&&n===cupViewId){
        const response=await festivalCall('table',{start:v.start});if(response.assigned&&scr==='cup'&&n===cupViewId){takeCupTable(response.assigned);return}
      }
    }catch{show(cupSchedule(treasureTime()),true)}
    if(scr==='cup'&&n===cupViewId)setTimeout(refresh,v?.stage==='playing'&&v?.joined?3500:v?.stage==='registration'?15000:60000);
  }
  refresh();
}
function takeCupTable(table){
  if(table.host===acc.uid)hostEnter(table.code,null,table);
  else joinLobby(table.code);
}
async function cupAction(action){
  if(cupPending||!acc?.uid)return;cupPending=true;const owner=acc,view=cupViewId;
  try{
    const v=await festivalCall(action,{name:acc.n,start:lastCup?.start});
    if(scr!=='cup'||acc!==owner||view!==cupViewId)return;
    if(action==='table'&&v.assigned){takeCupTable(v.assigned);return}
    cupScreen();
  }catch{if(scr==='cup'&&view===cupViewId)treasureMessage('Tournament service unavailable.','Please try again.')}finally{cupPending=false}
}
Object.assign(A,{cup:cupScreen,enrolCup:()=>cupAction('enter'),seatCup:()=>cupAction('table'),cupReturn:()=>{if(NET){const n=NET;NET=null;netClose(n);LB=[]}cupScreen()}});
const regularLobby=lobbyView;
lobbyView=function(){
  if(!NET?.cup)return regularLobby();
  scr='lobby';const n=NET,c=n.cup,list=n.host?LB:n.L||[],ready=list.length===c.seats.length;
  app.innerHTML='<section class="festival-page tournament-page">'+screenHead('Royal Cup','leave')+'<div class="festival-hero"><img src="'+treasureArt('cup')+'" alt=""><div><h2><span>Match</span> '+c.heat+' / 5</h2><p>'+list.length+' / '+c.seats.length+' <span>rulers seated</span></p></div></div><div class="cup-seats">'+list.map(p=>'<span>'+playerPortrait(p,42)+' <b class="ruler-name">'+esc(p.n)+'</b></span>').join('')+'</div><button data-a="cupBegin" class="pri" '+(n.host&&ready?'':'disabled')+'>'+(ready?'Start match':'Waiting for the table')+'</button></section>';
  if(n.host&&ready&&c.live)setTimeout(()=>{if(NET===n&&!G)A.cupBegin()},500);
};
A.cupBegin=async()=>{const n=NET;if(!n?.host||!n.cup||n.starting||LB.length!==n.cup.seats.length)return;n.starting=true;
  try{await festivalCall('start',{start:n.cup.start,heat:n.cup.heat});if(NET!==n||G)return;n.cup.authorized=true;A.begin()}catch{n.starting=false;treasureMessage('Tournament service unavailable.','Please try again.')}};
async function submitCupResult(g){
  const c=g.cup,owner=acc;if(!owner?.uid||!c)return;
  const scores=(c.roster||c.seats).map(id=>{const p=g.P.find(x=>(x.pid==='host'?c.host:x.pid)===id);return p&&!p.withdrawn?p.score:-1}),key='cup-report-'+owner.uid+'-'+c.start+'-'+c.heat,cmd={start:c.start,heat:c.heat,scores};
  S.set(key,cmd);try{const v=await festivalCall('report',cmd);localStorage.removeItem(key);g.cupStatus=v.confirmed?'Cup result confirmed':'Result submitted';if(G===g)render()}catch{g.cupStatus='Result saved for retry';if(G===g)render()}
}
function retryCupReports(){if(!acc?.uid)return;const owner=acc,prefix='cup-report-'+owner.uid+'-';for(const key of Object.keys(localStorage))if(key.startsWith(prefix)){const cmd=S.get(key);if(cmd.start+600000+5*25*60000+60000<treasureTime()){localStorage.removeItem(key);continue}festivalCall('report',cmd).then(()=>localStorage.removeItem(key)).catch(()=>{})}}
const originalCupScreen=A.cup;A.cup=()=>{retryCupReports();originalCupScreen()};
app.addEventListener('click',e=>{const row=e.target.closest('[data-show-ruler]');if(row)inspectRuler(row.dataset.showRuler,row.querySelector('.ruler-name')?.textContent||'Ruler')});
app.addEventListener('keydown',e=>{const row=e.target.closest('[data-show-ruler]');if(row&&['Enter',' '].includes(e.key)){e.preventDefault();row.click()}});
