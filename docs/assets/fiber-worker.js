'use strict';
// Same Canvas 2D fiber rasterizer, executed outside the UI thread.
let surface=null,gc=null;
let w=1,t=0;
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
