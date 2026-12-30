"""Topeng Hitam · THE MIX: the lines (three voices, the mask's one lower and hollow), the shouts, effects, the burning village, the music (under the voices, loud in the fight); -14 LUFS, peaks under -1.5 dBFS."""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
O = Path("out/topeng_hitam"); SR = 48000; J = json.load(open(O / "cues.json")); N = int(J["end"] * SR); V = Path("shorts/topeng_hitam/voice")
def ff(f, af="anull", ch=2): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-af", af, "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, ch).astype(np.float64)
def load(f, rate=1.0): return ff(f, f"asetrate={int(SR * rate)},aresample={SR}" if rate != 1 else "anull")
def lufs(x):
    wavfile.write(O / "_m.wav", SR, x.astype(np.float32)); e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(O / "_m.wav"), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; return float(e.split("Integrated loudness:")[1].split("I:")[1].split("LUFS")[0])
def lay(bus, x, t, g=1.0, p=0.0):
    i = int(t * SR); m = min(len(x), N - i)
    if m <= 0: return
    x = x[:m].copy(); f = min(m, int(0.02 * SR)); x[-f:] *= np.linspace(1, 0, f)[:, None]; bus[i:i + m] += g * x * [np.sqrt(1 - max(p, 0)), np.sqrt(1 + min(p, 0))]
fx = np.zeros((N, 2)); cache = {}
for c in J["cues"]:
    k = (c["file"], round(c.get("rate", 1), 2))
    if k not in cache: cache[k] = load(*k)
    lay(fx, cache[k], c["t"], 10 ** (c["db"] / 20), c.get("pan", 0))
T = np.arange(N) / SR; di = lambda L, s=0.12: np.clip(sum(np.clip((T - a) / s + 1, 0, 1) * np.clip((b - T) / s + 1, 0, 1) for a, b in L), 0, 1)[:, None]
r = load(J["api"]); r = np.tile(r, (N // len(r) + 2, 1))[:N]; fx += 10 ** (-13 / 20) * r  # the village burns the whole night
# the voices, line by line as they were cut for the mask (scratch tool: topeng_voice.py wrote dialog.mp3 in the order of the lines)
D = ff(V / "dialog.mp3"); mulai = json.load(open("shorts/topeng_hitam/dialog.json")); suara = np.zeros((N, 2))
for q, t0 in zip(J["ucap"], mulai): a = max(0, t0 - 0.02); x = D[int(a * SR):int((t0 + q["b"] - q["a"] + 0.3) * SR)].copy(); n = int(0.02 * SR); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR))[:, None]; lay(suara, x, q["t"] - (t0 - a))
suara *= 10 ** ((-15.5 - lufs(suara)) / 20); teriak = np.zeros((N, 2))
for q in J["teriak"]: lay(teriak, ff(q["file"]), q["t"], q["kuat"], q["pan"])
bicara = di([[q["t"] - 0.05, q["t"] + q["b"] - q["a"] + 0.1] for q in J["ucap"]], 0.3); marah = di([[q["t"], q["t"] + 1.0] for q in J["teriak"] if q["kuat"] > 0.86], 0.15)
fx *= 10 ** ((-19 - lufs(fx)) / 20) * 10 ** (-9 * bicara / 20) * 10 ** (-3 * marah / 20); aktif = np.abs(teriak).max(1) > 0.01; teriak *= 10 ** ((-14.5 - lufs(teriak[aktif])) / 20)
# the music: its loud and its still parts on those of the film (music.json: from, to in the film, second of the music = film + shift)
m = np.zeros((N, 2)); src = ff(V / "musik.mp3"); Q = int(0.35 * SR)
for t0, t1, shift in json.load(open("shorts/topeng_hitam/music.json")):
    i0, i1 = int(t0 * SR), min(N, int(t1 * SR) + Q); k = np.arange(i0, i1) + int(shift * SR); w = np.ones(len(k))
    if i0: w[:Q] = np.sin(np.linspace(0, np.pi / 2, Q))
    if i1 < N: w[-Q:] = np.cos(np.linspace(0, np.pi / 2, Q))
    good = (k >= 0) & (k < len(src)); m[i0:i1][good] += src[k[good]] * w[good][:, None]
m[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))[:, None]
gb = 10 ** ((-23.5 - lufs(m[bicara[:, 0] > 0.9])) / 20); gd = 10 ** ((-18 - lufs(m[bicara[:, 0] < 0.1])) / 20); m *= (gb * bicara + gd * (1 - bicara)) * 10 ** (-2 * marah / 20)
mix = suara + fx + teriak + m; mix *= 10 ** ((-14 - lufs(mix)) / 20); wavfile.write(O / "_x.wav", SR, mix.astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(O / "_x.wav"), "-af", "volume=0.4dB,aresample=192000,alimiter=limit=0.72:attack=1:release=50:level=disabled,aresample=48000", "-c:a", "pcm_s24le", str(O / "mix.wav")], check=True); (O / "_x.wav").unlink(); (O / "_m.wav").unlink(missing_ok=True)
z = ff(O / "mix.wav"); print(f"{len(J['cues'])} effects, {len(J['teriak'])} shouts, {N / SR:.2f} s, mix {lufs(z):.1f} LUFS, peak {20 * np.log10(np.abs(z).max()):.1f} dBFS"); (O / "_m.wav").unlink(missing_ok=True)
q = [20 * np.log10(np.sqrt(np.mean((suara[int(u['t'] * SR):int((u['t'] + u['b'] - u['a']) * SR)]) ** 2)) / np.sqrt(np.mean(((fx + m + teriak)[int(u['t'] * SR):int((u['t'] + u['b'] - u['a']) * SR)]) ** 2))) for u in J["ucap"]]; print("each line over what is under it (dB):", " ".join(f"{v:.0f}" for v in q))
