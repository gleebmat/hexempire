'use strict';
// Frames the plain captures of export-store-kit.cjs with a headline, like a store page.
// node scripts/compose-store-shots.cjs   (writes marketing/store-kit/captioned)
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),kit=path.join(root,'marketing/store-kit'),out=path.join(kit,'captioned'),url=p=>pathToFileURL(path.join(root,p)).href;
const biome=(b,t)=>url(`assets/biomes/${b}-legendary-${t}.webp`.replace('/'+b+'-','/'+b+'/'));
const art=t=>url('assets/ui/treasury/'+t+'.webp');
// [file, capture, headline, line below, tint, ornaments for the corners]
const SHOTS=[
 ['9-online','7-menu','Play online','Real rivals on every device, one tap, no sign-up','#274a86',[['castle','emberwild'],['castle','ambercoast']]],
 ['2-build','5-placing','Build your kingdom','Connect matching land and multiply your crowns','#2f6b4a',[['castle','saffrondunes'],['castle','emberwild']]],
 ['3-auction','3-auction','Outbid your rivals','One secret bid. The boldest ruler picks first','#8a3b22',[['art','medal-1'],['art','key-4']]],
 ['4-conquest','2-conquest','Conquer 24 battles','Six lands, each with a twist of its own','#9a4a1c',[['castle','frostmarch'],['castle','emberwild']]],
 ['5-treasure','12-treasure','Open royal treasures','Chests, daily gifts and a lucky wheel','#7a5a16',[['art','chest-4'],['art','chest-3']]],
 ['6-designs','11-designs','Collect 280 designs','Seven biomes, from snowy peaks to golden dunes','#2a5d78',[['castle','jadehighlands'],['castle','ambercoast']]],
 ['7-victory','6-victory','Claim the crown','Win the battle and earn all three stars','#7a1f2b',[['art','badge-4'],['art','medal-1']]],
 ['8-cup','13-cup','Win the Royal Cup','A tournament against other players, every evening','#8a2b2b',[['art','medal-1'],['art','badge-4']]]];
const css=`*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden}body{position:relative;font-family:Cinzel,serif;background:#111}
.bg{position:absolute;inset:-60px;background:url("${url('marketing/trailer-source/hero.png')}") 70% 40%/cover;filter:blur(14px) saturate(1.15) brightness(.74)}
.tint{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 0,color-mix(in srgb,var(--tint) 62%,transparent),color-mix(in srgb,var(--tint) 34%,#0a0f12e0) 78%)}
.rays{position:absolute;left:50%;top:0;width:260vmax;height:260vmax;transform:translate(-50%,-50%);background:repeating-conic-gradient(#ffe7a61c 0 5deg,transparent 5deg 13deg);mask:radial-gradient(closest-side,#000 8%,transparent 46%)}
h1,p{position:relative;margin:0;text-align:center}
h1{font-weight:900;line-height:1.04;text-transform:uppercase;color:#f6cf74;background:linear-gradient(#fffbe6 12%,#ffe08a 44%,#e09a34 56%,#ffd884 86%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 3px 0 #5d2a0c) drop-shadow(0 6px 14px #000b)}
p{font-family:Georgia,serif;font-weight:700;color:#fff4d6;text-shadow:0 2px 3px #000c,0 0 18px #0009}
.frame{position:absolute;border-radius:26px;padding:9px;background:linear-gradient(140deg,#fff0b4,#c98a2e 22%,#7b4514 46%,#f0c165 64%,#8a4f18 84%,#f7d98c);box-shadow:0 0 0 3px #2a1208,0 34px 80px #000c,0 0 90px color-mix(in srgb,var(--tint) 60%,#ffd27a 20%)}
.frame img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 0;border-radius:18px;box-shadow:inset 0 0 0 2px #000}
.orn{position:absolute;filter:drop-shadow(0 16px 18px #000b) drop-shadow(0 0 26px #ffd98255)}
body.landscape h1{font-size:104px;margin-top:38px;letter-spacing:.01em}body.landscape p{font-size:37px;margin-top:4px}
body.landscape .frame{left:50%;top:236px;width:1440px;height:814px;transform:translateX(-50%)}
body.landscape .orn{width:290px;bottom:20px}body.landscape .orn.a{left:-10px}body.landscape .orn.b{right:-22px}body.landscape .zoom img{transform:scale(1.28);transform-origin:50% 55%}.frame .in{width:100%;height:100%;overflow:hidden;border-radius:18px}.portrait .frame .in{border-radius:34px}
body.portrait h1{font-size:116px;margin-top:46px;padding:0 24px}body.portrait p{font-size:41px;line-height:1.24;margin-top:16px;padding:0 60px;text-wrap:balance}
body.portrait .frame{left:50%;top:474px;width:798px;height:1404px;transform:translateX(-50%);border-radius:44px;padding:12px}body.portrait .frame img{border-radius:34px}
body.portrait .orn{display:none}
.hero .bg{inset:0;filter:none}.hero .tint{background:linear-gradient(90deg,#08121a99,transparent 62%)}.portrait.hero .tint{background:linear-gradient(0deg,#08121add 4%,transparent 60%)}
.hero .logo{position:absolute;filter:drop-shadow(0 26px 34px #000a)}.landscape.hero .logo{left:70px;top:52px;width:960px}.portrait.hero .logo{left:40px;top:850px;width:1000px}
.landscape.hero .bg{background-position:100% 40%}.portrait.hero .bg{background-position:84% 40%}
.hero .words{position:absolute}.landscape.hero .words{left:70px;width:960px;top:812px}.portrait.hero .words{left:0;right:0;top:1640px}
.landscape.hero h1{font-size:64px;margin:0}.landscape.hero p{font-size:36px;margin-top:10px}.portrait.hero h1{font-size:74px;margin:0}.portrait.hero p{font-size:42px}`;
const page=(kind,[,capture,title,line,tint,orn])=>`<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&display=block"><style>${css}</style><body class="${kind}${capture?'':' hero'}" style="--tint:${tint}"><div class="bg"></div><div class="tint"></div>`+
 (capture?`<div class="rays"></div><h1>${title}</h1><p>${line}</p><div class="frame${/treasure|victory/.test(capture)?' zoom':''}"><div class="in"><img src="${url(`marketing/store-kit/screenshots/${kind}-${capture}.jpg`)}"></div></div>`+orn.map(([type,v],i)=>`<img class="orn ${'ab'[i]}" src="${type==='art'?art(v):biome(v,'castle')}">`).join('')
 :`<img class="logo" src="${url('marketing/brand/logo-hexempire.png')}"><div class="words"><h1>${title}</h1><p>${line}</p></div>`);
(async()=>{fs.mkdirSync(out,{recursive:true});for(const f of fs.readdirSync(out))fs.unlinkSync(path.join(out,f));
 const b=await chromium.launch();try{for(const [kind,width,height] of [['landscape',1920,1080],['portrait',1080,1920]]){const p=await b.newPage({viewport:{width,height}});
  for(const shot of [['1-hero','','Bid. Build. Rule.','The medieval auction strategy game','#2f6b4a',[]],...SHOTS]){
   const file=path.join(root,'output/brand/compose.html');fs.writeFileSync(file,page(kind,shot));await p.goto(pathToFileURL(file).href);await p.evaluate(async()=>{await document.fonts.load('900 90px Cinzel');await Promise.all([...document.images].map(i=>i.decode()))});
   await p.screenshot({path:path.join(out,`${kind}-${shot[0]}.jpg`),type:'jpeg',quality:93});
  }await p.close()}console.log('Captioned screenshots ready')}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
