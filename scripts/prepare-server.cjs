const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),target=path.join(root,'server/functions/shared');
fs.mkdirSync(target,{recursive:true});
for(const name of ['weekly-cup.js','fortune-rules.js'])fs.copyFileSync(path.join(root,'ui',name),path.join(target,name));
const file=path.join(root,'server/functions/package.json'),p=JSON.parse(fs.readFileSync(file));delete p.dependencies.hexdomino;fs.writeFileSync(file,JSON.stringify(p,null,2)+'\n');
console.log('Prepared shared server rules without a dependency outside the deployment folder.');
