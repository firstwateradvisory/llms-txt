"""Crop covers to 1200x630 JPGs for social previews. fy = vertical focus (0 top, 1 bottom)."""
import io, json, urllib.request
from PIL import Image
import pillow_avif  # noqa: F401  (AVIF support)

W, H = 1200, 630
for item in json.load(open("social/spec.json")):
    src = item["src"]
    data = urllib.request.urlopen(urllib.request.Request(src, headers={"User-Agent": "Mozilla/5.0"})).read() if src.startswith("http") else open(src, "rb").read()
    im = Image.open(io.BytesIO(data)).convert("RGB")
    iw, ih = im.size
    if iw / ih > W / H:
        sw, sh = ih * W / H, ih
        box = ((iw - sw) / 2, 0, (iw + sw) / 2, ih)
    else:
        sw, sh = iw, iw * H / W
        top = min(max(0, item["fy"] * ih - sh / 2), ih - sh)
        box = (0, top, iw, top + sh)
    im.crop(tuple(round(v) for v in box)).resize((W, H), Image.LANCZOS).save(f"social/{item['slug']}.jpg", quality=88, optimize=True, progressive=True)
    print(item["slug"], iw, ih)
