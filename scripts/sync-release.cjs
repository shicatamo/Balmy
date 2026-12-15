'use strict';
const policy=require('./release-policy.json');
function renderRelease(release, files) {
  const repository='https://github.com/shicatamo/Balmy';
  const names=['Balmy-Setup-x64.exe','Balmy-Setup-arm64.exe','Balmy-Portable-x64.zip','Balmy-Portable-arm64.zip'];
  if (!release || release.draft!==false || release.prerelease!==false || typeof release.tag_name!=='string' || !/^v?\d+\.\d+\.\d+(?:\.\d+)?$/.test(release.tag_name)) throw Error('Expected a stable public numeric release tag');
  if(release.tag_name!==policy.legacyTag && release.immutable!==true) throw Error('New public releases must be immutable');
  const tag=release.tag_name, version=tag.replace(/^v/,''), releaseUrl=repository+'/releases/tag/'+tag;
  if (!Array.isArray(release.assets) || release.assets.length!==names.length) throw Error('Expected exactly four official release assets');
  const assets=Object.fromEntries(names.map(name=>{
    const candidates=release.assets.filter(x=>x.name===name);
    const a=candidates[0],url=repository+'/releases/download/'+tag+'/'+name;
    if(candidates.length!==1||!a||a.state!=='uploaded'||!Number.isSafeInteger(a.size)||a.size<=0||!/^sha256:[a-f0-9]{64}$/i.test(a.digest||'')||a.browser_download_url!==url) throw Error('Incomplete or unverified asset metadata: '+name);
    if(tag===policy.legacyTag && a.digest.slice(7).toLowerCase()!==policy.legacyAssets[name]) throw Error('Legacy release digest changed: '+name);
    return [name,{name,url,bytes:a.size,hash:a.digest.slice(7).toLowerCase()}];
  }));
  const size=(name,ru)=>{const s=(assets[name].bytes/1e6).toFixed(1);return ru?s.replace('.',',')+' МБ':s+' MB'};
  const one=(c,re,replace,label)=>{const next=c.replace(re,replace);if(next===c&&!re.test(c))throw Error('Missing template block: '+label);return next};
  const result={};
  for(const path of ['index.html','ru/index.html','download/index.html','ru/download/index.html','assets/balmy.js']){
    let c=files[path]; if(typeof c!=='string')throw Error('Missing '+path);
    const ru=path.startsWith('ru/'), home=path==='index.html'||path==='ru/index.html';
    const old=c.match(/https:\/\/github\.com\/shicatamo\/Balmy\/releases\/download\/(v?\d+(?:\.\d+){2,3})\//)?.[1];
    if(!old)throw Error('Missing versioned asset link in '+path);
    c=c.replaceAll(repository+'/releases/download/'+old+'/',repository+'/releases/download/'+tag+'/').replaceAll(repository+'/releases/tag/'+old,releaseUrl);
    if(path.endsWith('.html')){
      c=one(c,/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/,(whole,json)=>{
        const data=JSON.parse(json);if(data['@type']!=='SoftwareApplication')throw Error('Unexpected schema in '+path);data.softwareVersion=version;data.downloadUrl=releaseUrl;return whole.replace(json,JSON.stringify(data));
      },path+' structured data');
      if(home){
        // The build rewrites download links in balmy.js, even if its source did not change.
        // Use the same feature + release revision for all three tightly coupled UI assets.
        const revisions=new Set(), demoAssets=new Set();
        c=c.replace(/(\b(?:src|href)="(?:\.\.?\/)?assets\/(balmy-demo-model\.js|balmy\.js|balmy\.css)\?v=)([a-zA-Z0-9._-]+)"/g,(_full,prefix,name,cache)=>{
          if(demoAssets.has(name))throw Error('Duplicate demo asset in '+path+': '+name);
          demoAssets.add(name);
          const feature=cache.replace(/-release-v?\d+(?:\.\d+){2,3}$/,'');
          if(!feature)throw Error('Missing feature revision in '+path+': '+name);
          revisions.add(feature);
          return prefix+feature+'-release-'+tag+'"';
        });
        if(demoAssets.size!==3||revisions.size!==1)throw Error('Expected three demo assets with one feature revision in '+path);
        c=one(c,/<dl class="hashes">[\s\S]*?<\/dl>/,'<dl class="hashes">'+names.map(n=>'<dt>'+n+' · '+size(n,ru)+'</dt><dd><code>'+assets[n].hash+'</code></dd>').join('')+'</dl>',path+' checksums');
        const bilingual=(en,r,cls='')=>'<p'+(cls?' class="'+cls+'"':'')+' data-en="'+en+'" data-ru="'+r+'">'+(ru?r:en)+'</p>';
        const enNote='Version '+version+'. '+(tag==='v1.0.0'?'Files are currently unsigned, so Windows may show a SmartScreen warning. ARM64 has not been tested on physical hardware.':'See the release notes for signing and ARM64 compatibility information.');
        const ruNote='Версия '+version+'. '+(tag==='v1.0.0'?'Файлы пока без цифровой подписи. Windows может показать предупреждение SmartScreen. ARM64 не проверена на физическом устройстве.':'Информация о цифровой подписи и совместимости ARM64 приведена в примечаниях к релизу, если доступна.');
        c=one(c,/<div class="download-note"><p[\s\S]*?<\/p>/,'<div class="download-note">'+bilingual(enNote,ruNote),path+' download notice');
        c=one(c,/<p data-en="Published release [^"]*" data-ru="[^"]*">[\s\S]*?<\/p>/,bilingual('Published release '+version+'. Compare the downloaded file’s checksum with the value listed here.','Данные релиза '+version+'. Сверяй контрольную сумму скачанного файла с указанной здесь.'),path+' hash notice');
        c=one(c,/<p class="fine" data-en="Version [^"]* installers:[^"]*" data-ru="[^"]*">[\s\S]*?<\/p>/,bilingual('Version '+version+' installers: '+size(names[0],false)+' (x64) and '+size(names[1],false)+' (ARM64).','Установщик '+tag+': '+size(names[0],true)+' (x64) и '+size(names[1],true)+' (ARM64).','fine'),path+' feature note');
      }else{
        c=one(c,/<h1>(Download|Скачать) Balmy v?\d+(?:\.\d+){2,3}<\/h1>/,(_m,word)=>'<h1>'+word+' Balmy '+tag+'</h1>',path+' heading');
        c=one(c,/(Open GitHub Release|Открыть релиз) v?\d+(?:\.\d+){2,3}/,(_m,word)=>word+' '+tag,path+' release link');
        const seen=new Set();
        c=c.replace(/<article class="download-card">[\s\S]*?<\/article>/g,card=>{
          const name=card.match(/<span class="filename">([^<]+)<\/span>/)?.[1];
          if(!assets[name]||seen.has(name))throw Error('Unexpected download card '+name);seen.add(name);
          let out=one(card,/<p class="package-meta">[^<]*<\/p>/,'<p class="package-meta">Windows · '+size(name,ru)+'</p>',name+' size');
          out=one(out,/<code>[a-f0-9]{64}<\/code>/i,'<code>'+assets[name].hash+'</code>',name+' hash');
          if(tag!=='v1.0.0')out=out.replace(' Not tested on physical ARM hardware.',' Check the release notes for ARM compatibility.').replace(' Не проверено на физическом ARM-устройстве.',' Сведения о совместимости ARM смотри в примечаниях к релизу.');
          if(!out.includes(assets[name].url))throw Error('Wrong download URL: '+name);
          return out;
        });
        if(seen.size!==names.length)throw Error('Missing download cards in '+path);
        if(tag!=='v1.0.0')c=one(c,/<div class="callout">[\s\S]*?<\/div>/,'<div class="callout">'+(ru?'Проверяй сведения о цифровой подписи в примечаниях к релизу. Скачивай Balmy из официального репозитория и при необходимости сверяй SHA-256.':'Check the release notes for digital-signature information. Download Balmy from the official repository and verify SHA-256 if needed.')+'</div>',path+' signing notice');
      }
      for(const name of names)if(!c.includes(assets[name].hash))throw Error('Missing checksum in '+path+': '+name);
    }
    if(tag!==old&&c.includes(repository+'/releases/download/'+old+'/'))throw Error('Stale download URL in '+path);
    result[path]=c;
  }
  result['assets/release.json']=JSON.stringify({tag,version,url:releaseUrl,assets},null,2)+'\n';
  return result;
}

module.exports={renderRelease};
if(require.main===module){
  const fs=require('node:fs'),path=require('node:path');
  const [sourceArg,outputArg,releaseArg]=process.argv.slice(2);
  if(!sourceArg||!outputArg||!releaseArg)throw Error('Usage: node scripts/sync-release.cjs docs _site release.json');
  const source=path.resolve(sourceArg),output=path.resolve(outputArg);
  if(source===output||output.startsWith(source+path.sep)||source.startsWith(output+path.sep))throw Error('Use a separate output directory');
  if(fs.existsSync(output))throw Error('Output already exists; choose a fresh directory');
  const paths=['index.html','ru/index.html','download/index.html','ru/download/index.html','assets/balmy.js'];
  const files=Object.fromEntries(paths.map(p=>[p,fs.readFileSync(path.join(source,p),'utf8')]));
  const release=JSON.parse(fs.readFileSync(releaseArg,'utf8'));
  const rendered=renderRelease(release,files);
  fs.cpSync(source,output,{recursive:true});
  for(const [p,content] of Object.entries(rendered))fs.writeFileSync(path.join(output,p),content,'utf8');
  console.log('Prepared static site for '+release.tag_name+'; four release assets verified.');
}
