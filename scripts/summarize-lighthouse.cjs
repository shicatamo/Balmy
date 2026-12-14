'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2]||'audit-results';
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
for(const mode of ['mobile','desktop']){
 const runs=[1,2,3].map(sample=>JSON.parse(fs.readFileSync(path.join(dir,'lighthouse-'+mode+'-'+sample+'.json'),'utf8')));
 for(const r of runs)if(r.runtimeError||!Number.isFinite(r.categories?.performance?.score))throw Error('Invalid Lighthouse result for '+mode);
 const scores=runs.map(r=>Math.round(r.categories.performance.score*100));
 const metrics=Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index'].map(k=>[k,median(runs.map(r=>r.audits[k].numericValue))]));
 const categories=Object.fromEntries(['accessibility','best-practices','seo'].map(k=>[k,median(runs.map(r=>Math.round(r.categories[k].score*100)))]));
 console.log('LIGHTHOUSE MEDIAN '+mode+' '+JSON.stringify({samples:scores,performance:median(scores),categories,metrics}));
 const mismatches=runs[0].audits['label-content-name-mismatch']?.details?.items||[];
 console.log('ACCESSIBILITY LABELS '+mode+' '+JSON.stringify(mismatches.map(x=>({selector:x.node?.selector,snippet:x.node?.snippet,explanation:x.node?.explanation}))));
}
