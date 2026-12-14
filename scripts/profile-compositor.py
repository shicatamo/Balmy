"""Isolate browser compositing bottlenecks. Diagnostic effects are never deployed."""
import io, json, statistics, time
from pathlib import Path
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
base="http://127.0.0.1:8769/Balmy/"
variants={
    "unchanged":"",
    "promote-app":"#app{will-change:transform}",
    "promote-canvases":".bits-ghost canvas,.bits-letter canvas{will-change:transform}",
    "promote-both":"#app,.bits-ghost canvas,.bits-letter canvas{will-change:transform}",
    "hide-backface":"#app{backface-visibility:hidden}",
    "diagnostic-no-blur":"#app:not(.flat){backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    "diagnostic-no-tilt":"#app{animation:none!important;transform:rotateY(-5deg) rotateX(1deg)!important}",
    "diagnostic-no-blend":".bits-letter{mix-blend-mode:normal!important}",
    "diagnostic-no-masks":".bits-ghost,.bits-letter{mask-image:none!important}",
}
observer="""window.__long=[]; if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame'))new PerformanceObserver(l=>{for(const e of l.getEntries())window.__long.push({start:e.startTime,duration:e.duration,blocking:e.blockingDuration,renderStart:e.renderStart,styleAndLayoutStart:e.styleAndLayoutStart})}).observe({type:'long-animation-frame',buffered:true})"""
measure="""()=>new Promise(resolve=>{let start=0,last=0;const gaps=[];function frame(now){if(!start){start=now;last=now}else{gaps.push(now-last);last=now}if(now-start<3000){requestAnimationFrame(frame);return}const sorted=gaps.slice().sort((a,b)=>a-b),frames=window.__long.filter(e=>e.start>=start);resolve({rafCount:gaps.length,sampleMs:now-start,p95GapMs:sorted[Math.floor(sorted.length*.95)]||0,maxGapMs:Math.max(0,...gaps),longFrames:frames.length,blockingMs:frames.reduce((a,e)=>a+(e.blocking||0),0)})}requestAnimationFrame(frame)})"""
out=Path("compositor-results");out.mkdir(exist_ok=True)
rows=[];images=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    for width,height in ((1440,900),(390,844)):
        for round_id in range(3):
            order=list(variants)
            order=order[round_id:]+order[:round_id]
            if round_id==1:order.reverse()
            for variant in order:
                context=browser.new_context(viewport={"width":width,"height":height},reduced_motion="no-preference",color_scheme="dark")
                page=context.new_page()
                page.add_init_script(observer)
                page.goto(base,wait_until="load")
                if variants[variant]:page.add_style_tag(content=variants[variant])
                canvas=page.locator(".bits-ghost canvas[data-renderer]")
                canvas.wait_for(state="visible",timeout=12000)
                if canvas.get_attribute("data-renderer")=="canvas2d":
                    page.wait_for_function("()=>document.querySelector('.bits-ghost canvas').dataset.fiberReady==='true'",timeout=12000)
                page.wait_for_timeout(500)
                r=page.evaluate(measure)
                rows.append({"variant":variant,"viewport":width,"round":round_id+1,"renderer":canvas.get_attribute("data-renderer"),**r})
                context.close()
        # Pixel check on a frozen page, with identical DOM, canvas, theme and window position.
        for theme in ("dark","light"):
            context=browser.new_context(viewport={"width":width,"height":height},reduced_motion="reduce",color_scheme=theme)
            page=context.new_page()
            page.goto(base,wait_until="load")
            page.wait_for_function("()=>document.querySelector('.bits-ghost canvas').dataset.fiberReady==='true'",timeout=12000)
            page.wait_for_timeout(300)
            before=page.screenshot(animations="disabled")
            baseline=Image.open(io.BytesIO(before)).convert("RGB")
            (out/f"baseline-{width}-{theme}.png").write_bytes(before)
            for variant in ("promote-app","promote-canvases","promote-both","hide-backface"):
                style=page.add_style_tag(content=variants[variant])
                page.wait_for_timeout(100)
                after=page.screenshot(animations="disabled")
                diff=ImageChops.difference(baseline,Image.open(io.BytesIO(after)).convert("RGB"))
                changed=sum(1 for p in diff.getdata() if p!=(0,0,0))
                images.append({"variant":variant,"viewport":width,"theme":theme,"changedPixels":changed,"totalPixels":width*height})
                (out/f"{variant}-{width}-{theme}.png").write_bytes(after)
                style.evaluate("(el)=>el.remove()")
            context.close()
    browser.close()
medians=[]
for width in (1440,390):
    for variant in variants:
        group=[r for r in rows if r["viewport"]==width and r["variant"]==variant]
        medians.append({"variant":variant,"viewport":width,**{key:round(statistics.median(r[key] for r in group),2) for key in ("rafCount","p95GapMs","maxGapMs","longFrames","blockingMs")}})
(out/"report.json").write_text(json.dumps({"samples":rows,"medians":medians,"visual":images},indent=2))
print("COMPOSITOR MEDIANS "+json.dumps(medians),flush=True)
print("COMPOSITOR VISUAL "+json.dumps(images),flush=True)
