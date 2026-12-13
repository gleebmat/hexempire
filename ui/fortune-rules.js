/* The same calendar, drop tables and account operations run on web and mobile. */
const Fortune = (() => {
  const dayMs=86400000, rarities=['usual','unusual','rare','epic','legendary'];
  const day=t=>Math.floor(t/dayMs);
  function seed(text){
    let h=2166136261;
    for(const c of String(text))h=Math.imul(h^c.charCodeAt(0),16777619);
    return h>>>0;
  }
  function random(key){
    let n=seed(key);
    return ()=>{n=(n+0x6d2b79f5)>>>0;let x=Math.imul(n^(n>>>15),1|n);x^=x+Math.imul(x^(x>>>7),61|x);return ((x^(x>>>14))>>>0)/4294967296};
  }
  const gems=n=>({kind:'gems',n});
  const item=(kind,r,n=1)=>({kind,r,n});
  const spin=[gems(24),item('keys',0),gems(36),item('chests',1),gems(60),item('keys',2),item('chests',0),item('keys',1)];
  function spinForDay(d){
    const rng=random('daily-wheel-v2/'+d),out=spin.map(p=>({...p}));
    out[0]=gems(20+Math.floor(rng()*11));out[2]=gems(32+Math.floor(rng()*17));out[4]=gems(55+Math.floor(rng()*21));
    out[3]=item('chests',rng()<.25?2:1);out[5]=item('keys',rng()<.2?3:2);
    for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out;
  }
  const gifts=[[gems(10)],[gems(15)],[gems(20),item('chests',0)],[gems(25),item('keys',0)],[gems(30),item('chests',1)],[gems(40),item('keys',1)],[gems(55),item('chests',2),item('keys',2)]];
  const contents=[[30,55],[60,95],[110,170],[200,300],[380,580]];
  const resale={keys:[6,12,24,45,85],chests:[10,20,38,70,135]};
  const supplyPrice=(stock,r)=>(stock==='keys'?[45,80,140,240,400]:[85,160,300,540,950])[r];
  const designPrices=[990,1760,3080,5280,8800];
  function matchGems(score,place,rate=1){
    const i=Math.max(0,Math.min(3,place-1)),bonus=Math.min(300,Math.max(0,score)*.12);
    return Math.max(1,Math.round(([220,180,150,120][i]+bonus*[1,.85,.7,.6][i])*rate*.85));
  }
  const particleDrops=[{chance:.65,min:3,max:5},{chance:.8,min:5,max:8},{chance:.9,min:8,max:12},{chance:1,min:13,max:18},{chance:1,min:24,max:32}];
  function chestLoot(r,roll,serial){
    const [lo,hi]=contents[r],prizes=[gems(lo+Math.floor(roll*(hi-lo+1)))];
    // Stable across transaction retries; independent of the gem amount.
    const rng=random('chest-particles-v2/'+r+'/'+serial+'/'+roll),drop=particleDrops[r];
    if(rng()<drop.chance)prizes.push({kind:'particles',n:drop.min+Math.floor(rng()*(drop.max-drop.min+1))});
    return prizes;
  }
  function treasury(p){
    const t=p.treasury||={}; t.keys||={};t.chests||={};t.badges||={};
    return t;
  }
  function credit(p,prizes){
    const t=treasury(p);
    for(const v of prizes){
      if(v.kind==='gems')p.d=(p.d||0)+v.n;
      else if(v.kind==='particles')t.particles=(t.particles||0)+v.n;
      else t[v.kind][v.r]=(t[v.kind][v.r]||0)+v.n;
    }
  }
  function dropTier(rng,enhanced){
    const value=rng()*100, bands=enhanced?[29,59,81,95]:[47,75,91,98];
    const i=bands.findIndex(n=>value<n);return i<0?4:i;
  }
  function loot(id,enhanced=false){
    const rng=random('spoils/'+id), drops=[];
    if(rng()<.4)drops.push(gems((enhanced?2:1)*(12+Math.floor(rng()*29))));
    if(rng()<(enhanced?.72:.48))drops.push(item('keys',dropTier(rng,enhanced)));
    if(rng()<(enhanced?.64:.38))drops.push(item('chests',dropTier(rng,enhanced)));
    if(rng()<.60)drops.push({kind:'particles',n:3+Math.floor(rng()*4)});
    return drops;
  }
  /* Crown Road: a free monthly track. Every finished match earns Glory; each 80 Glory
     unlocks a tier. Tier 30 grants the season's legendary keep design. */
  const passTiers=30,passStep=80;
  const season=t=>{const d=new Date(t);return d.getUTCFullYear()*100+d.getUTCMonth()+1};
  const seasonEnds=t=>{const d=new Date(t);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)};
  function passState(p,now){
    const s=season(now);if(!p.pass||p.pass.s!==s)p.pass={s,g:0,claimed:{}};
    p.pass.claimed||={};return p.pass;
  }
  const passTier=g=>Math.min(passTiers,Math.floor((g||0)/passStep));
  function passReward(tier){
    if(tier===passTiers)return [{kind:'design'}];
    if(tier%5===0)return [item('chests',tier/5-1),item('keys',tier/5-1)];
    if(tier%3===0)return [{kind:'particles',n:8}];
    return [gems(30+tier*5)];
  }
  // A win streak adds 10 Glory per consecutive victory after the first, up to +30.
  const streakGlory=streak=>Math.min(3,Math.max(0,(streak||0)-1))*10;
  function matchGlory(pl,quest,firstWin,cup,streak){
    return ((25+[45,30,20,12][Math.max(0,Math.min(3,pl-1))]+(quest?20:0))*(cup?2:1))+(firstWin?40:0)+(pl===1?streakGlory(streak):0);
  }
  /* Royal Tribute: the kingdom collects Gems while the ruler is away, up to eight hours.
     Higher arenas collect faster: 6, 10, 14, 18, 22 and 26 Gems per hour. */
  const tributeHours=8,tributeRate=tier=>6+4*Math.max(0,Math.min(5,tier||0));
  function tributeDue(p,now){
    const t=treasury(p);if(!t.tributeAt||now<=t.tributeAt)return 0;
    return Math.floor(Math.min(tributeHours,(now-t.tributeAt)/3600000)*tributeRate(p.t));
  }
  /* Conquest: six lands of four short battles. Every star pays once; the last battle of a
     land also pays a chest and its key. rounds, foes (a/m/v = amateur, medium, master), goal =
     Crowns for the second star, aim = condition for the third star. Twists: purse, income,
     value (resource prices), rocks (blocked spaces), land (pre-built spaces),
     gift (spaces only the player starts with). */
  const battle=(name,rounds,foes,goal,aim,twist={})=>({name,rounds,foes,goal,aim,...twist});
  const conquest=[
    battle('Oakford',3,'aaa',600,['group','*',4],{gift:[['1,0','f'],['0,1','f'],['-1,1','f']]}),
    battle('Millbrook',3,'aaa',800,['group','g',3],{value:{g:50}}),
    battle('Stonebridge',5,'aaa',1500,['silver',20]),
    battle('Greenwatch',5,'aam',1250,['group','*',4],{rocks:['1,-1','-1,1']}),
    battle('Saltmere',4,'aam',1300,['group','w',4],{value:{w:50}}),
    battle('Thornhill',5,'amm',2400,['workshops',2],{land:[['1,0','s']]}),
    battle('Eastgate',5,'amm',1200,['lead',100],{purse:15,income:5}),
    battle('Ravenhold',6,'mmm',1650,['group','f',5],{land:[['0,1','f']],rocks:['0,-2','2,-2']}),
    battle('Ironford',5,'amm',1450,['group','m',3],{value:{m:80}}),
    battle('Coldwater',5,'mmm',1300,['silver',30],{rocks:['2,0','-2,0','0,2']}),
    battle('Highmoor',6,'mmm',1850,['kinds',4],{purse:80}),
    battle('Blackgate',7,'mmv',2600,['lead',100],{land:[['1,0','m'],['-1,0','m']],rocks:['0,-2','0,2']}),
    battle('Redcliff',5,'mmm',1550,['group','g',5],{value:{g:40}}),
    battle('Amberfall',6,'mmm',3900,['workshops',3],{land:[['0,1','s'],['0,-1','s']]}),
    battle('Sunspire',5,'mmv',1200,['silver',8],{purse:20,income:5,rocks:['1,-2','-1,2']}),
    battle('Copperhall',7,'mmv',2300,['group','d',3],{value:{d:150}}),
    battle('Frostmere',6,'mmm',1900,['group','w',5],{value:{w:40},rocks:['2,-1','-2,1']}),
    battle('Winterhold',6,'mmv',2000,['kinds',5],{purse:60}),
    battle('Glasswater',7,'mmv',2250,['lead',150],{land:[['1,-1','w'],['-1,1','w']]}),
    battle('Silverkeep',7,'mvv',1950,['group','*',6],{rocks:['2,-2','-2,2']}),
    battle('Goldenfield',6,'mmv',1950,['group','g',5],{value:{g:40,f:30}}),
    battle('Kingsbridge',7,'mvv',2250,['silver',40],{income:15}),
    battle('Crownsgate',7,'mvv',2900,['workshops',3],{land:[['1,0','s']],rocks:['-2,0','0,2']}),
    battle('The Throne',9,'vvv',3400,['lead',150],{purse:60})
  ];
  const conquestLand=n=>Math.floor((n-1)/4);
  // Gems per star for battle n; the land's final battle adds a chest and a matching key.
  const conquestGems=n=>20+conquestLand(n)*10;
  const conquestStars=p=>Object.values(p?.conquest||{}).reduce((n,v)=>n+(v&1)+(v>>1&1)+(v>>2&1),0);
  const conquestOpen=(p,n)=>n===1||!!((p?.conquest?.['b'+(n-1)]||0)&1);
  function conquestAward(p,n,stars){
    if(!Number.isInteger(n)||!conquest[n-1]||!Number.isInteger(stars)||stars<0||stars>7||!conquestOpen(p,n))return null;
    if(!(stars&1))stars=0; // Stars are earned by winning.
    const held=(p.conquest||={})['b'+n]||0,fresh=stars&~held,count=(fresh&1)+(fresh>>1&1)+(fresh>>2&1),prizes=[];
    if(count)prizes.push(gems(count*conquestGems(n)));
    if(fresh&1&&n%4===0){const r=Math.min(4,conquestLand(n));prizes.push(item('chests',r),item('keys',r))}
    p.conquest['b'+n]=held|stars;credit(p,prizes);
    return {n,stars,fresh,total:held|stars,prizes};
  }
  const clock=()=>typeof treasureTime==='function'?treasureTime():Date.now();
  function giftIndex(t,today){return t.giftDay===today?t.giftIndex:t.giftDay===today-1?((t.giftIndex||0)+1)%7:0}
  function apply(p,c){
    // Reject damaged/replayed command payloads before touching a saved balance.
    // This is client robustness; competitive rewards still need trusted validation.
    const amount=n=>Number.isSafeInteger(n)&&n>=0;
    const identifier=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,160}$/.test(id)&&!['__proto__','constructor','prototype'].includes(id);
    if(!p||typeof p!=='object'||!c||typeof c!=='object'||!amount(p.d??0))return null;
    if(c.kind==='finish'&&(!identifier(c.id)||![c.sc,c.d,c.rp,c.questGems??0,c.questCrowns??0].every(amount)||!Number.isInteger(c.pl)||c.pl<1||c.pl>4||!Array.isArray(c.thresholds)||!c.thresholds.length||c.thresholds.some((n,i)=>!amount(n)||(i>0&&n<=c.thresholds[i-1]))||c.daily&&!amount(c.daily.day)))return null;
    if(['cupMatch','cupPrize'].includes(c.kind)&&(!Array.isArray(c.prizes)||c.prizes.some(v=>!v||!amount(v.n)||!['gems','particles','keys','chests'].includes(v.kind)||['keys','chests'].includes(v.kind)&&(!Number.isInteger(v.r)||!rarities[v.r]))))return null;
    const t=treasury(p),d=c.day;
    if(c.kind==='tribute'){
      const now=clock();
      if(!Number.isSafeInteger(c.at)||c.at>now+60000)return null;
      if(!t.tributeAt){t.tributeAt=c.at;return {prizes:[],started:true}}
      if(c.at<=t.tributeAt)return {existing:true,prizes:[]};
      const n=tributeDue(p,c.at);if(n<1)return null;
      p.d=(p.d||0)+n;t.tributeAt=c.at;return {prizes:[gems(n)]};
    }
    if(c.kind==='passClaim'){
      const tier=c.tier,pass=passState(p,clock());
      if(!Number.isInteger(tier)||tier<1||tier>passTiers||c.season!==pass.s||pass.claimed[tier]||passTier(pass.g)<tier)return null;
      let prizes=passReward(tier);
      if(prizes[0].kind==='design'){
        if(!identifier(c.design))return null;
        const owned=(p.cosmetics||={}).owned||={};
        if(owned[c.design])prizes=[gems(2000)];
        else{owned[c.design]=1;prizes=[{kind:'design',id:c.design}]}
      }
      pass.claimed[tier]=true;credit(p,prizes.filter(v=>v.kind!=='design'));
      return {prizes,tier};
    }
    if(c.kind==='adChest'){
      if(typeof c.id!=='string'||!/^[a-zA-Z0-9-]{8,100}$/.test(c.id)||!Number.isSafeInteger(d)||!Number.isSafeInteger(c.at)||day(c.at)!==d)return null;
      const ads=t.ads||={receipts:{}};ads.receipts||={};
      if(ads.receipts[c.id])return {existing:true,prizes:[]};
      if(d<(ads.day||0)||c.at<(ads.lastAt||0)+180000)return null;
      const count=ads.day===d?(ads.count||0):0;if(count>=3)return null;
      const prizes=[item('chests',0),item('keys',0)];credit(p,prizes);
      ads.day=d;ads.count=count+1;ads.lastAt=c.at;ads.receipts[c.id]=true;
      const ids=Object.keys(ads.receipts);for(const id of ids.slice(0,-20))delete ads.receipts[id];
      return {prizes};
    }
    if(c.kind==='particleSpin'){
      if(!Number.isSafeInteger(d)||!Number.isFinite(c.roll)||c.roll<0||c.roll>=1||
        c.expected!==(t.particleSerial||0)||(t.particles||0)<10||d!==day(treasureTime()))return null;
      const index=Math.floor(c.roll*8),prize=particleSectors(d)[index],prizes=[];
      t.particles-=10;t.particleSerial=c.expected+1;
      let duplicate=false;
      if(prize.kind==='cosmetic'){
        const owned=prize.avatar?(p.o||={}):((p.cosmetics||={}).owned||={});
        duplicate=!!owned[prize.id];
        if(duplicate){prizes.push({kind:'particles',n:5});credit(p,prizes)}
        else{owned[prize.id]=1;prizes.push(prize)}
      }else if(prize.kind!=='empty'){prizes.push(prize);credit(p,prizes)}
      t.lastParticle={day:d,index,duplicate};
      return {index,prizes,duplicate};
    }
    if(c.kind==='spin'||c.kind==='gift'){
      if(!Number.isSafeInteger(d)||!Number.isFinite(c.roll)||c.roll<0||c.roll>=1)return null;
      if(c.kind==='spin'){
        if(t.spinDay>=d)return null;
        const pool=spinForDay(d);t.spinDay=d;t.spinIndex=Math.floor(c.roll*pool.length);const prizes=[pool[t.spinIndex]];t.spinPrize=prizes[0];credit(p,prizes);return {prizes,index:t.spinIndex};
      }
      if(t.giftDay>=d)return null;
      const index=giftIndex(t,d);t.giftDay=d;t.giftIndex=index;credit(p,gifts[index]);return {prizes:gifts[index],index};
    }
    if(c.kind==='open'||c.kind==='sell'){
      if(!Number.isInteger(c.r)||!rarities[c.r]||!['keys','chests'].includes(c.stock)||c.expected!==(t.serial||0))return null;
      const r=c.r;if(!(t[c.stock][r]>0))return null;
      let prizes;
      if(c.kind==='open'){
        if(c.stock!=='chests'||!(t.keys[r]>0)||!Number.isFinite(c.roll)||c.roll<0||c.roll>=1)return null;
        t.keys[r]--;prizes=chestLoot(r,c.roll,c.expected);
      }else prizes=[gems(resale[c.stock][r])];
      t[c.stock][r]--;t.serial=(t.serial||0)+1;credit(p,prizes);return {prizes,r};
    }
    if(c.kind==='cupMatch'){
      t.cupAwards||={};if(t.cupAwards[c.id])return null;
      t.cupAwards[c.id]=true;credit(p,c.prizes);return {prizes:c.prizes};
    }
    if(c.kind==='supply'){
      if(!['chests','keys'].includes(c.stock)||!Number.isInteger(c.r)||!rarities[c.r]||c.expected!==(t.serial||0))return null;
      const price=supplyPrice(c.stock,c.r);if((p.d||0)<price)return null;
      p.d-=price;t.serial=(t.serial||0)+1;const prizes=[item(c.stock,c.r)];credit(p,prizes);return {prizes};
    }
    if(c.kind==='purchase'){
      if(!identifier(c.id)||!Number.isSafeInteger(c.price)||c.price<0)return null;
      const owned=c.avatar?(p.o||={}):((p.cosmetics||={}).owned||={});
      if(owned[c.id]||(p.d??0)<c.price)return null;
      p.d=(p.d??0)-c.price;owned[c.id]=1;return {id:c.id};
    }
    if(c.kind==='cupPrize'){
      if(t.badges[c.id])return null;
      t.badges[c.id]={r:c.r,rank:c.rank};credit(p,c.prizes);return {prizes:c.prizes,r:c.r};
    }
    if(c.kind==='finish'){
      const receipts=p.results||={};
      if(receipts[c.id])return {existing:true,reward:receipts[c.id]};
      if(c.daily){
        const daily=t.deals||={};
        if(daily[c.daily.day])return {practice:true,reward:{d:0,rp:0,sc:c.sc,pl:c.pl,practice:true,drops:[]}};
        daily[c.daily.day]={score:c.sc,place:c.pl,id:c.id};
      }
      // Short Conquest battles pay in proportion to their length.
      const scale=typeof c.scale==='number'&&c.scale>0&&c.scale<1?c.scale:1;
      const drops=scale<1&&random('short/'+c.id)()>scale?[]:loot(c.id+'/'+c.owner),previous=p.t||0,reward={d:c.d+(c.questGems??0),rp:c.rp,pl:c.pl,t0:previous,sc:c.sc,real:!!c.real,questGems:c.questGems??0,questCrowns:c.questCrowns??0,drops};
      // First victory of the day doubles the match Gems (at least 50) and adds Glory.
      const now=clock(),today=day(now),firstWin=c.pl===1&&t.winDay!==today;
      if(firstWin){reward.firstWin=Math.max(50,c.d);reward.d+=reward.firstWin;t.winDay=today}
      t.streak=c.pl===1?(t.streak||0)+1:0;if(t.streak>1){reward.streak=t.streak;reward.streakGlory=streakGlory(t.streak)}
      const pass=passState(p,now);reward.passFrom=pass.g;
      pass.g+=Math.round(matchGlory(c.pl,(c.questGems??0)>0,false,c.id.startsWith('cup-'),t.streak)*scale)+(firstWin?40:0);reward.glory=pass.g-reward.passFrom;
      p.d=(p.d||0)+reward.d;p.rp=Math.max(c.thresholds[previous]||0,p.rp||0)+c.rp;
      while(c.thresholds[(p.t||0)+1]!=null&&p.rp>=c.thresholds[(p.t||0)+1])p.t=(p.t||0)+1;
      if(c.conquest){const won=conquestAward(p,c.conquest.n,c.pl===1?c.conquest.stars:0);if(won)reward.conquest=won}
      reward.t1=p.t||0;reward.up=reward.t1>previous;credit(p,drops);receipts[c.id]=reward;
      const h=p.localStats||={p:0,w:0,b:0};h.p++;if(c.pl===1)h.w++;h.b=Math.max(h.b,c.sc);
      return {reward};
    }
    return null;
  }
  const resources=['f','g','w','m','d'];
  const scenarios=[
    ['Timber Charter','Harvest Charter','Harbour Charter','Iron Charter','Gold Charter'],
    ['Pinewatch Frontier','Granary Frontier','Tidal Frontier','Ironwood Frontier','Gilded Frontier'],
    ['The Foresters’ Fair','The Millers’ Fair','The Fishers’ Fair','The Smiths’ Fair','The Goldsmiths’ Fair'],
    ['The Green Reserve','The Wheat Reserve','The Silver Shoal','The Ore Reserve','The Royal Reserve'],
    ['Woodland Levy','Harvest Levy','Harbour Levy','Iron Levy','Golden Levy'],
    ['Crown of the Pines','Crown of the Fields','Crown of the Tides','Crown of the Forge','Crown of the Mint']
  ];
  const purses=[40,30,55,65,25,48], targets=[3,4,3,4,2,5], bounties=[60,90,75,100,55,140];
  const rivals=[['medium','medium','medium'],['amateur','medium','master'],['medium','amateur','medium'],['master','medium','master'],['amateur','amateur','master'],['master','master','master']];
  function deal(t){
    const d=day(t),i=((d*7)%30+30)%30,row=Math.floor(i/5),col=i%5;
    return {day:d,id:i,name:scenarios[row][col],resource:resources[col],purse:purses[row],target:targets[row],bounty:bounties[row],rivals:rivals[row],seed:'royal-deal-v1/'+d};
  }
  return {dayMs,day,rarities,random,gems,item,spin,spinForDay,gifts,contents,resale,supplyPrice,designPrices,matchGems,particleDrops,chestLoot,treasury,credit,loot,giftIndex,apply,deal,
    passTiers,passStep,season,seasonEnds,passState,passTier,passReward,matchGlory,tributeHours,tributeRate,tributeDue,
    conquest,conquestLand,conquestGems,conquestStars,conquestOpen,conquestAward};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Fortune;
