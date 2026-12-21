"""Fixes the whisper word list against the script: whisper merged the first word into the second and split a few hyphenated words.
   python -I shorts/norton/voice/fix_words.py shorts/norton/voice/words_id.json   (run once, after voice_prep.py)"""
import json, sys
p = sys.argv[1]; w = json.load(open(p))
if w[0]["w"] == "kamu":   # "Bayangkan" is 0.00-0.42 s in the take (energy envelope), "kamu" 0.44-0.64, "bangkrut," from 0.80
    w = [{"w": "Bayangkan", "a": 0.0, "b": 0.42}, {"w": "kamu", "a": 0.44, "b": 0.64}, {**w[1], "a": 0.8}] + w[2:]
out = []
for x in w:
    if x["w"].startswith("-") and out:   # "1850 -an." -> "1850-an.", "kapal -kapal" -> "kapal-kapal"
        out[-1] = {"w": out[-1]["w"] + x["w"], "a": out[-1]["a"], "b": x["b"]}; continue
    out.append({**x, "w": {"seraga": "seragam", "Frisco.": '"Frisco".', "kongres.": "Kongres."}.get(x["w"], x["w"])})
json.dump(out, open(p, "w"), ensure_ascii=False, indent=0)
print(len(out), "words:", " ".join(x["w"] for x in out[:12]), "...")
