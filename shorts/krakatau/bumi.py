"""The skin of the globe, painted from the free outline of the land (Natural Earth, public domain, through npm world-atlas 2.0.2, ISC).
   python shorts/krakatau/bumi.py land-110m.json   -> public/krakatau/bumi.webp: rgb = the colour of the land, alpha = land (1) or sea (0)"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter

W, H, Q = 2048, 1024, 2
T = json.load(open(sys.argv[1])); s, t = T["transform"]["scale"], T["transform"]["translate"]
arcs = []
for a in T["arcs"]:
    x = y = 0; p = []
    for dx, dy in a: x += dx; y += dy; p.append((x * s[0] + t[0], y * s[1] + t[1]))
    arcs.append(p)
im = Image.new("L", (W * Q, H * Q)); d = ImageDraw.Draw(im)
for g in T["objects"]["land"]["geometries"]:
    for poly in (g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]):
        for k, ring in enumerate(poly):
            pts = []
            for i in ring: pts += (arcs[i] if i >= 0 else arcs[~i][::-1])[1 if pts else 0:]
            if min(la for _, la in pts) > -60:  # a coast that crosses the date line goes on past 180 degrees
                for i in range(1, len(pts)):
                    pts[i] = (pts[i][0] - 360 * round((pts[i][0] - pts[i - 1][0]) / 360), pts[i][1])
            for off in (-360, 0, 360):
                d.polygon([((lo + off + 180) / 360 * W * Q, (90 - la) / 180 * H * Q) for lo, la in pts], fill=0 if k else 255)
land = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(float) / 255
rng = np.random.default_rng(4); n = sum(gaussian_filter(rng.standard_normal((H, W)), sg, mode=("nearest", "wrap")) * sg for sg in (3, 9, 26)); n /= np.abs(n).max()
la = 90 - (np.arange(H)[:, None] + 0.5) / H * 180; lo = (np.arange(W)[None] + 0.5) / W * 360 - 180
blob = lambda a, b, ra, rb: np.exp(-(((la - a) / ra) ** 2 + ((lo - b) / rb) ** 2))
dry = np.clip(1.5 * blob(23, 8, 8, 24) + 1.3 * blob(24, 45, 9, 12) + 1.3 * blob(-25, 131, 8, 13) + 0.9 * blob(41, 80, 8, 30) + 0.9 * blob(-23, 20, 7, 8) + 0.7 * blob(33, -110, 7, 9) + 0.5 * n - 0.15, 0, 1)
cold = np.clip((np.abs(la + 0 * lo) - 58 + 14 * n) / 12, 0, 1); cold = np.maximum(cold, np.clip(blob(72, -40, 12, 22) * 2 - 0.5, 0, 1)); cold = np.where(la < -60, 1, cold)
mix = lambda a, b, k: a + (b - a) * k[..., None]
c = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
col = mix(np.broadcast_to(c("#4fa64a"), (H, W, 3)), c("#8cc25a"), np.clip(0.5 + 1.6 * n, 0, 1)); col = mix(col, c("#eec27a"), np.clip(dry * 1.6 - 0.2, 0, 1)); col = mix(col, c("#f4f6f8"), cold)
a = np.where(la < -84, 1.0, land)[..., None] * 255
Image.fromarray(np.concatenate([col, np.broadcast_to(a, (H, W, 1))], 2).clip(0, 255).astype("uint8"), "RGBA").save("public/krakatau/bumi.webp", quality=88, method=6, exact=True)
