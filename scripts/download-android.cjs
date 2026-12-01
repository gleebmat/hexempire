const fs=require('fs'),cp=require('child_process'),crypto=require('crypto');
const {Readable,Transform}=require('stream'),{pipeline}=require('stream/promises');
(async()=>{
 const r=cp.spawnSync('git',['credential','fill'],{input:'protocol=https\nhost=github.com\n\n',encoding:'utf8'});
 if(r.status)throw Error('GitHub sign-in unavailable');
 const c=Object.fromEntries(r.stdout.trim().split('\n').map(s=>{const n=s.indexOf('=');return[s.slice(0,n),s.slice(n+1)]}));
 const headers={Authorization:'Bearer '+c.password,Accept:'application/vnd.github+json','User-Agent':'HexEmpire-build'};
 const api='https://api.github.com/repos/gleebmat/hexdominio';
 async function json(url){const r=await fetch(url,{headers,signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('GitHub request failed: '+r.status);return r.json()}
 const v=await json(api+'/actions/runs?branch=codex%2Fportrait-publication&per_page=1'),run=v.workflow_runs[0];
 console.log(JSON.stringify({id:run.id,status:run.status,conclusion:run.conclusion,url:run.html_url}));
 if(run.conclusion!=='success')return;
 const items=await json(api+'/actions/runs/'+run.id+'/artifacts');
 const a=items.artifacts.find(x=>x.name==='HexEmpire-portrait-Android');if(!a)throw Error('Build artifact missing');
 const download=await fetch(a.archive_download_url,{headers,signal:AbortSignal.timeout(600000)});
 if(!download.ok)throw Error('Download failed: '+download.status);
 let size=0,next=10*1024*1024;const hash=crypto.createHash('sha256'),partial='output/HexEmpire-Android-build.zip.download';
 await pipeline(Readable.fromWeb(download.body),new Transform({transform(chunk,enc,cb){hash.update(chunk);size+=chunk.length;if(size>=next){console.log('Downloaded '+Math.round(size/1024/1024)+' MiB');next+=10*1024*1024}cb(null,chunk)}}),fs.createWriteStream(partial));
 const digest='sha256:'+hash.digest('hex');if(!a.digest||digest!==a.digest||size!==a.size_in_bytes)throw Error('Android artifact integrity mismatch');
 fs.copyFileSync(partial,'output/HexEmpire-Android-build.zip');fs.unlinkSync(partial);
 fs.writeFileSync('output/android-build.json',JSON.stringify({run:run.id,url:run.html_url,commit:run.head_sha,artifact:a.id,digest,bytes:size},null,2));
 console.log('Downloaded and verified Android build.');
})().catch(e=>{console.error(e.message);process.exitCode=1});
