ICONS.particles='<path d="m5 14 6-10 7 7-4 15-8-4Z" fill="#69bfce" stroke="#e5ffef" stroke-width="1.4"/><path d="m11 4 1 12-6 6 8 4 4-15-6 5Z" fill="#367eaa"/><path d="m17 18 6-12 6 9-8 12Z" fill="#9be4d3" stroke="#fff0ba" stroke-width="1.3"/><path d="m23 6 1 11-3 10 8-12Z" fill="#529cad"/><path d="m5 5 .9 2.3L8 8l-2.1.9L5 11l-.8-2.1L2 8l2.2-.7Z" fill="#ffe89d"/>';
const particleCatalog=new Map();
for(const design of COSMETICS.filter(x=>x.biome&&x.price>0)){
  particleCatalog.set(design.id,{id:design.id,name:design.name,art:design.art,group:design.kind,kind:design.kind,rarity:design.rarity});
}
for(const [id,meta] of Object.entries(THEME.avMeta)){
  if(meta.price>0)particleCatalog.set(id,{id,name:meta.name||'Portrait '+id.slice(1),art:THEME.avatars[id],group:'avatars'});
}
function particleSectors(day){
  const rng=Fortune.random('particle-wheel-v1/'+day),out=[];
  for(const group of ['hexes','kingdoms','avatars','hexes','kingdoms']){
    const options=[...particleCatalog.values()].filter(x=>x.group===group&&!out.some(p=>p.id===x.id));
    const design=options[Math.floor(rng()*options.length)];
    out.push({kind:'cosmetic',id:design.id,avatar:group==='avatars',n:1});
  }
  for(const kind of ['keys','chests'])out.push(Fortune.item(kind,Math.min(4,Math.floor(rng()*rng()*5))));
  out.push({kind:'empty'});
  for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
  return out;
}
const particleMark=(n,plus=false)=>'<span class="prize-mark particle-mark" title="'+gameText('Particles')+'">'+iconSVG('particles',25)+'<b>'+(plus?'+':'')+n+'</b></span>';
function particleVisual(p){
  if(p.kind==='particles')return {name:gameText('Particles'),art:iconSVG('particles',80)};
  if(p.kind==='empty')return {name:gameText('Empty sector'),art:'<span class="empty-sector" aria-hidden="true">—</span>'};
  const d=particleCatalog.get(p.id);
  const name=d?d.name:gameText(rarityTitle(p.r))+' · '+gameText(p.kind==='keys'?'Keys':'Chests');
  return {name,art:d&&d.group!=='avatars'?designPreview(DESIGNS.get(d.id)):'<img alt="" '+(d?'class="portrait-prize" ':'')+'src="'+(d?d.art:treasureArt(p.kind==='keys'?'key':'chest',p.r))+'">'};
}
function particleRewardItem(p,i){
  const {name,art}=particleVisual(p);
  return '<div class="reward-item" style="--order:'+i+'"><div class="reward-jewel">'+art+'</div>'+(p.kind==='cosmetic'?'':'<b>+'+p.n+'</b>')+'<span>'+esc(name)+'</span></div>';
}
function showParticleResult(result){
  if(result.prizes.length)return showReward('spin',result);
  dialog(gameText('Empty sector'),'<div class="miss-seal">—</div><p>'+gameText('No prize this spin.')+'</p><button class="pri" data-a="dismissTreasure">'+gameText('Continue')+'</button>');
}
function particleScreen(){
  scr='particles';const day=Fortune.day(treasureTime()),t=Fortune.treasury(prGet()),slots=particleSectors(day);
  const last=t.lastParticle?.day===day?t.lastParticle.index:0;
  const sectors=slots.map((p,i)=>{
    const v=particleVisual(p);
    return '<div class="wheel-prize" style="--slot:'+i+'"><span class="prize-mark" title="'+esc(v.name)+'">'+v.art+'</span></div>';
  }).join('');
  const list=slots.map(p=>{const v=particleVisual(p);return '<li>'+v.art+'<span>'+esc(v.name)+'</span></li>'}).join('');
  app.innerHTML='<section class="festival-page wheel-page particle-page">'+screenHead('Particle wheel')+'<div class="wheel-court"><div class="fortune-machine">'+wheelLights()+'<i class="pointer"></i><div class="fortune-wheel" style="--end:'+wheelPose('particles',day,last)+'deg">'+sectors+'<b class="wheel-hub">'+iconSVG('particles',36)+'</b></div></div><div class="wheel-copy">'+particleMark(t.particles||0)+'<p>'+gameText('Collect particles from chests and completed matches.')+'</p><button class="pri" data-a="spendParticles" data-day="'+day+'" data-serial="'+(t.particleSerial||0)+'" '+((t.particles||0)<10?'disabled':'')+'>'+gameText('Spin')+' · '+particleMark(10)+'</button><p>'+gameText('Eight equal sectors. Prizes change daily. Duplicate designs return 5 particles.')+'</p><ul class="particle-prizes">'+list+'</ul></div></div></section>';
}
A.particles=particleScreen;
A.spendParticles=()=>{
  const button=app.querySelector('[data-a=spendParticles]');
  if(!button||button.disabled)return;
  if(+button.dataset.day!==Fortune.day(treasureTime()))return particleScreen();
  playerReward({kind:'particleSpin',day:+button.dataset.day,expected:+button.dataset.serial,roll:freshRoll()},result=>spinToPrize(result,'particles'));
};
CARDS.splice(2,0,{id:'particles',t:'Particle wheel',s:'Daily prize draw',a:'particles',art:'particles'});
