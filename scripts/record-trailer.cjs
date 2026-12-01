const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch();const context=await b.newContext({viewport:{width:432,height:768},recordVideo:{dir:'output/trailer/raw',size:{width:720,height:1280}}});const p=await context.newPage();await p.route('https://**/*',r=>r.abort());await p.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});
const started=Date.now();await p.goto(pathToFileURL(path.resolve('index.html')).href);await p.evaluate(()=>{S.set('hx',{n:'Aldric',a:'p04'});S.set('hxg',{d:2400,t:2,rp:2600,guide:{offered:true,tips:{shop:true,quests:true,glory:true}}});S.set('hxsound','off')});await p.reload();await p.locator('[data-a=play]').click();
const scenes=JSON.parse(fs.readFileSync('output/trailer/scenes.json','utf8')),timeline=[];
for(let i=0;i<scenes.length;i++){
 await p.evaluate(i=>{stop();SOUND_ON=false;syncVolume();NET=null;closeCupInvitation();if(i===0){titleScreen()}if(i===1){MATCH_OPTIONS.quests=false;start();stop();G.bidv=12;render()}if(i===2){if(!G){start();stop()}for(let n=0;n<4;n++){lock();stop();toPlace();autoPlace();fin();stop();afterSum();stop()}lock();stop();toPlace();stop()}if(i===3){menu();SH={kind:'hexes',tab:'all',rarity:'all',type:'all',page:0};shopScreen()}if(i===4){menu();questsScreen()}if(i===5){menu();cupScreen()}if(i===6){menu()}},i);
 timeline.push({start:(Date.now()-started)/1000,...scenes[i]});
 if(i===2){await p.waitForTimeout(1600);await p.locator('[data-k]').first().click();await p.waitForTimeout(1800);await p.evaluate(()=>{});await p.waitForTimeout(1400);await p.locator('[data-a=conf]').click();await p.waitForTimeout(5200)}
 else if(i===3){await p.waitForTimeout(3500);await p.evaluate(()=>{const list=app.querySelector('.shop-grid,.collection-grid');if(list)list.scrollTop=300});await p.waitForTimeout(5500)}
 else await p.waitForTimeout(scenes[i].seconds*1000);
 await p.screenshot({path:`output/trailer/scene-${i}.png`});
}
const video=p.video();await context.close();await video.saveAs('output/trailer/gameplay.webm');fs.writeFileSync('output/trailer/timeline.json',JSON.stringify(timeline,null,2));await b.close();console.log('Recorded seven scenes of real game UI and gameplay.');})().catch(e=>{console.error(e);process.exitCode=1});
