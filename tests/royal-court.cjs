'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const rules=vm.runInNewContext(fs.readFileSync('ui/weekly-cup.js','utf8')+';WeeklyCup',{Fortune:require('../ui/fortune-rules.js')});
const start=Date.UTC(2026,10,14,19);
function tournament(count){
  const ids=Array.from({length:count},(_,i)=>'user'+i),raw={players:Object.fromEntries(ids.map(uid=>[uid,{name:uid}])),ready:{},votes:{}};
  let now=start+600000;
  assert.equal(rules.startAt(start-900000),start);
  assert.equal(rules.startAt(start-900001),rules.previousStart(start));
  assert.equal(rules.project(start,raw,now-1).stage,'registration');
  let lastDraw;
  for(let match=1;match<=5;match++){
    const cup=rules.project(start,raw,now),round=cup.rounds.at(-1),key='m'+match;
    assert.equal(round.match,match);assert.equal(round.tables.length,Math.ceil(count/4));
    assert.deepEqual([...round.tables.flatMap(t=>t.seats)].sort(),[...ids].sort());
    const draw=round.tables.map(t=>t.seats.join('/')).join('.');
    if(count>4)assert.notEqual(draw,lastDraw);lastDraw=draw;
    if(count===31)assert.deepEqual([...round.tables.map(t=>4-t.seats.length)].sort(),[0,0,0,0,0,0,0,1]);
    raw.ready[key]=Object.fromEntries(ids.map(uid=>[uid,now+500]));
    raw.votes[key]={};
    for(const table of round.tables){
      const card=table.seats.map(id=>100+ids.indexOf(id)).join(',');
      for(const uid of table.seats)raw.votes[key][uid]={card,at:now+120000};
    }
    now+=120000;
  }
  const final=rules.project(start,raw,now);
  assert.equal(final.stage,'finished');assert.equal(final.rows[0].uid,ids.at(-1));
  for(const p of final.rows){assert.equal(p.games,5);assert.equal(p.crowns,5*(100+ids.indexOf(p.uid)))}
  if(count===20||count===100)assert.equal(final.prizeSlots,count===20?3:10);
}
async function screens(){
 const b=await chromium.launch(),page=await b.newPage({viewport:{width:1280,height:720},timezoneId:'Europe/Vienna',reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());
 try{
  await page.addInitScript(()=>{window.HEX_TEST_NO_INVITE=true});await page.goto(pathToFileURL(path.resolve('index.html')).href);
  await page.evaluate(()=>{S.set('hx',{n:'Adelaide',a:'p62'});S.set('hxg',{d:3900,t:2,rp:310,guide:{offered:true,tips:{shop:true,glory:true,quests:true}}})});
  await page.reload();await page.locator('[data-a=play]').click();
  assert.equal(await page.locator('.shelf-chest.unowned').count(),5);
  await page.locator('.prof').click();assert.equal(await page.locator('.ruler-medals tbody tr').count(),0);
  assert((await page.locator('.ruler-banner').textContent()).includes('Ironhold'));
  await page.screenshot({path:'output/Ruler-profile.png'});await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>Object.keys(THEME.avatars).length),75);
  assert.equal(await page.evaluate(async()=>{for(const src of Object.values(THEME.avatars)){const im=new Image();im.src=src;await im.decode();if(im.width!==240||im.height!==240)return false}return true}),true);
  await page.evaluate(()=>A.shop());await page.locator('[data-category=supplies]').click();
  await page.locator('[data-stock=keys][data-tier="1"]').click();await page.locator('.reward-ceremony').waitFor();
  assert.deepEqual(await page.evaluate(()=>[prGet().d,prGet().treasury.keys[1]]),[3820,1]);
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  await page.evaluate(()=>A.cup());assert((await page.locator('.cup-facts').textContent()).includes('5 matches'));
  assert(/07:45|19:45/.test(await page.locator('.cup-rules').textContent()));
  for(const [w,h] of [[320,568],[390,844],[844,390],[1024,600],[1440,900]]){
   await page.setViewportSize({width:w,height:h});
   for(const area of ['myRuler','supplies','avatars','cup','inventory','gifts','spin','deal','quests','glory','hof','shop','bot','room','menu']){
    await page.evaluate(area=>{closeTreasure();A.menu();if(area==='myRuler')A.myRuler();else if(area==='supplies')supplyShop();else if(area==='avatars'){SH={kind:'avatars',tab:'store',rarity:'all',type:'all',page:0};shopScreen()}else if(area==='bot')botSetup();else if(area==='room')roomSetup('create');else A[area]()},area);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' '+area+' overflows');
   }
  }
  await page.evaluate(()=>{A.menu();startDeal()});
  assert.equal(await page.locator('.opp .player-quest').count(),3);await page.locator('.quest-hud').click();
  assert.equal(await page.locator('.ledger-quest').count(),4);await page.keyboard.press('Escape');
  await page.locator('.opp .portrait-link').first().click();assert.equal(await page.locator('.ruler-profile').count(),1);await page.keyboard.press('Escape');
  const charter=await page.evaluate(()=>{const p=me(),d=G.deal;for(let i=0;i<d.target;i++)p.g[(i-2)+',1']={t:d.resource,r:1};settleQuestTurn();settleCrownScores();return [p.questDone,p.dealCrowns,p.score-p.terrainScore,d.bounty]});
  assert.deepEqual(charter,[true,charter[3],charter[3],charter[3]]);
  const official=await page.evaluate(async stamp=>{
   // Inject clock and transport only. The live registration, room, ballot and payout
   // handlers run unchanged, including Firebase timestamp resolution and retries.
   A.menu();let now=stamp-15*60000;Date.now=()=>now;
   const db={},read=parts=>parts.reduce((v,k)=>v?.[k],db)??null;
   const snap=parts=>({val:()=>structuredClone(read(parts))});
   function ref(path=''){
    const parts=path.split('/').filter(Boolean);
    const child=k=>ref([path,k].filter(Boolean).join('/'));
    const set=async val=>{let node=db;for(const k of parts.slice(0,-1))node=node[k]||={};node[parts.at(-1)]=JSON.parse(JSON.stringify(val,(_,v)=>v?.['.sv']==='timestamp'?now:v))};
    return {child,set,once:async()=>snap(parts),update:async patch=>{for(const [k,v] of Object.entries(patch))await child(k).set(v)},
     transaction:async fn=>{const value=fn(structuredClone(read(parts)));if(value!==undefined)await set(value);return {committed:value!==undefined,snapshot:snap(parts)}}};
   }
   FB={db:{ref}};acc={uid:'Elin',n:'Elin',a:'p52',pr:{d:0,t:0}};
   await ref('users/Elin/pr').set(acc.pr);await festivalCall('enter',{start:stamp});
   now=stamp+600000;
   for(let i=1;i<=5;i++){
    const {assigned:t}=await festivalCall('table',{start:stamp});
    if(t.heat!==i||t.seats.length!==1)throw Error('Wrong solo table');
    await festivalCall('start',{start:stamp,heat:i,code:t.code});
    const id=['cup',stamp,i,t.tid].join('-');await ref('users/Elin/pr/results/'+id).set({d:100,pl:2});
    acc.pr=(await ref('users/Elin/pr').once()).val();now+=100000;
    await festivalCall('report',{start:stamp,heat:i,scores:[500]});
   }
   const v=await festivalCall('status',{start:stamp});
   const before=acc.pr.d;await festivalCall('status',{start:stamp});
   return [v.stage,v.rows[0].crowns,before,acc.pr.d,acc.pr.treasury.badges[stamp].rank];
  },start);
  // Five second-place bonuses of231Gems plus the500Gem winner's medal.
  assert.deepEqual(official,['finished',2500,1480,1480,1]);assert.deepEqual(errors,[]);
 }finally{await b.close()}
}
(async()=>{for(const n of [1,3,4,20,31,100])tournament(n);await screens();console.log('Passed five redrawn Cup tables, crown totals, prize places, 75 portraits, public profile, stock purchase, local time, daily charter and fifteen screens at five sizes.')})().catch(e=>{console.error(e);process.exitCode=1});
