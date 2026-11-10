function makeCommissions() {
  const result=[];
  const resources={f:['wood','forest','Woodland alliance','The ancient forest'],g:['wheat','wheat','Fields of plenty','The great harvest'],w:['fish','fish','A thriving harbour','The silver shoal'],m:['iron','iron','The iron pact','The iron guild'],d:['gold','gold','A golden bond','The royal vein']};
  function add(id,name,type,target,difficulty,resource) {
    const levels={Easy:[5,65],Medium:[8,110],Hard:[12,175]};
    const [crowns,gems]=levels[difficulty];
    const noun=resources[resource]?.[0];
    const descriptions={
      group:'Connect '+target+' hexes in one '+(noun||'matching resource')+' group. Workshops count.',
      stock:'Place '+target+' '+noun+' hexes anywhere in your kingdom.',
      diversity:'Place '+target+' different resource types.',
      resources:'Place '+target+' resource hexes in your kingdom.',
      score:'Reach '+target+' victory gold in your kingdom.',
      border:'Occupy '+target+' hexes on the outer border.',
      workshops:'Place '+target+' workshops in your kingdom.',
      trades:'Build groups of at least two for '+target+' different resources. Workshops count.'
    };
    result.push({id,name,type,resource,target,difficulty,crowns,gems,description:descriptions[type]});
  }
  for(const [type,[name,prefix,pact,peak]] of Object.entries(resources)) {
    const scarce=type==='m'||type==='d';
    const thresholds=scarce?[2,3,4]:[2,3,5];
    const trade={f:'Foresters',g:'Millers',w:'Fishers',m:'Smiths',d:'Goldsmiths'}[type];
    thresholds.forEach((n,i)=>add(prefix+n,i===2?peak:(i===0)===scarce?pact:trade+' together','group',n,['Easy','Medium','Hard'][Math.min(2,i+(scarce?1:0))],type));
    [scarce?2:3,scarce?3:5].forEach((n,i)=>add('stock-'+type+n,trade+(i?' of the realm':' at work'),'stock',n,i?'Hard':'Medium',type));
  }
  for(const [type,entries] of Object.entries({
    group:[[3,'Common cause'],[4,'A charter of guilds'],[5,'Strength in numbers']],
    diversity:[[3,'Trade routes','variety3'],[4,'The open market'],[5,'A realm of every kind','diversity']],
    resources:[[7,'Breaking ground'],[9,'A busy province'],[10,'A prosperous land'],[13,'A land of plenty']],
    score:[[350,'First tribute'],[600,'A royal treasury'],[900,'The royal mint'],[1250,'The crown estate'],[1650,'A gilded reign']],
    border:[[4,'First watch'],[6,'Border patrol'],[8,'Beyond the walls'],[10,'A ring of watchtowers']],
    workshops:[[1,'First forge'],[2,'Hammer and tongs'],[3,'The master builders']],
    trades:[[2,'Twin guilds'],[3,'The guild council'],[4,'A charter of trades']]
  })) entries.forEach(([n,name,id],i)=>add(id||type+n,name,type,n,i===0?'Easy':i===entries.length-1?'Hard':'Medium'));
  return result;
}

function commissionDay(now=Date.now()) {
  const day=Math.floor(now/QUEST_DAY_MS), cycle=Math.floor(day/10), offset=((day%10)+10)%10;
  // Deal one card from each of five ten-card decks. Every ten days all 50 appear.
  // An even phase shift between cycles cannot equal the preceding odd final offset.
  const quests=Array.from({length:5},(_,i)=>{
    const stride=[1,3,7,9][(cycle+i)%4], phase=cycle*2*(i+1);
    const index=((offset*stride+phase)%10+10)%10;
    return QUEST_POOL[(i*10+index)*17%50];
  });
  return {day,expires:(day+1)*QUEST_DAY_MS,quests};
}

function measureCommission(q,player) {
  const grid=player.g||{}, real=Object.values(grid).filter(h=>h.r);
  switch(q.type){
    case 'stock':return real.filter(h=>h.t===q.resource).length;
    case 'diversity':return new Set(real.map(h=>h.t)).size;
    case 'resources':return real.length;
    case 'score':return score(grid);
    case 'workshops':return Object.values(grid).filter(h=>h.t==='s').length;
    case 'border':return Object.keys(grid).filter(key=>{const [a,b]=key.split(',').map(Number);return Math.max(Math.abs(a),Math.abs(b),Math.abs(a+b))===R}).length;
    default:{
      const sizes=groupSizes(grid);
      if(q.type==='trades')return new Set(Object.keys(sizes).filter(k=>sizes[k]>=2).map(k=>grid[k].t)).size;
      return Math.max(0,...Object.keys(sizes).filter(k=>!q.resource||grid[k].t===q.resource).map(k=>sizes[k]));
    }
  }
}

function drawCommission(q) {
  const draw=(x,y,s,t)=>'<polygon points="'+hx(x,y,s)+'" fill="url(#p-'+t+')" stroke="#e8cc88" stroke-width="1.3"/>'+resourceMark(t==='s'?'workshop':t,x,y,s);
  const text=(x,y,label,size=21)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#fff0bd" stroke="#211c16" stroke-width="2" paint-order="stroke" font-family="Georgia" font-weight="bold" font-size="'+size+'">'+label+'</text>';
  const types=Object.keys(RS);let drawing='';
  if(q.type==='border'){
    const rim=cells.filter(([a,b])=>Math.max(Math.abs(a),Math.abs(b),Math.abs(a+b))===R).slice(0,q.target).map(a=>K(...a));
    for(const [a,b] of cells){const [x,y]=px(a,b,20),active=rim.includes(K(a,b));drawing+='<polygon points="'+hx(110+x,75+y,19.6)+'" fill="'+(active?'#dbb369':'#314542')+'" stroke="#a28e66"/>';if(!a&&!b)drawing+=resourceMark('castle',110,75,25)}
  }else if(q.type==='score'){
    drawing=resourceMark('crown',110,45,64)+text(110,110,q.target,34);
  }else if(q.type==='trades'){
    const x0=110-(q.target-1)*44/2;
    for(let i=0;i<q.target;i++){drawing+=draw(x0+i*44,52,20,types[i])+draw(x0+i*44+1,86,20,types[i])}
  }else{
    const n=q.target, cols=Math.min(n,5), rows=Math.ceil(n/cols), s=q.type==='group'?Math.min(31,119/n):Math.min(26,112/cols,52/rows);
    const dx=s*(q.type==='group'?1.732:1.95),dy=s*1.95;
    for(let i=0;i<n;i++){const r=Math.floor(i/cols),c=i%cols,len=Math.min(cols,n-r*cols),x=110+(c-(len-1)/2)*dx,y=70+(r-(rows-1)/2)*dy;
      const kind=q.resource||(q.type==='workshops'?'s':q.type==='group'?'f':types[i%types.length]);drawing+=draw(x,y,s,kind)}
  }
  return '<svg class="quest-diagram" viewBox="0 0 220 150" role="img" aria-label="'+esc(q.description)+'">'+drawing+'</svg>';
}
