const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch(),report={screens:[],errors:[]};try{
 const p=await b.newPage({reducedMotion:'reduce'});p.on('pageerror',e=>report.errors.push(e.message));await p.route('https://**/*',r=>process.env.AUDIT_FONTS&&/fonts\.(googleapis|gstatic)\.com/.test(r.request().url())?r.continue():r.abort());await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await p.goto(pathToFileURL(path.resolve('index.html')).href);
 await p.evaluate(()=>{S.set('hx',{n:'AlexandertheGreatKing',a:'p01'});S.set('hxg',{d:1234567,rp:99999,t:5,guide:{offered:true,tips:{quests:true,shop:true,glory:true}},conquest:{b1:7,b2:7,b3:3},treasury:{particles:1234,keys:{0:125,4:15},chests:{0:30,4:10}}})});await p.reload();await p.locator('[data-a=play]').click();
 const screens=['title','choice','auth','register','menu','settings','feedback','quests','go','qm','mp','jnm','shop','avatars','hexes','kingdoms','supplies','inventory','gifts','spin','particles','deal','cup','road','tribute','glory','hof','myRuler','bid','res','place','sum','end','conquest','battleBid','battlePlace','battleSum','battleEnd','coachBid','coachPlace','coachSum'];
 for(const [w,h]of (process.env.AUDIT_SIZES||'1366x768,1280x720,1216x684,1024x768,907x510,821x462,1920x1080,800x450,360x800,390x664,432x768,768x1024,720x1080,800x360,320x568').split(',').map(v=>v.split('x').map(Number))){
  await p.setViewportSize({width:w,height:h});
  for(const screen of screens){
   await p.evaluate(s=>{closeTreasure();NET=null;menu();const m=/^(battle|coach)(Bid|Place|Sum|End)$/.exec(s);if(m){startBattle(m[1]==='coach'?1:4,m[1]==='coach');stop();if(m[2]!=='Bid'){lock();stop();toPlace();stop();if(m[2]==='Place'){G.hold=[{t:'s',v:0},G.hold.find(h=>h.t!=='s')||G.hold[1]];render()}}if(['Sum','End'].includes(m[2])){autoPlace();fin();stop()}if(m[2]==='End'){G.round=ROUNDS;afterSum();stop()}return}if(['bid','res','place','sum','end'].includes(s)){MATCH_OPTIONS.quests=false;start();stop();if(s!=='bid'){lock();stop()}if(['place','sum','end'].includes(s)){toPlace();stop();if(s==='place'){G.hold=[{t:'s',v:0},G.hold.find(h=>h.t!=='s')||G.hold[1]];render()}}if(['sum','end'].includes(s)){autoPlace();fin();stop()}if(s==='end'){G.round=9;afterSum();stop()}}else if(['avatars','hexes','kingdoms'].includes(s)){SH={kind:s,tab:'all',rarity:'all',type:'all',page:0};shopScreen()}else if(s==='supplies')supplyShop();else if(s==='register'){AUTHM='up';authScreen()}else if(s==='auth'){AUTHM='in';authScreen()}else if(s==='title')titleScreen();else if(s==='choice')choiceScreen();else A[s]();},screen);
   await p.waitForTimeout(180);
   const issues=await p.evaluate(()=>{
    const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('Page horizontal overflow');
    const car=document.querySelector('.carousel');if(car){const bounds=car.getBoundingClientRect();for(const card of car.children){const label=card.querySelector('b').getBoundingClientRect();if(label.top<bounds.top-2||label.bottom>bounds.bottom+2)out.push('Carousel clips card title')}}
    for(const el of document.querySelectorAll('#app h1,#app h2,#app button,#app .court-heading,#app .mtop')){
     const r=el.getBoundingClientRect(),style=getComputedStyle(el);if(!r.width||!r.height||style.visibility==='hidden'||el.closest('[inert]'))continue;
     let scrolled=false;for(let a=el.parentElement;a&&a.id!=='app';a=a.parentElement){const st=getComputedStyle(a),ar=a.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(st.overflow+st.overflowX+st.overflowY)&&(r.bottom>ar.bottom+2||r.top<ar.top-2||r.right>ar.right+2||r.left<ar.left-2)){scrolled=true;break}}
     if(scrolled)continue;
     const label=(el.dataset.a||el.className||el.tagName)+': '+el.textContent.trim().slice(0,35);
     if(r.left<-2||r.top<-2||r.right>innerWidth+2||r.bottom>innerHeight+2)out.push('Outside '+label);
     for(const n of el.childNodes)if(n.nodeType===3&&n.textContent.trim()){const range=document.createRange();range.selectNodeContents(n);for(const t of range.getClientRects())if(t.width&& (t.left<r.left-2||t.right>r.right+2||t.top<r.top-2||t.bottom>r.bottom+2))out.push('Text exceeds '+label)}
    }
    for(const sel of ['[data-a=lock]','[data-a=conf]','[data-a=skip]','.session-finale>footer button','[data-begin]']){if(innerHeight<innerWidth)for(const el of document.querySelectorAll('#app '+sel)){const r=el.getBoundingClientRect();if(r.width&&(r.bottom>innerHeight+1||r.top<0))out.push('Action off screen '+sel);const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(r.width&&hit&&!el.contains(hit)&&!hit.closest('.round-ribbon'))out.push('Action covered '+sel+' by '+hit.className)}}
    for(const panel of document.querySelectorAll('#gv .phase-place>aside .pr')){const r=panel.getBoundingClientRect();if(r.width&&(panel.scrollHeight>panel.clientHeight+5||r.bottom>innerHeight+2))out.push('Rival panel clipped: '+panel.textContent.trim().slice(0,20))}
    for(const row of document.querySelectorAll('#gv .auction-window .tr,#gv .auction-window .pr1')){const a=row.getBoundingClientRect(),b=row.closest('.rows')?.getBoundingClientRect();if(b&&a.bottom>b.bottom+3)out.push('Row clipped: '+row.textContent.trim().slice(0,20))}
    // Text drawn over other text: compare line boxes of text nodes from different elements.
    const lines=[];const walk=document.createTreeWalker(document.querySelector('#app'),NodeFilter.SHOW_TEXT);
    for(let n=walk.nextNode();n;n=walk.nextNode()){
     const host=n.parentElement;if(!n.textContent.trim()||!host||host.closest('[inert],[aria-hidden=true],svg,details[open]>p'))continue;
     const st=getComputedStyle(host);if(st.visibility==='hidden'||+st.opacity===0)continue;
     const range=document.createRange();range.selectNodeContents(n);
     for(const t of range.getClientRects())if(t.width>2&&t.height>2&&t.bottom>0&&t.top<innerHeight)lines.push({host,t,text:n.textContent.trim().slice(0,24)});
    }
    const clipped=(host,t)=>{for(let a=host;a&&a.id!=='app';a=a.parentElement){const st=getComputedStyle(a);if(/auto|scroll|hidden|clip/.test(st.overflow+st.overflowX+st.overflowY)){const r=a.getBoundingClientRect();if(t.bottom<r.top+2||t.top>r.bottom-2||t.right<r.left+2||t.left>r.right-2)return true}}return false};
    const shown=lines.filter(l=>!clipped(l.host,l.t));
    for(let i=0;i<shown.length;i++)for(let j=i+1;j<shown.length;j++){
     const A=shown[i],B=shown[j];if(A.host===B.host)continue;
     const vis=l=>{let r={left:l.t.left,right:l.t.right,top:l.t.top,bottom:l.t.bottom};for(let a=l.host;a&&a.id!=='app';a=a.parentElement){const st=getComputedStyle(a);if(/hidden|clip|auto|scroll/.test(st.overflow+st.overflowX)){const b=a.getBoundingClientRect();r={left:Math.max(r.left,b.left),right:Math.min(r.right,b.right),top:Math.max(r.top,b.top),bottom:Math.min(r.bottom,b.bottom)}}}return r};
     const a1=vis(A),b1=vis(B);A.t=a1;B.t=b1;
     const x=Math.min(A.t.right,B.t.right)-Math.max(A.t.left,B.t.left),y=Math.min(A.t.bottom,B.t.bottom)-Math.max(A.t.top,B.t.top);
     if(x>3&&y>Math.min(A.t.height,B.t.height)*.35)out.push('Text overlaps: "'+A.text+'" / "'+B.text+'"');
    }
    return [...new Set(out)];
   });report.screens.push({w,h,screen,issues});
   await p.screenshot({path:`output/audit-${w}-${screen}.png`});
  }
 }
 fs.writeFileSync('output/layout-audit.json',JSON.stringify(report,null,2));const failures=report.screens.filter(s=>s.issues.length);console.log(JSON.stringify({screens:report.screens.length,failures,errors:report.errors},null,2));if(failures.length||report.errors.length)process.exitCode=1;
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
