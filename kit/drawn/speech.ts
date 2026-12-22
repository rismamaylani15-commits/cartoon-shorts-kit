// KIT · DRAWN SPEECH: the mouth of a talking drawn character, letter by letter, measured frame by frame on the reference:
//   · a new shape every 2-3 frames (8-12 a second), a vowel may stay 4; m, b, p shut the mouth, f, v show the upper lip
//   · from shut to wide open there is always one drawing in between; the wide "a" comes on the vowel that carries the word
//   · the head hardly moves: it dips a little on the word that carries the clause, a brow goes up with it, and the eyes blink in the pause after a clause
// Pure function of the frame. Works on spelling (English, Indonesian and close relatives), so it needs no phonemes, only when each word starts and ends.
import type { MouthShape } from "../character/skeleton";
import type { Word } from "../character/motion";

/** the ten drawings of the reference mouth, in D */
export const LIPS = {
  shut: { w: 0.13, h: 0 },
  M: { w: 0.105, h: 0 },
  A: { w: 0.21, h: 0.15, teeth: 1, tongue: 1 },
  a: { w: 0.18, h: 0.095, teeth: 1, tongue: 1 },
  E: { w: 0.23, h: 0.09, teeth: 1, low: 1 },
  I: { w: 0.2, h: 0.055, teeth: 1 },
  O: { w: 0.125, h: 0.11, round: 1 },
  U: { w: 0.08, h: 0.065, round: 1 },
  N: { w: 0.18, h: 0.042 },
  F: { w: 0.14, h: 0.034, lip: 1 },
} satisfies Record<string, MouthShape>;
type Lip = keyof typeof LIPS;

const SOUND: [RegExp, Lip | ""][] = [
  [/^(oo|ou|ew|ue)/, "U"],
  [/^(ee|ea|ie|ey)/, "E"],
  [/^(ai|ay|au|aw)/, "A"],
  [/^(oa|oi|oy|ow)/, "O"],
  [/^(mb|mp|bb|pp|mm|m|b|p)/, "M"],
  [/^(ph|ff|f|v)/, "F"],
  [/^(wh|w|u)/, "U"],
  [/^a/, "A"],
  [/^e/, "a"],
  [/^[iy]/, "I"],
  [/^o/, "O"],
  [/^(ng|ny|ch|sh|th|ck|gh)/, "N"],
  [/^h/, ""],
  [/^([b-df-hj-np-tv-z])\1?/, "N"],
];
/** the shapes of a written word, one after the other */
export const lipsOf = (word: string): Lip[] => {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length > 3 && /[^aeiou]e$/.test(w)) w = w.slice(0, -1); // a silent e
  const out: Lip[] = [];
  while (w) {
    const hit = SOUND.find(([r]) => r.test(w));
    if (!hit) {
      w = w.slice(1);
      continue;
    }
    if (hit[1] && hit[1] !== out[out.length - 1]) out.push(hit[1]);
    w = w.slice(hit[0].exec(w)![0].length);
  }
  if (!out.length) return ["a"]; // a number or a sign
  const wide = out.indexOf("A");
  return wide < 0 ? out.map((l) => l) : out.map((l, i) => (l === "A" && i !== wide ? "a" : l)); // one wide open mouth in a word
};
const VOWEL = /[AaEIOU]/;
interface Beat {
  f: number;
  lip: Lip;
}
interface Line {
  beats: Beat[];
  end: number;
  /** the word that carries each clause, and the pause after it */ strong: Word[];
  gaps: [number, number][];
}
const lines = new WeakMap<Word[], Line>();
/** the mouth drawings of a line, the stressed words and the pauses */
export const line = (words: Word[]): Line => {
  const had = lines.get(words);
  if (had) return had;
  const beats: Beat[] = [],
    strong: Word[] = [],
    gaps: [number, number][] = [];
  let clause: Word[] = [];
  words.forEach((w, i) => {
    let l = lipsOf(w.t);
    const room = Math.max(1, Math.floor((w.f1 - w.f0) / 2)); // 2 frames is the shortest drawing
    for (const weak of ["N", "I", "U", "F"] as Lip[]) while (l.length > room && l.length > 1 && l.includes(weak)) l.splice(l.lastIndexOf(weak), 1);
    l = l.slice(0, room);
    const weight = l.map((v) => (VOWEL.test(v) ? 2 : 1)),
      all = weight.reduce((a, b) => a + b, 0),
      extra = w.f1 - w.f0 - 2 * l.length;
    let f = w.f0,
      sum = 0;
    l.forEach((lip, j) => {
      beats.push({ f, lip });
      sum += weight[j];
      f = w.f0 + 2 * (j + 1) + Math.round((extra * sum) / all);
    });
    clause.push(w);
    const next = words[i + 1],
      gap = next ? next.f0 - w.f1 : 99;
    if (gap > 2) beats.push({ f: w.f1, lip: "shut" });
    if (gap > 4 || /[.,!?:;]$/.test(w.t)) {
      strong.push(clause.reduce((a, b) => (b.t.length > a.t.length ? b : a)));
      if (next && gap > 4) gaps.push([w.f1, next.f0]);
      clause = [];
    }
  });
  const out = { beats, end: words.length ? words[words.length - 1].f1 : 0, strong, gaps };
  lines.set(words, out);
  return out;
};
const half = (a: MouthShape, b: MouthShape): MouthShape => ({ ...b, w: (a.w + b.w) / 2, h: (a.h + b.h) / 2, low: 0 });
/** the mouth at frame f; null = the character is not talking */
export const lips = (f: number, words: Word[]): MouthShape | null => {
  const { beats, end } = line(words);
  if (!beats.length || f < beats[0].f || f >= end) return null;
  let i = beats.length - 1;
  while (i > 0 && beats[i].f > f) i--;
  const to: MouthShape = LIPS[beats[i].lip],
    from: MouthShape = i ? LIPS[beats[i - 1].lip] : LIPS.shut;
  return f - beats[i].f < 1 && to.h - from.h > 0.06 ? half(from, to) : to; // the drawing in between
};
/** 0..1: how strongly the word of frame f carries the clause (a soft hill over the word) */
export const stress = (f: number, words: Word[]) => {
  for (const w of line(words).strong) {
    const u = (f - w.f0 + 2) / (w.f1 - w.f0 + 5);
    if (u > 0 && u < 1) return Math.sin(Math.PI * Math.sqrt(u)) ** 2;
  }
  return 0;
};
/** words with times from a sentence: `at` s, `rate` words a second. For a scratch voice or a film without one; a real voice gives its own times */
export const spread = (text: string, at: number, rate = 3.2, fps = 30): Word[] => {
  let t = at;
  return text.split(/\s+/).map((w) => {
    const len = Math.max(0.12, (0.45 + 0.11 * w.replace(/[^a-z]/gi, "").length) / rate),
      out = { t: w, f0: Math.round(t * fps), f1: Math.round((t + len) * fps) };
    t += len + (/[.!?]$/.test(w) ? 0.34 : /[,:;]$/.test(w) ? 0.2 : 0);
    return out;
  });
};
