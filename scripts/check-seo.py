"""Validate the static public search surface before deploying."""
import json, sys, xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
root=Path(sys.argv[1])
base="https://shicatamo.github.io/Balmy/"
pairs=[("", "ru/"), *[(p+"/","ru/"+p+"/") for p in ("download","features","guides","faq")], ("privacy-en.html","privacy-ru.html")]
expected={base+p:{"en":base+en,"ru":base+ru,"x-default":base+en} for en,ru in pairs for p in (en,ru)}
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang="";self.meta={};self.canon=[];self.alt={};self.title="";self.h1=0;self.in_title=False;self.schemas=[];self.in_schema=False;self.schema=""
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="html":self.lang=a.get("lang","")
        if tag=="meta":
            key=a.get("name") or a.get("property")
            if key:self.meta[key]=a.get("content","")
        if tag=="link":
            if a.get("rel")=="canonical":self.canon.append(a.get("href"))
            if a.get("rel")=="alternate" and a.get("hreflang"):
                assert a["hreflang"] not in self.alt
                self.alt[a["hreflang"]]=a.get("href")
        if tag=="h1":self.h1+=1
        if tag=="title":self.in_title=True
        if tag=="script" and a.get("type")=="application/ld+json":self.in_schema=True;self.schema=""
    def handle_data(self,data):
        if self.in_title:self.title+=data
        if self.in_schema:self.schema+=data
    def handle_endtag(self,tag):
        if tag=="title":self.in_title=False
        if tag=="script" and self.in_schema:self.schemas.append(json.loads(self.schema));self.in_schema=False
ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9","x":"http://www.w3.org/1999/xhtml"}
sitemap=ET.parse(root/"sitemap.xml")
entries=sitemap.findall("s:url",ns)
assert len(entries)==len(expected),"Sitemap count mismatch"
seen=set()
for entry in entries:
    url=entry.findtext("s:loc",namespaces=ns)
    assert url in expected and url not in seen
    seen.add(url)
    assert {x.attrib["hreflang"]:x.attrib["href"] for x in entry.findall("x:link",ns)}==expected[url],url+" sitemap hreflang mismatch"
titles=set();descriptions=set()
for url,alternate in expected.items():
    p=url.removeprefix(base)
    html=root/(p+"index.html" if not p or p.endswith("/") else p)
    page=Page();page.feed(html.read_text(encoding="utf-8"))
    lang="en" if url==alternate["en"] else "ru"
    assert page.lang==lang and page.canon==[url] and page.alt==alternate,url+" canonical or hreflang mismatch"
    assert page.h1==1 and page.title.strip(),url+" missing unique H1/title"
    desc=page.meta.get("description","").strip()
    assert desc and desc not in descriptions and page.title not in titles,url+" duplicate or missing metadata"
    descriptions.add(desc);titles.add(page.title)
    assert "noindex" not in page.meta.get("robots","").lower(),url+" noindex"
    if not p.startswith("privacy-"):
        assert page.meta.get("og:url")==url,url+" Open Graph URL"
        assert page.meta.get("og:title") and page.meta.get("og:description")
        image=page.meta.get("og:image","")
        assert image.startswith(base) and (root/image.removeprefix(base)).is_file(),url+" missing social image"
    if p in ("","ru/","download/","ru/download/"):
        software=[s for s in page.schemas if s.get("@type")=="SoftwareApplication"]
        assert len(software)==1 and software[0].get("name")=="Balmy"
        s=software[0]
        assert s.get("inLanguage")==lang and s.get("softwareVersion") and s.get("offers",{}).get("price")=="0"
        assert s.get("downloadUrl","").startswith("https://github.com/shicatamo/Balmy/releases/")
        assert s.get("operatingSystem") and s.get("description")
    print("SEO OK "+url)
assert "Sitemap: "+base+"sitemap.xml" in (root/"robots.txt").read_text()
print("SEO PASS: 12 canonical pages, reciprocal hreflang, metadata, sitemap and application schema.")
