"""Local compression-aware HTTP server for a separate, realistic Lighthouse sample.
The original uncompressed audit remains unchanged for historical comparisons.
"""
import argparse
import gzip
import io
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        path = Path(self.translate_path(self.path))
        if path.is_dir() and self.path.split("?",1)[0].endswith("/"):
            path = path / "index.html"
        accepts = self.headers.get("Accept-Encoding", "")
        if (path.is_file() and path.suffix.lower() in {".html",".css",".js",".json",".svg",".xml",".txt"}
                and any(part.strip().split(";")[0] == "gzip" and "q=0" not in part.replace(" ","") for part in accepts.split(","))):
            data = gzip.compress(path.read_bytes(), compresslevel=6, mtime=0)
            self.send_response(200)
            self.send_header("Content-Type", self.guess_type(str(path)))
            self.send_header("Content-Encoding","gzip")
            self.send_header("Vary","Accept-Encoding")
            self.send_header("Content-Length",str(len(data)))
            self.send_header("Last-Modified",self.date_time_string(path.stat().st_mtime))
            self.end_headers()
            return io.BytesIO(data)
        return super().send_head()

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--directory",required=True)
    parser.add_argument("--port",type=int,default=8770)
    args=parser.parse_args()
    os.chdir(args.directory)
    ThreadingHTTPServer(("127.0.0.1",args.port),Handler).serve_forever()
