let startingLesson=false, menuTour=false, guideDialog=null;
const guideCopy={
 offer:['knight','Learn to rule','One guided round. Bid, connect resources, and grow your kingdom. Take your time.'],
 bid:['auction','Set your priorities','Move your favourite tile to the top. Choose your bid, then lock it in. Higher bids choose first.'],
 res:['receipt','Read the auction','Your tile is ready. Paid is the final cost. Continue to your kingdom.'],
 place:['placement','Build your kingdom','Tap a glowing space. Rotate if needed, then Place. Connect matching resources to grow their bonus.'],
 sum:['harvest','Count the harvest','Larger connected groups score more. Three woods earn 180 crowns. Highest total after nine rounds wins.'],
 end:['coronation','Your first harvest','You have played a full round. Visit the daily quests, the shop and your arena next.'],
 quests:['compass','Daily quests','Five quests rotate together at midnight UTC. Enable quests before a match and choose one. A completed quest adds Crowns and Royal Gems at the end of the match.'],
 shop:['workshop','The royal shop','Spend Royal Gems on designs. The seal on a tile shows its resource. Choose a biome or rarity to narrow the collection, then equip a design you own.'],
 glory:['coronation','Road to Glory','Every completed match earns Renown. Swipe right along the road to see the next arenas and their thresholds.'],
 home:['knight','Choose your table','Play bots or invite friends. Your portrait opens your profile; the arena badge opens Road to Glory.']
};
const lessonSteps=['bid','res','place','sum'];
function guideVisual(id){
  if(id==='bid'||id==='res')return '<div class="lesson-auction">'+[100,50,25,0].map((v,i)=>'<div><b>'+String(i+1)+'</b>'+tileFlat([{t:['f','w','g','m'][i],r:1},{t:['f','w','g','m'][i],r:1}],24)+'<span>'+iconSVG('coin',20)+' '+v+'%</span></div>').join('')+'</div>';
  if(id==='place'||id==='sum')return '<div class="lesson-example"><svg viewBox="-45 -49 258 100" aria-hidden="true">'+[0,1,2].map(q=>cellSVG({t:'f',r:1},q,0,45)).join('')+'</svg><b>'+iconSVG('crown',27)+' 180</b></div>';
  if(id==='offer')return '<div class="lesson-journey">'+['auction','placement','coronation'].map((art,i)=>'<span><img src="assets/icons/table/'+art+'.webp" alt=""><b>'+String(i+1)+'</b></span>').join('')+'</div>';
  return '';
}
function guideState(){const pr=prGet();return pr.guide ||= {tips:{}}}
function closeGuide(run=false){
  if(!guideDialog)return;
  const {layer,focus,continueWith,obscured}=guideDialog;guideDialog=null;layer.remove();
  if(obscured?.isConnected)obscured.inert=false;
  if(focus?.isConnected)focus.focus({preventScroll:true});
  if(run)continueWith?.();
}
function showGuide(id,continueWith,skip) {
  if(guideDialog)return;
  const [art,title,copy]=guideCopy[id],layer=document.createElement('div');
  layer.id='ruler-guide';
  const step=lessonSteps.indexOf(id),visual=guideVisual(id);
  layer.innerHTML='<section class="guide-scroll '+(visual?'illustrated-guide':'')+'" role="dialog" aria-modal="true" aria-labelledby="guide-title"><div class="guide-crown">'+iconSVG('crown',24)+(step>=0?'<span>'+String(step+1)+' / 4</span>':'')+'</div><img class="guide-emblem" src="assets/icons/table/'+art+'.webp" alt=""><div class="guide-copy"><h2 id="guide-title">'+title+'</h2><p>'+copy+'</p></div>'+visual+'<footer>'+(skip?'<button data-guide-skip>Skip tutorial</button>':'')+'<button class="pri" data-guide-next>'+(id==='offer'?'Play tutorial':'Continue')+'</button></footer></section>';
  const obscured=document.getElementById('app'),focus=document.activeElement;
  guideDialog={layer,focus,continueWith,skip,obscured};document.body.append(layer);obscured.inert=true;
  layer.querySelector('[data-guide-next]').onclick=()=>closeGuide(true);
  const no=layer.querySelector('[data-guide-skip]');if(no)no.onclick=()=>{closeGuide();skip()};
  layer.querySelector('[data-guide-next]').focus({preventScroll:true});
  if(typeof translateScreen==='function')translateScreen(layer);
}
function offered(){guideState().offered=true;prSave()}
function startLesson(){
  offered();menuTour=false;startingLesson=true;
  try{start()}finally{startingLesson=false}
}
function tip(id,next){
  if(!acc)return;
  const state=guideState();state.tips ||= {};
  if(!menuTour&&state.tips[id])return;
  showGuide(id,()=>{guideState().tips[id]=true;prSave();if(menuTour)next?.()});
}
const savedCardsScreen=cardsScreen;
cardsScreen=function(ns){
  savedCardsScreen(ns);
  if(scr==='cards'&&acc&&!guideDialog&&!guideState().offered)showGuide('offer',startLesson,offered);
};
const savedShopHub=shopHub;
shopHub=function(){savedShopHub();tip('shop',()=>A.glory())};
A.shop=A.shophub=shopHub;
const savedQuestsScreen=questsScreen;
questsScreen=function(){savedQuestsScreen();tip('quests',()=>A.shop())};A.quests=questsScreen;
const savedGlory=gloryScreen;
gloryScreen=function(){savedGlory();tip('glory',()=>{cardsScreen();showGuide('home',()=>{menuTour=false})})};A.glory=gloryScreen;
const renderWithGuide=render;
render=function(){
  renderWithGuide();
  if(!G?.tutorial)return;
  const game=G,phase=game.phase;game.lessonSeen ||= {};
  if(game.lessonSeen[phase]||!guideCopy[phase])return;
  game.lessonSeen[phase]=true;
  if(phase==='end'){
    showGuide('end',()=>{stop();G=null;menuTour=true;questsScreen()});
  }else showGuide(phase);
};
const regularRewards=rewardHTML;rewardHTML=function(){return G?.tutorial?'':regularRewards()};
A.tutorial=startLesson;

