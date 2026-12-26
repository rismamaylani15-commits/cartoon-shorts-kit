#!/usr/bin/env python3
"""The light of real places for the toon look: Poly Haven HDRIs (CC0) -> public/hdri/<name>.jpg (512x256, what gold, china and glass mirror) + index.json (the light from every side
as 9 spherical harmonics, average 1, and where the brightest light stands).   npm run hdri [name ...]   needs numpy and pillow; downloads go to out/hdri"""
import json, math, os, sys, urllib.request
import numpy as np
from PIL import Image

NAMES = ["ballroom", "castle_zavelstein_cellar", "fireplace", "kloofendal_43d_clear_puresky", "dikhololo_night", "belfast_sunset_puresky", "small_empty_room_1"]
URL, W, H = "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/%s_1k.hdr", 512, 256
LUM = np.array([0.2126, 0.7152, 0.0722])

def read(path):
    """Radiance RGBE, run-length coded, to linear floats, row 0 = straight up"""
    d = open(path, "rb").read(); i = d.index(b"\n\n") + 2; j = d.index(b"\n", i); h, w = [int(v) for v in d[i:j].split()[1::2]]; p = j + 1; out = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        assert d[p] == 2 and d[p + 1] == 2, "not a new style Radiance file"; p += 4
        for c in range(4):
            x = 0
            while x < w:
                n = d[p]; p += 1
                if n > 128: out[y, x:x + n - 128, c] = d[p]; p += 1; x += n - 128
                else: out[y, x:x + n, c] = np.frombuffer(d, np.uint8, n, p); p += n; x += n
    return out[..., :3] * np.ldexp(1.0, out[..., 3:].astype(int) - 136) * (out[..., 3:] > 0)

def basis(n):
    x, y, z = n[..., 0], n[..., 1], n[..., 2]
    return np.stack([0 * x + 0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x, 1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y)], -1)

def bake(name):
    src = f"out/hdri/{name}.hdr"; os.makedirs("out/hdri", exist_ok=True); os.makedirs("public/hdri", exist_ok=True)
    if not os.path.exists(src): urllib.request.urlretrieve(URL % name, src)
    a = read(src); h, w, _ = a.shape; k = h // H; a = a[:H * k, :W * k].reshape(H, k, W, k, 3).mean((1, 3))
    th, ph = np.meshgrid((np.arange(H) + 0.5) / H * math.pi, ((np.arange(W) + 0.5) / W - 0.5) * 2 * math.pi, indexing="ij")
    n = np.stack([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)], -1); area = np.sin(th) * (math.pi / H) * (2 * math.pi / W); lum = a @ LUM; mean = (lum * area).sum() / (4 * math.pi)
    hot = (lum >= np.quantile(lum, 0.997)) & (n[..., 1] > -0.1); key = (n * (lum * area * hot)[..., None]).sum((0, 1)); key /= np.linalg.norm(key)
    # the look's own sun lights things directly: here the sky and the walls, so one lamp may not count for more than 10 averages
    soft = a * np.minimum(1, 10 * mean / np.maximum(lum, 1e-9))[..., None]; sh = np.einsum("ijc,ijk,ij->kc", soft, basis(n), area) * np.array([1] + [2 / 3] * 3 + [1 / 4] * 5)[:, None]; sh /= (sh[0] * 0.282095) @ LUM
    tint = sh[0] * 0.282095; sh /= tint ** 0.65   # the paint has its own warm or cold light already: a third of the tint stays
    v = a / ((soft @ LUM) * area).sum() * 4 * math.pi * 0.6 / tint ** 0.35; Image.fromarray((255 * np.clip(v / (1 + v) * 1.25, 0, 1) ** (1 / 2.2)).round().astype(np.uint8)).save(f"public/hdri/{name}.jpg", quality=88)
    return {"sh": [[round(float(q), 4) for q in r] for r in sh], "key": [round(float(q), 4) for q in key]}

if __name__ == "__main__":
    path = "public/hdri/index.json"; index = json.load(open(path)) if os.path.exists(path) else {}
    for name in sys.argv[1:] or NAMES: index[name] = bake(name); print(name, "key", index[name]["key"], "average", [round(q * 0.282095, 2) for q in index[name]["sh"][0]])
    json.dump(index, open(path, "w"), separators=(",", ":"))
