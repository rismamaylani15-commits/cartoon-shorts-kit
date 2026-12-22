"""Tetes kaca: the final sound. python shorts/tetes_kaca/voice/mix.py effects.wav out.wav

The voice is not processed. The effects (audio/film_sound.mjs) sit under it and step back a little while he speaks. The music is a lute, plucked in numpy here,
so nothing is borrowed; it is about 20 LU under the voice. In the hush after the snap (72.3 to 73.4 s) music and effects are silent.
"""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../../audio"))
from loudness import SR, db_to_gain, integrated, normalize, read_audio, stereo, true_peak, write_wav  # noqa: E402
from sound import soft_limit  # noqa: E402

LENGTH = 84.8
HUSH = (72.3, 73.4)
MUSIC_UNDER, EFFECTS_UNDER, DUCK = 20.0, 9.0, 4.0  # LU, LU, dB
N = round(LENGTH * SR)
T = np.arange(N) / SR


def pluck(hz, seconds, seed):
    """one string of a lute (Karplus-Strong)"""
    from scipy.signal import lfilter

    p = int(round(SR / hz - 0.5))
    burst = np.zeros(int(seconds * SR))
    noise = np.random.default_rng(seed).uniform(-1, 1, p)
    burst[:p] = np.convolve(noise, np.ones(6) / 6, mode="same")
    a = np.zeros(p + 2)
    a[0], a[p], a[p + 1] = 1, -0.4975, -0.4975
    x = lfilter([1.0], a, burst)
    return x * np.minimum(1, np.arange(len(x))[::-1] / (0.05 * SR))


def music():
    """a slow dance in D minor, 96 beats a minute; the glass cell under water keeps only the high, thin notes"""
    out, beat = np.zeros((2, N + 4 * SR)), 60 / 96
    chords = [(38, 62, 65, 69), (36, 60, 64, 67), (34, 58, 62, 65), (33, 57, 61, 64)]
    pattern = [0, 2, 3, 2, 1, 2, 3, 2]
    k = 0
    while k * beat / 2 < LENGTH - 0.4:
        t = k * beat / 2
        note = chords[(k // 8) % 4][pattern[k % 8]] + (12 if 47.2 <= t < 66.1 else 0)
        x = pluck(440 * 2 ** ((note - 69) / 12), 2.2, k) * (1.0 if k % 8 == 0 else 0.6)
        i, pan = round(t * SR), 0.25 * np.sin(k * 1.7)
        out[0, i : i + len(x)] += x * (1 - pan)
        out[1, i : i + len(x)] += x * (1 + pan)
        k += 1
    return out[:, :N]


def follow(x, ms):
    """slow envelope of a mono signal, 0..1"""
    n = int(ms * SR / 1000)
    e = np.convolve(np.abs(x), np.ones(n) / n, mode="same")
    return np.clip(e / (np.percentile(e, 80) + 1e-9), 0, 1)


def fit(x):
    x = stereo(x)
    return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]


def main(effects, target):
    voice = fit(read_audio(os.path.join(HERE, "voice.wav"))[0])
    fx = fit(read_audio(effects)[0])
    loud = integrated(voice)
    hush = 1 - np.clip(np.minimum(T - HUSH[0], HUSH[1] - T) / 0.08, 0, 1)
    talk = follow(voice.mean(0), 180)
    fx = fx * db_to_gain(loud - EFFECTS_UNDER - integrated(fx)) * hush * db_to_gain(-DUCK * talk)
    song = music() * hush * np.clip(np.minimum(T / 0.4, (LENGTH - T) / 0.4), 0, 1)
    song = song * db_to_gain(loud - MUSIC_UNDER - integrated(song))
    fx = soft_limit(fx, thr_db=loud + 11)  # a blow may stand out, it may not push the voice down
    mix = normalize(voice + fx + song, -14.0)
    mix = soft_limit(mix)
    mix *= min(1.0, db_to_gain(-1.0 - true_peak(mix)))
    fade = np.minimum(1, (LENGTH - T) / 0.03)
    write_wav(target, mix * fade)
    print(f"{target}: {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP; effects {loud - integrated(fx):.1f} LU and music {loud - integrated(song):.1f} LU under the voice")


main(*sys.argv[1:3])
