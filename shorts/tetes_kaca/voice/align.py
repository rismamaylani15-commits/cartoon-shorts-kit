"""Word times of a take: whisper hears it without a prompt, then every word of the script takes the time of the word heard at its place
   (words whisper missed or misheard share the gap between their neighbours by length).   python align.py voice_b.wav ../voice_id.txt words_b.json"""
import difflib, json, re, sys
import numpy as np, soundfile as sf
from scipy import signal
from faster_whisper import WhisperModel
wav, txt, out = sys.argv[1:4]
y, sr = sf.read(wav); a16 = signal.resample_poly(y.astype(np.float32), 1, 3)
m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
segs, _ = m.transcribe(a16, word_timestamps=True, language="id", condition_on_previous_text=False, beam_size=5)
H = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
S = open(txt, encoding="utf-8").read().split()
n = lambda s: re.sub(r"[^a-z]", "", s.lower())
hs = "".join(n(h[0]) for h in H); ht = [t for w, a, b in H for t in np.linspace(a, b, len(n(w)) + 1)[:-1]] ; he = [t for w, a, b in H for t in np.linspace(a, b, len(n(w)) + 1)[1:]]
ss = "".join(map(n, S)); A = np.full(len(ss), np.nan); B = A.copy()
hit = 0
for i, j, k in difflib.SequenceMatcher(None, ss, hs, autojunk=False).get_matching_blocks():
    A[i:i + k] = ht[j:j + k]; B[i:i + k] = he[j:j + k]; hit += k
x = np.arange(len(ss)); ok = ~np.isnan(A)
A = np.interp(x, x[ok], A[ok]); B = np.interp(x, x[ok], B[ok])
o, p = [], 0
for w in S:
    k = len(n(w)); o.append({"w": w, "a": round(float(A[p]), 3), "b": round(float(max(B[p + k - 1], A[p] + 0.06)), 3)}); p += k
for u, v in zip(o, o[1:]):
    v["a"] = max(v["a"], round(u["a"] + 0.05, 3)); u["b"] = min(u["b"], v["a"])
json.dump(o, open(out, "w"), ensure_ascii=False, indent=0)
print(wav, f"{len(y) / sr:.2f} s, {len(H)} heard, {100 * hit / len(ss):.1f} % of the letters matched")
print(" ".join(h[0] for h in H))
