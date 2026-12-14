'use strict';
const fs=require('node:fs');
const summary=[];
for(const locale of ['en','ru'])for(const mode of ['mobile','desktop']){
 const trials=[];
 for(let trial=1;trial<=5;trial++){
  const r=JSON.parse(fs.readFileSync('audit-results/gzip-'+locale+'-'+mode+'-'+trial+'.json','utf8'));
  if(r.runtimeError)throw Error(JSON.stringify(r.runtimeError));
  trials.push({performance:Math.round(r.categories.performance.score*100),accessibility:Math.round(r.categories.accessibility.score*100),bestPractices:Math.round(r.categories['best-practices'].score*100),seo:Math.round(r.categories.seo.score*100),tbt:r.audits['total-blocking-time'].numericValue,lcp:r.audits['largest-contentful-paint'].numericValue,cls:r.audits['cumulative-layout-shift'].numericValue});
 }
 const scores=trials.map(t=>t.performance).sort((a,b)=>a-b);
 const entry={locale,mode,median:scores[2],worst:scores[0],maxTbt:Math.max(...trials.map(t=>t.tbt)),targetMet:trials.every(t=>t.performance===100&&t.accessibility===100&&t.bestPractices===100&&t.seo===100&&t.tbt<=50&&t.cls<=.01),trials};
 summary.push(entry);
 console.log('REPEATED LIGHTHOUSE '+JSON.stringify(entry));
}
fs.writeFileSync('audit-results/performance-summary.json',JSON.stringify(summary,null,2));
if(!summary.every(s=>s.targetMet)){console.error('Performance target not met in every compressed run; review the reported trials.');process.exitCode=1;}
