"""Find places where the 3D world is cut off in a rendered toon-look short.

With REMOTION_HOLES=1 (`npm run holes`) the kit draws pure magenta where a set leaves the picture open (kit/toon/look.ts, world.ts); a normal render hides it. A closed world covers every pixel, so any
magenta left in the video is a hole: a missing wall, the end of a floor, a gap under the sky.

Reads frames through ffmpeg, counts magenta pixels per frame and prints the frame ranges with a hole and where it is on screen.

Exit code: 0 = PASS (no magenta), 1 = FAIL (holes found).
"""
import argparse
import subprocess
import sys

import numpy as np


def holes(rgb, tol=60):
    """Mask of the magenta pixels of an RGB frame. `tol` leaves room for video compression."""
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    return (r > 255 - tol) & (g < tol) & (b > 255 - tol)


def size(src):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                        "-of", "csv=p=0:s=x", src], capture_output=True, text=True)
    try:
        w, h = r.stdout.strip().split("x")[:2]
        return int(w), int(h)
    except ValueError:
        raise SystemExit(f"ffprobe could not read the video size of {src}")


def main():
    ap = argparse.ArgumentParser(description="Detect holes in the world (magenta clear colour) in a rendered video.")
    ap.add_argument("video", nargs="?", help="rendered video, or a png")
    ap.add_argument("--every", type=int, default=1, help="look at every Nth frame (default 1)")
    ap.add_argument("--min", type=int, default=12, help="pixels before a frame counts as a hole (default 12)")
    ap.add_argument("--selftest", action="store_true", help="check the detector on made-up frames and exit")
    a = ap.parse_args()

    if a.selftest:
        f = np.full((40, 40, 3), (90, 160, 230), np.uint8)
        assert holes(f).sum() == 0, "sky blue is not a hole"
        f[:] = (196, 70, 170)
        assert holes(f).sum() == 0, "a pink dress is not a hole"
        f[10:14, 5:9] = (250, 8, 247)
        assert holes(f).sum() == 16, "compressed magenta is a hole"
        print("PASS  selftest")
        return 0
    if not a.video:
        ap.error("give a video")

    w, h = size(a.video)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", a.video, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    n, bad = 0, []
    while True:
        buf = p.stdout.read(w * h * 3)
        if len(buf) < w * h * 3:
            break
        if n % a.every == 0:
            m = holes(np.frombuffer(buf, np.uint8).reshape(h, w, 3))
            if m.sum() >= a.min:
                y, x = np.nonzero(m)
                bad.append((n, int(m.sum()), int(100 * x.mean() / w), int(100 * y.mean() / h)))
        n += 1
    if p.wait() or not n:
        raise SystemExit(f"ffmpeg could not read {a.video}")

    runs = []
    for b in bad:
        if runs and b[0] - runs[-1][-1][0] <= a.every:
            runs[-1].append(b)
        else:
            runs.append([b])
    for r in runs[:30]:
        worst = max(r, key=lambda b: b[1])
        print(f"HOLE  frames {r[0][0]}-{r[-1][0]}: up to {worst[1]} px, around x {worst[2]} %, y {worst[3]} %")
    print(f"{'FAIL' if bad else 'PASS'}  {len(bad)} of {(n + a.every - 1) // a.every} frames with a hole in the world")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
