import json, os, re, sys, time, urllib.request, urllib.error
from pathlib import Path
from playwright.sync_api import sync_playwright

base = os.environ.get("BALMY_LOCAL_URL", "http://127.0.0.1:8769/Balmy/")
live = "https://shicatamo.github.io/Balmy/"
pages = ["", "ru/", "download/", "ru/download/", "features/", "ru/features/", "guides/", "ru/guides/", "faq/", "ru/faq/", "privacy-en.html", "privacy-ru.html"]
report = {"live_http": [], "downloads": [], "browser": [], "interactions": [], "security": []}
out = Path("audit-results")
out.mkdir(exist_ok=True)
def http(url, method="GET"):
    req = urllib.request.Request(url, method=method, headers={"User-Agent":"Balmy website QA"})
    try:
        with urllib.request.urlopen(req, timeout=18) as r:
            return {"url": url, "status":r.status,"final_url":r.url,"content_type":r.headers.get("Content-Type"),"hsts":r.headers.get("Strict-Transport-Security"),"csp":r.headers.get("Content-Security-Policy"),"nosniff":r.headers.get("X-Content-Type-Options"),"length":r.headers.get("Content-Length")}
    except urllib.error.HTTPError as e:
        return {"url":url,"status":e.code,"error":str(e)}
    except Exception as e:
        return {"url":url,"error":str(e)}

release=json.loads(Path(os.environ["RELEASE_JSON"]).read_text())
for path in pages+["sitemap.xml","assets/release.json"]:
    report["live_http"].append(http(live+path))
for asset in release["assets"]:
    if asset["name"] in ["Balmy-Setup-x64.exe","Balmy-Setup-arm64.exe","Balmy-Portable-x64.zip","Balmy-Portable-arm64.zip"]:
        result=http(asset["browser_download_url"],"HEAD")
        result["expected_bytes"]=asset["size"]
        report["downloads"].append(result)

def check(name, action):
    try:
        action()
        report["interactions"].append({"name":name,"pass":True})
    except Exception as e:
        report["interactions"].append({"name":name,"pass":False,"error":str(e)[:800]})

