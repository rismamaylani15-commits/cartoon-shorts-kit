"""How the camera of a finished video moves, frame by frame: points tracked from picture to picture (captions left out), px per frame at 1920 tall.
    python tools/camera_ref/flow.py video.mp4 [frames]   ->  the flights (how fast, how long, how far), the drift between them, and a line of the speed.
The last line is PASS when it moves like the user's reference (REF), the default of every toon short.
A film with whips (a room, the night) reads slower than it is, since nothing can be tracked in a smear: six of them took the mean of shorts/batu_petir from 28 to 20.
Needs opencv-python-headless and numpy. kit/camera/moves.ts FLY was measured with it."""
import sys, cv2, numpy as np
from multiprocessing import Pool
V = sys.argv[1]; STEP = max(1, round(cv2.VideoCapture(V).get(cv2.CAP_PROP_FPS) / 30))   # a video of 60 pictures a second is measured on every second one
# the reference: 25 flights a minute, top 417 (15 % more is still the same to the eye), mean 29.8, 4.2 px between flights, half of the speed for 7 frames
REF = {"flights a minute": (20, 31), "top": (330, 480), "mean": (24, 36), "px between flights": (2.5, 6), "frames of a fast flight": (5, 9)}
def part(a):
    lo, hi = a; cv2.setNumThreads(1); cap = cv2.VideoCapture(V); w, h = cap.get(3), cap.get(4); W, H = round(640 * w / h), 640
    grey = lambda q: cv2.resize(cv2.cvtColor(q, cv2.COLOR_BGR2GRAY), (W, H), interpolation=cv2.INTER_AREA)
    cap.set(cv2.CAP_PROP_POS_FRAMES, lo * STEP); g0 = grey(cap.read()[1]); R = []; mask = np.full((H, W), 255, np.uint8); mask[int(H * .66):int(H * .78)] = 0
    lk = dict(winSize=(21, 21), maxLevel=5, criteria=(3, 30, .01))
    for _ in range(lo, hi):
        for _ in range(STEP - 1): cap.grab()
        ok, q = cap.read()
        if not ok: break
        g = grey(q); P = cv2.goodFeaturesToTrack(g0, 700, .004, 6, mask=mask); v = np.nan
        if P is not None:
            N, a1, _ = cv2.calcOpticalFlowPyrLK(g0, g, P, None, **lk); B, b1, _ = cv2.calcOpticalFlowPyrLK(g, g0, N, None, **lk)
            good = (a1[:, 0] == 1) & (b1[:, 0] == 1) & (np.abs(P - B).reshape(-1, 2).max(1) < .7)
            if good.sum() > 10: v = np.median(np.hypot(*(N - P).reshape(-1, 2)[good].T)) * 3
        R.append(v); g0 = g
    return R
if __name__ == "__main__":
    n = int(cv2.VideoCapture(V).get(cv2.CAP_PROP_FRAME_COUNT)) // STEP; n = min(n, int(sys.argv[2])) if len(sys.argv) > 2 else n; c = np.linspace(0, n - 1, 9).astype(int)
    with Pool(4) as p: m = np.array(sum(p.map(part, list(zip(c[:-1], c[1:])), chunksize=1), []))
    ok = ~np.isnan(m); m = np.interp(np.arange(len(m)), np.where(ok)[0], m[ok]); L = []
    for k in range(2, len(m) - 2):
        if m[k] < 40 or m[k] < m[max(0, k - 10):k + 11].max(): continue
        a = b = k
        while a > 0 and m[a] > m[k] / 2: a -= 1
        while b < len(m) - 1 and m[b] > m[k] / 2: b += 1
        L.append((k, m[k], b - a - 1))
    L = np.array(L); calm = m[m < 14]; far = L[L[:, 1] > 100]
    print(f"{len(L) * 1800 / len(m):.0f} flights a minute; fastest frame median {np.median(L[:, 1]):.0f}, top {m.max():.0f}; half of its speed for {np.median(far[:, 2]) if len(far) else 0:.0f} frames (fast ones), {np.median(L[:, 2]):.0f} (all); mean {m.mean():.1f}; between flights {np.median(calm):.1f} px in {len(calm) / len(m):.0%} of the frames")
    print("flights (s:px):", " ".join(f"{k / 30:.1f}:{v:.0f}" for k, v, _ in L))
    for i in range(0, len(m), 180): print(f"{i / 30:5.1f}s |" + "".join(" .:-=+*#%@"[min(9, int(np.sqrt(m[i + k:i + k + 2].max()) / 1.25))] for k in range(0, min(180, len(m) - i), 2)) + "|")
    got = dict(zip(REF, (len(L) * 1800 / len(m), m.max(), m.mean(), np.median(calm), np.median(far[:, 2]) if len(far) else 0))); off = [f"{k} {got[k]:.1f}, wanted {a} to {b}" for k, (a, b) in REF.items() if not a <= got[k] <= b]
    print("RESULT: FAIL, not the camera of the reference: " + "; ".join(off) if off else "RESULT: PASS, moves like the reference"); sys.exit(bool(off))
