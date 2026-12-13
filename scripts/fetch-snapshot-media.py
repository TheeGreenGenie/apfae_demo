"""
Download the artwork and artist photos referenced by the festival-app snapshot, resize them to
web-friendly WebP, and write a manifest. The demo then serves its own copies instead of hotlinking
the production app (plan §4). Re-run after refreshing the snapshot:
    python scripts/fetch-snapshot-media.py
"""
import hashlib, io, json, pathlib, re, urllib.parse, urllib.request
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SNAP = ROOT / "data" / "festival-snapshot"
OUT = ROOT / "public" / "media" / "snapshot"
ORIGIN = "https://theafroplusfest.app"
OUT.mkdir(parents=True, exist_ok=True)

def urls():
    for e in json.loads((SNAP / "afro_events.json").read_text(encoding="utf-8")):
        if e.get("artwork_url"): yield e["artwork_url"], 900
    for a in json.loads((SNAP / "artists.json").read_text(encoding="utf-8")):
        if a.get("image_url") and a.get("published") and not a.get("deleted_at"): yield a["image_url"], 480
    for m in json.loads((SNAP / "moments_public.json").read_text(encoding="utf-8")):
        if m.get("asset_url") and m.get("kind") == "official": yield m["asset_url"], 900

manifest = {}
for path, width in urls():
    url = path if path.startswith("http") else ORIGIN + path
    # Safe, URL-proof file names (source paths can contain encoded slashes like %2F).
    stem = re.sub(r"[^A-Za-z0-9_-]+", "-", pathlib.PurePosixPath(urllib.parse.unquote(path)).stem)[:40].strip("-") or "img"
    name = f"{stem}-{hashlib.sha1(path.encode()).hexdigest()[:8]}.webp"
    dest = OUT / name
    if not dest.exists():
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
            im = Image.open(io.BytesIO(data)).convert("RGB")
            if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
            im.save(dest, "WEBP", quality=80)
        except Exception as ex:  # keep going; the UI falls back to a placeholder
            print("FAILED", url, ex); continue
    with Image.open(dest) as im: manifest[path] = {"src": f"/media/snapshot/{name}", "width": im.width, "height": im.height}

(SNAP / "_media.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
total = sum(p.stat().st_size for p in OUT.glob("*.webp"))
print(f"{len(manifest)} images, {total/1024:.0f} KB total")
