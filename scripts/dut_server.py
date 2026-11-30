"""Loopback-only Aylina static companion. No CORS, no arbitrary path access."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
from threading import Lock
from urllib.parse import urlsplit
from dut_local import infer, validate_request

ROOT=Path(__file__).resolve().parents[1]
HOST="127.0.0.1:8765"
ORIGIN="http://"+HOST

def public_files():
    raw=(ROOT/"offline-version.js").read_text(encoding="utf-8")
    manifest=json.loads(raw.split("self.AYLINA_OFFLINE=",1)[1].strip().rstrip(";"))
    return {"/"+p:ROOT/p for p,_ in manifest["files"]} | {"/":ROOT/"index.html","/offline-version.js":ROOT/"offline-version.js"}

def create_server(llm, port=8765):
    files=public_files()
    lock=Lock()
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args): pass
        def reply(self,status,data,mime="application/json; charset=utf-8"):
            self.send_response(status)
            self.send_header("Content-Type",mime)
            self.send_header("Content-Length",str(len(data)))
            self.send_header("Cache-Control","no-store")
            self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("X-Frame-Options","DENY")
            self.send_header("Content-Security-Policy","frame-ancestors 'none'")
            self.send_header("Referrer-Policy","no-referrer")
            self.end_headers()
            self.wfile.write(data)
        def fail(self,status): self.reply(status,b'{"error":"selection unavailable"}')
        def valid_host(self): return self.headers.get("Host")==f"127.0.0.1:{self.server.server_port}"
        def do_GET(self):
            if not self.valid_host(): return self.fail(403)
            path=urlsplit(self.path)
            if path.scheme or path.netloc or path.path not in files: return self.fail(404)
            target=files[path.path]
            mime=mimetypes.guess_type(target.name)[0] or "application/octet-stream"
            if target.suffix==".js": mime="text/javascript"
            self.reply(200,target.read_bytes(),mime)
        def do_POST(self):
            if not self.valid_host() or self.path!="/api/dut" or self.headers.get("Origin")!="http://"+self.headers.get("Host","") or self.headers.get("X-Aylina-DUT")!="1" or self.headers.get("Sec-Fetch-Site","same-origin")!="same-origin":
                return self.fail(403)
            if self.headers.get("Content-Type")!="application/json" or self.headers.get("Transfer-Encoding"):
                return self.fail(415)
            try:
                size=int(self.headers.get("Content-Length","0"))
                if not 1<=size<=12000: return self.fail(413)
                self.connection.settimeout(10)
                req=validate_request(json.loads(self.rfile.read(size)))
            except (ValueError,OSError): return self.fail(400)
            if not lock.acquire(False): return self.fail(429)
            try:
                choice,_=infer(llm,req)
                self.reply(200,json.dumps(choice,separators=(",",":")).encode())
            except (ValueError,RuntimeError,KeyError,OSError): self.fail(422)
            finally: lock.release()
    return ThreadingHTTPServer(("127.0.0.1",port),Handler)

def serve(llm):
    with create_server(llm) as server:
        print("Aylina DUT local: "+ORIGIN,flush=True)
        server.serve_forever()
