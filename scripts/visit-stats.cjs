// Prints the anonymous daily counts (browsers that opened the game, online games, Royal Cup games) per site.
// Usage: node scripts/visit-stats.cjs [days]        Needs a machine that is logged in with the Firebase CLI.
// With --publish-rules it merges server/visit-stats.rules.json into the live database rules (other rules stay as they are).
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const url='https://hexempire-game-default-rtdb.europe-west1.firebasedatabase.app';
async function token(){
  const file=path.join(os.homedir(),'.config/configstore/firebase-tools.json'),read=()=>JSON.parse(fs.readFileSync(file,'utf8')).tokens||{};
  let t=read();if(!t.access_token||(t.expires_at||0)<Date.now()+60000){
    // Any Firebase CLI command refreshes the stored login.
    require('node:child_process').execSync('npx -y firebase-tools@latest projects:list --non-interactive',{stdio:'ignore',shell:true});t=read()}
  if(!t.access_token)throw Error('Log in once with: npx firebase-tools login');return t.access_token}
function merge(a,b){for(const[k,v]of Object.entries(b)){if(v&&typeof v==='object'&&!Array.isArray(v))merge(a[k]||={},v);else a[k]=v}}
(async()=>{
  const headers={Authorization:'Bearer '+await token()};
  if(process.argv.includes('--publish-rules')){
    const read=async()=>{const r=await fetch(url+'/.settings/rules.json',{headers});if(!r.ok)throw Error('Could not read current rules');return r.json()};
    const current=await read(),before=JSON.stringify(current);
    merge(current,JSON.parse(fs.readFileSync(path.join(__dirname,'../server/visit-stats.rules.json'),'utf8')));
    if(JSON.stringify(await read())!==before)throw Error('Rules changed meanwhile; nothing published');
    const r=await fetch(url+'/.settings/rules.json',{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(current)});
    if(!r.ok)throw Error('Rules not published: '+r.status+' '+await r.text());
    console.log('Counter rule merged into the live rules; all other rules unchanged.');return}
  const days=+process.argv[2]||14,from=new Date(Date.now()-(days-1)*864e5).toISOString().slice(0,10);
  const r=await fetch(url+'/stats.json?orderBy="$key"&startAt="'+from+'"',{headers});if(!r.ok)throw Error('Could not read counts: '+r.status);
  const data=await r.json()||{},sites=['web','itch','crazygames','y8','android'],sum={};
  console.log('day        '+sites.map(s=>s.padEnd(14)).join('')+'   (opened / online / cup / first match started / first match finished)');
  for(const[d,v]of Object.entries(data).sort()){console.log(d+' '+sites.map(s=>{const x=v[s]||{};for(const e of['open','online','cup','first','firstend'])(sum[s]||={})[e]=(sum[s][e]||0)+(x[e]||0);return `${x.open||0}/${x.online||0}/${x.cup||0}/${x.first||0}/${x.firstend||0}`.padEnd(14)}).join(''))}
  console.log('total      '+sites.map(s=>{const x=sum[s]||{};return `${x.open||0}/${x.online||0}/${x.cup||0}/${x.first||0}/${x.firstend||0}`.padEnd(14)}).join(''));
})().catch(e=>{console.error(e.message);process.exitCode=1});
