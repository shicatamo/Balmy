"""Daily public project snapshot and lightweight uptime checks; no package downloads."""
import datetime, json, os, re, sys, time, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path
BASE="https://shicatamo.github.io/Balmy/"
ROOT="https://shicatamo.github.io/"
REPO="https://github.com/shicatamo/Balmy"
names={"Balmy-Setup-x64.exe","Balmy-Setup-arm64.exe","Balmy-Portable-x64.zip","Balmy-Portable-arm64.zip"}
repo=json.loads(Path(os.environ["REPO_JSON"]).read_text())
release=json.loads(Path(os.environ["RELEASE_JSON"]).read_text())
releases=json.loads(Path(os.environ["RELEASES_JSON"]).read_text())
runs=json.loads(Path(os.environ["RUNS_JSON"]).read_text())["workflow_runs"]
policy=json.loads(Path(__file__).with_name("release-policy.json").read_text())
report={"timestamp":datetime.datetime.now(datetime.timezone.utc).isoformat(),"repository":{"stars":repo["stargazers_count"],"forks":repo["forks_count"],"watchers":repo["subscribers_count"]},"latest":release["tag_name"],"releases":[],"checks":[],"workflows":[]}
for r in releases:
    if r.get("draft") or r.get("prerelease"):continue
    assets={a["name"]:a["download_count"] for a in r["assets"] if a["name"] in names}
    report["releases"].append({"tag":r["tag_name"],"assets":assets,"downloads":sum(assets.values())})
report["downloads_total"]=sum(r["downloads"] for r in report["releases"])
def check(name,fn):
    try:
        detail=fn()
        report["checks"].append({"name":name,"ok":True,"detail":detail})
    except Exception as e:
        report["checks"].append({"name":name,"ok":False,"error":str(e)[:300]})
def get(url):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Balmy availability monitor","Cache-Control":"no-cache"}),timeout=15) as r:
                assert r.status==200 and r.url.startswith("https://")
                data=r.read(2*1024*1024+1)
                assert len(data)<=2*1024*1024
                return data
        except Exception:
            if attempt==2:raise
            time.sleep(3)
def manifest():
    m=json.loads(get(BASE+"assets/release.json"))
    assert m["tag"]==release["tag_name"],"Live release differs from latest stable release"
    assert len(release["assets"])==4 and set(m["assets"])==names
    assert release["tag_name"]==policy["legacyTag"] or release.get("immutable") is True
    for a in release["assets"]:
        n=a["name"];v=m["assets"][n]
        assert a["state"]=="uploaded" and a["digest"]=="sha256:"+v["hash"] and a["size"]==v["bytes"]
        assert v["url"]==a["browser_download_url"]==REPO+"/releases/download/"+m["tag"]+"/"+n
        if m["tag"]==policy["legacyTag"]:assert v["hash"]==policy["legacyAssets"][n]
    return "Four published asset metadata records match the live site (binaries not downloaded)"
def sitemap():
    ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
    urls=[e.text for e in ET.fromstring(get(BASE+"sitemap.xml")).findall("s:url/s:loc",ns)]
    expected={BASE+p for p in ("","ru/","download/","ru/download/","features/","ru/features/","guides/","ru/guides/","faq/","ru/faq/","privacy-en.html","privacy-ru.html")}
    assert len(urls)==12 and set(urls)==expected
    return "12 canonical URLs"
def robots():
    s=get(ROOT+"robots.txt").decode()
    assert "Sitemap: "+BASE+"sitemap.xml" in s
    return "Domain root advertises Balmy sitemap"
def page(path):
    data=get(BASE+path).decode("utf-8")
    assert "<title>" in data and "Balmy" in data
    assert "Content-Security-Policy" in data
    return "HTTP 200, HTML and CSP present"
for p in ("","ru/","download/","ru/download/","features/","ru/features/","guides/","ru/guides/","faq/","ru/faq/","privacy-en.html","privacy-ru.html"):
    check("Page "+(p or "EN home"),lambda p=p:page(p))
check("Sitemap",sitemap)
check("Root robots.txt",robots)
check("Release metadata",manifest)
for name in ("Balmy website — release sync","Balmy technical audit","Balmy release integrity","Balmy release malware scan","Balmy Windows security check"):
    completed=next((x for x in runs if x["name"]==name and x["head_branch"]=="main" and x["status"]=="completed" and x["conclusion"] not in ("skipped","cancelled")),None)
    report["workflows"].append({"name":name,"conclusion":completed["conclusion"] if completed else "not found","url":completed["html_url"] if completed else None})
out=Path("monitor-results");out.mkdir(exist_ok=True)
(out/"snapshot.json").write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\n")
print("BALMY SNAPSHOT "+json.dumps(report,ensure_ascii=False),flush=True)
lines=["# Balmy monitoring snapshot",f"UTC: {report['timestamp']}",f"Latest: {report['latest']} · Stars: {report['repository']['stars']} · Forks: {report['repository']['forks']}",f"Raw release downloads: {report['downloads_total']} (includes CI and testing; not unique users)", "", "| Version | Package | Raw downloads |","|---|---|---:|"]
for r in report["releases"]:
    for n,count in sorted(r["assets"].items()):lines.append(f"| {r['tag']} | {n} | {count} |")
lines+=["","| Check | Result |","|---|---|"]
for c in report["checks"]:lines.append("| "+c["name"]+" | "+("PASS" if c["ok"] else "FAIL")+" |")
lines+=["","## Latest completed main workflows"]
for w in report["workflows"]:lines.append("- "+w["name"]+": "+w["conclusion"]+(" — "+w["url"] if w["url"] else ""))
lines+=["","No package files downloaded by this monitor. Website visitors, installation counts and unique users are not measured."]
Path(os.environ["GITHUB_STEP_SUMMARY"]).write_text("\n".join(lines)+"\n")
if not all(c["ok"] for c in report["checks"]) or any(w["conclusion"] not in ("success","not found") for w in report["workflows"]):sys.exit(1)
