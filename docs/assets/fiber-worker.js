'use strict';
// Same Canvas 2D fiber rasterizer, executed outside the UI thread.
let surface=null,gc=null;
let w=1,t=0;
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
self.onmessage=({data:m})=>{
 try{
  if(m.type==='init'){surface=m.surface;gc=surface.getContext('2d');if(!gc)throw Error('Canvas 2D unavailable');return;}
  if(!surface||!gc)throw Error('Canvas not initialized');
  if(surface.width!==m.pw||surface.height!==m.ph){surface.width=m.pw;surface.height=m.ph;}
  w=m.w;t=m.t;drawFibers(m.light);
  // Report lightweight evidence of a rendered and changing image, without reading pixels on the main thread.
  const data=fiberFrame.data;
  let signature=2166136261,visible=false;
  for(let i=3;i<data.length;i+=4){const alpha=data[i];if(alpha){visible=true;signature=Math.imul(signature^i^alpha,16777619)>>>0;}}
  self.postMessage({id:m.id,signature,visible});
 }catch(error){self.postMessage({error:String(error)});}
};
