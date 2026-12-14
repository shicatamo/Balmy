'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {renderRelease}=require('./sync-release.cjs');
const [root,metadata]=process.argv.slice(2);
const names=['index.html','ru/index.html','download/index.html','ru/download/index.html','assets/balmy.js'];
const files=Object.fromEntries(names.map(p=>[p,fs.readFileSync(path.join(root,p),'utf8')]));
const release=JSON.parse(fs.readFileSync(metadata,'utf8'));
const clone=x=>JSON.parse(JSON.stringify(x));
const current=renderRelease(release,files);
new Function(current['assets/balmy.js']);
const future=clone(release);
future.immutable=true;
future.tag_name=release.tag_name==='v99.99.99'?'v99.99.98':'v99.99.99';
future.assets.forEach((a,i)=>{a.browser_download_url=a.browser_download_url.replace('/'+release.tag_name+'/','/'+future.tag_name+'/');a.size=13000000+i*1000000;a.digest='sha256:'+String(i+1).repeat(64)});
const next=renderRelease(future,files),model=JSON.parse(next['assets/release.json']);
new Function(next['assets/balmy.js']);
for(const p of names.filter(p=>p.endsWith('.html'))){
  assert(next[p].includes(model.version),p+' version');
  assert(!next[p].includes('/releases/download/'+release.tag_name+'/'),p+' stale link');
  for(const a of Object.values(model.assets))assert(next[p].includes(a.hash),p+' missing checksum');
}
for(const mutate of [r=>r.immutable=false,r=>r.assets=[],r=>r.assets.push({...r.assets[0],name:'unexpected.exe'}),r=>r.assets.forEach(a=>a.digest=null),r=>r.prerelease=true,r=>r.assets.forEach(a=>a.browser_download_url='https://example.com/file')]){
 const invalid=clone(future);mutate(invalid);assert.throws(()=>renderRelease(invalid,files));
}
if(release.tag_name==='v1.0.0'){
 const modified=clone(release);modified.assets[0].digest='sha256:'+'0'.repeat(64);assert.throws(()=>renderRelease(modified,files),/Legacy release digest changed/);
}
console.log('Release synchronization regression checks passed.');
