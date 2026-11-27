import json, os, glob
os.makedirs("dist", exist_ok=True)
d = json.load(open("data.json", encoding="utf-8"))
t = open("src/index.tpl.html", encoding="utf-8").read()
t = t.replace("%%CSS%%", open("src/style.css", encoding="utf-8").read())
t = t.replace("%%DATA%%", json.dumps(d, ensure_ascii=False, separators=(",", ":")))
js = "\n".join(open(f, encoding="utf-8").read() for f in sorted(glob.glob("src/js/*.js")))
t = t.replace("%%JS%%", js)
# barlıq suwretler index.html ishine (WebP data URI)
import base64, io
from PIL import Image
SKIP = {"ornaments/corner.png", "ornaments/lattice.png"}
assets = {}
for f in sorted(glob.glob("dist/assets/**/*.*", recursive=True)):
    k = f.replace("dist/assets/", "").replace(os.sep, "/")
    if k in SKIP: continue
    im = Image.open(f); buf = io.BytesIO()
    if k.startswith("backgrounds/"): im.convert("RGB").save(buf, "WEBP", quality=80, method=6)
    elif im.mode == "RGBA": im.save(buf, "WEBP", quality=88, method=6)
    else: im.convert("RGB").save(buf, "WEBP", quality=84, method=6)
    assets[k] = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()
t = t.replace("%%ASSETS%%", json.dumps(assets, separators=(",", ":")))
t = t.replace("%%SPBG%%", assets["splash/splash.webp"])
print("assets inline:", len(assets), sum(len(v) for v in assets.values()) // 1024, "KB")
open("dist/index.html", "w", encoding="utf-8").write(t)
print("index.html", len(t.encode()))
