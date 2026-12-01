const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{
 const dir=path.resolve('output/store-art');fs.mkdirSync(dir,{recursive:true});
 const capital=pathToFileURL(path.resolve('assets/ui/court/capital.webp')).href;
 const castle=pathToFileURL(path.resolve('assets/biomes/greenvale/legendary-castle.webp')).href;
 const crown=fs.readFileSync('assets/ui/favicon.svg','utf8');
 const html=`<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;width:1024px;height:500px;overflow:hidden;background:#132820}.art{position:relative;width:1024px;height:500px;background:linear-gradient(90deg,#10281df8 0%,#132820dd 38%,#10281d20 80%),url('${capital}') center/cover;color:#ffe1a5;border:12px solid #14251d}.art:after{content:'';position:absolute;inset:10px;border:1px solid #d3b47480;pointer-events:none}.copy{position:absolute;left:64px;top:65px;width:600px;z-index:2}.copy svg{width:74px;height:74px}h1{font:700 76px Georgia,serif;letter-spacing:-3px;margin:18px 0 12px;text-shadow:0 4px 14px #0007}p{font:24px Georgia,serif;letter-spacing:5px;color:#f6e8c6;margin:0}.castle{position:absolute;right:14px;bottom:35px;height:370px;width:370px;object-fit:contain;filter:drop-shadow(0 16px 20px #000b)}.seal{position:absolute;left:66px;bottom:57px;width:390px;height:1px;background:linear-gradient(90deg,#d1ae6e,transparent)}</style><div class="art"><div class="copy">${crown}<h1>HexEmpire</h1><p>BID. BUILD. RULE.</p></div><img class="castle" src="${castle}" alt=""><div class="seal"></div></div>`;
 fs.writeFileSync(path.join(dir,'feature.html'),html);
 const b=await chromium.launch();try{
  const p=await b.newPage({viewport:{width:1024,height:500}});await p.goto(pathToFileURL(path.join(dir,'feature.html')).href);await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await p.screenshot({path:path.join(dir,'HexEmpire-feature-1024x500.png')});
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 108 108"><path fill="#14281F" d="M0,0h108v108h-108z"/><path fill="#D9B673" d="M20,32h12v10h10v-18h10v10h8v-10h10v18h10v-10h10v53h-70z"/><path fill="#14281F" d="M46,85v-26q8,-10 16,0v26zM29,52h6v10h-6zM76,52h6v10h-6z"/></svg>';
  await p.setViewportSize({width:512,height:512});await p.setContent('<style>body{margin:0}</style>'+svg);await p.screenshot({path:path.join(dir,'HexEmpire-icon-512.png')});
 }finally{await b.close()}
 console.log('Exported store icon and feature graphic from existing game artwork and native vector icon.');
})().catch(e=>{console.error(e);process.exitCode=1});
