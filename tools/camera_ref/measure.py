"""Measure how the camera moves in a reference video (no 3D tracking): global optical flow per frame and cuts.
    python tools/camera_ref/measure.py video.mp4   ->  JSON: flying %, flights (median, longest, >= 3 s), first flight, cuts per minute.
Compare with kit/camera/moves.ts cameraStats() on your own camera path (same 2 px/frame threshold, same 0.2 s minimum)."""
# camera motion of a video: global optical flow per frame (median vector magnitude, px on a 1920-tall frame), cuts by histogram jumps
import sys, cv2, numpy as np, json
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(cv2.CAP_PROP_FPS); step = max(1, round(fps / 15))
prev = None; prevh = None; speeds = []; cuts = []; i = 0; n = 0
while True:
    ok, img = cap.read()
    if not ok: break
    if i % step == 0:
        g = cv2.cvtColor(cv2.resize(img, (180, 320)), cv2.COLOR_BGR2GRAY)
        h = cv2.calcHist([cv2.resize(img, (90, 160))], [0, 1, 2], None, [8, 8, 8], [0, 256] * 3); h = cv2.normalize(h, h).flatten()
        if prev is not None:
            if cv2.compareHist(prevh, h, cv2.HISTCMP_BHATTACHARYYA) > 0.35: cuts.append(n); speeds.append(0)
            else:
                fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
                # global camera motion = median flow + a zoom term (divergence) so pushes count
                mx, my = np.median(fl[..., 0]), np.median(fl[..., 1])
                ys, xs = np.mgrid[0:320, 0:180]; r = np.stack([xs - 90, ys - 160], -1).astype(np.float32)
                div = np.median((fl * r).sum(-1) / (np.linalg.norm(r, axis=-1) + 1e-3))
                speeds.append(float(np.hypot(mx, my) + abs(div)) * 6 / step)   # px per source frame at 1920 tall
        prev, prevh = g, h; n += 1
    i += 1
sp = np.array(speeds); dur = i / fps; tfps = fps / step
fly = sp > 2.0
runs = []; r = 0; start = 0
for k, x in enumerate(fly):
    if x:
        if r == 0: start = k
        r += 1
    elif r: runs.append((start, r)); r = 0
if r: runs.append((start, r))
runs = [(s, n) for s, n in runs if n >= 3]   # ignore flicker under 0.2 s
L = sorted(n / tfps for _, n in runs)
print(json.dumps({"duration_s": round(dur, 1), "cuts": len(cuts), "cuts_per_min": round(len(cuts) / dur * 60, 1), "flying_pct": round(100 * sum(n for _, n in runs) / len(sp)),
  "flights": len(L), "median_flight_s": round(L[len(L) // 2], 2) if L else 0, "longest_s": round(L[-1], 2) if L else 0, "flights_3s": sum(1 for x in L if x >= 3),
  "first_flight_s": round(runs[0][0] / tfps, 2) if runs else None, "mean_cut_gap_s": round(dur / (len(cuts) + 1), 2), "median_speed_px_f": round(float(np.median(sp[sp > 2.0])), 1) if fly.any() else 0}))
