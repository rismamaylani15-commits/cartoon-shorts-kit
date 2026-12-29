"""Duel Candi · THE MIX: the three parts of the voice, effects at their seconds, rain that goes dull in slow motion, music (soft under the voice, loud in the fight); -14 LUFS, peaks at -1.5 dBFS."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
O = Path("out/duel_candi"); SR = 48000; J = json.load(open(O / "cues.json")); N = int(J["end"] * SR); FX_LU = float(sys.argv[1]) if len(sys.argv) > 1 else -17.0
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
V = J["voice"]; siang = [J["siang"], [J["potong"], J["potong"] + J["ingat"]]]; T = np.arange(N) / SR
def di_dalam(L, soft=0.12): return np.clip(sum(np.clip((T - a) / soft, 0, 1) * np.clip((b - T) / soft, 0, 1) for a, b in L), 0, 1)[:, None]
if J["rain"]:  # it rains on the night of the fight, not on the days that are told
    r = load(J["rain"]); r = np.tile(r, (N // len(r) + 2, 1))[:N]; dull = sosfilt(butter(2, 500, fs=SR, output="sos"), r, axis=0); k = np.interp(T, np.arange(len(J["laju"])) / 50, np.convolve(np.pad(J["laju"], 4, "edge"), np.ones(9) / 9, "valid"))[:, None]; fx += 10 ** (-15 / 20) * (k * r + (1 - k) * 1.6 * dull) * (1 - di_dalam(siang))
suara = np.zeros((N, 2)); rek = load("shorts/duel_candi/voice/voice_id.mp3")
for q in V:
    a = rek[int(q["a"] * SR):int(q["b"] * SR)].copy(); n = int(0.03 * SR); a[:n] *= np.linspace(0, 1, n)[:, None]; a[-n:] *= np.linspace(1, 0, n)[:, None]; i = int((q["a"] + q["d"]) * SR); suara[i:i + len(a)] += a[:N - i]
bicara = di_dalam([[q["a"] + q["d"] - 0.1, q["b"] + q["d"] + 0.15] for q in V], 0.35)
# the voice at -15 LUFS while it speaks; under it the effects 6 dB lower; in the fight they have the room to themselves
suara *= 10 ** ((-15.5 - lufs(suara)) / 20); fx *= 10 ** ((FX_LU - lufs(fx)) / 20); fx *= 10 ** (-6 * bicara / 20); mix = suara + fx; mus = Path("shorts/duel_candi/voice/musik_film.mp3")
if mus.exists():
    m = np.zeros((N, 2)); src = load(mus)
    for t0, t1, shift, fade in json.load(open("shorts/duel_candi/music.json")):  # from, to, music second = film second + shift, fade in
        Q = int(0.06 * SR); i0, i1 = int(t0 * SR), min(N, int(t1 * SR) + Q); k = np.arange(i0, i1) + int(shift * SR); w = np.ones(len(k))
        if fade: n = int(fade * SR); w[:n] = np.linspace(0, 1, n)
        if i1 < N: w[-Q:] *= np.linspace(1, 0, Q)
        good = (k >= 0) & (k < len(src)); m[i0:i1][good] += src[k[good]] * w[good][:, None]
    m[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))[:, None]; lu = lambda x, a, b: lufs(x[int(a * SR):int(b * SR)])
    # 8 LU under the voice where it speaks, loud in the fight
    g = 10 ** ((-23.5 - lufs(m[(bicara[:, 0] > 0.9)])) / 20); gd = 10 ** ((-17.5 - lufs(m[(bicara[:, 0] < 0.1)])) / 20); mix += m * (g * bicara + gd * (1 - bicara)); print(f"music under the voice {20 * np.log10(g):+.1f} dB, in the fight {20 * np.log10(gd):+.1f} dB")
mix *= 10 ** ((-14 - lufs(mix)) / 20); wavfile.write(O / "_x.wav", SR, mix.astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(O / "_x.wav"), "-af", "volume=1.0dB,aresample=192000,alimiter=limit=0.72:attack=1:release=50:level=disabled,aresample=48000", "-c:a", "pcm_s24le", str(O / "mix.wav")], check=True); (O / "_x.wav").unlink()
print(f"{len(J['cues'])} effects, {N / SR:.2f} s, mix {lufs(load(O / 'mix.wav')):.1f} LUFS, peak {20 * np.log10(np.abs(load(O / 'mix.wav')).max()):.1f} dBFS")
