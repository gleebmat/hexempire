const courtArt = file => 'assets/ui/court/'+file+'.webp';
function shopTypeSeal(item) {
  if(item.kind==='avatars')return '';
  const type=item.kind==='kingdoms'?'castle':item.type;
  const label=TERRAIN_NAMES[type]||'Empty field';
  const icon=RS[type]?type:type==='castle'?'castle':type==='s'?'workshop':'field';
  return '<span class="type-seal" title="'+label+'" aria-label="'+label+'">'+iconSVG(icon,24)+'</span>';
}

function gloryScreen() {
  stop();G=null;VIEWP=null;scr='glory';
  const pr=prGet(),next=TIERS[pr.t+1];
  const stops=ARENAS.map((name,i)=>{
    const state=i===pr.t?'current':i<pr.t?'reached':'locked';
    const label=i===pr.t?'Your arena':i<pr.t?'Reached':i===pr.t+1?'Next arena':'Future arena';
    return '<article class="road-stop arena '+state+'" data-arena="'+i+'" '+(i===pr.t?'aria-current="step"':'')+'><div class="road-plate"><img src="'+courtArt('arena-'+i)+'" alt=""><span class="road-state">'+iconSVG(i<=pr.t?'crown':'lock',19)+label+'</span><div class="road-name"><small>'+THEME.tiers[i].n+'</small><h2>'+name+'</h2></div></div><span class="waystone">'+(i<pr.t?iconSVG('check',21):i+1)+'</span><b class="way-cost">'+iconSVG('renown',22)+TIERS[i].rp+'</b></article>';
  }).join('');
  app.innerHTML='<section class="realm-road"><header class="court-heading"><button class="court-back" data-a="menu" aria-label="Main menu">'+iconSVG('back',24)+'</button><h1>Road to Glory</h1><span class="road-score">'+iconSVG('renown',27)+'<b>'+pr.rp+'</b></span></header><div class="road-summary">'+'<button data-a="myRuler" class="portrait-link" aria-label="Player profile">'+av(acc.a,54,pr.t)+'</button><div><small>Current arena</small><h2>'+ARENAS[pr.t]+'</h2></div>'+hbar(pr)+'</div><div class="road-track glory-road" dir="ltr" tabindex="0" aria-label="Arena progression">'+stops+'</div><footer><button data-road="-1" aria-label="Previous arena">'+iconSVG('arrowleft',24)+'</button><span>'+(next?iconSVG('renown',20)+' '+Math.max(0,next.rp-pr.rp)+' · '+ARENAS[pr.t+1]:ARENAS[pr.t])+'</span><button data-road="1" aria-label="Next arena">'+iconSVG('arrowright',24)+'</button></footer></section>';
  const rail=app.querySelector('.road-track');
  const at=i=>{const item=rail.children[i];return item.offsetLeft+(item.offsetWidth-rail.clientWidth)/2};
  const move=i=>rail.scrollTo({left:at(i),behavior:reducedMotion()?'instant':'smooth'});
  const update=()=>{for(const b of app.querySelectorAll('[data-road]'))b.disabled=b.dataset.road==='-1'?rail.scrollLeft<2:rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-2};
  const step=dir=>{const center=rail.scrollLeft+rail.clientWidth/2,items=[...rail.children],idx=items.reduce((best,x,i)=>Math.abs(x.offsetLeft+x.offsetWidth/2-center)<Math.abs(items[best].offsetLeft+items[best].offsetWidth/2-center)?i:best,0);move(Math.max(0,Math.min(items.length-1,idx+dir)))};
  for(const b of app.querySelectorAll('[data-road]'))b.onclick=()=>step(+b.dataset.road);
  rail.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}};
  rail.onscroll=update;requestAnimationFrame(()=>{rail.scrollTo({left:at(pr.t),behavior:'instant'});update()});
}
A.glory=gloryScreen;

