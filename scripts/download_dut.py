"""Explicit first download. Check upstream LFS hash and pin its immutable revision."""
import hashlib
import json
import re
import sys
import urllib.request
from pathlib import Path

REPO="tensorblock/dut-recipe-generator-GGUF"
NAME="dut-recipe-generator-Q4_K_M.gguf"
DEST=Path(sys.argv[1] if len(sys.argv)>1 else ".").resolve()
DEST.mkdir(parents=True,exist_ok=True)
target=DEST/NAME
with urllib.request.urlopen("https://huggingface.co/api/models/"+REPO+"?blobs=true",timeout=30) as r:
    meta=json.load(r)
rev=meta["sha"]
entry=next(s for s in meta["siblings"] if s["rfilename"]==NAME)
digest=entry["lfs"]["sha256"]
size=entry["lfs"]["size"]
if not re.fullmatch(r"[0-9a-f]{40}",rev) or not re.fullmatch(r"[0-9a-f]{64}",digest) or not 100_000_000<=size<=800_000_000:
    raise SystemExit("Unexpected upstream metadata")
temp=target.with_suffix(".part")
if target.exists() or temp.exists(): raise SystemExit("Existing model/partial file: use a new directory")
h=hashlib.sha256()
total=0
try:
    with urllib.request.urlopen("https://huggingface.co/"+REPO+"/resolve/"+rev+"/"+NAME,timeout=60) as r,temp.open("xb") as fp:
        while chunk:=r.read(1024*1024):
            total+=len(chunk)
            if total>size: raise ValueError("Oversized download")
            h.update(chunk);fp.write(chunk)
    if total!=size or h.hexdigest()!=digest: raise ValueError("Upstream checksum mismatch")
    temp.rename(target)
except BaseException:
    temp.unlink(missing_ok=True)
    raise
(DEST/"dut-sha256.txt").write_text(digest+"\n",encoding="ascii")
print(json.dumps({"revision":rev,"sha256":digest,"bytes":size,"path":str(target)}))
