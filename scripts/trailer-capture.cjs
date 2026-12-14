'use strict';
// Films the real game one frame at a time (60 fps, 2560x1440) with its own clock, so nothing stutters.
// node scripts/trailer-capture.cjs [scene …]   (writes output/trailer/<scene>/NNNN.jpg and sounds.json)
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),out=path.join(root,'output/trailer'),DT=1000/60,TALL=process.argv.includes('--portrait');
const LEGEND={p:'greenvale-legendary-p',q:'greenvale-legendary-p',f:'emberwild-legendary-f',g:'saffrondunes-legendary-g',w:'ambercoast-legendary-w',m:'frostmarch-legendary-m',d:'saffrondunes-legendary-d',s:'ambercoast-legendary-s'};
const profile={d:2480,t:2,rp:3100,conquest:{b1:7,b2:7,b3:7,b4:7,b5:7,b6:3,b7:7,b8:7,b9:7,b10:3,b11:7,b12:7,b13:7,b14:7,b15:3,b16:7,b17:7,b18:7,b19:7,b20:7,b21:7,b22:7,b23:7},guide:{offered:true,tips:{shop:true,quests:true,glory:true}},
 treasury:{particles:46,keys:{0:3,1:2,2:1,3:1,4:2},chests:{0:2,1:3,2:1,3:1,4:2},badges:{}},cosmetics:{owned:{},kingdom:'saffrondunes-legendary-castle',hexes:LEGEND}};