function hof(){
  stop();G=null;VIEWP=null;scr='hof';
  const profile=acc, mine=prGet().localStats||{p:0,w:0,b:0};
  const localResult={uid:profile.uid||"self",n:profile.n,a:profile.a,w:mine.w,p:mine.p,b:mine.b,t:prGet().t};
  const emblem=(n)=>n===0?'<img class="winner-crown" src="assets/ui/hall-crown.webp" alt="">':'<span class="hall-medal">'+(n+1)+'</span>';
  function rows(list,subtitle,onlineUnavailable=false){
    if(scr!=='hof'||acc!==profile)return;
    app.innerHTML='<section class="fame"><header class="court-heading"><button class="court-back" data-a="menu" aria-label="Main menu">'+iconSVG('back',24)+'</button><h1>Hall of Fame</h1></header><div class="hall-banner"><img src="assets/ui/hall-crown.webp" alt=""><h2>'+subtitle+'</h2></div><div class="hall-list"><div class="hall-columns"><span>Rank</span><span>Ruler</span><span>Wins</span><span>Games</span><span>Best</span></div>'+list.map((entry,i)=>'<article role="button" tabindex="0" data-show-ruler="'+esc(entry.uid)+'" class="hall-row '+(i===0?'first':'')+'">'+emblem(i)+'<div>'+av(AVG[entry.a]?entry.a:'p01',42,entry.t)+'<b class="ruler-name">'+esc(entry.n)+'</b></div><strong>'+entry.w+'</strong><span>'+entry.p+'</span><span>'+entry.b+'</span></article>').join('')+(list.length?'':'<p class="empty-hall">Finish a match to enter the chronicles.</p>')+'</div>'+(onlineUnavailable?'<small class="hall-status" role="status">Online standings unavailable.</small>':'')+'</section>';
  }
  rows(mine.p?[localResult]:[],'Your chronicles');
  if(!profile.uid||!FB)return;
  const seed=profile.st?.p?publishStanding(profile.uid,profile.st):Promise.resolve();
  async function loadStandings(){
    await seed;
    const entries=new Map();let reached=false;
    function read(snapshot,legacy){
      reached=true;
      snapshot.forEach(child=>{
        const field=name=>child.child(name).val(),prefix=legacy?'st/':'';
        const entry={uid:child.key,n:field('n'),a:field('a'),w:field(prefix+'w'),p:field(prefix+'p'),b:field(prefix+'b')};
        if(typeof entry.n==='string'&&[entry.w,entry.p,entry.b].every(n=>Number.isSafeInteger(n)&&n>=0)&&entry.p>0&&!entries.has(child.key))entries.set(child.key,entry);
      });
    }
    try{read(await FB.db.ref('standings').orderByChild('rank').limitToLast(20).once('value'),false)}catch(e){}
    if(entries.size<20&&scr==='hof'&&acc===profile){
      try{const historical=await festivalCall('hall');reached=true;
        for(const record of historical.rows||[])if(!entries.has(record.uid))entries.set(record.uid,record);
      }catch{}
    }
    if(!reached)return rows(mine.p?[localResult]:[],'Your chronicles',true);
    const ranked=[...entries.values()].sort((a,b)=>b.w-a.w||b.b-a.b||a.n.localeCompare(b.n)).slice(0,20);
    await Promise.all(ranked.map(async row=>{
      try{row.t=(await FB.db.ref('users/'+row.uid+'/pr/t').once('value')).val()||0}catch{}
    }));
    rows(ranked,'Crowned rulers');
  }
  loadStandings();
}
A.hof=hof;

// Only public display fields enter the standings. Private profiles remain private.
function publishStanding(uid,stats) {
  if(!FB||!stats||acc?.uid!==uid)return Promise.resolve();
  const wins=stats.w||0,best=stats.b||0;
  return FB.db.ref('standings/'+uid).set({n:acc.n,a:acc.a,w:wins,p:stats.p||0,b:best,rank:wins*1000000+best}).catch(()=>{});
}
