// Store covers that say "Play online": the key art, the logo, a ribbon and four rival portraits.
// Usage: node scripts/build-online-covers.cjs [name]   Writes into marketing/store-kit (and the website share picture).
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const ROOT=path.join(__dirname,'..'),KIT=path.join(ROOT,'marketing/store-kit'),BG=path.join(ROOT,'output/cover-bg');
// centre/zoom of the art and the dark patch behind the logo come from scripts/build-covers.py; logo/rib: x, y, width as parts of the frame.
const wide={art:[[.5,.5],1,[.32,.52,.66,.58]],logo:[.32,.35,.42],rib:[.32,.73,.46],seats:[.32,.89],p:14,tag:''};
// CrazyGames allows no text but the title on its covers, so its covers stay as scripts/build-covers.py makes them.
const SIZES={
  'wide-cover-1280x720':{w:1280,h:720,...wide},
  'share-1200x630':{w:1200,h:630,...wide,out:path.join(ROOT,'assets/ui/share.jpg')},
  'banner-1024x500':{w:1024,h:500,...wide,art:[[.5,.42],1,[.33,.52,.7,.58]],logo:[.33,.34,.38],rib:[.33,.72,.44],seats:[.33,.89],p:14},
  // Y8 promo slots (its reviewers asked for the game card look there).
  'y8/promo-landscape-1':{w:1920,h:1080,...wide},
  'y8/promo-portrait-1':{w:1080,h:1920,art:[[.80,.5],1,[.5,.5,.7,.6]],logo:[.5,.38,.86],rib:[.5,.645,.92],seats:[.5,.76],p:15},
  'itch-cover-630x500':{w:630,h:500,art:[[.74,.46],1.02,[.5,.56,.72,.58]],logo:[.5,.32,.60],rib:[.5,.74,.82],seats:[.5,.90],p:14},
  'y8/card-760x570':{w:760,h:570,art:[[.74,.46],1,[.5,.56,.72,.58]],logo:[.5,.32,.58],rib:[.5,.74,.80],seats:[.5,.90],p:14},
  // Backup title for CrazyGames, only if a reviewer objects to the name: HexEmpire: Crown Auction. The ribbon is part of the title.
  'subtitle/crazygames-cover-landscape-1920x1080':{w:1920,h:1080,art:[[.5,.5],1,[.33,.5,.62,.5]],logo:[.335,.41,.47],rib:[.335,.83,.5],text:'CROWN AUCTION'},
  'subtitle/crazygames-cover-portrait-800x1200':{w:800,h:1200,art:[[.80,.5],1,[.5,.72,.62,.52]],logo:[.5,.61,.86],rib:[.5,.885,.94],text:'CROWN AUCTION'},
  'subtitle/crazygames-cover-square-800x800':{w:800,h:800,art:[[.80,.42],1.06,[.5,.66,.6,.5]],logo:[.5,.50,.72],rib:[.5,.86,.88],text:'CROWN AUCTION'},
};
const only=process.argv[2];
(async()=>{
  fs.mkdirSync(BG,{recursive:true});fs.mkdirSync(path.join(KIT,'subtitle'),{recursive:true});
  const jobs=Object.entries(SIZES).filter(([n])=>!only||n.includes(only));
  const py=`import sys,json;sys.path.insert(0,'scripts');from importlib import import_module as m;c=m('build-covers').cover
for n,w,h,a in json.loads(sys.argv[1]):c((w,h),tuple(a[0]),a[1],None,tuple(a[2])).save(sys.argv[2]+'/'+n.replace('/','-')+'.jpg',quality=95)`;
  execFileSync('python',['-c',py,JSON.stringify(jobs.map(([n,s])=>[n,s.w,s.h,s.art])),BG],{cwd:ROOT,stdio:'inherit'});
  const browser=await chromium.launch(),page=await browser.newPage();
  for(const[n,s]of jobs){
    await page.setViewportSize({width:s.w,height:s.h});
    const l={logo:s.logo,rib:s.rib,seats:s.seats,p:s.p,tag:s.tag||'',t:s.t||4,tagAt:s.tagAt,text:s.text};
    const url='file:///'+path.join(ROOT,'marketing/cover/online-cover.html').replace(/\\/g,'/')+`?w=${s.w}&h=${s.h}&bg=${encodeURIComponent('../../output/cover-bg/'+n.replace('/','-')+'.jpg')}&l=${encodeURIComponent(JSON.stringify(l))}`;
    await page.goto(url);await page.waitForSelector('body[data-ready]');
    const out=s.out||path.join(KIT,n+'.jpg');
    await page.locator('#c').screenshot({path:out,type:'jpeg',quality:92});console.log('made',path.relative(ROOT,out));
  }
  await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
