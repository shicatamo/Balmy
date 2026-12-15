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
const revisions=html=>[...html.matchAll(/assets\/(balmy-demo-model\.js|balmy\.js|balmy\.css)\?v=([a-zA-Z0-9._-]+)"/g)].map(m=>[m[1],m[2]]);
for(const p of ['index.html','ru/index.html']){
  const source=revisions(files[p]), before=revisions(current[p]), after=revisions(next[p]);
  assert.equal(source.length,3,p+' versions all three UI assets');
  assert.equal(new Set(source.map(([,v])=>v)).size,1,p+' one source revision');
  assert.deepEqual(before,source.map(([name,v])=>[name,v+'-release-'+release.tag_name]),p+' current release cache keys');
  assert.deepEqual(after,source.map(([name,v])=>[name,v+'-release-'+future.tag_name]),p+' cache keys advance across release-only updates');
}
const rebuilt=renderRelease(future,current);
for(const p of ['index.html','ru/index.html'])assert.deepEqual(revisions(rebuilt[p]),revisions(next[p]),'Replace previous release suffix when regenerating '+p);
const downloadJs=next['assets/balmy.js'];
assert(downloadJs.includes('/releases/download/'+future.tag_name+'/'),'Runtime architecture switch uses generated release tag');
assert(!downloadJs.includes('/releases/download/'+release.tag_name+'/'),'Runtime architecture switch has no stale release tag');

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