function navigateBack(){
  if(window.hexAdBusy)return;
  if(document.getElementById("treasure-dialog"))return closeTreasure();
  if(guideDialog){const skip=guideDialog.skip;if(skip){closeGuide();skip()}else closeGuide(true);return}
  if(document.querySelector('details[open]')){document.querySelector('details[open]').open=false;return}
  if($('#match-exit'))return hideMatchMenu();
  if($('#quest-modal'))return closeMatchQuests();
  if(VIEWP!=null&&G)return closeKingdom();
  if(G){if(G.phase==='end')return A.menu();return showMatchMenu()}
  if(pendingRoom&&!NET)return A.cancelconnect();
  if(Q)return A.qcancel();
  if(NET)return A.leave();
  switch(scr){
    case 'title':return exitScreen();
    case 'choice':case 'exit':case 'cards':return titleScreen();
    case 'auth':case 'profile':case 'setup':return acc?cardsScreen():choiceScreen();
    case 'settings':return A.sback();
    case 'credits':return A.creditback();
    case 'supplies':case 'shop':return shopHub();
    default:return menu();
  }
}
document.addEventListener('keydown',e=>{
  if(window.hexAdBusy)return;
  if(e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();navigateBack();return}
  if(guideDialog){
    if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(document.activeElement?.hasAttribute('data-guide-skip'))document.activeElement.click();else closeGuide(true)}
    else if(e.key==='Tab'){const buttons=[...guideDialog.layer.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()}
    e.stopImmediatePropagation();
  }
},true);
if(window.Capacitor?.isNativePlatform?.())window.Capacitor.Plugins.App?.addListener('backButton',navigateBack);
