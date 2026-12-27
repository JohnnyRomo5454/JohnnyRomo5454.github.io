"""From the renders to the pictures of the page."""
import json, pathlib, subprocess, sys
import numpy as np
import cv2
from PIL import Image
HOME = pathlib.Path(__file__).resolve().parents[1]; R = HOME / "r3d/out"; D = HOME / "v5/3d"; D.mkdir(exist_ok=True); (D / "phone").mkdir(exist_ok=True)
def save(im, path, quality=84): im.save(path, "WEBP", quality=quality, alpha_quality=90, method=6)
def shadows(im, side=.055):
    """The shadows are of the night of the page, and not black. They end before the edge of the picture."""
    q = np.asarray(im).astype(np.float32); h, w = q.shape[:2]; rgb = np.maximum(q[..., :3], np.array([4, 12, 74], np.float32))
    near = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / (n * side), 0, 1); soft = lambda t: t * t * (3 - 2 * t)
    a = np.clip(q[..., 3] - 5, 0, 255) * soft(np.minimum(near(w)[None, :], near(h)[:, None] if False else np.ones((h, 1), np.float32)))
    bottom = np.clip((h - 1 - np.arange(h)) / (h * .05), 0, 1); a *= soft(bottom)[:, None]
    return Image.fromarray(np.dstack([rgb, a * .92]).astype(np.uint8), "RGBA")
def machine(kind):
    folder = R / kind
    if not (folder / "info.json").exists(): return
    raw = folder / "raw.json"
    if not raw.exists(): raw.write_text((folder / "info.json").read_text())
    info = json.loads(raw.read_text()); base = folder / "base.png"
    if not base.exists(): return
    W, H = Image.open(base).size
    for n, (x0, y0, x1, y1) in info["tiles"].items():
        # The exact pixels that the renderer kept.
        a, b, c, d = int(x0 / 100 * W), int((1 - y1 / 100) * H), int(x1 / 100 * W), int((1 - y0 / 100) * H)
        info["tiles"][n] = [100 * a / W, 100 * (1 - d / H), 100 * c / W, 100 * (1 - b / H)]
    (folder / "info.json").write_text(json.dumps(info))
    for f in folder.glob("*.png"):
        im = Image.open(f).convert("RGBA")
        if f.stem == "base": im = shadows(im)
        save(im, D / f"{kind}-{f.stem}.webp", 74 if f.stem == "base" else 86)
def bars():
    for n, to in (("rest", "bar"), ("lit", "bar-lit")):
        f = R / "bars" / f"{n}.png"
        if f.exists(): im = Image.open(f).convert("RGBA"); im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()); save(im, D / f"{to}.webp", 90)
def steps(im):
    """The steps as they are, and around them only their shadows, which end little by little."""
    whole = np.asarray(im).astype(np.float32); soft = np.asarray(shadows(im, .034)).astype(np.float32); solid = np.clip((whole[..., 3:] - 200) / 50, 0, 1)
    return Image.fromarray((whole * solid + soft * (1 - solid)).astype(np.uint8), "RGBA")
def stairs():
    f = R / "stairs/stairs.png"
    if f.exists(): save(steps(Image.open(f).convert("RGBA")), D / "stairs.webp", 82)
def phone():
    for b in sorted((R / "phone").glob("*b.png")):
        m = b.with_name(b.name.replace("b.png", "m.png"))
        if not m.exists(): continue
        rgba = np.asarray(Image.open(b).convert("RGBA")).astype(np.float32) / 255; mask = np.asarray(Image.open(m).convert("RGBA")).astype(np.float32)[..., 3] / 255
        rgb, a = rgba[..., :3], rgba[..., 3]
        # Loose white dots of the bevel, where the ray count was not enough.
        for c in range(3):
            plane = (rgb[..., c] * 255).astype(np.uint8); calm = cv2.medianBlur(plane, 3); loose = plane.astype(int) - calm > 34
            rgb[..., c] = np.where(loose, calm, plane) / 255
        # The light on the glass is of the page (.glass::after): here a lamp leaves its outline over the screen.
        al = a * (1 - mask); q = np.dstack([np.clip(rgb, 0, 1), al]); q[al < .008] = 0
        Image.fromarray((q * 255 + .5).astype(np.uint8), "RGBA").save(D / "phone" / (b.name[:3] + ".webp"), "WEBP", quality=80, alpha_quality=72, method=6)
def icons():
    (D / "icons").mkdir(exist_ok=True)
    for f in (R / "icons").glob("*.png"): save(Image.open(f).convert("RGBA"), D / "icons" / (f.stem + ".webp"), 84)
for k in sys.argv[1:] or ("wide", "tall", "bars", "stairs", "phone", "icons"):
    machine(k) if k in ("wide", "tall") else globals()[k]()
print(sum(f.stat().st_size for f in D.rglob("*.webp")) // 1024, "KB", len(list(D.rglob("*.webp"))))
