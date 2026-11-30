"""Builds the optimised images the Vortex design uses, from the originals in public/assets.

Run: python3 scripts/make_vortex_images.py
Writes public/assets/vortex/** and prints the accent colour picked for each project.
"""
import json, os, glob, yaml
from PIL import Image, ImageOps, ImageStat
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
OUT = os.path.join(PUB, "assets", "vortex")
os.makedirs(OUT, exist_ok=True)
def save(im, name, q=80):
    p = os.path.join(OUT, name); im.save(p, "WEBP", quality=q, method=6); return "/assets/vortex/" + name
def accent(im):
    small = im.convert("RGB").resize((64, 64))
    px = [p for p in small.getdata() if max(p) - min(p) > 40 and sum(p) > 120]
    if not px: px = list(small.getdata())
    r = sum(p[0] for p in px) // len(px); g = sum(p[1] for p in px) // len(px); b = sum(p[2] for p in px) // len(px)
    return "#%02X%02X%02X" % (r, g, b)
result = {}
for md in sorted(glob.glob(os.path.join(ROOT, "src/content/case-studies/*.md"))):
    slug = os.path.basename(md)[:-3]
    fm = yaml.safe_load(open(md).read().split("---")[1])
    shots = fm.get("screenshots", [])[:3]
    app = fm.get("mediaLayout") == "mobile"
    entry = {"images": [], "accent": None}
    for i, s in enumerate(shots):
        src = Image.open(os.path.join(PUB, s["src"].lstrip("/"))).convert("RGB")
        if i == 0: entry["accent"] = accent(src)
        if app:
            im = ImageOps.fit(src, (720, 1560), Image.LANCZOS, centering=(0.5, 0.0))
            entry["images"].append({"src": save(im, f"{slug}-{i + 1}-720.webp", 82), "w": 720, "h": 1560})
        else:
            big = ImageOps.fit(src, (1600, 1000), Image.LANCZOS, centering=(0.5, 0.0))
            sm = big.resize((800, 500), Image.LANCZOS)
            entry["images"].append({"src": save(big, f"{slug}-{i + 1}-1600.webp", 80), "srcSmall": save(sm, f"{slug}-{i + 1}-800.webp", 78), "w": 1600, "h": 1000})
    result[slug] = entry
json.dump(result, open(os.path.join(ROOT, "src/vortex/images.json"), "w"), indent=1)
print({k: v["accent"] for k, v in result.items()})
print(sum(os.path.getsize(p) for p in glob.glob(OUT + "/*.webp")) // 1024, "KB total")
