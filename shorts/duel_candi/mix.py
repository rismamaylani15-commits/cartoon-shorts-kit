"""Duel Candi · THE MIX: effects at their seconds, rain that goes dull in slow motion, the music under them; -14 LUFS, peaks at -1.5 dBFS."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
O = Path("out/duel_candi"); SR = 48000; J = json.load(open(O / "cues.json")); N = int(J["end"] * SR); FX_DB, MUSIC_LU = float(sys.argv[1]) if len(sys.argv) > 1 else 0.0, 3.0
def load(f, rate=1.0):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-af", f"asetrate={int(SR * rate)},aresample={SR}" if rate != 1 else "anull", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def lufs(x):
    wavfile.write(O / "_m.wav", SR, x.astype(np.float32)); e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(O / "_m.wav"), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; (O / "_m.wav").unlink()
    return float(e.split("Integrated loudness:")[1].split("I:")[1].split("LUFS")[0])
fx = np.zeros((N, 2)); cache = {}
for c in J["cues"]:
    k = (c["file"], c.get("rate", 1)); a = cache.setdefault(k, load(k[0], k[1]) if k not in cache else None); i = int(c["t"] * SR); m = min(len(a), N - i)
    if m <= 0: continue
    p, g = c.get("pan", 0), 10 ** (c["db"] / 20); x = a[:m].copy(); f = min(m, int(0.05 * SR)); x[-f:] *= np.linspace(1, 0, f)[:, None]; fx[i:i + m] += g * x * [np.sqrt((1 - p) / 2 * 2) if p > 0 else 1, np.sqrt((1 + p)) if p < 0 else 1]
if J["rain"]:
    r = load(J["rain"]); r = np.tile(r, (N // len(r) + 2, 1))[:N]; dull = sosfilt(butter(2, 500, fs=SR, output="sos"), r, axis=0); k = np.interp(np.arange(N) / SR, np.arange(len(J["laju"])) / 50, np.convolve(np.pad(J["laju"], 4, "edge"), np.ones(9) / 9, "valid"))[:, None]; fx += 10 ** (-13 / 20) * (k * r + (1 - k) * 1.6 * dull)
fx *= 10 ** (FX_DB / 20); mix = fx.copy(); mus = Path("shorts/duel_candi/voice/musik.mp3")
if mus.exists():
    src = load(mus); m = np.zeros((N, 2)); Q = int(0.05 * SR)
    # the hits of the music (seconds 2.81, 5.63, 11.28, 16.92) put on the hits of the film: from, to, music second = film second + shift, fade in
    for t0, t1, shift, fade in [(0, 2.4, 4.88, 0), (2.4, 10.47, -0.84, 0.05), (10.47, 13.45, 0.7, 0.05), (13.45, 17.0, 3.37, 0.05), (19.4, J["end"], 4.88 - J["end"], 0.7)]:
        i0, i1 = int(t0 * SR), min(N, int(t1 * SR) + Q); k = np.arange(i0, i1) + int(shift * SR); w = np.ones(len(k))
        if fade: n = int(fade * SR); w[:n] = np.linspace(0, 1, n)
        if t1 < J["end"]: w[-Q:] *= np.linspace(1, 0, Q)
        good = (k >= 0) & (k < len(src)); m[i0:i1][good] += src[k[good]] * w[good][:, None]
    g = 10 ** ((lufs(fx) - MUSIC_LU - lufs(m)) / 20); mix += g * m
mix *= 10 ** ((-14 - lufs(mix)) / 20); wavfile.write(O / "_x.wav", SR, mix.astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(O / "_x.wav"), "-af", "volume=1.0dB,aresample=192000,alimiter=limit=0.72:attack=1:release=50:level=disabled,aresample=48000", "-c:a", "pcm_s24le", str(O / "mix.wav")], check=True); (O / "_x.wav").unlink()
print(f"{len(J['cues'])} effects, {N / SR:.2f} s, mix {lufs(load(O / 'mix.wav')):.1f} LUFS, peak {20 * np.log10(np.abs(load(O / 'mix.wav')).max()):.1f} dBFS")
