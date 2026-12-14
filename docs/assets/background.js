(()=>{
  'use strict';
  const base=new URL('./',document.currentScript.src);
  const mobile=matchMedia('(max-width:760px)');
  const load=path=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=new URL(path,base).href;
    script.onload=resolve;script.onerror=reject;document.head.append(script);
  });
  const start=async()=>{
    if(document.hidden){document.addEventListener('visibilitychange',start,{once:true});return;}
    if(!document.querySelector('.bits-ghost canvas'))return;
    const probe=document.createElement('canvas');
    let gl=null;try{gl=probe.getContext('webgl2',{failIfMajorPerformanceCaveat:true,antialias:false});}catch{}
    let software=!gl;
    if(gl){const ext=gl.getExtension('WEBGL_debug_renderer_info');if(ext){const name=String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));software=/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(name);}gl.getExtension('WEBGL_lose_context')?.loseContext();}
    document.documentElement.dataset.backgroundQuality=software?'software':mobile.matches?'mobile':'full';
    try{if(!software)await load('reactbits.js');}catch(e){console.warn('WebGL background unavailable; using compatibility renderer.');}
    try{await load('fallback.js');}catch(e){console.warn('Background renderer unavailable.');}
  };
  const schedule=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{if('requestIdleCallback' in window)requestIdleCallback(start,{timeout:1200});else setTimeout(start,100);}));
  if(document.readyState==='complete')schedule();else window.addEventListener('load',schedule,{once:true});
})();