for(const id of [...Object.values(LEGEND),profile.cosmetics.kingdom])profile.cosmetics.owned[id]=1;
function clockScript(){
  window.HEX_TEST_NO_INVITE=true;let n=8123;Math.random=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296};window.__seed=v=>{n=v};
  const real={now:performance.now.bind(performance),st:setTimeout,si:setInterval,ct:clearTimeout,ci:clearInterval,raf:requestAnimationFrame.bind(window),caf:cancelAnimationFrame.bind(window),D:Date};
  let on=false,now=0,base=0,id=1e6,list=new Map(),frames=new Map(),seen=new WeakMap();window.__sounds=[];
  performance.now=()=>on?now:real.now();
  window.Date=class extends real.D{constructor(...a){a.length?super(...a):super(on?base+now:real.D.now())}static now(){return on?base+now:real.D.now()}};
  window.setTimeout=(f,d=0,...a)=>{if(!on)return real.st.call(window,f,d,...a);list.set(++id,{f,a,at:now+Math.max(0,+d||0)});return id};
  window.setInterval=(f,d=0,...a)=>{if(!on)return real.si.call(window,f,d,...a);list.set(++id,{f,a,at:now+Math.max(4,+d||0),every:Math.max(4,+d||0)});return id};
  window.clearTimeout=window.clearInterval=i=>{list.delete(i);real.ct.call(window,i)};
  window.requestAnimationFrame=f=>{if(!on)return real.raf(f);frames.set(++id,f);return id};window.cancelAnimationFrame=i=>{frames.delete(i);real.caf(i)};
  window.__go=()=>{now=real.now();base=real.D.now()-now;on=true;window.__t0=now};
  window.__clock=()=>now-window.__t0;
  window.__step=dt=>{const to=now+dt;for(;;){let best=null;for(const [k,v] of list)if(v.at<=to&&(!best||v.at<best[1].at))best=[k,v];if(!best)break;const [k,v]=best;now=Math.max(now,v.at);if(v.every)v.at+=v.every;else list.delete(k);v.f(...v.a)}
    now=to;const q=[...frames.values()];frames.clear();for(const f of q)f(now);
    for(const a of document.getAnimations()){if(a.playState==='finished')continue;let t=seen.get(a);if(t==null){t=(+a.currentTime||0);a.pause();seen.set(a,t);if(t===0){a.currentTime=0;continue}}
      t+=dt;seen.set(a,t);const end=a.effect.getComputedTiming().endTime;if(t>=end)a.finish();else a.currentTime=t}};
  // The golden pointer.
  window.__pointer=(x,y,press)=>{let c=document.getElementById('film-pointer');if(!c){c=document.createElement('div');c.id='film-pointer';c.innerHTML='<i></i><svg width="46" height="52" viewBox="0 0 46 52"><path d="M5 3 L5 39 L14 31 L20.5 46 L27.5 43 L21 28.5 L33 28 Z" fill="#ffe7a6" stroke="#3a1a08" stroke-width="3.4" stroke-linejoin="round"/><path d="M8.4 10 L8.4 31 L14.6 25.4" fill="none" stroke="#fffbe9" stroke-width="2"/></svg>';document.body.append(c);const s=document.createElement('style');s.textContent='#film-pointer{position:fixed;left:0;top:0;z-index:99999;pointer-events:none}#film-pointer svg{position:absolute;left:-5px;top:-3px;filter:drop-shadow(0 4px 5px #000a);transform-origin:5px 3px}#film-pointer i{position:absolute;left:-34px;top:-34px;width:68px;height:68px;border-radius:50%;border:4px solid #ffe08a;box-shadow:0 0 18px #ffc85a}';document.head.append(s)}
    c.style.transform='translate('+x+'px,'+y+'px)';const p=press||0;c.querySelector('svg').style.transform='scale('+(1-.16*Math.sin(Math.min(1,p*2.4)*Math.PI))+')';const r=c.querySelector('i');r.style.opacity=p>0&&p<1?1-p:0;r.style.transform='scale('+(.25+p*.95)+')'};
}
const gameHelpers=()=>{
  window.film={
    bid(){const m=me();G.ord=G.tiles.map((t,i)=>[i,best(m,t,0).g]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);G.bidv=Math.min(m.coins,14)},
    place(){const m=me(),b=best(m,G.hold,0);if(b.m){put(m,G.hold,...b.m);m.placed=G.hold}m.done=1},
    to(n,rounds,phase){if(n)startBattle(n);else{MATCH_OPTIONS.quests=false;start()}stop();
      while(G.round<rounds){this.bid();lock();stop();toPlace();stop();this.place();fin();stop();afterSum();stop()}
      this.bid();if(phase!=='bid'){lock();stop()}if(['place','sum','end'].includes(phase)){toPlace();stop()}if(['sum','end'].includes(phase)){this.place();fin();stop()}if(phase==='end'){afterSum();stop()}else render();
      document.querySelector('.round-ribbon')?.remove()}};
  const real=tn;tn=function(f,d,ty,v,dl){window.__sounds.push([window.__clock(),f,d,ty,v,dl||0])};
  const oldSfx=sfx;sfx=function(k){window.__sounds.push([window.__clock(),k]);return oldSfx(k)};
};
async function studio(browser,name,viewport=TALL?{width:480,height:720}:{width:1280,height:720},scale=TALL?2.25:2){if(TALL)name='tall-'+name;
  const context=await browser.newContext({viewport,deviceScaleFactor:scale,locale:'en-US'}),page=await context.newPage();page.on('pageerror',e=>console.log(name,'ERROR',e.message));
  await page.route('https://**/*',r=>/fonts\.(googleapis|gstatic)\.com/.test(r.request().url())?r.continue():r.abort());
  await page.addInitScript(clockScript);await page.goto(pathToFileURL(path.join(root,'index.html')).href);
  await page.evaluate(p=>{p.pass={s:Fortune.season(Date.now()),g:610,claimed:{1:true,2:true,3:true,4:true}};p.treasury.tributeAt=Date.now()-3*3600000;S.set('hx',{n:'Aldric',a:'p04'});S.set('hxg',p);S.set('hxm','off')},profile);
  await page.reload();await page.evaluate(()=>document.fonts.ready);await page.locator('[data-a=play]').click();await page.waitForTimeout(700);await page.evaluate(gameHelpers);
  const dir=path.join(out,name);fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
  const cdp=await context.newCDPSession(page);let frame=0,at=[viewport.width*.5,viewport.height*1.08],press=0;
  const s={page,cdp,
    async still(id){const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,clip:{x:0,y:0,...viewport,scale}});fs.writeFileSync(path.join(dir,id+'.jpg'),Buffer.from(data,'base64'))},
    async go(){await page.waitForTimeout(500);await page.evaluate(()=>{__sounds.length=0;__go()})},
    async step(each){await page.evaluate(([dt,x,y,p])=>{__step(dt);if(x!=null)__pointer(x,y,p)},[DT,...(s.pointer?[...at,press]:[null,null,0])]);if(press>0)press=press>=1?0:Math.min(1,press+DT/420);if(each)await each();await s.still(String(frame++).padStart(4,'0'))},
    async run(ms){for(let i=0;i<ms/DT;i++)await s.step()},
    async box(sel){const l=typeof sel==='string'?page.locator(sel).first():sel,b=await l.boundingBox();return [b.x+b.width/2,b.y+b.height/2,b]},
    async move(to,ms,each){if(!Array.isArray(to))to=await s.box(to);const from=[...at],N=Math.round(ms/DT),bend=Math.min(70,Math.hypot(to[0]-from[0],to[1]-from[1])*.12);for(let i=1;i<=N;i++){const k=i/N,e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;at=[from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e-Math.sin(Math.PI*e)*bend];await page.mouse.move(...at);await s.step(each&&(()=>each(e)))}},
    async click(){press=.04;await page.mouse.down();await page.mouse.up()},pointer:true,marks:{},mark(k){s.marks[k]=frame/60},
    async end(){fs.writeFileSync(path.join(dir,'sounds.json'),JSON.stringify({sounds:await page.evaluate(()=>__sounds),marks:s.marks,frames:frame}));await context.close();console.log(name,frame,'frames',JSON.stringify(s.marks))}};
  return s;
}
async function uncut(b,name,viewport,scale){
  const s=await studio(b,name,viewport,scale),p=s.page;await p.evaluate(()=>{__seed(8123);film.to(0,7,'bid');G.bidv=2;render()});await s.go();await s.run(200);
  const until=async(phase,most)=>{for(let i=0;i<most/DT&&!await p.evaluate(x=>G.phase===x,phase);i++)await s.step()};
  const go=async()=>{const next=p.getByRole('button',{name:'Continue'}).first();if(await next.count()){await s.move(next,380);await s.click()}};
  for(let round=0;round<2;round++){
    await s.run(350);await s.move('[data-up="2"]',560);s.mark('rank'+round);await s.click();await s.run(420);
    const [,,r]=await s.box('#rg'),max=await p.evaluate(()=>+document.querySelector('#rg').max),goal=Math.round(max*(round?.5:.95)),from=await p.evaluate(()=>+document.querySelector('#rg').value),pos=v=>[r.x+12+(r.width-24)*v/max,r.y+r.height/2];
    await s.move(pos(from),420);await s.move(pos(goal),800,e=>p.evaluate(v=>{const x=document.querySelector('#rg');if(+x.value!==v){x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))}},Math.round(from+(goal-from)*e)));
    await s.run(150);await s.move('[data-a=lock]',420);await s.click();await until('res',3000);await s.run(1500);await go();await until('place',9000);await s.run(250);
    const key=await p.evaluate(()=>{const m=best(me(),G.hold,0).m;window.turns=(m[1]-G.d+6)%6;return m[0].join(',')});
    for(let n=await p.evaluate(()=>turns);n>0;n--){await s.move('[data-a=rot]',n>3?240:320);await s.click();await s.run(170)}
    await s.move('#bd [data-k="'+key+'"]',460);await s.click();await s.run(420);await s.move('[data-a=conf]',420);await s.click();await until('sum',4000);await s.run(1400);await go();await until('bid',9000);
    if(await p.evaluate(()=>G.phase)!=='bid')break;
  }
  await s.end();
}
const SCENES={
  async auction(b){const s=await studio(b,'auction');await s.page.evaluate(()=>{__seed(8123);film.to(0,7,'bid');G.bidv=2;render()});await s.go();
    await s.run(250);const up=s.page.locator('[data-up]');console.log('arrows',await up.count());
    await s.move('[data-up="2"]',520);s.mark('rank');await s.click();await s.run(430);
    const [,,r]=await s.box('#rg');const max=await s.page.evaluate(()=>+document.querySelector('#rg').max),pos=v=>[r.x+12+(r.width-24)*v/max,r.y+r.height/2];
    await s.move(pos(2),420);s.mark('slide');const top=Math.round(max*.95);await s.move(pos(top),900,async()=>{const x=(await s.page.evaluate(()=>document.querySelector('#film-pointer').getBoundingClientRect().x));await s.page.evaluate(v=>{const e=document.querySelector('#rg');if(+e.value!==v){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}},Math.max(0,Math.round((x-r.x-12)/(r.width-24)*max)))});
    await s.run(120);await s.move('[data-a=lock]',380);s.mark('lock');await s.click();await s.run(4200);await s.end()},
  async place(b){const s=await studio(b,'place');await s.page.evaluate(()=>{__seed(8123);film.to(0,8,'place');const m=best(me(),G.hold,0).m;window.move=m;G.d=(m[1]+5)%6;render()});await s.go();await s.run(250);
    await s.move('[data-a=rot]',460);s.mark('rotate');await s.click();await s.run(260);const key=await s.page.evaluate(()=>move[0].join(','));await s.move('#bd [data-k="'+key+'"]',480);s.mark('choose');await s.click();await s.run(380);await s.move('[data-a=conf]',420);s.mark('place');await s.click();await s.run(4200);await s.end()},
  // One uncut recording of a round and the start of the next (Y8 refuses edited clips), in 16:9 and 4:3.
  async play(b){await uncut(b,'play',{width:1280,height:720},1.5)},
  async play43(b){await uncut(b,'play43',{width:960,height:720},1)},
  async victory(b){const s=await studio(b,'victory');await s.page.evaluate(()=>{for(let i=0;i<150;i++){film.to(3,5,'sum');if(i>120)break;const save=G.round;settleCrownScores();if(battleStars(G)===7)break}});s.pointer=false;await s.go();await s.page.evaluate(()=>{afterSum();stop()});await s.run(4600);await s.end()},
  async chest(b){const s=await studio(b,'chest');await s.page.evaluate(()=>{A.inventory();chestInfo(4)});await s.page.waitForTimeout(600);await s.go();const p=s.page.locator('#treasure-dialog [data-open-chest="4"]');await s.move(p,420);s.mark('open');await s.click();await s.run(120);await s.move(TALL?[440,690]:[1180,690],500);await s.run(3600);await s.end()},
  async wheel(b){const s=await studio(b,'wheel');await s.page.evaluate(()=>A.spin());await s.page.waitForTimeout(500);await s.go();await s.move('[data-a=takeSpin]',400);s.mark('spin');await s.click();await s.run(5200);await s.end()},
  async road(b){const s=await studio(b,'road');await s.page.evaluate(()=>A.road());await s.page.waitForTimeout(500);await s.go();await s.run(300);await s.page.evaluate(()=>0);await s.run(2200);await s.end()},
  async menu(b){const s=await studio(b,'menu');s.pointer=false;await s.page.evaluate(()=>{});await s.go();await s.page.evaluate(()=>menu());await s.run(2600);await s.end()},
  async lands(b){const s=await studio(b,'lands');s.pointer=false;for(let i=0;i<6;i++){await s.page.evaluate(n=>conquestScreen(n),i*4+4);await s.page.waitForTimeout(1400);await s.still('land-'+(i+1))}await s.end()},
  async growth(b){const s=await studio(b,'growth');s.pointer=false;await s.page.evaluate(()=>{__seed(8123);MATCH_OPTIONS.quests=false;start();stop()});for(let r=1;r<=9;r++){await s.page.evaluate(()=>{film.bid();lock();stop();toPlace();stop();film.place();render();document.querySelector('.round-ribbon')?.remove()});await s.page.waitForTimeout(900);await s.still('round-'+r);await s.page.evaluate(()=>{fin();stop();if(G.round<9){afterSum();stop()}})}await s.end()},
  async designs(b){const s=await studio(b,'designs');s.pointer=false;await s.page.evaluate(()=>{__seed(8123);film.to(0,9,'place');film.place();render()});
    for(const bio of ['greenvale','frostmarch','emberwild','saffrondunes','jadehighlands','ambercoast','reedfen']){await s.page.evaluate(b=>{const c=cosmeticProfile();for(const x of COSMETICS)c.owned[x.id]=1;for(const t of ['p','s','f','g','w','m','d'])c.hexes[t]=b+'-legendary-'+t;c.hexes.q=b+'-legendary-p';c.kingdom=b+'-legendary-castle';applyCosmetics();render()},bio);await s.page.waitForTimeout(1100);await s.still(bio)}await s.end()},
  async phone(b){const s=await studio(b,'phone',{width:432,height:900},2);s.pointer=false;await s.page.evaluate(()=>{__seed(8123);film.to(0,8,'place');const m=best(me(),G.hold,0).m;G.d=m[1];G.sel=G.pv=m[0].join(',');render()});await s.page.waitForTimeout(900);await s.still('place');await s.page.evaluate(()=>conquestScreen(12));await s.page.waitForTimeout(1300);await s.still('conquest');await s.end()}
};
(async()=>{const asked=process.argv.slice(2).filter(x=>!x.startsWith('--')),names=asked.length?asked:Object.keys(SCENES),b=await chromium.launch({args:['--mute-audio']});try{await Promise.all(names.map(n=>SCENES[n](b).catch(e=>{console.error(n,e.message);process.exitCode=1})))}finally{await b.close()}})();
