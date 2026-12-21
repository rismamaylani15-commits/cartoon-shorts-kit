"""Norton · the sound, made with earshot (github.com/Leonxlnx/earshot, MIT, CPU only) through the Ricks Clips sound kit
(synth/find_sound.py): the user's voice untouched, one earshot effect on every action (cue times from the animation code,
out/norton_cues.json) and an earshot score whose mood follows the story and grows tense towards the end, about 20 LU under
the voice. No effect sounds like a voice. Writes public/norton/mix.wav (48 kHz stereo), about -14 LUFS integrated.

  pip install "earshot @ git+https://github.com/Leonxlnx/earshot"
  npx esbuild shorts/norton/cues.ts --bundle --platform=node --outfile=out/cues.cjs --log-level=error --loader:.json=json && node out/cues.cjs > out/norton_cues.json
  python -I shorts/norton/sound_norton.py            (effects are cached in out/norton_sfx/; --force renders them again)
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path[:0] = [os.path.join(HERE, "synth"), os.path.join(ROOT, "audio")]
import numpy as np
import soundfile as sf
from earshot.make import make
import find_sound as FS
from loudness import integrated   # takes channels first: (2, n)

SR = FS.SR
cues = json.load(open(os.path.join(ROOT, "out", "norton_cues.json")))
voice, sr_v = sf.read(os.path.join(HERE, "voice", "voice_id.wav"), always_2d=True); voice = voice.mean(axis=1)
assert sr_v == SR, f"voice at {sr_v} Hz, earshot renders at {SR}"
DUR = max(len(voice) / SR, cues["frames"] / cues["fps"]) + 0.5
N = int(DUR * SR)

# ---------------- effects: words (or an earshot id where its own pick was wrong or voice-like) per cue name ----------------
WORDS = {
    "sword_ring": "sword drawn", "whoosh_big": "big whoosh", "cut_whoosh": "soft whoosh", "flash_chime": "magic sparkle chime",
    "coins_rattle": "coins jingle", "coins": "coins drop on wood", "keys": "keys jingle", "moth": "small wings flutter",
    "fanfare": "trumpet fanfare", "cymbal": "cymbal crash", "bow_swish": "cloth swish", "gulls": "seagulls", "hooves": "horse hooves walking",
    "ship_bell": "note/tubular_bell", "ship_horn": "ship horn", "thud": "boom/heavy", "slide_down": "downlifter/synth_fall", "sad_sting": "sad trombone",
    "quill": "pen scratching on paper", "stamp": "rubber stamp", "press": "impact/metal", "drum_roll": "drum roll", "scratch": "record scratch",
    "march_steps": "marching footsteps", "slap": "paper slap", "hammer2": "hammer knocks on wood", "swish": "sword swish", "sting": "dramatic sting",
    "chime": "magic chime", "till_bell": "cash register bell", "police_whistle": "whistle/referee", "grab": "whoosh/cloth", "stomp": "stomping feet",
    "door_creak": "door creak", "salute": "rim/click", "fall": "impact/deep", "bell_soft": "church bell", "slow_drum": "bass drum hit",
}
GAIN = {"cut_whoosh": -8, "gulls": -6, "moth": -8, "march_steps": -4, "hooves": -5, "flash_chime": -6}   # dB: the quiet ones
SFX_DIR = os.path.join(ROOT, "out", "norton_sfx"); os.makedirs(SFX_DIR, exist_ok=True)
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
MOOD = {"light": "lucu", "mystery": "misteri", "march": "ceria", "tension": "tegang", "requiem": "sedih", "finale": "epik"}
music = np.zeros((N, 2)); parts = cues["music"] + [{"t": DUR, "part": "end"}]; XF = 0.6
for k in range(len(parts) - 1):
    a, b, part = parts[k]["t"], parts[k + 1]["t"], parts[k]["part"]
    if part not in MOOD: continue   # "stop": silence on the death
    track = FS.compose(MOOD[part], (b - a) + 2 * XF + 2, seed=k + 1)[: int((b - a + XF) * SR)]
    env = np.ones(len(track)); n0 = int(XF * SR); env[:n0] = np.linspace(0, 1, n0); env[-n0:] = np.linspace(1, 0, n0)
    if part == "tension": env *= np.linspace(0.6, 1.6, len(track))   # louder and louder towards the fall
    put(music, track * env[:, None], max(0.0, a - XF / 2))

# ---------------- the mix: voice untouched, music ~20 LU under it, effects ~9 LU under it; about -14 LUFS, never clipping ----------------
v = np.stack([np.pad(voice, (0, N - len(voice)))] * 2, axis=1)
Lv = integrated(v.T, SR); Lm = integrated(music.T, SR); Ls = integrated(sfx.T, SR)
music *= 10 ** ((Lv - 20 - Lm) / 20); sfx *= 10 ** ((Lv - 9 - Ls) / 20)
mix = v + music + sfx; mix *= 10 ** ((-14 - integrated(mix.T, SR)) / 20); mix *= min(1.0, 0.89 / np.max(np.abs(mix)))   # ≤ -1 dBFS peak
os.makedirs(os.path.join(ROOT, "public", "norton"), exist_ok=True)
sf.write(os.path.join(ROOT, "public", "norton", "mix.wav"), mix, SR, subtype="PCM_16")
print(f"voice {Lv:.1f} LUFS, music → {Lv - 20:.1f}, effects → {Lv - 9:.1f}; mix {integrated(mix.T, SR):.1f} LUFS, peak {20 * np.log10(np.max(np.abs(mix))):.1f} dBFS; {len(cues['cues'])} cues, {DUR:.1f} s")
