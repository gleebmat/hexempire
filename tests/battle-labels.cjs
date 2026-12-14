// Words in a battle are never cut off and never touch, in any language and at the sizes game sites show the game in.
const {chromium}=require('playwright');
const path=require('path'),{pathToFileURL}=require('url');
const sizes=(process.env.SIZES||'1920x1080,1366x768,1280x720,1024x768,907x510,821x462,782x414,740x400,640x360,568x320,768x1024,390x844,360x640').split(',').map(s=>s.split('x').map(Number));
(async()=>{
  const browser=await chromium.launch(process.env.TEST_BROWSER?{executablePath:process.env.TEST_BROWSER}:{}),bad=new Map;
  for(const [width,height] of sizes){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});
    await page.route('https://**/*',r=>r.abort());
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    await page.evaluate(()=>{S.set('hx',{n:'AlexandertheGreatKing',a:'p01'});S.set('hxg',{...S.get('hxg',{}),guide:{offered:true,tips:{quests:true,shop:true,glory:true}},conquest:{b1:7,b2:7,b3:3}})});
    await page.reload();await page.locator('[data-a=play]').click();
    await page.evaluate(()=>{closeTreasure();menu();startBattle(4,false);stop()});
    for(const phase of ['bid','res','place','sum','end']){
      await page.evaluate(phase=>{
        if(phase==='res')lock();if(phase==='place')toPlace();if(phase==='sum'){autoPlace();fin()}
        if(phase==='end'){G.round=ROUNDS;afterSum()}stop();
        // Late scores are the widest.
        if(phase==='res')G.P.forEach((p,i)=>{p.score=1000+i*85;p.paid=24});if(phase==='sum')G.P.forEach((p,i)=>{p.score=1000+i*85;p.gain=345});if(phase!=='end')render();
      },phase);
      await page.waitForTimeout(900);
      for(const lang of await page.evaluate(()=>Object.keys(gameLanguages))){
        await page.evaluate(lang=>{useLanguage(lang);render();translateScreen(app)},lang);
        await page.waitForTimeout(40);
        const found=await page.evaluate(()=>{
          const out=[],texts=[],walk=document.createTreeWalker(app,NodeFilter.SHOW_TEXT);
          while(walk.nextNode()){
            const node=walk.currentNode,el=node.parentElement,text=node.textContent.trim();
            if(!text||el.closest('svg,option,select,[inert],[hidden],details:not([open])>:not(summary)'))continue;
            if(text.includes('Alexander'))continue; // A player's own name may be long and ends in dots.
            if(el.matches('.self *')&&G.phase==='end')continue;
            const style=getComputedStyle(el);if(style.visibility==='hidden'||+style.opacity===0)continue;
            const range=document.createRange();range.selectNodeContents(node);
            for(const box of range.getClientRects()){
              if(box.width<2||box.height<2)continue;
              let gone=false;
              for(let a=el;a&&a!==app;a=a.parentElement){
                const s=getComputedStyle(a),r=a.getBoundingClientRect();
                if(/auto|scroll/.test(s.overflowX)&&a.scrollWidth>a.clientWidth+1){gone=true;break}
                if(/auto|scroll|hidden|clip/.test(s.overflowY)&&(box.bottom<r.top+3||box.top>r.bottom-3)){gone=true;break}
                if(/hidden|clip/.test(s.overflowX)&&(box.right<r.left+1||box.left>r.right-1)&&r.width<3){gone=true;break}
                if(/hidden|clip|auto|scroll/.test(s.overflowX)&&(box.right>r.right+.4||box.left<r.left-.4)){out.push('cut off: '+text.slice(0,26)+' ['+(el.className||el.tagName)+'] '+Math.round(Math.max(box.right-r.right,r.left-box.left))+'px');gone=true;break}
              }
              if(gone)continue;
              if(box.right>innerWidth+1||box.left<-1)out.push('outside: '+text.slice(0,26));
              texts.push([el,box,text.slice(0,22)]);
            }
          }
          if(G.phase!=='end')for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){
            const [a,x,m]=texts[i],[b,y,n]=texts[j];if(a===b||a.contains(b)||b.contains(a)||a.parentElement===b)continue;
            if(Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)<6)continue;
            const gap=x.left<y.left?y.left-x.right:x.left-y.right;if(gap<2&&Math.min(x.right,y.right)>Math.max(x.left,y.left)-3)out.push('touching: '+m+' | '+n);
          }
          return [...new Set(out)];
        });
        for(const f of found){const k=phase+' '+f,at=width+'x'+height+' '+lang;bad.set(k,[...(bad.get(k)||[]),at])}
      }
    }
    await page.close();
  }
  await browser.close();
  if(bad.size){console.error([...bad].map(([k,v])=>k+'  @ '+v.slice(0,6).join(', ')+(v.length>6?' +'+(v.length-6):'')).join('\n'));process.exit(1)}
  console.log('Battle words are whole and apart in every language');
})().catch(e=>{console.error(e);process.exit(1)});
