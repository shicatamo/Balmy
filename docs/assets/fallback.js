(()=>{
// Only a compatibility renderer of the same two effects when WebGL2 is unavailable.
const scriptBase=document.currentScript.src;
function fallback(selector,offscreen=false){
 const original=document.querySelector(selector);
 if(original.dataset.renderer==='webgl2')return [original,null,null];
 let c=original.cloneNode(false);original.replaceWith(c);c.dataset.renderer='canvas2d';
 if(offscreen&&typeof Worker==='function'&&typeof c.transferControlToOffscreen==='function'){
   let worker=null;
   try{worker=new Worker(new URL('fiber-worker.js',scriptBase));const surface=c.transferControlToOffscreen();worker.postMessage({type:'init',surface},[surface]);return [c,null,worker];}
   catch{worker?.terminate();const replacement=c.cloneNode(false);c.replaceWith(replacement);c=replacement;}
 }
 return [c,c.getContext('2d'),null];
}
let [g,gc,fiberWorker]=fallback('.bits-ghost canvas',true);
const [l,lc]=fallback('.bits-letter canvas');
if(!gc&&!lc&&!fiberWorker)return;
const software=document.documentElement.dataset.backgroundQuality==='software';
const narrow=matchMedia('(max-width:760px)').matches;
const compact=narrow||software;
const frameInterval=software&&!narrow?83:compact?55:33;
const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>.,0123456789', reduced=matchMedia('(prefers-reduced-motion: reduce)');
let w=0,h=0,t=0,last=0,raf=0,grid=[],activeGlyphs=[],glyphTick=-1,cols=0,rows=0,nextWord=2000,nextBurst=0;
const allowed=()=>!document.hidden&&!reduced.matches&&!document.body.classList.contains('no-motion');
let fiberWidth=1,fiberHeight=1;
function size(){
 const r=g.parentElement.getBoundingClientRect();const nw=Math.max(1,Math.round(r.width)),nh=Math.max(1,Math.round(r.height));
 if(nw===w&&nh===h)return;w=nw;h=nh;
 const fd=Math.min(devicePixelRatio||1,compact?1:1.5,(software&&!narrow?960:compact?1280:2560)/Math.max(w,h));
 fiberWidth=Math.max(1,Math.round(w*fd));fiberHeight=Math.max(1,Math.round(h*fd));
 if(gc){gc.canvas.width=fiberWidth;gc.canvas.height=fiberHeight;gc.setTransform(fd,0,0,fd,0,0);}
 if(lc){const d=Math.min(devicePixelRatio||1,compact?1:1.5,(compact?1280:2560)/Math.max(w,h));lc.canvas.width=Math.max(1,Math.round(w*d));lc.canvas.height=Math.max(1,Math.round(h*d));lc.setTransform(d,0,0,d,0,0);}
 grid=[];activeGlyphs=[];cols=Math.ceil(w/14);rows=Math.ceil(h/18);for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)grid.push({x:8+c*14,y:10+r*18,ch:chars[Math.random()*chars.length|0],start:0,end:0,color:0,word:null});glyphTick=-1;draw();wake()}
let fiberFrame=null,stampCache=[],sampleX=null,sampleIX=null,sampleFX=null;
const U=Float64Array.from({length:130},(_,i)=>i/129), envelope=U.map(u=>Math.sin(Math.PI*u));
const V=Float64Array.from({length:34},(_,j)=>(j-16.5)/16.5), SV=V.map(v=>Math.sin(v*3)), CV=V.map(v=>Math.cos(v*3));
const ys=new Float32Array(130),dys=new Float32Array(130),sn=new Float32Array(130),cs=new Float32Array(130),alphas=new Float32Array(130);
const palettes=[[[136,223,255],[114,176,255],[215,239,255]],[[83,118,143],[72,126,170],[118,155,169]]];
function makeStamp(radius,fx,fy,pw){const pixels=[],extent=Math.ceil(radius+1);for(let y=-extent;y<=extent;y++)for(let x=-extent;x<=extent;x++){const coverage=Math.max(0,Math.min(1,radius+.5-Math.hypot(x+.5-fx,y+.5-fy)));if(coverage>0)pixels.push(x,y,coverage,(y*pw+x)*4)}return pixels;}
function drawFibers(light){
 const pw=gc.canvas.width,ph=gc.canvas.height,d=pw/w;
 if(!fiberFrame||fiberFrame.width!==pw||fiberFrame.height!==ph){fiberFrame=gc.createImageData(pw,ph);stampCache=[];sampleX=null}
 const data=fiberFrame.data;data.fill(0);const palette=palettes[light?1:0];
 if(!sampleX){sampleX=new Float32Array(130);sampleIX=new Int32Array(130);sampleFX=new Uint8Array(130);for(let i=0;i<130;i++){const x=sampleX[i]=(U[i]*1.14-.07)*pw;sampleIX[i]=Math.floor(sampleX[i]);sampleFX[i]=Math.min(3,Math.floor((sampleX[i]-sampleIX[i])*4));}}
 for(let band=0;band<3;band++){const p=t*.00022+band*2.15;
 for(let i=0;i<130;i++){const u=U[i],twist=u*14+p;sn[i]=Math.sin(twist);cs[i]=Math.cos(twist);ys[i]=ph*(.53+(band-1)*.18+.115*Math.sin(u*6+p*.8));dys[i]=ph*.16*cs[i];alphas[i]=255*(light?.15:.34)*envelope[i]*(.4+.6*Math.abs(sn[i]))*(band===0?1:.63);}
 for(let j=0;j<34;j++){const v=V[j],sv=SV[j],cv=CV[j],[red,green,blue]=palette[j%3];for(let i=0;i<130;i++){const a=alphas[i],x=sampleX[i],y=ys[i]+v*dys[i];if(a<.6||x<-4||x>pw+4||y<-4||y>ph+4)continue;const ix=sampleIX[i],iy=Math.floor(y),fx=sampleFX[i],fy=Math.min(3,Math.floor((y-iy)*4)),r=Math.round(d*(.55+.65*(1+sn[i]*cv+cs[i]*sv)/2)*8);const key=(r*4+fx)*4+fy;let stamp=stampCache[key];if(!stamp){stamp=makeStamp(r/8,(fx+.5)/4,(fy+.5)/4,pw);stampCache[key]=stamp}
 const extent=Math.ceil(r/8+1),inside=ix>=extent&&ix<pw-extent&&iy>=extent&&iy<ph-extent,base=(iy*pw+ix)*4;
 for(let k=0;k<stamp.length;k+=4){if(!inside){const px=ix+stamp[k],py=iy+stamp[k+1];if(px<0||px>=pw||py<0||py>=ph)continue;}const off=base+stamp[k+3],sa=a*stamp[k+2];if(sa<.5)continue;const da=data[off+3];if(!da){data[off]=red;data[off+1]=green;data[off+2]=blue;data[off+3]=sa;}else{const rem=da*(1-sa/255),out=sa+rem;data[off]=(red*sa+data[off]*rem)/out;data[off+1]=(green*sa+data[off+1]*rem)/out;data[off+2]=(blue*sa+data[off+2]*rem)/out;data[off+3]=out;}}}}
 }
 gc.putImageData(fiberFrame,0,0);
}
// Transfer the canvas once. Do not copy full-size bitmaps to the UI thread.
let fiberBusy=false,fiberQueued=null,fiberSerial=0,fiberTimer=0;
function localFiber(light){
 drawFibers(light);g.dataset.fiberReady='true';g.dataset.fiberThread='main';
}
function failFiber(){
 clearTimeout(fiberTimer);fiberWorker?.terminate();fiberWorker=null;fiberBusy=false;fiberQueued=null;
 if(!gc){
  const replacement=g.cloneNode(false);g.replaceWith(replacement);g=replacement;
  g.width=fiberWidth;g.height=fiberHeight;gc=g.getContext('2d');
 }
 if(gc&&w&&h)localFiber(document.body.classList.contains('light'));
}
function dispatchFiber(){
 if(!fiberWorker||fiberBusy||!fiberQueued||document.hidden)return;
 fiberBusy=true;const frame=fiberQueued;fiberQueued=null;
 try{fiberWorker.postMessage(frame);fiberTimer=setTimeout(failFiber,5000);}catch{failFiber();}
}
if(fiberWorker){
 fiberWorker.onerror=e=>{e.preventDefault();failFiber();};
 fiberWorker.onmessage=({data:m})=>{
  clearTimeout(fiberTimer);fiberBusy=false;
  if(m.error){failFiber();return;}
  g.dataset.fiberReady='true';g.dataset.fiberThread='worker';
  g.dataset.fiberFrame=String(m.id);g.dataset.fiberSignature=String(m.signature);g.dataset.fiberVisible=String(m.visible);
  dispatchFiber();
 };
}
function requestFiber(light){
 if(!fiberWorker){if(gc)localFiber(light);return;}
 if(document.hidden)return;
 fiberQueued={type:'frame',id:++fiberSerial,pw:fiberWidth,ph:fiberHeight,w,t,light};
 dispatchFiber();
}
function draw(){const light=document.body.classList.contains('light');if(gc||fiberWorker){requestFiber(light)}
if(lc){
const randomGlyph=()=>chars[Math.random()*chars.length|0];
if(allowed() && t>=nextBurst && cols>7 && rows>4){
  nextBurst=t+95+Math.random()*160;
  const row=1+Math.floor(Math.random()*(rows-2)),col=1+Math.floor(Math.random()*(cols-7));
  const isWord=t>=nextWord&&Math.random()<.12&&Array.from({length:5},(_,k)=>grid[row*cols+col+k].end<=t).every(Boolean);
  const length=isWord?5:1+Math.floor(Math.random()*6),color=Math.random()<.5?0:1;
  if(isWord)nextWord=t+7000+Math.random()*9000;
  for(let k=0;k<length;k++){const cell=grid[row*cols+col+k];if(cell.end>t)continue;cell.start=t+k*35;cell.end=cell.start+(isWord?1700:550+Math.random()*600);cell.color=color;cell.word=isWord?{ch:'BALMY'[k],lock:t+230+k*55,unlock:t+1120+k*45}:null;cell.ch=randomGlyph();if(!activeGlyphs.includes(cell))activeGlyphs.push(cell);}
}
const tick=Math.floor(t/65),changed=tick!==glyphTick;glyphTick=tick;
lc.clearRect(0,0,w,h);lc.font='13px Consolas, monospace';lc.textAlign='center';lc.textBaseline='middle';
activeGlyphs=activeGlyphs.filter(c=>t<c.end);activeGlyphs.sort((a,b)=>a.y-b.y||a.x-b.x);
for(const c of activeGlyphs){if(t<c.start)continue;const locked=c.word&&t>=c.word.lock&&t<c.word.unlock;if(locked)c.ch=c.word.ch;else if(changed)c.ch=randomGlyph();const age=t-c.start,remain=c.end-t;lc.globalAlpha=(locked?.60:.72*Math.min(1,age/120,remain/430));lc.fillStyle=(light?['#263d4c','#0f9f6e']:['#ffffff','#61dca3'])[c.color];lc.fillText(c.ch,c.x,c.y);}lc.globalAlpha=1;
}}
function loop(now){raf=0;if(!allowed())return;if(!last)last=now;if(now-last>=frameInterval){t+=Math.min(100,now-last);last=now;draw()}raf=requestAnimationFrame(loop)}
function wake(){cancelAnimationFrame(raf);raf=0;last=0;if(allowed())raf=requestAnimationFrame(loop);else draw()}
new ResizeObserver(size).observe(g.parentElement);let prevLight=document.body.classList.contains('light'),prevAllowed=allowed();const obs=new MutationObserver(()=>{const light=document.body.classList.contains('light'),active=allowed();if(active!==prevAllowed){prevAllowed=active;wake()}if(light!==prevLight){prevLight=light;draw()}});obs.observe(document.body,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);size();
})();
