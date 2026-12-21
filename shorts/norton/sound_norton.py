"""Norton · the sound: the user's voice untouched, one synthesized effect on every action (cue times from the animation code,
out/norton_cues.json), and an original synthesized score that grows more tense towards the end, about 20 LU under the voice.
No effect sounds like a voice. Writes public/norton/mix.wav (48 kHz stereo), normalised to -14 LUFS integrated.

  npx esbuild shorts/norton/cues.ts --bundle --platform=node --outfile=out/cues.cjs --log-level=error --loader:.json=json && node out/cues.cjs > out/norton_cues.json
  python -I shorts/norton/sound_norton.py
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path[:0] = [os.path.join(HERE, "synth"), os.path.join(ROOT, "audio")]
import numpy as np
from scipy.io import wavfile
from dsp import SR, rng, lp, hp, fades, tt
import sfx_gen as X
import instruments as I
from loudness import integrated   # takes channels first: (2, n)

cues = json.load(open(os.path.join(ROOT, "out", "norton_cues.json")))
sr_v, voice = wavfile.read(os.path.join(HERE, "voice", "voice_id.wav")); voice = voice.astype(np.float64)
if voice.ndim > 1: voice = voice.mean(axis=1)
assert sr_v == SR, f"voice at {sr_v} Hz, the synth works at {SR}"
DUR = max(len(voice) / SR, cues["frames"] / cues["fps"]) + 0.5
N = int(DUR * SR)

def mono(x):
    x = np.asarray(x, dtype=np.float64)
    return x.mean(axis=1) if x.ndim == 2 else x
def put(buf, x, t, gain=1.0, pan=0.0):
    """mix mono x into stereo buf at t seconds, constant-power pan"""
    x = mono(x); i = int(round(t * SR))
    if i >= len(buf) or len(x) == 0: return
    n = min(len(x), len(buf) - i); a = np.cos((pan + 1) * np.pi / 4); b = np.sin((pan + 1) * np.pi / 4)
    buf[i:i + n, 0] += gain * a * x[:n]; buf[i:i + n, 1] += gain * b * x[:n]
def add(*xs):
    """sum arrays of different lengths (zero-padded to the longest)"""
    xs = [mono(x) for x in xs]; n = max(len(x) for x in xs); y = np.zeros(n)
    for x in xs: y[: len(x)] += x
    return y
def norm(x, peak=0.5):
    x = mono(x); m = np.max(np.abs(x)) if len(x) else 0
    return x * (peak / m) if m > 0 else x
R = rng(1859)

# ---------------- effects (each built from the synth kit; none is a voice) ----------------
def fx(name):
    if name == "sword_ring": return add(norm(X.clink(R, f0=2600, dur=0.9, bright=1.4)), norm(X.whoosh(0.35, R, f_lo=900, f_hi=4000), 0.25))
    if name in ("whoosh_big", "swish"): return norm(X.whoosh(0.45 if name == "whoosh_big" else 0.3, R, f_lo=300, f_hi=3000), 0.55)
    if name == "cut_whoosh": return norm(X.whoosh(0.28, R, f_lo=500, f_hi=2600, peak=0.4), 0.22)
    if name == "flash_chime": return norm(add(*(I.glock(I.m2f(m), 0.6, R, 1.6) for m in (84, 88, 91))), 0.3)
    if name in ("coins_rattle", "coins", "keys"): return norm(X.rattle(0.6 if name == "keys" else 0.45, R, density=40), 0.4)
    if name == "moth": return norm(X.whoosh(0.5, R, f_lo=1800, f_hi=5200, peak=0.2), 0.15)
    if name == "fanfare":   # a short brass chord stab (C major), with a glock on top
        return norm(add(*(I.brass(I.m2f(m), 0.7, 0.8, R, kind=k) for m, k in ((48, "tuba"), (60, "horn"), (64, "horn"), (67, "horn"))), 0.4 * mono(I.glock(I.m2f(84), 0.7, R, 1.2))), 0.6)
    if name == "cymbal": return norm(I.cymbal(0.7, R, 2.0), 0.3)
    if name == "bow_swish": return norm(X.whoosh(0.4, R, f_lo=400, f_hi=1800, peak=0.5), 0.2)
    if name == "gulls": return norm(X.bird_chirps(2.5, R, density=0.6), 0.18)
    if name == "hooves": return np.concatenate([np.pad(norm(X.boot(R, 0.7), 0.3), (0, int(0.25 * SR))) for _ in range(6)])
    if name == "ship_bell": return norm(add(*(I.glock(I.m2f(m), 0.8, R, 2.5) for m in (67, 79))), 0.4)
    if name == "ship_horn": return norm(I.brass(I.m2f(38), 1.2, 0.8, R, kind="tuba"), 0.45)
    if name == "thud": return add(norm(X.hammer_hit(R, 2.0), 0.7), norm(I.timpani(I.m2f(36), 0.9, R, 1.5), 0.5))
    if name == "slide_down":   # a descending slide whistle (a tone, not a voice)
        t = tt(0.8); f = 1400 * (0.25 ** (t / 0.8)); y = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-1.2 * t)
        return norm(fades(y, 0.01, 0.1), 0.3)
    if name == "sad_sting": return norm(add(*(I.brass(I.m2f(m), 1.4, 0.6, R, kind="horn", fall=-3) for m in (55, 58, 62))), 0.4)
    if name == "quill":   # short scratchy noise strokes
        y = np.zeros(int(1.0 * SR))
        for k in range(6): s = hp(R.standard_normal(int(0.09 * SR)), 2500) * np.hanning(int(0.09 * SR)); i = int(k * 0.15 * SR); y[i:i + len(s)] += s
        return norm(y, 0.2)
    if name in ("stamp", "slap", "grab"): return add(norm(X.push_thump(R), 0.5), norm(X.clink(R, f0=700, dur=0.08), 0.1))
    if name == "press": return add(norm(X.hammer_hit(R, 1.4), 0.5), norm(X.creak(0.6, R), 0.25))
    if name == "drum_roll":
        y = np.zeros(int(1.3 * SR))
        for t0, vel in I.snare_roll(0.0, 1.1, 0.3, 0.9, R):
            hit = mono(I.snare(vel, R, 0.2)); i = max(0, int(t0 * SR)); n = min(len(hit), len(y) - i)   # the roll jitters a hair before 0
            if n > 0: y[i:i + n] += hit[:n]
        return norm(add(y, np.pad(0.7 * mono(I.cymbal(0.6, R, 1.0)), (int(1.1 * SR), 0))), 0.45)   # the roll ends on a crash
    if name == "scratch": return add(norm(X.whoosh(0.18, R, f_lo=200, f_hi=900, peak=0.6), 0.4), norm(I.timpani(I.m2f(41), 0.8, R, 1.0), 0.35))
    if name == "march_steps": return np.concatenate([np.pad(norm(X.boot(R, 1.0), 0.35), (0, int(0.32 * SR))) for _ in range(8)])
    if name == "hammer2": y = np.zeros(int(0.7 * SR)); h = norm(X.hammer_hit(R, 1.0), 0.5); y[:len(h)] += h[: len(y)]; i = int(0.3 * SR); n = min(len(h), len(y) - i); y[i:i + n] += h[:n]; return y
    if name == "sting": return norm(add(*(I.brass(I.m2f(m), 0.5, 0.9, R, kind="horn") for m in (61, 67))), 0.4)
    if name == "chime": return norm(add(*(np.pad(mono(I.glock(I.m2f(m), 0.6, R, 1.6)), (int(k * 0.12 * SR), 0)) for k, m in enumerate((72, 76, 79, 84)))), 0.35)
    if name == "till_bell": return norm(I.triangle(0.8, R, 1.4, f=2200), 0.4)
    if name == "police_whistle":   # a two-tone pea whistle (a tone, not a voice)
        t = tt(0.7); f = 2900 + 120 * np.sign(np.sin(2 * np.pi * 28 * t)); y = np.sin(np.cumsum(2 * np.pi * f / SR)) * (1 + 0.3 * np.sin(2 * np.pi * 40 * t))
        return norm(fades(lp(y, 6000), 0.01, 0.06), 0.25)
    if name == "stomp": return np.concatenate([np.pad(norm(X.column_stomp(R, 0.8)[0], 0.45), (0, int(0.2 * SR))) for _ in range(3)])
    if name == "door_creak": return norm(X.creak(0.9, R), 0.3)
    if name == "salute": return norm(I.snare(0.6, R, 0.15), 0.35)
    if name == "fall": return add(norm(X.push_thump(R), 0.7), norm(X.hammer_hit(R, 0.6), 0.2))
    if name == "bell_soft": return norm(I.glock(I.m2f(55), 0.5, R, 3.0), 0.25)
    if name == "slow_drum": return np.concatenate([np.pad(norm(I.timpani(I.m2f(38), 0.6, R, 1.2), 0.35), (0, int(0.3 * SR))) for _ in range(2)])
    raise SystemExit(f"no effect for cue '{name}'")

sfx = np.zeros((N, 2))
for c in cues["cues"]:
    put(sfx, fx(c["name"]), c["t"], 0.9, pan=0.15 * np.sin(c["f"]))

# ---------------- the score: original, synthesized; sections from the animation ----------------
music = np.zeros((N, 2)); BEAT = 0.5   # 120 bpm
parts = cues["music"] + [{"t": DUR, "part": "end"}]
CMAJ = [60, 64, 67, 69, 67, 64, 62, 64]
for k in range(len(parts) - 1):
    a, b, part = parts[k]["t"], parts[k + 1]["t"], parts[k]["part"]
    nb = int((b - a) / BEAT)
    for j in range(nb):
        t = a + j * BEAT
        if part == "light":   # pizzicato bass on the beat, a glock tune every other beat: light and bouncy
            put(music, I.pluck(I.m2f([36, 43][j % 2]), 0.7, R, 0.5), t, 0.5, -0.2)
            if j % 2 == 0: put(music, I.glock(I.m2f(CMAJ[(j // 2) % 8] + 12), 0.4, R, 0.8), t, 0.25, 0.3)
        elif part == "mystery":   # sparse music box over a soft pad (the letter, the newspaper)
            if j % 8 == 0: put(music, I.pad([I.m2f(m) for m in (57, 60, 64)], 4.0, 0.5, R), t, 0.35)
            if j % 3 == 0: put(music, I.musicbox(I.m2f([69, 72, 76, 74, 72][j % 5]), 0.5, R, 1.2), t, 0.25, 0.2)
        elif part == "march":   # snare on the off-beats, tuba on 1 and 3, horns after the beat
            put(music, I.brass(I.m2f([36, 43, 41, 43][j % 4]), 0.35, 0.6, R, kind="tuba"), t, 0.45, -0.2)
            put(music, I.snare(0.35 if j % 2 else 0.2, R, 0.2), t + BEAT / 2, 0.35, 0.1)
            if j % 2: put(music, I.brass(I.m2f(64), 0.2, 0.4, R, kind="horn"), t + BEAT / 2, 0.25, 0.3)
        elif part == "tension":   # a pulse that speeds up, a pad that climbs, louder and louder
            u = j / max(1, nb - 1); sub = 2 if u > 0.5 else 1
            for s in range(sub): put(music, I.timpani(I.m2f(38), 0.5 + 0.4 * u, R, 0.6), t + s * BEAT / sub, 0.35 + 0.4 * u)
            if j % 4 == 0: put(music, I.pad([I.m2f(m + int(4 * u)) for m in (50, 53, 57)], 2.2, 0.4 + 0.4 * u, R), t, 0.3 + 0.35 * u)
        elif part == "requiem":   # slow, soft, minor
            if j % 4 == 0:
                put(music, I.pad([I.m2f(m) for m in (45, 48, 52)], 2.2, 0.4, R), t, 0.3); put(music, I.timpani(I.m2f(33), 0.4, R, 1.5), t, 0.25)
        elif part == "finale":   # the march tune comes back, bright and warm
            put(music, I.pluck(I.m2f([36, 43][j % 2]), 0.7, R, 0.5), t, 0.45, -0.2)
            put(music, I.glock(I.m2f(CMAJ[j % 8] + 12), 0.5, R, 0.8), t, 0.3, 0.3)
            if j % 4 == 0: put(music, I.pad([I.m2f(m) for m in (60, 64, 67)], 2.0, 0.4, R), t, 0.3)

# ---------------- the mix: voice untouched, music ~20 LU under it, effects in between; -14 LUFS integrated ----------------
v = np.zeros((N, 2)); v[: len(voice), 0] = voice; v[: len(voice), 1] = voice
Lv = integrated(v.T, SR); Lm = integrated(music.T, SR) if np.any(music) else -70
music *= 10 ** ((Lv - 20 - Lm) / 20)
Ls = integrated(sfx.T, SR); sfx *= 10 ** ((Lv - 9 - Ls) / 20)
mix = v + music + sfx
g = 10 ** ((-14 - integrated(mix.T, SR)) / 20); mix *= g
peak = np.max(np.abs(mix)); mix *= min(1.0, 0.98 / peak)   # never clip (true peak margin)
os.makedirs(os.path.join(ROOT, "public", "norton"), exist_ok=True)
wavfile.write(os.path.join(ROOT, "public", "norton", "mix.wav"), SR, (mix * 32767).astype(np.int16))
print(f"voice {Lv:.1f} LUFS, music {Lm:.1f} → {Lv - 20:.1f}, effects → {Lv - 9:.1f}; mix {integrated(mix.T, SR):.1f} LUFS, peak {np.max(np.abs(mix)):.2f}; {len(cues['cues'])} cues, {DUR:.1f} s")
