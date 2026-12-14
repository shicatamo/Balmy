'use strict';
// A small capability-only worker: software renderers never download the shaders.
self.onmessage=event=>{
 const m=event.data;
 try{
  if(m.type==='probe'){
   const probe=new OffscreenCanvas(1,1);
   const gl=probe.getContext('webgl2',{failIfMajorPerformanceCaveat:true,antialias:false,depth:false});
   const ext=gl?.getExtension('WEBGL_debug_renderer_info');
   const renderer=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)):'';
   const hardware=!!gl&&!!renderer&&!/swiftshader|llvmpipe|softpipe|software rasterizer|basic render|software adapter|mesa offscreen/i.test(renderer);
   gl?.getExtension('WEBGL_lose_context')?.loseContext();
   postMessage({type:'capability',hardware});return;
  }

  if(m.type==='start'){
   importScripts('./render-worker.js');
   self.onmessage(event);
  }
 }catch(e){postMessage({type:'error',reason:String(e)});}
};
