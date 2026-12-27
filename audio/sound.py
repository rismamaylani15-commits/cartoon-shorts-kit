"""Final mix of a short: voice + timed sound effects + an optional music bed (and optional ambience).

  - The voice is not processed: one master gain for the whole mix, peaks limited at the end.
  - Every effect is placed on the exact frame of its movement and levelled against the voice
    (its loudest 400 ms sits `db` LU relative to the voice's integrated loudness; default -9).
  - Music is looped to the length of the voice, sits ~15 LU under the voice and ducks 8 dB while someone speaks,
    with 0.4 s fades at both ends. Ambience (optional) sits 26 LU under the voice.
  - Output: 48 kHz stereo 24-bit WAV at -14 LUFS integrated with a true-peak ceiling of -1 dBTP.
  - Report: loudness, true peak, how far under the voice the music sits, gaps longer than 4 s with no effect,
    and a warning when there is no hit on frame 0.

cues.json is a list of effects (one object each):
  {"f": 43, "sfx": "whoosh fast"}                 frame number at --fps   (or "t": seconds)
  {"t": 1.43, "sfx": "impact__wood_hit_01", "db": -10, "pan": -0.3, "seed": 2, "rate": 0.9, "max": 0.8}
  {"f": 120, "file": "sounds/my_special_hit.wav", "db": -6}
Keys:
  f | t   when (frame at --fps, or seconds)                   sfx   a library id, or search words (all must match)
  file    a sound file instead of the library (relative to cues.json)
  db      level relative to the voice in LU (default -9; use about -16 for footsteps and background details)
  pan     -1 left .. 1 right (default 0)       seed  which of the matches to use (default 0)
  rate    <1 lower/longer, >1 higher/shorter   max   cut the sound after this many seconds (10 ms fade)
"""
import argparse
import json
import os
import sys

import numpy as np
from scipy import ndimage, signal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from loudness import SR, db_to_gain, integrated, normalize, read_audio, samples, stereo, true_peak, write_wav  # noqa: E402
import sfxlib  # noqa: E402

TARGET_LUFS = -14.0
CEILING_DBTP = -1.0
GAP_WARN_S = 4.0


def pan_mono(x, p=0.0):
    """constant-power pan of a mono signal; centre gives L = R = x"""
    th = (float(np.clip(p, -1, 1)) + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)]) * np.sqrt(2)


def place(buf, x, t):
    """add x (mono or stereo) into buf (2, N) starting at time t (s); anything outside the buffer is dropped"""
    x = stereo(x)
    i = samples(t)
    a, b = max(0, i), min(buf.shape[1], i + x.shape[1])
    if b > a:
        buf[:, a:b] += x[:, a - i: b - i]


def lowpass(x, hz, order=2):
    sos = signal.butter(order, hz, btype="lowpass", fs=SR, output="sos")
    return signal.sosfiltfilt(sos, x, axis=-1)


def soft_limit(mix, thr_db=-2.0):
    """soft knee above 70 % of the threshold: gentle on transients, never a hard clip"""
    thr = db_to_gain(thr_db)
    k = thr * 0.7
    a = np.abs(mix)
    return np.where(a > k, np.sign(mix) * (k + thr * 0.3 * np.tanh((a - k) / (thr * 0.3))), mix)


def even_db(db, up=0.0, bed=False):
    """nothing too weak, nothing too loud: effects are pulled to 5 LU under the voice (half their distance, 9 LU from the weakest to the loudest), beds to 16 under it. up = louder, all together"""
    if bed:
        return float(np.clip(-16 + 0.6 * (db + 21), -22, -11)) + up
    return float(np.clip(-5 + 0.5 * (db + 11.5), -9.5, -0.5)) + up


def level(x, ms=200):
    """loudness over time (dB, about the voice band and up) of a stereo signal"""
    y = signal.sosfilt(signal.butter(2, 120, btype="highpass", fs=SR, output="sos"), x.mean(axis=0))
    k = samples(ms / 1000)
    return 10 * np.log10(np.maximum(signal.fftconvolve(y * y, np.ones(k) / k, mode="same"), 1e-12))


WORDS_HZ = (1000, 4000)  # where consonants live


def band(x):
    return signal.sosfiltfilt(signal.butter(2, WORDS_HZ, btype="bandpass", fs=SR, output="sos"), x, axis=-1)


