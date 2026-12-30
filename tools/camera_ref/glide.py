"""Does the camera of a video glide like the user's second reference ("Why his wall failed so hard", kit/toon/glide.ts)? Points tracked from picture to picture, px per frame at 1920 tall and 30 pictures a second.
    python tools/camera_ref/glide.py video.mp4 [seconds of the whips, which are left out ...]   ->  how fast the picture moves (without the curtains of leaves or the whips), its moves a minute, and PASS or FAIL.
Needs opencv-python-headless and numpy."""
import sys, numpy as np
from multiprocessing import Pool
import flow
REF = {"mean": (9, 19), "median": (6, 12), "p75": (11, 23), "p90": (20, 42), "p97": (36, 80), "moves a minute": (25, 48)}   # measured: 13.9, 8.8, 16.2, 29.9, 53.3, 35
def smooth(v): return np.convolve(v, np.ones(3) / 3, "same")
if __name__ == "__main__":
    import cv2
    n = int(cv2.VideoCapture(flow.V).get(cv2.CAP_PROP_FRAME_COUNT)) // flow.STEP; c = np.linspace(0, n - 1, 9).astype(int)
    with Pool(4) as p: m = np.array(sum(p.map(flow.part, list(zip(c[:-1], c[1:])), chunksize=1), []))
    ok = ~np.isnan(m); m = np.interp(np.arange(len(m)), np.where(ok)[0], m[ok]); fast = np.where(m > 240)[0]; leaf = np.zeros(len(m), bool)   # faster than any move: leaves sweep by
    for f in fast: leaf[max(0, f - 6):f + 7] = True
    for t in sys.argv[2:]: leaf[max(0, int((float(t) - 0.5) * 30)):int((float(t) + 0.5) * 30)] = True
    s = np.where(leaf, 0, smooth(m)) > 14; edge = np.flatnonzero(np.diff(np.r_[0, s.astype(int), 0])); moves = sum(b - a >= 5 for a, b in zip(edge[::2], edge[1::2])); v = m[~leaf]
    got = {"mean": v.mean(), **{k: np.percentile(v, q) for k, q in (("median", 50), ("p75", 75), ("p90", 90), ("p97", 97))}, "moves a minute": moves * 1800 / len(v)}
    print(", ".join(f"{k} {x:.1f}" for k, x in got.items()), f"; leaves or whips in {leaf.mean():.0%} of the frames")
    off = [f"{k} {got[k]:.1f}, wanted {a} to {b}" for k, (a, b) in REF.items() if not a <= got[k] <= b]
    print("RESULT: FAIL, does not glide like the reference: " + "; ".join(off) if off else "RESULT: PASS, glides like the reference"); sys.exit(bool(off))
