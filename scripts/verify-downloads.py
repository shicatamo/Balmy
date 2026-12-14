"""Read-only integrity check of public release assets. Never execute or extract binaries."""
import hashlib, json, os, re, stat, struct, subprocess, tempfile, urllib.request, zipfile
from pathlib import Path, PurePosixPath

release=json.loads(Path(os.environ["RELEASE_JSON"]).read_text())
tag=release["tag_name"]
policy=json.loads(Path(__file__).with_name("release-policy.json").read_text())
assert tag==policy["legacyTag"] or release.get("immutable") is True,"New release must be immutable"
scan=os.environ.get("BALMY_CLAMAV_SCAN")=="1"
if scan:
    subprocess.run(["clamscan","--version"],check=True)
expected={"Balmy-Setup-x64.exe":0x8664,"Balmy-Setup-arm64.exe":0xaa64,"Balmy-Portable-x64.zip":0x8664,"Balmy-Portable-arm64.zip":0xaa64}
assert re.fullmatch(r"v?\d+\.\d+\.\d+(?:\.\d+)?",tag)
assert not release["draft"] and not release["prerelease"]
assert len(release["assets"])==4 and {a["name"] for a in release["assets"]}==set(expected)
def pe(stream):
    header=stream.read(64)
    assert len(header)==64 and header[:2]==b"MZ","Missing DOS header"
    offset=struct.unpack_from("<I",header,60)[0]
    assert 64<=offset<=1048576,"Invalid PE offset"
    stream.seek(offset)
    header=stream.read(24)
    assert len(header)==24 and header[:4]==b"PE\0\0","Missing PE header"
    return struct.unpack_from("<H",header,4)[0]
with tempfile.TemporaryDirectory() as tmp:
    for asset in release["assets"]:
        name=asset["name"]
        url="https://github.com/shicatamo/Balmy/releases/download/"+tag+"/"+name
        assert asset["browser_download_url"]==url and asset["state"]=="uploaded"
        assert re.fullmatch(r"sha256:[a-f0-9]{64}",asset["digest"])
        if tag==policy["legacyTag"]: assert asset["digest"][7:]==policy["legacyAssets"][name],"Legacy digest changed: "+name
        assert 0<asset["size"]<=512*1024*1024
        file=Path(tmp)/name
        h=hashlib.sha256()
        size=0
        with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Balmy release integrity audit"}),timeout=90) as response,file.open("wb") as out:
            assert response.url.startswith("https://")
            while chunk:=response.read(1024*1024):
                size+=len(chunk)
                assert size<=asset["size"],"Unexpected asset size"
                h.update(chunk);out.write(chunk)
        assert size==asset["size"] and h.hexdigest()==asset["digest"][7:],"Digest or size mismatch: "+name
        report={"name":name,"size":size,"sha256":h.hexdigest()}
        if name.endswith(".zip"):
            with zipfile.ZipFile(file) as z:
                entries=z.infolist()
                assert len(entries)<20000 and sum(e.file_size for e in entries)<2*1024**3,"Archive limits exceeded"
                seen=set()
                for e in entries:
                    p=PurePosixPath(e.filename.replace("\\","/"))
                    assert not p.is_absolute() and ".." not in p.parts and ":" not in e.filename
                    assert not stat.S_ISLNK(e.external_attr>>16),"Symlink in archive"
                    key=str(p).casefold()
                    assert key not in seen,"Duplicate archive path"
                    seen.add(key)
                assert z.testzip() is None,"Archive CRC failed"
                apps=[e for e in entries if PurePosixPath(e.filename).name.casefold()=="balmy.exe"]
                assert len(apps)==1,"Expected one Balmy.exe"
                with z.open(apps[0]) as stream: machine=pe(stream)
                assert machine==expected[name],"Portable architecture mismatch"
                report["portable_machine"]=hex(machine)
                report["archive_crc"]="pass"
        else:
            with file.open("rb") as stream: report["installer_stub_machine"]=hex(pe(stream))
        if scan:
            # Alert on exceeded scanner limits instead of silently accepting partial scans.
            subprocess.run(["clamscan","--infected","--alert-exceeds-max=yes","--max-filesize=512M","--max-scansize=2048M","--max-files=20000",str(file)],check=True)
            report["clamav"]="no detection"
        print("ASSET VERIFIED "+json.dumps(report),flush=True)
print("All four public assets match GitHub SHA-256 metadata. No binaries executed.")
