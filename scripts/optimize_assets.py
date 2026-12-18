"""Build assets/img/*.webp from the original PNGs. Run: python3 scripts/optimize_assets.py (needs Pillow)."""
import json
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/img"
OUT.mkdir(exist_ok=True)

def save(img, name, **opts):
    path = OUT / f"{name}.webp"
    img.save(path, "WEBP", method=6, **opts)
    print(f"{path.relative_to(ROOT)}  {path.stat().st_size // 1024} KB")

# Products keep their original pixels (they are already small); alpha stays crisp
meta = {}
for folder in ("burger", "drinks"):
    for png in sorted((ROOT / "assets" / folder).glob("*.png")):
        img = Image.open(png).convert("RGBA")
        save(img, png.stem, quality=86, alpha_quality=100)
        # The PNGs have different transparent padding. Record where the visible pixels are so the
        # app can size every product by what you can actually see.
        ys, xs = np.where(np.array(img)[..., 3] > 40)
        meta[png.stem] = dict(w=img.width, h=img.height, x0=int(xs.min()), y0=int(ys.min()), x1=int(xs.max()) + 1, y1=int(ys.max()) + 1)
(ROOT / "src/imageMeta.json").write_text(json.dumps(meta, indent=2) + "\n")

# welcome.png also contains a logo and a tagline; the splash only needs the rings.
# Rows 240-600 hold the rings and their shadow, the rest is flat yellow.
rings = Image.open(ROOT / "assets/welcome/welcome.png").convert("RGB").crop((0, 240, 430, 600))
save(rings, "splash-burger", lossless=True)
