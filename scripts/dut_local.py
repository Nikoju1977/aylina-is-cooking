"""DUT companion. No remote inference, no medical claims, no raw recipe export."""
import argparse
import hashlib
import json
import math
import re
import sys
import unicodedata
from pathlib import Path

MODEL_NAME = "dut-recipe-generator-Q4_K_M.gguf"
BASIC = {"water", "rapeseed oil"}
NAMES = frozenset(("green lentils", "red lentils", "chickpeas", "white beans", "kidney beans",
    "quinoa", "tomato", "onion", "parsley", "tofu", "chicken breast", "salmon",
    "hard boiled egg", "carrot", "broccoli", "pumpkin", "zucchini", "lemon",
    "rapeseed oil", "water", "coconut milk"))

def validate_request(req):
    if not isinstance(req, dict) or set(req) != {"ingredients", "candidates"}:
        raise ValueError("Invalid request")
    names, candidates = req["ingredients"], req["candidates"]
    if not isinstance(names, list) or not 1 <= len(names) <= 8 or any(type(n) is not str or n not in NAMES or n in BASIC for n in names) or len(set(names)) != len(names):
        raise ValueError("Invalid ingredients")
    if not isinstance(candidates, list) or not 1 <= len(candidates) <= 12:
        raise ValueError("Invalid candidates")
    ids, available = set(), set()
    for c in candidates:
        if not isinstance(c, dict) or set(c) != {"recipe", "slots"}:
            raise ValueError("Invalid candidate")
        rid, slots = c["recipe"], c["slots"]
        if not isinstance(rid, str) or not re.fullmatch(r"[a-z0-9-]{1,60}", rid) or rid in ids:
            raise ValueError("Invalid recipe id")
        ids.add(rid)
        if not isinstance(slots, list) or not 1 <= len(slots) <= 8:
            raise ValueError("Invalid slots")
        for slot in slots:
            if not isinstance(slot, list) or not 1 <= len(slot) <= 4 or any(n is not None and (type(n) is not str or n not in NAMES) for n in slot):
                raise ValueError("Invalid option")
            available.update(n for n in slot if n is not None)
    if not set(names) <= available:
        raise ValueError("Ingredient not available")
    return req

def norm(s):
    return " ".join(re.sub(r"[^a-z0-9 ]", " ", unicodedata.normalize("NFKD", s).lower()).split())

ALIASES = {"green lentils": ("green lentils", "lentils"), "red lentils": ("red lentils", "lentils"),
    "chickpeas": ("chickpeas", "chick peas", "garbanzo beans"),
    "kidney beans": ("kidney beans", "red kidney beans"),
    "tomato": ("tomato", "tomatoes"), "onion": ("onion", "onions"),
    "carrot": ("carrot", "carrots"), "zucchini": ("zucchini", "courgette", "courgettes"),
    "chicken breast": ("chicken breast", "chicken breasts", "chicken breast fillets"),
    "hard boiled egg": ("hard boiled egg", "hard boiled eggs", "boiled eggs"),
    "lemon": ("lemon", "lemons"), "rapeseed oil": ("rapeseed oil", "canola oil")}

def parse_generated(text, expected_prompt):
    if not isinstance(text, str) or len(text) > 16000:
        raise ValueError("Model output too large")
    obj = json.loads(text)
    if not isinstance(obj, dict) or obj.get("prompt") != expected_prompt:
        raise ValueError("Model prompt mismatch")
    rows = obj.get("ingredients")
    if not isinstance(rows, list) or not 1 <= len(rows) <= 40 or any(not isinstance(s, str) or not 1 <= len(s) <= 300 for s in rows):
        raise ValueError("No complete model ingredient list")
    return rows

def select_candidate(req, rows):
    validate_request(req)
    hay = [" " + norm(s) + " " for s in rows]
    recognized = {n for n in NAMES if any(" " + alias + " " in s for s in hay for alias in ALIASES.get(n, (n,)))}
    evidence = recognized.intersection(req["ingredients"]) - BASIC
    if not evidence:
        raise ValueError("No model-supported match")
    ranked = []
    for c in req["candidates"]:
        options = [next((i for i,n in enumerate(s) if n in recognized), 0) for s in c["slots"]]
        actual = {s[i] for s,i in zip(c["slots"], options)} - BASIC - {None}
        matched = actual & recognized
        if not matched & evidence:
            continue
        score = len(matched) / len(actual | (recognized - BASIC))
        ranked.append((score, len(actual & evidence), c["recipe"], options))
    if not ranked:
        raise ValueError("No allowed candidate")
    _, _, recipe, options = sorted(ranked,key=lambda x:(-x[0],-x[1],x[2]))[0]
    return {"recipe":recipe,"options":options}

def load_model(path, expected_sha):
    path = Path(path)
    if path.name != MODEL_NAME or not 100_000_000 <= path.stat().st_size <= 800_000_000:
        raise ValueError("Unexpected local model file")
    with path.open("rb") as fp:
        if fp.read(4) != b"GGUF":
            raise ValueError("Not a GGUF file")
        fp.seek(0)
        sha = hashlib.file_digest(fp, "sha256").hexdigest()
    if not re.fullmatch(r"[a-f0-9]{64}",expected_sha) or sha != expected_sha:
        raise ValueError("Model checksum mismatch")
    from llama_cpp import Llama
    return Llama(model_path=str(path),n_ctx=1536,n_threads=2,n_gpu_layers=0,verbose=False,seed=42)

def infer(llm, req):
    validate_request(req)
    prompt = '{"prompt": ' + json.dumps(req["ingredients"],ensure_ascii=True)
    # The published BLOOM fine-tune expects a partial JSON object, not chat instructions.
    result = llm(prompt,max_tokens=650,temperature=0.2,top_p=0.9,echo=True)
    usage = result.get("usage", {})
    if not isinstance(usage.get("completion_tokens"),int) or usage["completion_tokens"] <= 0:
        raise ValueError("No model inference")
    rows = parse_generated(result["choices"][0]["text"].strip(),req["ingredients"])
    return select_candidate(req,rows),usage["completion_tokens"]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model",required=True)
    parser.add_argument("--sha256",required=True)
    mode=parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--request",type=Path)
    mode.add_argument("--serve",action="store_true")
    args=parser.parse_args()
    try:
        llm=load_model(args.model,args.sha256)
        if args.serve:
            from dut_server import serve
            serve(llm)
        else:
            if args.request.stat().st_size>12000: raise ValueError("Request too large")
            req=json.loads(args.request.read_text(encoding="utf-8"))
            selected,tokens=infer(llm,req)
            print(json.dumps(selected,separators=(",",":")))
            print("DUT_REAL_INFERENCE tokens="+str(tokens),file=sys.stderr)
    except (ValueError, KeyError, OSError, RuntimeError) as exc:
        print("DUT: no selection ("+type(exc).__name__+")",file=sys.stderr)
        raise SystemExit(2)
if __name__=="__main__":
    main()