def ride(fx, voice, up=0.0):
    """hits that fall together add up: hold the effects 1 dB below the voice (+ up) while someone speaks, 2.5 dB above it (+ up) in the pauses, and take most of the band of the consonants
    out of them while someone speaks. Returns the effects and the share of the speech in which the voice is 3 dB or more over them in that band"""
    v = level(voice)
    top = np.percentile(v[v > v.max() - 25], 60)
    talk = signal.fftconvolve((v > top - 14).astype(float), np.ones(samples(0.25)) / samples(0.25), mode="same") > 0.15
    fx = fx * db_to_gain(ndimage.uniform_filter1d(np.where(talk, 0.0, 3.0), samples(0.2)))  # the pauses belong to the effects
    fx = fx - band(fx) * ndimage.uniform_filter1d(np.where(talk, 0.85, 0.0), samples(0.15))
    cut = np.minimum(0, np.where(talk, top - 1.0, top + 2.5) + up - level(fx))
    k = samples(0.03)
    low = -ndimage.maximum_filter1d(-cut, 2 * k)  # the gain is down before the hit comes
    out = fx * db_to_gain(ndimage.uniform_filter1d(low, k))
    word = v > top - 10
    return out, float(np.mean((level(band(voice)) - level(band(out)))[word] >= 3))


def cue_time(c, fps):
    if "t" in c:
        return float(c["t"])
    if "f" in c:
        return float(c["f"]) / fps
    raise SystemExit(f"cue without 'f' or 't': {c}")


def load_cue(c, lib, base_dir):
    if "file" in c:
        p = c["file"] if os.path.isabs(c["file"]) else os.path.join(base_dir, c["file"])
        x, _ = read_audio(p, SR)
    elif "sfx" in c:
        if lib is None:
            raise SystemExit("cues use the sound library ('sfx'): pass --sfx-lib FOLDER or set SFX_LIB")
        try:
            x = lib.get(c["sfx"], seed=int(c.get("seed", 0)))
        except KeyError as err:
            raise SystemExit(f"cue at {c.get('f', c.get('t'))}: {err}")
    else:
        raise SystemExit(f"cue needs 'sfx' or 'file': {c}")
    x = np.nan_to_num(np.asarray(x, float))
    if c.get("rate", 1.0) != 1.0:
        x = sfxlib.vary(x, float(c["rate"]))
    if "max" in c:
        n = samples(float(c["max"]))
        x = x[..., :n].copy()
        f = min(samples(0.01), x.shape[-1])
        if f > 0:
            x[..., -f:] *= np.linspace(1, 0, f)
    return x


