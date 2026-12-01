const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch(),report={screens:[],errors:[]};try{
 const p=await b.newPage({reducedMotion:'reduce'});p.on('pageerror',e=>report.errors.push(e.message));await p.route('https://**/*',r=>r.abort());await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await p.goto(pathToFileURL(path.resolve('index.html')).href);
 await p.evaluate(()=>{S.set('hx',{n:'AlexandertheGreatKing',a:'p01'});S.set('hxg',{d:1234567,rp:99999,t:5,guide:{offered:true,tips:{quests:true,shop:true,glory:true}},treasury:{particles:1234,keys:{0:125,4:15},chests:{0:30,4:10}}})});await p.reload();await p.locator('[data-a=play]').click();
 const screens=['title','choice','auth','register','menu','settings','feedback','quests','go','qm','mp','jnm','shop','avatars','hexes','kingdoms','supplies','inventory','gifts','spin','particles','deal','cup','glory','hof','myRuler','bid','res','place','sum','end'];
 for(const [w,h]of [[1366,768],[360,800],[800,360],[320,568]]){
  await p.setViewportSize({width:w,height:h});
  for(const screen of screens){
   await p.evaluate(s=>{closeTreasure();NET=null;menu();if(['bid','res','place','sum','end'].includes(s)){MATCH_OPTIONS.quests=false;start();stop();if(s!=='bid'){lock();stop()}if(['place','sum','end'].includes(s)){toPlace();stop()}if(['sum','end'].includes(s)){autoPlace();fin();stop()}if(s==='end'){G.round=9;afterSum();stop()}}else if(['avatars','hexes','kingdoms'].includes(s)){SH={kind:s,tab:'all',rarity:'all',type:'all',page:0};shopScreen()}else if(s==='supplies')supplyShop();else if(s==='register'){AUTHM='up';authScreen()}else if(s==='auth'){AUTHM='in';authScreen()}else if(s==='title')titleScreen();else if(s==='choice')choiceScreen();else A[s]();},screen);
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
    }return [...new Set(out)];
   });report.screens.push({w,h,screen,issues});
   await p.screenshot({path:`output/audit-${w}-${screen}.png`});
  }
 }
 fs.writeFileSync('output/layout-audit.json',JSON.stringify(report,null,2));const failures=report.screens.filter(s=>s.issues.length);console.log(JSON.stringify({screens:report.screens.length,failures,errors:report.errors},null,2));if(failures.length||report.errors.length)process.exitCode=1;
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