with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    for width,height,theme in [(1440,900,"dark"),(390,844,"light")]:
        context=browser.new_context(viewport={"width":width,"height":height},locale="en-US",color_scheme=theme,reduced_motion="reduce")
        context.add_init_script("""window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push({directive:e.violatedDirective,blocked:e.blockedURI}));""")
        page=context.new_page()
        for path in pages:
            errors=[]; failed=[]
            def onerror(e): errors.append(str(e))
            def onfailed(r): failed.append({"url":r.url,"failure":r.failure})
            page.on("pageerror",onerror);page.on("requestfailed",onfailed)
            row={"path":path or "/","viewport":width,"theme":theme}
            try:
                response=page.goto(base+path,wait_until="load",timeout=30000)
                if page.locator(".bits-background").count():
                    page.locator('html[data-background-state="poster"], html[data-background-state="animated"]').wait_for(state="attached",timeout=12000)
                page.wait_for_timeout(250)
                row.update(page.evaluate("""()=>({title:document.title,lang:document.documentElement.lang,canonical:document.querySelector('link[rel=canonical]')?.href||null,csp:!!document.querySelector('meta[http-equiv=Content-Security-Policy]'),cspViolations:window.__csp||[],renderer:document.querySelector('.bits-ghost canvas')?.dataset.renderer||null,quality:document.documentElement.dataset.backgroundQuality||null,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),brokenImages:[...document.images].filter(i=>i.hasAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.src)})"""))
                row["status"]=response.status if response else None
                if path in ("","ru/","download/","ru/download/"):
                    page.screenshot(path=str(out/("page-"+(path.replace("/","-") or "en-home")+str(width)+".png")),full_page=True,timeout=15000)
            except Exception as e:
                row["error"]=str(e)[:800]
            row["pageErrors"]=errors;row["requestFailures"]=failed
            report["browser"].append(row)
            page.remove_listener("pageerror",onerror);page.remove_listener("requestfailed",onfailed)
        if width==1440:
            page.goto(base,wait_until="load")
            def downloads():
                page.locator("[data-download]").first.click()
                assert page.locator("#downloadDialog").is_visible()
                page.locator('[data-arch="arm64"]').click()
                assert page.locator("#setupName").inner_text()=="Balmy-Setup-arm64.exe"
                assert "/"+release["tag_name"]+"/Balmy-Setup-arm64.exe" in page.locator("#setupName").locator("xpath=ancestor::a").get_attribute("href")
                page.keyboard.press("Escape")
                page.locator("#downloadDialog").wait_for(state="hidden")
            check("Download modal and ARM64 link",downloads)
            def settings():
                page.locator("#demoPreview").click()
                page.locator('[data-page="settings"]').click(force=True)
                assert page.locator("#settingspage").is_visible()
                page.locator('[data-page="profiles"]').click(force=True)
                assert page.locator("#profilepage").is_visible()
            check("Profiles and settings navigation",settings)
            def shortcut_labels():
                for button in page.locator("#profilelist button.profilekey").all():
                    text=button.inner_text().strip()
                    label=button.get_attribute("aria-label") or ""
                    assert label and (not text or text in label), "Shortcut visible text missing from accessible name"
            check("Profile shortcut accessible labels",shortcut_labels)
            def compare():
                page.locator('[data-view="compare"]').click()
                assert page.locator("#compareview").is_visible()
                page.locator('[data-scene="landscape"]').click()
                assert page.locator('[data-scene="landscape"]').get_attribute("aria-pressed")=="true"
                page.locator('[data-preset="warm"]').click()
                page.wait_for_function("()=>document.querySelector('#original').complete && document.querySelector('#original').naturalWidth>0")
            check("Before/after demo and presets",compare)
            def compare_drag():
                photo=page.locator("#photo")
                page.locator('[data-mode="split"]').click()
                photo.scroll_into_view_if_needed()
                box=photo.bounding_box()
                y=box["y"]+box["height"]*.5
                page.mouse.move(box["x"]+box["width"]*.15,y)
                page.mouse.down()
                try:
                    page.mouse.move(box["x"]+box["width"]*.82,y,steps=12)
                    page.wait_for_function("()=>Number(document.querySelector('#split').value)>=80")
                    result=photo.evaluate("""e=>{
                      const a=e.querySelector('.after-layer'),b=e.querySelector('.after-content'),d=e.querySelector('.divider');
                      return {cut:new DOMMatrixReadOnly(getComputedStyle(a).transform).m41/e.clientWidth,inner:new DOMMatrixReadOnly(getComputedStyle(b).transform).m41,outer:new DOMMatrixReadOnly(getComputedStyle(a).transform).m41,divider:new DOMMatrixReadOnly(getComputedStyle(d).transform).m41,clip:getComputedStyle(a).clipPath,drag:e.classList.contains('split-dragging')};
                    }""")
                    assert .79<result["cut"]<.85 and abs(result["inner"]+result["outer"])<1 and abs(result["divider"]-result["outer"]+1)<1 and result["clip"]=="none" and result["drag"],result
                finally:
                    page.mouse.up()
                assert not photo.evaluate("e=>e.classList.contains('split-dragging')")
                page.locator('[data-mode="before"]').click()
                assert photo.locator(".after-layer").evaluate("e=>getComputedStyle(e).visibility")=="hidden"
                page.locator('[data-mode="after"]').click()
                assert photo.locator(".after-layer").evaluate("e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m41")==0
                page.locator('[data-mode="split"]').click()
                page.locator("#split").focus()
                page.keyboard.press("Home")
                assert page.locator("#split").input_value()=="0"
                page.keyboard.press("End")
                assert page.locator("#split").input_value()=="100"
                assert photo.locator(".after-layer").evaluate("e=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(e).transform).m41-e.clientWidth)<1")
            check("Direct compare drag, aligned image layers and keyboard endpoints",compare_drag)
            def theme_switch():
                page.locator("#theme").click()
                page.locator("#siteTheme").select_option("light")
                assert page.locator("body").evaluate("(e)=>e.classList.contains('light')")
                page.locator("#siteTheme").select_option("dark")
                assert not page.locator("body").evaluate("(e)=>e.classList.contains('light')")
                page.keyboard.press("Escape")
            check("Light and dark theme",theme_switch)
            def language():
                page.locator("#lang").click()
                page.wait_for_url("**/Balmy/ru/")
                assert page.locator("html").get_attribute("lang")=="ru"
            check("Manual language switch",language)
        context.close()
    # Exercise the actual software-rendering path with motion enabled, in both languages.
    adaptive=browser.new_context(viewport={"width":1440,"height":900},reduced_motion="no-preference")
    ap=adaptive.new_page()
    def adaptive_material():
        for path in ("","ru/"):
            ap.goto(base+path,wait_until="load")
            ap.locator('html[data-background-state="poster"]').wait_for(state="attached",timeout=12000)
            assert ap.locator(".bits-background canvas").count()==0
            assert not ap.locator("#original").get_attribute("src")
            assert ap.locator("#demoPreview").is_visible()
            assert ap.locator("#mainrows input").count()==0
            ap.locator("#demoPreview").focus()
            ap.keyboard.press("Enter")
            assert ap.locator("#app").is_visible()
            assert ap.locator("#mainrows input").count()==3
            assert ap.locator("#app [data-page=profiles]").evaluate("(e)=>e===document.activeElement")
            quality=ap.locator("html").get_attribute("data-background-quality")
            if quality=="software":
                assert ap.locator("#app").evaluate("(e)=>getComputedStyle(e).backdropFilter")== "none"
                assert ap.locator("#app").evaluate("(e)=>getComputedStyle(e).animationName")== "none"
            assert not ap.locator("body").evaluate("(e)=>e.classList.contains('no-motion')")
            ap.locator("[data-download]").first.click()
            assert ap.locator("#downloadDialog").is_visible()
            ap.keyboard.press("Escape")
            ap.locator("#downloadDialog").wait_for(state="hidden")
    check("Adaptive material with motion enabled in both languages",adaptive_material)
    def static_poster():
        for width,height,kind in [(1440,900,"wide"),(390,844,"tall")]:
            ap.set_viewport_size({"width":width,"height":height})
            ap.goto(base,wait_until="load")
            ap.locator('html[data-background-state="poster"]').wait_for(state="attached",timeout=12000)
            ap.locator("#theme").click()
            for theme in ("light","dark"):
                ap.locator("#siteTheme").select_option(theme)
                expected=f"poster-{kind}-{theme}.webp"
                assert expected in ap.locator(".bits-background").evaluate("(e)=>getComputedStyle(e,'::before').backgroundImage")
                assert ap.evaluate("""async name=>{const img=new Image();img.src='./assets/'+name;await img.decode();return img.naturalWidth>0}""",expected)
            ap.keyboard.press("Escape")
            ap.locator("#personalDialog").wait_for(state="hidden")
            assert ap.locator(".bits-background canvas").count()==0
        ap.set_viewport_size({"width":1440,"height":900})
    check("Captured static backgrounds on desktop/mobile and in both themes",static_poster)
    def worker_integration():
        # Force only the isolated test instance to run real shaders on SwiftShader.
        # The production capability gate remains untouched.
        ap.goto(base,wait_until="load")
        result=ap.evaluate("""()=>new Promise((resolve,reject)=>{
          const w=new Worker('./assets/render-worker.js');
          const canvases={};
          for(const k of ['ghost','letter']){
            const c=document.createElement('canvas');c.width=c.height=1;c.style.display='none';
            document.body.append(c);canvases[k]=c.transferControlToOffscreen();
          }
          const timer=setTimeout(()=>{w.terminate();reject(Error('worker initialization timed out'))},25000);
          w.onerror=e=>{clearTimeout(timer);w.terminate();reject(Error(e.message))};
          w.onmessage=({data:m})=>{
            if(m.type==='error'){clearTimeout(timer);w.terminate();reject(Error(m.reason))}
            if(m.type==='ready'){clearTimeout(timer);w.terminate();resolve('both real shader frames rendered')}
          };
          const size={clientWidth:320,clientHeight:200};
          w.postMessage({type:'start',canvases,sizes:{ghost:{...size},letter:{...size}},mobile:true,state:{light:false,reduced:true,motionOff:true,hidden:false,dpr:1}},Object.values(canvases));
        })""")
        assert result=="both real shader frames rendered"
    check("Actual worker shader initialization (isolated software GPU integration)",worker_integration)
    adaptive.close()
    # Both canonical language URLs must remain stable even with a Russian browser locale.
    localized=browser.new_context(locale="ru-RU",reduced_motion="reduce")
    lp=localized.new_page()
    def stable_language_urls():
        for path,lang in [("","en"),("ru/","ru")]:
            lp.goto(base+path,wait_until="load")
            assert lp.url==base+path
            assert lp.locator("html").get_attribute("lang")==lang
    check("Canonical URLs independent of browser language",stable_language_urls)
    def verify_file():
        import hashlib
        sample=b"Balmy QA sample (not a release)"
        for path in ("download/","ru/download/"):
            lp.goto(base+path,wait_until="load")
            lp.locator("#verify-file summary").click()
            field=lp.locator("#verify-input")
            field.set_input_files({"name":"qa.zip","mimeType":"application/zip","buffer":sample})
            lp.locator('#verify-result[data-state="mismatch"]').wait_for()
            assert lp.locator("#verify-digest").inner_text()==hashlib.sha256(sample).hexdigest()
            # Simulate the published expected digest without downloading or executing any release.
            lp.locator(".download-card code").first.evaluate("(e,h)=>e.textContent=h",hashlib.sha256(sample).hexdigest())
            field.set_input_files({"name":"qa.zip","mimeType":"application/zip","buffer":sample})
            lp.locator('#verify-result[data-state="match"]').wait_for()
    check("Local SHA-256 verifier in both languages",verify_file)
    localized.close()
    browser.close()