def main():
    ap = argparse.ArgumentParser(
        description="Mix voice + timed sound effects + music bed to -14 LUFS / -1 dBTP and report gaps.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__ + """
examples:
  python sound.py --voice voice_en.wav --cues cues.json --sfx-lib my_sfx --out mix_en.wav
  python sound.py --voice voice_en.wav --cues cues.json --music bed.mp3 --fps 30 --out mix_en.wav
  python sound.py --voice voice_en.wav --cues cues.json --music bed.wav --music-lu 20 --ambience birds.wav --out mix.wav

Sounds: the kit ships none. Use your own CC0 sounds (freesound.org filtered by CC0, Kenney/OpenGameArt CC0 packs)
indexed with  python sfxlib.py build-index FOLDER.
required pip packages: numpy scipy   (optional: soundfile; non-WAV inputs otherwise need ffmpeg on the PATH)""")
    ap.add_argument("--voice", required=True, help="the narration (wav, or mp3/ogg/flac with soundfile or ffmpeg)")
    ap.add_argument("--cues", required=True, help="cues.json: list of timed effects (format above)")
    ap.add_argument("--out", required=True, help="output WAV (48 kHz stereo 24-bit)")
    ap.add_argument("--sfx-lib", default=os.environ.get("SFX_LIB"), help="sound library root with index.json (default: $SFX_LIB)")
    ap.add_argument("--music", help="music bed file; looped to the voice length (optional)")
    ap.add_argument("--music-lu", type=float, default=15.0, help="music level under the voice in LU before ducking (default 15)")
    ap.add_argument("--duck-db", type=float, default=8.0, help="how much the music drops while someone speaks (default 8 dB)")
    ap.add_argument("--ambience", help="ambience bed file (birds, wind, crowd...); looped, 26 LU under the voice (optional)")
    ap.add_argument("--ambience-lu", type=float, default=26.0, help="ambience level under the voice in LU (default 26)")
    ap.add_argument("--even", type=float, default=6.0, help="all effects louder by so many dB after they were evened out: weak ones up, loud ones down, short clicks no higher than the voice (default 6)")
    ap.add_argument("--plain", action="store_true", help="every effect as loud as its cue says, for the shorts finished before --even became the default")
    ap.add_argument("--fps", type=float, default=30.0, help="frame rate used for cues given in frames (default 30)")
    ap.add_argument("--target", type=float, default=TARGET_LUFS, help="integrated loudness of the mix (default -14 LUFS)")
    ap.add_argument("--ceiling", type=float, default=CEILING_DBTP, help="true-peak ceiling (default -1 dBTP)")
    a = ap.parse_args()
    if a.plain:
        a.even = None

    voice, _ = read_audio(a.voice, SR)
    voice = stereo(voice.mean(axis=0))
    n = voice.shape[1]
    dur = n / SR
    lv = integrated(voice)
    if not np.isfinite(lv):
        raise SystemExit(f"the voice is silent: {a.voice}")

    # effects
    with open(a.cues, encoding="utf-8") as fh:
        cues = json.load(fh)
    for c in cues:
        c["_t"] = cue_time(c, a.fps)
    cues.sort(key=lambda c: c["_t"])
    lib = sfxlib.Library(a.sfx_lib) if a.sfx_lib and any("sfx" in c for c in cues) else None
    base_dir = os.path.dirname(os.path.abspath(a.cues))
    fx, vp = np.zeros((2, n)), np.abs(voice).max()
    for c in cues:
        x = load_cue(c, lib, base_dir)
        db = float(c.get("db", -9.0))
        x = normalize(stereo(x), lv + (even_db(db, a.even, c.get("bed", False)) if a.even is not None else db), "momentary")
        if a.even is not None:  # a click of 20 ms measured over 400 ms comes out far too high
            x = x * min(1.0, vp / max(1e-9, np.abs(x).max()))
        if np.allclose(x[0], x[1]):
            x = pan_mono(x[0], float(c.get("pan", 0.0)))
        place(fx, x, c["_t"])

    if a.even is not None:
        fx, clear = ride(fx, voice, a.even)

    def bed(path, lu):
        m, _ = read_audio(path, SR)
        m = stereo(m)
        m = np.tile(m, (1, int(np.ceil(n / m.shape[1]))))[:, :n]
        return normalize(m, lv - lu, "integrated")

    # ambience (optional), very low
    amb = np.zeros((2, n))
    if a.ambience:
        amb = bed(a.ambience, a.ambience_lu)
        k = min(samples(0.5), n // 2)
        amb[:, :k] *= np.linspace(0, 1, k)
        amb[:, n - k:] *= np.linspace(1, 0, k)

    # music (optional): ducked under the voice
    mus = np.zeros((2, n))
    if a.music:
        mus = bed(a.music, a.music_lu)
        env = lowpass(np.abs(voice[0]), 4.0)
        env = np.abs(env) / (np.percentile(np.abs(env), 95) + 1e-9)
        mus = mus * db_to_gain(-a.duck_db * np.clip(env * 2.0, 0, 1))[None, :]
        k = min(samples(0.4), n // 2)
        mus[:, :k] *= np.linspace(0, 1, k)
        mus[:, n - k:] *= np.linspace(1, 0, k)

    # level and peak: target LUFS and the true-peak ceiling
    mix = voice + fx + amb + mus
    for _ in range(16):
        mix = mix * db_to_gain(a.target - integrated(mix))
        if true_peak(mix) <= a.ceiling:
            break
        mix = soft_limit(mix, a.ceiling - 1.0)
    tp = true_peak(mix)
    if tp > a.ceiling:  # last resort: lower the whole mix (loudness ends a little under target)
        mix = mix * db_to_gain(a.ceiling - tp - 0.05)
    write_wav(a.out, mix)

    # report
    lm, tp = integrated(mix), true_peak(mix)
    lmus = integrated(mus) if a.music else float("nan")
    ts = [c["_t"] for c in cues]
    gaps = [(round(x0, 2), round(x1, 2)) for x0, x1 in zip([0.0] + ts, ts + [dur]) if x1 - x0 > GAP_WARN_S]
    print(f"duration {dur:.2f} s | {len(cues)} effects ({len(cues) / dur:.2f} per s) | voice {lv:.1f} LUFS")
    print(f"mix {lm:.1f} LUFS | true peak {tp:.1f} dBTP"
          + (f" | music {lv - lmus:.1f} LU under the voice (after ducking)" if a.music else " | no music"))
    ok = abs(lm - a.target) <= 0.5 and tp <= a.ceiling + 0.05
    print(("PASS" if ok else "FAIL") + f" loudness/peak (target {a.target:.0f} LUFS, ceiling {a.ceiling:.0f} dBTP)")
    print(("WARN gaps of more than 4 s with no effect: %s" % gaps) if gaps else "PASS no gap of more than 4 s without an effect")
    if a.even is not None:
        print(("PASS" if clear >= 0.7 else "FAIL") + f" the words stay clear of the effects in {100 * clear:.0f} % of the speech (70 or more)")  # measured: at 73 % speech recognition hears 86 % of the words, 89 % from the bare voice
    if not cues or cues[0]["_t"] > 0.1:
        print("WARN no hit on frame 0: the first frame should land with a sound")
    else:
        print("PASS hit on frame 0")
    print(f"wrote {a.out}")


if __name__ == "__main__":
    main()
