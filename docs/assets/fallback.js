(()=>{
// Only a compatibility renderer of the same two effects when WebGL2 is unavailable.
function fallback(selector){let c=document.querySelector(selector);if(c.dataset.renderer==='webgl2')return [c,null];const replacement=c.cloneNode(false);c.replaceWith(replacement);replacement.dataset.renderer='canvas2d';return [replacement,replacement.getContext('2d')];}
const [g,gc]=fallback('.bits-ghost canvas'),[l,lc]=fallback('.bits-letter canvas');if(!gc&&!lc)return;
const software=document.documentElement.dataset.backgroundQuality==='software';
const narrow=matchMedia('(max-width:760px)').matches;
const compact=narrow||software;
const frameInterval=software&&!narrow?83:compact?55:33;
const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>.,0123456789', reduced=matchMedia('(prefers-reduced-motion: reduce)');
let w=0,h=0,t=0,last=0,raf=0,grid=[],glyphTick=-1,cols=0,rows=0,nextWord=2000,nextBurst=0;
const allowed=()=>!document.hidden&&!reduced.matches&&!document.body.classList.contains('no-motion');
function size(){const r=g.parentElement.getBoundingClientRect();const nw=Math.max(1,Math.round(r.width)),nh=Math.max(1,Math.round(r.height));if(nw===w&&nh===h)return;w=nw;h=nh;for(const c of [gc,lc])if(c){const d=Math.min(devicePixelRatio||1,compact?1:1.5,(software&&!narrow&&c===gc?960:compact?1280:2560)/Math.max(w,h));c.canvas.width=Math.round(w*d);c.canvas.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0)}grid=[];cols=Math.ceil(w/14);rows=Math.ceil(h/18);for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)grid.push({x:8+c*14,y:10+r*18,ch:chars[Math.random()*chars.length|0],start:0,end:0,color:0,word:null});glyphTick=-1;draw();wake()}
let fiberFrame=null,stampCache=new Map(),sampleX=null;
function makeStamp(radius,fx,fy){const pixels=[],extent=Math.ceil(radius+1);for(let y=-extent;y<=extent;y++)for(let x=-extent;x<=extent;x++){const coverage=Math.max(0,Math.min(1,radius+.5-Math.hypot(x+.5-fx,y+.5-fy)));if(coverage>0)pixels.push(x,y,coverage)}return pixels;}
function drawFibers(light){
 const pw=gc.canvas.width,ph=gc.canvas.height,d=pw/w;
 if(!fiberFrame||fiberFrame.width!==pw||fiberFrame.height!==ph){fiberFrame=gc.createImageData(pw,ph);stampCache.clear();sampleX=null}
 const data=fiberFrame.data;data.fill(0);const palette=light?[[83,118,143],[72,126,170],[118,155,169]]:[[136,223,255],[114,176,255],[215,239,255]];
 if(!sampleX){sampleX=new Float32Array(130);for(let i=0;i<130;i++)sampleX[i]=(i/129*1.14-.07)*pw;}
 for(let band=0;band<3;band++){const p=t*.00022+band*2.15,ys=new Float32Array(130),dys=new Float32Array(130),sn=new Float32Array(130),cs=new Float32Array(130),alphas=new Float32Array(130);
 for(let i=0;i<130;i++){const u=i/129,twist=u*14+p;sn[i]=Math.sin(twist);cs[i]=Math.cos(twist);ys[i]=ph*(.53+(band-1)*.18+.115*Math.sin(u*6+p*.8));dys[i]=ph*.16*cs[i];alphas[i]=255*(light?.15:.34)*Math.sin(Math.PI*u)*(.4+.6*Math.abs(sn[i]))*(band===0?1:.63);}
 for(let j=0;j<34;j++){const v=(j-16.5)/16.5,sv=Math.sin(v*3),cv=Math.cos(v*3),[red,green,blue]=palette[j%3];for(let i=0;i<130;i++){const a=alphas[i],x=sampleX[i],y=ys[i]+v*dys[i];if(a<.6||x<-4||x>pw+4||y<-4||y>ph+4)continue;const ix=Math.floor(x),iy=Math.floor(y),fx=Math.min(3,Math.floor((x-ix)*4)),fy=Math.min(3,Math.floor((y-iy)*4)),r=Math.round(d*(.55+.65*(1+sn[i]*cv+cs[i]*sv)/2)*8);const key=(r*4+fx)*4+fy;let stamp=stampCache.get(key);if(!stamp){stamp=makeStamp(r/8,(fx+.5)/4,(fy+.5)/4);stampCache.set(key,stamp)}
 for(let k=0;k<stamp.length;k+=3){const px=ix+stamp[k],py=iy+stamp[k+1];if(px<0||px>=pw||py<0||py>=ph)continue;const off=(py*pw+px)*4,sa=a*stamp[k+2];if(sa<.5)continue;const da=data[off+3];if(!da){data[off]=red;data[off+1]=green;data[off+2]=blue;data[off+3]=sa;}else{const rem=da*(1-sa/255),out=sa+rem;data[off]=(red*sa+data[off]*rem)/out;data[off+1]=(green*sa+data[off+1]*rem)/out;data[off+2]=(blue*sa+data[off+2]*rem)/out;data[off+3]=out;}}}}
 }
 gc.putImageData(fiberFrame,0,0);
}
// One in-flight frame and one replaceable pending frame; never queue old animation frames.
let fiberWorker=null,fiberBusy=false,fiberQueued=null,fiberActive=null,fiberSerial=0,fiberTimer=0;
function localFiber(light){
 drawFibers(light);gc.canvas.dataset.fiberReady='true';gc.canvas.dataset.fiberThread='main';
}
function failFiber(){
 clearTimeout(fiberTimer);fiberWorker?.terminate();fiberWorker=null;fiberBusy=false;fiberQueued=null;fiberActive=null;
 if(gc&&w&&h)localFiber(document.body.classList.contains('light'));
}
function dispatchFiber(){
 if(!fiberWorker||fiberBusy||!fiberQueued)return;
 fiberBusy=true;fiberActive=fiberQueued;fiberQueued=null;
 try{fiberWorker.postMessage(fiberActive);fiberTimer=setTimeout(failFiber,5000);}catch{failFiber();}
}
if(gc&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'){
 try{
  fiberWorker=new Worker(new URL('fiber-worker.js',document.currentScript.src));
  fiberWorker.onerror=e=>{e.preventDefault();failFiber();};
  fiberWorker.onmessage=({data:m})=>{
   clearTimeout(fiberTimer);fiberBusy=false;
   const active=fiberActive;fiberActive=null;
   if(m.error||!m.bitmap){failFiber();return;}
   const b=m.bitmap;
   try{
    if(active&&m.id===active.id&&b.width===gc.canvas.width&&b.height===gc.canvas.height&&active.light===document.body.classList.contains('light')&&!document.hidden){
      gc.save();try{gc.setTransform(1,0,0,1,0,0);gc.clearRect(0,0,b.width,b.height);gc.drawImage(b,0,0);}finally{gc.restore();}
      gc.canvas.dataset.fiberReady='true';gc.canvas.dataset.fiberThread='worker';
    }
   }catch{failFiber();}finally{b.close();}
   dispatchFiber();
  };
 }catch{fiberWorker=null;}
}
function requestFiber(light){
 if(!fiberWorker){localFiber(light);return;}
 if(document.hidden)return;
 fiberQueued={id:++fiberSerial,pw:gc.canvas.width,ph:gc.canvas.height,w,t,light};
 dispatchFiber();
}
function draw(){const light=document.body.classList.contains('light');if(gc){requestFiber(light)}
if(lc){
const randomGlyph=()=>chars[Math.random()*chars.length|0];
if(allowed() && t>=nextBurst && cols>7 && rows>4){
  nextBurst=t+95+Math.random()*160;
  const row=1+Math.floor(Math.random()*(rows-2)),col=1+Math.floor(Math.random()*(cols-7));
  const isWord=t>=nextWord&&Math.random()<.12&&Array.from({length:5},(_,k)=>grid[row*cols+col+k].end<=t).every(Boolean);
  const length=isWord?5:1+Math.floor(Math.random()*6),color=Math.random()<.5?0:1;
  if(isWord)nextWord=t+7000+Math.random()*9000;
  for(let k=0;k<length;k++){const cell=grid[row*cols+col+k];if(cell.end>t)continue;cell.start=t+k*35;cell.end=cell.start+(isWord?1700:550+Math.random()*600);cell.color=color;cell.word=isWord?{ch:'BALMY'[k],lock:t+230+k*55,unlock:t+1120+k*45}:null;cell.ch=randomGlyph();}
}
const tick=Math.floor(t/65),changed=tick!==glyphTick;glyphTick=tick;
lc.clearRect(0,0,w,h);lc.font='13px Consolas, monospace';lc.textAlign='center';lc.textBaseline='middle';
for(const c of grid){if(t<c.start||t>=c.end)continue;const locked=c.word&&t>=c.word.lock&&t<c.word.unlock;if(locked)c.ch=c.word.ch;else if(changed)c.ch=randomGlyph();const age=t-c.start,remain=c.end-t;lc.globalAlpha=(locked?.60:.72*Math.min(1,age/120,remain/430));lc.fillStyle=(light?['#263d4c','#0f9f6e']:['#ffffff','#61dca3'])[c.color];lc.fillText(c.ch,c.x,c.y);}lc.globalAlpha=1;
}}
function loop(now){raf=0;if(!allowed())return;if(!last)last=now;if(now-last>=frameInterval){t+=Math.min(100,now-last);last=now;draw()}raf=requestAnimationFrame(loop)}
function wake(){cancelAnimationFrame(raf);raf=0;last=0;if(allowed())raf=requestAnimationFrame(loop);else draw()}
new ResizeObserver(size).observe(g.parentElement);const obs=new MutationObserver(wake);obs.observe(document.body,{attributes:true,attributeFilter:['class']});document.querySelectorAll('dialog').forEach(d=>obs.observe(d,{attributes:true,attributeFilter:['open']}));document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);size();
})();
