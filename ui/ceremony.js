/* Chest-opening ceremony.
   The chest shakes and gathers light in its rarity colour, bursts open, and each prize
   rises out of it as a card. A tap skips straight to the prizes. "Open another" keeps
   the loop going while chests and keys of that rarity remain. */
(function(){
const KINDS=['dust','leaf','wave','rune','ray'];
const TINT=['#d8c9a3','#8fcf9c','#6fb8ee','#d79cf0','#f4c25a'];
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function prizeLabel(p){
  if(p.kind==='gems')return gameText('Royal Gems');
  if(p.kind==='particles')return gameText('Particles');
  if(p.kind==='keys')return gameText(rarityTitle(p.r))+' · '+gameText('Keys');
  if(p.kind==='chests')return gameText(rarityTitle(p.r))+' · '+gameText('Chests');
  return esc(p.name||p.title||gameText('Treasure'));
}
function prizeCard(p,i){
  const mark=prizeMark(p),rare=p.r!=null?' r'+p.r:'';
  return '<div class="ceremony-card'+rare+' k-'+esc(p.kind||'item')+'" style="--n:'+i+'"><div class="ceremony-art">'+mark+'</div><span>'+prizeLabel(p)+'</span></div>';
}
window.ceremonyCard=prizeCard;
function stock(r){const t=Fortune.treasury(prGet());return Math.min(t.chests?.[r]||0,t.keys?.[r]||0)}

function countCards(scene){
  for(const b of scene.querySelectorAll('.ceremony-card .prize-mark b')){
    const m=/^([+×]?)(\d+)$/.exec(b.textContent.trim());if(!m||+m[2]<5)continue;
    const end=+m[2],t0=performance.now()+120;
    (function step(t){const k=Math.max(0,Math.min(1,(t-t0)/800)),e=1-Math.pow(1-k,3);if(!b.isConnected)return;b.textContent=m[1]+Math.round(end*e);if(k<1)requestAnimationFrame(step)})(performance.now());
  }
}

revealChest=function(r,reward){
  const name=Fortune.rarities[r],left=stock(r);
  const rays='<div class="ceremony-rays" aria-hidden="true"></div>';
  const motes=Array.from({length:18},(_,i)=>'<i style="--a:'+(i*20)+'deg;--d:'+(70+(i*37)%60)+'px;--t:'+((i*53)%40)+'ms"></i>').join('');
  const again=left>0?'<button class="ceremony-again" data-open-chest="'+r+'">'+gameText('Open another')+' <small>×'+left+'</small></button>':'';
  const scene=dialog(gameText(rarityTitle(r))+' · '+gameText('Treasure'),
    '<div class="ceremony-stage opening '+KINDS[r]+'" style="--tint:'+TINT[r]+'">'+rays+'<div class="ceremony-burst" aria-hidden="true">'+motes+'</div>'+
    '<img class="ceremony-chest sealed-art" src="'+treasureArt('chest',r)+'" alt=""><img class="ceremony-chest open-art unsealed" src="'+treasureArt('open',r)+'" alt=""></div>'+
    '<div class="ceremony-prizes opened-prizes" role="status">'+reward.prizes.map(prizeCard).join('')+'</div>'+
    '<footer class="ceremony-actions">'+again+'<button class="pri" data-a="dismissTreasure">'+gameText('Continue')+'</button></footer>',
    'chest-ceremony '+name);
  const section=scene.querySelector('section');
  const open=()=>{if(!scene.isConnected||section.classList.contains('opened'))return;section.classList.add('opened');countCards(scene);ceremonySound(r)};
  if(calm()){section.classList.add('opened','calm');ceremonySound(r);return scene}
  section.classList.add('charging');
  scene.querySelector('.ceremony-stage').addEventListener('click',open);
  setTimeout(open,1050);
  return scene;
};

/* Gifts, the wheel and Crown Road claims reuse showReward/dialog: give their items the
   same lift-in and count-up so every reward feels collected rather than listed. */
const plainReward=showReward;
showReward=function(source,reward){
  const scene=plainReward(source,reward);
  if(scene&&!calm())setTimeout(()=>{
    for(const b of scene.querySelectorAll('.reward-item>b')){
      const m=/^([+×]?)(\d+)$/.exec(b.textContent.trim());if(!m||+m[2]<5)continue;const end=+m[2],t0=performance.now()+250;
      (function step(t){const k=Math.max(0,Math.min(1,(t-t0)/750)),e=1-Math.pow(1-k,3);if(!b.isConnected)return;b.textContent=m[1]+Math.round(end*e);if(k<1)requestAnimationFrame(step)})(performance.now());
    }
  },0);
  return scene;
};
})();
