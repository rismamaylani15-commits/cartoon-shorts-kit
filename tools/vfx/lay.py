"""Lays the baked effects over the video: picture * (over white - over black) + over black. The sound goes along as it is."""
import json, subprocess, sys
import numpy as np
tmp, video, out = sys.argv[1:4]; R = json.load(open(tmp + "/runs.json")); w, h, fps, a, b = (R[k] for k in ("w", "h", "fps", "a", "b")); n = w * h * 3
rd = lambda *q: subprocess.Popen(["ffmpeg", "-v", "error", *q, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE, bufsize=n)
src = rd("-ss", str(a / fps), "-i", video, "-frames:v", str(b - a))
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-framerate", str(fps), "-i", "-", "-ss", str(a / fps), "-t", str((b - a) / fps), "-i", video, "-map", "0:v", "-map", "1:a?", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
runs, i, F = R["runs"], 0, None
for f in range(a, b):
    p = src.stdout.read(n)
    if len(p) < n: raise SystemExit(f"the video ends at frame {f}")
    while i < len(runs) and f >= runs[i]["b"]: i += 1; F = None
    if i < len(runs) and f >= runs[i]["a"]:
        if F is None: F = [rd("-i", f"{tmp}/{i}{k}.mkv") for k in "fw"]
        k, t = (np.frombuffer(q.stdout.read(n), np.uint8).astype(np.uint16) for q in F); t = np.where(t > k, t - k, 0)
        q = np.minimum(255, k + (np.frombuffer(p, np.uint8) * t + 127) // 255).astype(np.uint16)
        u = min(1, (runs[i]["b"] - f) / (0.3 * fps))  # what is left of the effects fades out, it is not cut off
        if u < 1: q = q * u + np.frombuffer(p, np.uint8) * (1 - u) + 0.5
        p = q.astype(np.uint8).tobytes()
    enc.stdin.write(p)
enc.stdin.close(); sys.exit(enc.wait())
