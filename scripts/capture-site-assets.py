"""Capture the real renderer and app as static assets, using local pages only."""
import base64, io, time, urllib.request
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
base="http://127.0.0.1:8769/Balmy/"
out=Path("captured-assets")
out.mkdir(exist_ok=True)
def save(name,png,quality=82):
    image=Image.open(io.BytesIO(png))
    image.save(out/name,"WEBP",quality=quality,method=6)
    data=base64.b64encode((out/name).read_bytes()).decode()
    for i in range(0,len(data),3000):
        print(f"BALMY_ASSET {name} {i//3000:04} {data[i:i+3000]}",flush=True)
def context(browser,w,h,theme):
    ctx=browser.new_context(viewport={"width":w,"height":h},device_scale_factor=1,color_scheme=theme,reduced_motion="reduce")
    ctx.add_init_script("localStorage.setItem('balmy-site-preferences-v1',JSON.stringify({theme:"+repr(theme)+",appTheme:'system',autoAccent:false,motion:false}))")
    ctx.route("**/assets/background.js",lambda route:route.fulfill(status=200,content_type="text/javascript",body=""))
    return ctx
for attempt in range(20):
    try:
        urllib.request.urlopen(base,timeout=2).close()
        break
    except OSError:
        time.sleep(.25)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    for theme in ("dark","light"):
        for width,height,kind in [(1440,900,"wide"),(412,823,"tall")]:
            ctx=context(browser,width,height,theme)
            page=ctx.new_page()
            page.goto(base,wait_until="load")
            page.evaluate("""async ({mobile})=>{
              const root=document.documentElement;
              root.dataset.backgroundQuality=mobile?'mobile':'full';
              root.dataset.backgroundState='animated';
              document.querySelectorAll('.bits-ghost,.bits-letter').forEach(el=>el.append(document.createElement('canvas')));
              document.querySelector('.shell').style.display='none';
              await new Promise((ok,fail)=>{const s=document.createElement('script');s.src='./assets/reactbits.js';s.onload=ok;s.onerror=fail;document.head.append(s)});
            }""",{"mobile":kind=="tall"})
            page.locator(".bits-letter canvas[data-renderer=webgl2]").wait_for(state="attached",timeout=30000)
            page.locator(".bits-ghost canvas[data-renderer=webgl2]").wait_for(state="attached",timeout=30000)
            page.wait_for_timeout(500)
            save(f"poster-{kind}-{theme}.webp",page.screenshot(timeout=30000))
            ctx.close()
        for w,h,kind in [(1280,720,"compact"),(1440,900,"wide")]:
            for locale in ("en","ru"):
                ctx=context(browser,w,h,theme)
                page=ctx.new_page()
                page.goto(base+("ru/" if locale=="ru" else ""),wait_until="load")
                if page.locator("#demoPreview").is_visible():
                    page.locator("#demoPreview").click()
                page.locator("#mainrows input").first.wait_for(state="attached")
                page.add_style_tag(content="html,body{background:transparent!important}.bits-background{visibility:hidden!important}")
                save(f"preview-{kind}-{locale}-{theme}.webp",page.locator("#appview").screenshot(omit_background=True,timeout=30000),86)
                ctx.close()
    browser.close()
