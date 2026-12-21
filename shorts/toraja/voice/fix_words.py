"""Fixes the whisper word list against the script (spelling, hyphen splits, merged words).
   python -I shorts/toraja/voice/fix_words.py shorts/toraja/voice/words_id.json   (run once, after voice_prep.py)"""
import json, sys
p = sys.argv[1]; w = json.load(open(p))
SPELL = {"Bayangkan,": "Bayangkan", "Tanah": "Tana", "-telan,": "-pelan,", "diberikan": "diberi", "camata,": "kacamata,", "roko.": "rokok.", "Conan": "Konon"}
out = []
for x in w:
    x = {**x, "w": SPELL.get(x["w"], x["w"])}
    if x["w"] == "-persatu.":   # "satu -persatu." -> "satu per satu."
        m = (x["a"] + x["b"]) / 2; out += [{"w": "per", "a": x["a"], "b": m}, {"w": "satu.", "a": m, "b": x["b"]}]; continue
    if x["w"] == "didalamnya":
        m = x["a"] + 0.12; out += [{"w": "di", "a": x["a"], "b": m}, {"w": "dalamnya", "a": m, "b": x["b"]}]; continue
    if (x["w"].startswith("-") or x["w"].startswith("'")) and out:   # "keluarga -keluarga", "Ma 'nene."
        out[-1] = {"w": out[-1]["w"] + x["w"], "a": out[-1]["a"], "b": x["b"]}; continue
    out.append(x)
json.dump(out, open(p, "w"), ensure_ascii=False, indent=0)
print(len(out), "words:", " ".join(x["w"] for x in out))
