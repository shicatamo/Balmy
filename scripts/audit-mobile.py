"""Touch and responsive regression checks in Chromium and WebKit emulation."""
import json, os, struct, zlib
from pathlib import Path
from playwright.sync_api import sync_playwright

base=os.environ.get("BALMY_LOCAL_URL","http://127.0.0.1:8769/Balmy/")
out=Path("audit-results")
out.mkdir(exist_ok=True)
report=[]
sizes=[(320,568),(360,800),(390,844),(430,932),(768,1024),(844,390)]
routes=["","download/","features/","guides/","faq/"]
def chunk(kind,data):
    return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data)&0xffffffff)
png=b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",64,64,8,2,0,0,0))+chunk(b"IDAT",zlib.compress((b"\x00"+b"\x44\x88\xcc"*64)*64))+chunk(b"IEND",b"")
def geometry(page):
    return page.evaluate("""()=>({width:innerWidth,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),broken:[...document.images].filter(i=>i.hasAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.src)})""")
def assert_layout(page):
    g=geometry(page)
    assert g["overflow"]<=1 and not g["broken"], str(g)
def touch_size(page,selector,minimum=44):
    box=page.locator(selector).first.bounding_box()
    assert box and min(box["width"],box["height"])>=minimum-1, (selector,box)
def run_demo(page,engine,width):
    page.locator("#app").wait_for(state="visible")
    assert page.locator("#mainrows input").count()==3
    if width<=580:
        for selector in ("#theme","#lang","#app [data-page=settings]","#app [data-page=profiles]"):
            touch_size(page,selector)
    page.locator('[data-page="settings"]').tap()
    page.locator("#settingspage").wait_for(state="visible")
    assert_layout(page)
    page.locator('[data-page="profiles"]').tap()
    page.locator("#profilepage").wait_for(state="visible")
    was_visible=page.locator("#rgbrows").is_visible()
    page.locator("#rgbtoggle").tap()
    assert page.locator("#rgbrows").is_visible()!=was_visible
    page.locator("#rgbtoggle").tap()
    assert page.locator("#rgbrows").is_visible()==was_visible
    page.locator('[data-view="compare"]').tap()
    page.locator("#compareview").wait_for(state="visible")
    page.wait_for_function("()=>document.querySelector('#original').complete&&document.querySelector('#original').naturalWidth>0")
    assert_layout(page)
    page.locator('[data-scene="landscape"]').tap()
    page.locator('[data-preset="warm"]').tap()
    page.locator("#photo").scroll_into_view_if_needed()
    box=page.locator("#photo").bounding_box()
    page.touchscreen.tap(box["x"]+box["width"]*.72,box["y"]+box["height"]*.5)
    page.wait_for_function("()=>Number(document.querySelector('#split').value)>60")
    if engine=="chromium":
        session=page.context.new_cdp_session(page)
        x=box["x"]+box["width"]*.72
        y=box["y"]+box["height"]*.5
        session.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":x,"y":y}]})
        for i in range(1,7):
            session.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":x-box["width"]*.45*i/6,"y":y}]})
        session.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
        page.wait_for_function("()=>Number(document.querySelector('#split').value)<40")
        session.detach()
    page.locator("#file").set_input_files({"name":"touch.png","mimeType":"image/png","buffer":png})
    page.locator("#imageedit").wait_for(state="visible")
    page.wait_for_function("()=>document.querySelector('#original').complete&&document.querySelector('#original').naturalWidth===64")
    page.locator("#panMode").tap()
    assert page.locator("#panMode").get_attribute("aria-pressed")=="true"
    page.locator("#fitImage").tap()
    page.locator("#resetImage").tap()
    assert page.locator("#panMode").get_attribute("aria-pressed")=="false"
    assert_layout(page)
    page.locator("#theme").tap()
    page.locator("#siteTheme").select_option("light")
    assert page.locator("body").evaluate("(e)=>e.classList.contains('light')")
    page.locator("#personalDialog [data-close]").first.tap()
    page.locator("#personalDialog").wait_for(state="hidden")
    page.locator("[data-download]").first.tap()
    page.locator("#downloadDialog").wait_for(state="visible")
    page.locator('[data-arch="arm64"]').tap()
    assert page.locator("#setupName").inner_text()=="Balmy-Setup-arm64.exe"
    assert page.locator("#downloadDialog").evaluate("(e)=>e.scrollWidth<=e.clientWidth+1")
    page.locator("#downloadDialog [data-close]").tap()
    page.locator("#downloadDialog").wait_for(state="hidden")
    assert_layout(page)

with sync_playwright() as pw:
    for engine in ("chromium","webkit"):
        browser=getattr(pw,engine).launch(headless=True,**({"args":["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]} if engine=="chromium" else {}))
        for width,height in sizes:
            for locale in ("en","ru"):
                ctx=browser.new_context(viewport={"width":width,"height":height},device_scale_factor=2,is_mobile=True,has_touch=True,locale=locale+"-"+("US" if locale=="en" else "RU"),reduced_motion="no-preference")
                page=ctx.new_page()
                errors=[]
                page.on("pageerror",lambda e: errors.append(str(e)))
                prefix="ru/" if locale=="ru" else ""
                row={"engine":engine,"viewport":[width,height],"locale":locale}
                try:
                    for route in routes:
                        resp=page.goto(base+prefix+route,wait_until="load",timeout=30000)
                        assert resp and resp.ok
                        assert_layout(page)
                    page.goto(base+prefix,wait_until="load")
                    run_demo(page,engine,width)
                    if width in (320,390,768):
                        page.screenshot(path=str(out/f"touch-{engine}-{locale}-{width}.png"),full_page=True,timeout=15000)
                    assert not errors,errors
                    row["pass"]=True
                except Exception as e:
                    row.update({"pass":False,"error":str(e)[:1200],"pageErrors":errors})
                    try: page.screenshot(path=str(out/f"touch-failed-{engine}-{locale}-{width}.png"),full_page=True,timeout=8000)
                    except Exception: pass
                finally:
                    ctx.close()
                report.append(row)
                print("MOBILE QA "+json.dumps(row,ensure_ascii=False),flush=True)
        browser.close()
(out/"mobile-qa.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
print("MOBILE SUMMARY "+json.dumps({"passed":sum(r["pass"] for r in report),"total":len(report)}))
if not all(r["pass"] for r in report): raise SystemExit(1)