(out/"smoke.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
for kind, rows in report.items():
    for row in rows:
        print(kind, json.dumps(row,ensure_ascii=False))
print("AUDIT: "+json.dumps({"live_ok":sum(x.get("status")==200 for x in report["live_http"]),"live_total":len(report["live_http"]),"downloads_ok":sum(x.get("status")==200 for x in report["downloads"]),"browser_pages":len(report["browser"]),"page_errors":sum(bool(x.get("pageErrors") or x.get("error")) for x in report["browser"]),"overflow_pages":sum(x.get("overflow",0)>1 for x in report["browser"]),"csp_missing":sum(not x.get("csp") for x in report["browser"]),"interactions_pass":sum(x["pass"] for x in report["interactions"]),"interactions_total":len(report["interactions"])}))

# Do not report a green audit if the browser smoke checks actually fail.
bad_pages=[r for r in report["browser"] if r.get("status")!=200 or r.get("error") or r.get("pageErrors") or r.get("requestFailures") or r.get("brokenImages") or r.get("cspViolations") or r.get("overflow",0)>1 or not r.get("csp")]
bad_interactions=[r for r in report["interactions"] if not r["pass"]]
bad_http=[r for r in report["live_http"]+report["downloads"] if r.get("status")!=200]
if bad_pages or bad_interactions or bad_http:
    print("FAILED CHECKS: "+json.dumps({"pages":bad_pages,"interactions":bad_interactions,"http":bad_http},ensure_ascii=False))
    sys.exit(1)
