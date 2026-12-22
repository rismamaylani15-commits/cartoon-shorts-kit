"""Toraja · the sound, made with earshot (github.com/Leonxlnx/earshot, MIT, CPU only) through the Ricks Clips sound kit
(synth/find_sound.py): the user's voice untouched, one earshot effect on every action (cue times from the animation code,
out/toraja_cues.json) and an earshot score whose mood follows the story and grows tense towards the end, about 20 LU under
the voice. No effect sounds like a voice. Writes public/toraja/mix.wav (48 kHz stereo), about -14 LUFS integrated.

  pip install "earshot @ git+https://github.com/Leonxlnx/earshot"
  npx esbuild shorts/toraja/cues.ts --bundle --platform=node --outfile=out/cues_toraja.cjs --log-level=error --loader:.json=json && node out/cues_toraja.cjs > out/toraja_cues.json
  python -I shorts/toraja/sound_toraja.py            (effects are cached in out/toraja_sfx/; --force renders them again)
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path[:0] = [os.path.join(HERE, "..", "norton", "synth"), os.path.join(ROOT, "audio")]   # the Ricks Clips sound kit copy lives with Norton
import numpy as np
import soundfile as sf
from earshot.make import make
import find_sound as FS
from loudness import integrated   # takes channels first: (2, n)

SR = FS.SR
cues = json.load(open(os.path.join(ROOT, "out", "toraja_cues.json")))
voice, sr_v = sf.read(os.path.join(HERE, "voice", "voice_id.wav"), always_2d=True); voice = voice.mean(axis=1)
assert sr_v == SR, f"voice at {sr_v} Hz, earshot renders at {SR}"
DUR = max(len(voice) / SR, cues["frames"] / cues["fps"]) + 0.5
N = int(DUR * SR)

# ---------------- effects: words (or an earshot id where its own pick was wrong or voice-like) per cue name ----------------
WORDS = {
    "cloth": "cloth swish", "chime_soft": "magic chime", "whoosh_big": "big whoosh", "birds": "birds chirping", "steps_dirt": "footsteps on dirt", "wind": "wind",
    "wood_creak": "door creak", "dust": "whoosh/cloth", "brush": "brush sweeping", "pop": "pop", "lighter": "lighter click", "shutter": "camera shutter",
    "gong": "gong", "forest": "forest ambience", "sting_soft": "dramatic sting", "dig": "shovel digging", "hooves": "horse hooves walking", "sparkle": "magic sparkle chime",
    "bell_soft": "church bell", "cut_whoosh": "soft whoosh", "flash_chime": "magic sparkle chime",
}
GAIN = {"cut_whoosh": -8, "birds": -6, "forest": -6, "wind": -8, "steps_dirt": -4, "hooves": -5, "flash_chime": -6, "brush": -3}   # dB: the quiet ones
SFX_DIR = os.path.join(ROOT, "out", "toraja_sfx"); os.makedirs(SFX_DIR, exist_ok=True)
def effect(name):
    f = os.path.join(SFX_DIR, name + ".wav")
    if not os.path.exists(f) or "--force" in sys.argv:
        w = WORDS[name]; want, sound = (None, w) if "/" in w and " " not in w else (w, None)   # an id ("bell/shop") or words, as find_sound.py does
        r = make(want, f, sound=sound, seed=0); print(f"{name:15s} {WORDS[name]:28s} -> {r.get('sound', '?')}" + (f"  (not understood: {r['unknown']})" if r.get("unknown") else ""))
    y, sr = sf.read(f, always_2d=True); assert sr == SR
    return y[:, :2] if y.shape[1] > 1 else np.repeat(y, 2, axis=1)
def put(buf, y, t, gain_db=0.0):
    i = int(round(t * SR))
    if i >= len(buf): return
    y = y[: len(buf) - i] * 10 ** (gain_db / 20); buf[i:i + len(y)] += y
sfx = np.zeros((N, 2))
for c in cues["cues"]:
    put(sfx, effect(c["name"]), c["t"], GAIN.get(c["name"], 0))

# ---------------- the score: one earshot composition per section, in the section's mood, crossfaded; the tension climbs ----------------
MOOD = {"tender": "sedih", "bright": "ceria", "mystery": "misteri", "playful": "lucu", "legend": "misteri"}
music = np.zeros((N, 2)); parts = cues["music"] + [{"t": DUR, "part": "end"}]; XF = 0.6
for k in range(len(parts) - 1):
    a, b, part = parts[k]["t"], parts[k + 1]["t"], parts[k]["part"]
    if part not in MOOD: continue   # "stop": silence on the death
    track = FS.compose(MOOD[part], (b - a) + 2 * XF + 2, seed=k + 1)[: int((b - a + XF) * SR)]
    env = np.ones(len(track)); n0 = int(XF * SR); env[:n0] = np.linspace(0, 1, n0); env[-n0:] = np.linspace(1, 0, n0)
    put(music, track * env[:, None], max(0.0, a - XF / 2))

# ---------------- the mix: voice untouched, music ~20 LU under it, effects ~9 LU under it; about -14 LUFS, never clipping ----------------
v = np.stack([np.pad(voice, (0, N - len(voice)))] * 2, axis=1)
Lv = integrated(v.T, SR); Lm = integrated(music.T, SR); Ls = integrated(sfx.T, SR)
music *= 10 ** ((Lv - 20 - Lm) / 20); sfx *= 10 ** ((Lv - 9 - Ls) / 20)
mix = v + music + sfx; mix *= 10 ** ((-14 - integrated(mix.T, SR)) / 20); mix *= min(1.0, 0.89 / np.max(np.abs(mix)))   # ≤ -1 dBFS peak
os.makedirs(os.path.join(ROOT, "public", "toraja"), exist_ok=True)
sf.write(os.path.join(ROOT, "public", "toraja", "mix.wav"), mix, SR, subtype="PCM_16")
print(f"voice {Lv:.1f} LUFS, music → {Lv - 20:.1f}, effects → {Lv - 9:.1f}; mix {integrated(mix.T, SR):.1f} LUFS, peak {20 * np.log10(np.max(np.abs(mix))):.1f} dBFS; {len(cues['cues'])} cues, {DUR:.1f} s")
