(()=>{
'use strict';
const root=document.documentElement;
const base=new URL('./',document.currentScript.src);
if(!document.querySelector('.bits-ghost')||!document.querySelector('.bits-letter'))return;
const mobile=matchMedia('(max-width:760px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let worker=null,timer=0,observer=null,active=false,canvases=null,compareDragging=false;
const state=()=>({light:document.body.classList.contains('light'),motionOff:document.body.classList.contains('no-motion'),reduced:reduced.matches,hidden:document.hidden||compareDragging,dpr:devicePixelRatio||1});
const sizes=()=>Object.fromEntries(['ghost','letter'].map(k=>{const el=document.querySelector('.bits-'+k);return [k,{clientWidth:Math.max(1,el.clientWidth),clientHeight:Math.max(1,el.clientHeight)}]}));
function fallback(){
 clearTimeout(timer);worker?.terminate();worker=null;observer?.disconnect();observer=null;active=false;
 root.dataset.backgroundQuality='software';root.dataset.backgroundState='poster';
 document.querySelectorAll('.bits-background canvas').forEach(c=>c.remove());
}
function sync(resize=false){if(worker&&active)worker.postMessage({type:'state',state:state(),...(resize?{sizes:sizes()}:{})});}
function start(){
 if(document.hidden)return;
 if(worker||active)return;
 if(!window.Worker||!window.OffscreenCanvas||!HTMLCanvasElement.prototype.transferControlToOffscreen){fallback();return;}
 root.dataset.backgroundState='probing';
 try{
  worker=new Worker(new URL('cap-worker.js',base));
  worker.onerror=fallback;
  timer=setTimeout(fallback,3000);
  worker.onmessage=({data:m})=>{
   if(m.type==='error'){fallback();return;}
   if(m.type==='capability'){
    if(!m.hardware){fallback();return;}
    try{
     canvases={};const transferred={};
     for(const k of ['ghost','letter']){
      const c=document.createElement('canvas');c.width=c.height=1;c.hidden=true;
      canvases[k]=c;document.querySelector('.bits-'+k).append(c);
      transferred[k]=c.transferControlToOffscreen();
     }
     active=true;
     worker.postMessage({type:'start',canvases:transferred,sizes:sizes(),mobile:mobile.matches,state:state()},Object.values(transferred));
     clearTimeout(timer);timer=setTimeout(fallback,3000);
    }catch{fallback();}
   }else if(m.type==='ready'){
    clearTimeout(timer);
    root.dataset.backgroundQuality=mobile.matches?'mobile':'full';
    root.dataset.backgroundState='animated';
    document.dispatchEvent(new Event('balmy:render-ready'));
    Object.values(canvases).forEach(c=>{c.hidden=false;c.dataset.renderer='webgl2-worker';});
    observer=new ResizeObserver(()=>sync(true));
    document.querySelectorAll('.bits-ghost,.bits-letter').forEach(el=>observer.observe(el));
    sync(true);
   }
  };
  worker.postMessage({type:'probe'});
 }catch{fallback();}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&root.dataset.backgroundState==='initial')start();sync();});
document.addEventListener('balmy:compare-drag',e=>{compareDragging=!!e.detail;sync()});
reduced.addEventListener('change',()=>sync());
new MutationObserver(()=>sync()).observe(document.body,{attributes:true,attributeFilter:['class']});
window.addEventListener('resize',()=>sync(true),{passive:true});
if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
})();
