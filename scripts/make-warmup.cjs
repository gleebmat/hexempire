/* Writes ui/warmup.js: the markup of the battle screens that the title screen draws once, unseen,
   so the graphics card has prepared every effect before the first battle. Run after changing those screens. */
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1216,height:684},reducedMotion:'reduce',locale:'en-US'});
  await p.route('https://**/*',r=>r.abort());await p.goto(pathToFileURL(path.join(root,'index.html')).href);
  const shots=[],take=async()=>shots.push(await p.evaluate(()=>app.innerHTML));
  await p.locator('[data-a=play]').first().click();await p.locator('[data-up="1"]').waitFor();await take();
  await p.locator('[data-a=lock]').click();await p.locator('[data-a=skip]').click();await p.locator('#bd [data-k]').first().click({force:true});await p.locator('[data-a=conf]').waitFor();await take();
  await b.close();
  const clean=shots.map(h=>h.replace(/<title>.*?<\/title>/g,'').replace(/ (title|aria-[\w-]+|role|tabindex)="[^"]*"/g,''));
  fs.writeFileSync(path.join(root,'ui/warmup.js'),fs.readFileSync(path.join(__dirname,'warmup-head.txt'),'utf8').trimEnd()+'\n})('+JSON.stringify(clean).replace(/<\//g,'<\\/')+');\n');
  console.log('ui/warmup.js',fs.statSync(path.join(root,'ui/warmup.js')).size,'bytes');
})().catch(e=>{console.error(e);process.exitCode=1});
