'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'_site'),base='https://shicatamo.github.io/Balmy/';
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const pages=walk(root).filter(p=>p.endsWith('.html')),errors=[];
let verificationCount=0;
const expected=['index.html','ru/index.html','download/index.html','ru/download/index.html','features/index.html','ru/features/index.html','guides/index.html','ru/guides/index.html','faq/index.html','ru/faq/index.html','privacy-en.html','privacy-ru.html'];
for(const p of expected)assert(fs.existsSync(path.join(root,p)),'Missing page: '+p);
for(const p of pages){
 const c=fs.readFileSync(p,'utf8'),rel=path.relative(root,p),url=new URL(rel.replace(/index\.html$/,''),base);
 // Google verification HTML is a plain-text challenge, not a document.
 if(/^google[0-9a-f]{16}\.html$/.test(rel)){
   if(c.trim()!=='google-site-verification: '+rel)errors.push(rel+': invalid verification challenge');
   else verificationCount++;
   continue;
 }
 for(const m of c.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)){try{JSON.parse(m[1])}catch(e){errors.push(rel+': invalid JSON-LD: '+e.message)}}
 for(const m of c.matchAll(/<(?:a|link|script|img|source)\b[^>]*?\s(?:href|src)="([^"]+)"/gi)){
   const raw=m[1].replace(/&amp;/g,'&');
   if(!raw||raw.startsWith('#')||/^(?:data:|blob:|mailto:|tel:|javascript:)/i.test(raw))continue;
   let resolved;try{resolved=new URL(raw,url)}catch{errors.push(rel+': invalid URL '+raw);continue}
   if(!resolved.href.startsWith(base))continue;
   let target;try{target=path.resolve(root,decodeURIComponent(resolved.pathname.slice(new URL(base).pathname.length)))}catch{errors.push(rel+': invalid path '+raw);continue}
   if(target!==root&&!target.startsWith(root+path.sep)){errors.push(rel+': path escape '+raw);continue}
   if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
   if(!fs.existsSync(target))errors.push(rel+': missing '+raw);
 }
 if(!/<html\b[^>]*\blang="/.test(c)||!/<title>[^<]+<\/title>/.test(c)||!/<link\b[^>]*\brel="canonical"/.test(c))errors.push(rel+': missing title, language or canonical');
}
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('Validated '+(pages.length-verificationCount)+' HTML pages and local resource paths; '+verificationCount+' verification challenge(s).');
