"""Compare real active animation in the baseline and candidate on the same runner."""
import json, statistics, time
from pathlib import Path
from playwright.sync_api import sync_playwright
urls={"baseline":"http://127.0.0.1:8770/Balmy/","candidate":"http://127.0.0.1:8769/Balmy/"}
results=[]
observer="""window.__samples={tasks:[],frames:[]};
for(const [type,key] of [['longtask','tasks'],['long-animation-frame','frames']]){
  if(PerformanceObserver.supportedEntryTypes.includes(type)){
    new PerformanceObserver(list=>{for(const e of list.getEntries())window.__samples[key].push({
      start:e.startTime,duration:e.duration,blocking:e.blockingDuration||0,
      scripts:(e.scripts||[]).map(s=>({url:s.sourceURL,fn:s.sourceFunctionName,duration:s.duration,layout:s.forcedStyleAndLayoutDuration}))
    })}).observe({type,buffered:true})
  }
}"""
sample="""()=>new Promise(resolve=>{
  let start=0,last=0;const gaps=[];
  function frame(now){
    if(!start){start=now;last=now}
    else{gaps.push(now-last);last=now}
    if(now-start<4000){requestAnimationFrame(frame);return}
    const sorted=gaps.slice().sort((a,b)=>a-b);
    const tasks=window.__samples.tasks.filter(e=>e.start>=start);
    const frames=window.__samples.frames.filter(e=>e.start>=start);
    resolve({durationMs:now-start,rafSamples:gaps.length,p95RafGapMs:sorted[Math.floor(sorted.length*.95)]||0,
      maxRafGapMs:Math.max(0,...gaps),longTaskCount:tasks.length,longTaskBlockingMs:tasks.reduce((a,e)=>a+Math.max(0,e.duration-50),0),
      longAnimationFrameCount:frames.length,longAnimationFrameBlockingMs:frames.reduce((a,e)=>a+e.blocking,0),
      worstAnimationFrames:frames.sort((a,b)=>b.duration-a.duration).slice(0,5)});
  }
  requestAnimationFrame(frame);
})"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    for width,height in ((1440,900),(390,844)):
        for round_id in range(3):
            order=("baseline","candidate") if round_id%2==0 else ("candidate","baseline")
            for version in order:
                context=browser.new_context(viewport={"width":width,"height":height},reduced_motion="no-preference")
                page=context.new_page()
                page.add_init_script(observer)
                page.goto(urls[version],wait_until="load")
                canvas=page.locator(".bits-ghost canvas[data-renderer]")
                canvas.wait_for(state="visible",timeout=12000)
                if version=="candidate" and canvas.get_attribute("data-renderer")=="canvas2d":
                    page.wait_for_function("()=>document.querySelector('.bits-ghost canvas').dataset.fiberReady==='true'",timeout=12000)
                row={"version":version,"viewport":width,"round":round_id+1,"renderer":canvas.get_attribute("data-renderer"),"fiberThread":canvas.get_attribute("data-fiber-thread"),"motion":page.evaluate(sample)}
                delays=[]
                for _ in range(3):
                    start=time.perf_counter()
                    page.locator("[data-download]").first.click()
                    page.locator("#downloadDialog").wait_for(state="visible")
                    delays.append(round((time.perf_counter()-start)*1000,1))
                    page.keyboard.press("Escape")
                    page.locator("#downloadDialog").wait_for(state="hidden")
                row["automationClickToVisibleMs"]=delays
                results.append(row)
                context.close()
    browser.close()
summary=[]
for width in (1440,390):
    for version in ("baseline","candidate"):
        rows=[r for r in results if r["viewport"]==width and r["version"]==version]
        summary.append({"version":version,"viewport":width,**{key:round(statistics.median(r["motion"][key] for r in rows),2) for key in ("p95RafGapMs","maxRafGapMs","longTaskBlockingMs","longAnimationFrameBlockingMs")},"automationClickToVisibleMs":round(statistics.median(x for r in rows for x in r["automationClickToVisibleMs"]),2)})
out=Path("performance-results");out.mkdir(exist_ok=True)
(out/"motion.json").write_text(json.dumps({"samples":results,"medians":summary},indent=2))
print("MOTION MEDIANS "+json.dumps(summary),flush=True)
