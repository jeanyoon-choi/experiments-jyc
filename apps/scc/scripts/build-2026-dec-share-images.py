"""Share (Open Graph) images for the December 2026 shortlist, 1200 x 630.

Each work: its guide screenshot at full height, centred on black.
The guide: every screenshot in guide order, two rows of six, cropped to fill.
Run from apps/scc after a guide screenshot changes:
    python3 scripts/build-2026-dec-share-images.py
"""
import re
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
images = root / "public/images/2026-dec"
out = images / "share"
out.mkdir(exist_ok=True)
W, H = 1200, 630

slugs = sorted(re.findall(r'\{ slug: "([^"]+)"', (root / "components/2026-dec/works.ts").read_text()))
screens = {slug: Image.open(images / f"{slug}.webp").convert("RGB") for slug in slugs}

for slug, screen in screens.items():
    sheet = Image.new("RGB", (W, H), (0, 0, 0))
    width = round(screen.width * H / screen.height)
    sheet.paste(screen.resize((width, H), Image.LANCZOS), ((W - width) // 2, 0))
    sheet.save(out / f"{slug}.jpg", quality=86, optimize=True)

columns = (len(slugs) + 1) // 2
cell_w, cell_h = W // columns, H // 2
guide = Image.new("RGB", (W, H), (0, 0, 0))
for index, slug in enumerate(slugs):
    screen = screens[slug]
    height = round(screen.height * cell_w / screen.width)
    scaled = screen.resize((cell_w, height), Image.LANCZOS)
    top = (height - cell_h) // 2
    guide.paste(scaled.crop((0, top, cell_w, top + cell_h)), ((index % columns) * cell_w, (index // columns) * cell_h))
guide.save(out / "guide.jpg", quality=86, optimize=True)
print(f"{len(slugs)} works + guide -> {out}")
