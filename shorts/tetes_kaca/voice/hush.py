"""The still beat of the story: 0.45 s of silence after "Hening." (the takes run on too fast there). python hush.py voice_b.wav words_b.json -> voice.wav + words_id.json"""
import json, sys
import numpy as np, soundfile as sf
wav, words = sys.argv[1:3]; GAP = 0.45
y, sr = sf.read(wav); w = json.load(open(words)); i = next(k for k, x in enumerate(w) if x["w"] == "Hening.")
a, b = w[i]["a"], w[i + 1]["a"]
e = np.array([np.sqrt((y[int(t * sr):int((t + 0.02) * sr)] ** 2).mean()) for t in np.arange(a, b + 0.3, 0.01)])
cut = a + 0.2 + 0.01 * int(np.argmin(e[20:])); k = int(cut * sr); f = int(0.01 * sr)
y[k - f:k] *= np.linspace(1, 0, f); y[k:k + f] *= np.linspace(0, 1, f)
sf.write("voice.wav", np.concatenate([y[:k], np.zeros(int(GAP * sr)), y[k:]]), sr, subtype="PCM_24")
for x in w[i + 1:]:
    x["a"] = round(x["a"] + GAP, 3); x["b"] = round(x["b"] + GAP, 3)
w[i]["b"] = min(w[i]["b"], round(cut, 3))
json.dump(w, open("words_id.json", "w"), ensure_ascii=False, indent=0)
print(f"cut at {cut:.2f} s (level {e[20:].min():.4f}), now {len(y) / sr + GAP:.2f} s")
