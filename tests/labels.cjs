// Names in the main menu never touch or run out of their bar, in any language and at common sizes, even for a rich player.
const {chromium}=require('playwright');
const path=require('path'),{pathToFileURL}=require('url');
const sizes=[[1920,1080],[1366,768],[1280,720],[1201,700],[1100,700],[1024,768],[907,510],[821,462],[740,400],[768,1024],[390,844],[360,640]];
(async()=>{
  const browser=await chromium.launch(process.env.TEST_BROWSER?{executablePath:process.env.TEST_BROWSER}:{}),bad=[];
  for(const [width,height] of sizes){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});
    await page.route('https://**/*',r=>r.abort());
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    await page.locator('[data-a=play]').first().click();
    const signs=await page.evaluate(()=>{menu();return [...document.querySelectorAll('.mcard')].slice(0,3).map(c=>c.dataset.card+':'+(c.querySelector('.online-sign')?.textContent||'')).join()});
    if(signs!=='qm:Multiplayer,cup:Daily tournament,conquest:')bad.push('online cards: '+signs);
    for(const rich of [false,true])for(const lang of await page.evaluate(()=>Object.keys(gameLanguages))){
      await page.evaluate(([lang,rich])=>{useLanguage(lang);menu();if(rich)document.querySelectorAll('.royal-wallet b').forEach((b,i)=>b.textContent=i<2?'12480':'24')},[lang,rich]);
      const found=await page.evaluate(()=>{
        const texts=[],walk=document.createTreeWalker(app,NodeFilter.SHOW_TEXT),out=[];
        while(walk.nextNode()){
          const node=walk.currentNode,el=node.parentElement;if(!node.textContent.trim()||!el.closest('.treasure-shelf,.mtop'))continue;
          const range=document.createRange();range.selectNodeContents(node);
          for(const box of range.getClientRects())if(box.width>2)texts.push([el,box,node.textContent.trim()]);
        }
        for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){
          const [a,x,m]=texts[i],[b,y,n]=texts[j];if(a===b||a.contains(b)||b.contains(a))continue;
          if(Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)<6)continue;
          const clipped=e=>{const s=getComputedStyle(e);return s.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth};if(clipped(a)||clipped(b))continue;
          const gap=x.left<y.left?y.left-x.right:x.left-y.right;if(gap<1)out.push(m+' | '+n+' '+Math.round(gap)+'px');
        }
        for(const [el,box,text] of texts){const b=el.closest('button')?.getBoundingClientRect();if(b&&getComputedStyle(el).textOverflow!=='ellipsis'&&(box.left<b.left-1||box.right>b.right+1))out.push(text+' sticks out of its button')}
        for(const sel of ['.shelf-chests','.mtop','.treasure-shelf']){const e=document.querySelector(sel);if(e&&e.scrollWidth>e.clientWidth+2)out.push(sel+' overflows '+e.scrollWidth+'>'+e.clientWidth)}
        return out;
      });
      if(found.length)bad.push(`${width}x${height} ${lang}${rich?' rich':''}: ${found.slice(0,3).join('; ')}`);
    }
    await page.close();
  }
  await browser.close();
  if(bad.length){console.error(bad.join('\n'));process.exit(1)}
  console.log('Menu labels never touch in any language');
})().catch(e=>{console.error(e);process.exit(1)});
