// Babi Ngepet · THE PEOPLE as data: the man who orders the pig, his eight friends, his neighbours, two officers, the courier, the press. No names, no likeness of the real people of 2021, no sign of any faith.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const hair = (style: string, color = "#2a2228") => ({ t: "hair", style, color }) as Hat, celana = (color: string) => ({ t: "band", color, s0: -0.1, s1: 0.2 }) as const, sarung = (color: string, line: string): NonNullable<DrawnStyle["body"]>["layers"] => [{ t: "band", color, s0: -0.1, s1: 0.32 }, { t: "band", color: line, s0: 0.05, s1: 0.09 }, { t: "band", color: line, s0: 0.2, s1: 0.24 }];
export const PEOPLE = {
  /** the hero: slick hair with a parting, round glasses, a neat batik shirt in gold and wine red, grey trousers */
  tokoh: { hats: [hair("sidepart", "#231d28")], wear: { glasses: "round" }, body: { shape: "bean", base: "#8c2436", layers: [{ t: "batik", base: "#8c2436", color: "#f2bf52", motif: "kawung", s0: 0.2, s1: 1 }, { t: "collar", color: "#6e1a2a" }, { t: "buttons", color: "#ffe2a0" }, celana("#4a4f66")] } },
  // the eight friends, each a colour of his own
  penangkap: { hats: [hair("spiky")], wear: { stubble: true }, body: { shape: "barrel", base: "#ef7a24", layers: [{ t: "stripes", color: "#c95d12" }, celana("#34405e")] } },
  saksi: { hats: [hair("curly", "#33262a")], wear: { mustache: { kind: "brush", color: "#33262a" } }, body: { shape: "slim", base: "#2f7fd0", layers: [{ t: "check", color: "#2467ad" }, { t: "collar", color: "#1f5a9a" }, celana("#5a4636")] } },
  kawan3: { hats: [{ t: "flatcap", color: "#6d5a48" }], body: { shape: "round", base: "#45a868", layers: [{ t: "band", color: "#eaf3d8", s0: 0.5, s1: 0.64 }, celana("#3a3648")] } },
  kawan4: { hats: [hair("curtain")], body: { shape: "slim", base: "#f4d14e", layers: [{ t: "pocket", side: 1, s: 0.6 }, celana("#2f4f78")] } },
  kawan5: { hats: [hair("bowl")], body: { shape: "bean", base: "#b85fc0", layers: [{ t: "dots", color: "#e7b7ea" }, celana("#40405a")] } },
  kawan6: { hats: [{ t: "knit", color: "#c8403c" }], wear: { beard: { color: "#2a2228", style: "goatee" } }, body: { shape: "barrel", base: "#e9e3d6", layers: [{ t: "open", color: "#d6463c", top: 0.2, s: 0.45 }, celana("#54483e")] } },
  kawan7: { hats: [hair("messy", "#3a2a26")], body: { shape: "bean", base: "#36b0b8", layers: [{ t: "hoodie", cord: "#ffffff" }, celana("#4b4b55")] } },
  kawan8: { hats: [hair("bald")], wear: { glasses: "shades" }, body: { shape: "round", base: "#3b3f55", layers: [{ t: "stripes", color: "#575d7a" }, celana("#7a6248")] } },
  // the neighbours
  bude: { hats: [{ t: "bun", color: "#2a2228", flower: "#ff8fb0" }], body: { shape: "bell", base: "#d8488c", layers: [{ t: "open", color: "#fdeedd", top: 0.12, s: 0.6 }, { t: "batik", base: "#40305e", color: "#f0d3a0", motif: "parang", s0: -0.1, s1: 0.28 }] } },
  pakde: { hats: [hair("crop", "#8f8a94")], wear: { mustache: { kind: "walrus", color: "#8f8a94" } }, body: { shape: "barrel", base: "#fbf8ef", layers: sarung("#2f7a5a", "#e9d27a") } },
  mbok: { hats: [{ t: "bun", color: "#c9c4c8" }], body: { shape: "bell", base: "#4f9c4a", layers: [{ t: "open", color: "#f7efd8", top: 0.12, s: 0.6 }, { t: "batik", base: "#6a3a22", color: "#f4dcaa", motif: "kawung", s0: -0.1, s1: 0.28 }] } },
  mas: { hats: [hair("quiff")], body: { shape: "slim", base: "#5fb4ec", layers: sarung("#8a2f4a", "#f3c7a0") } },
  mbak: { hats: [hair("bob", "#33262a")], body: { shape: "bell", base: "#f7b733", layers: [{ t: "dots", color: "#fff1c4" }] } },
  // the rest
  polisi: { hats: [{ t: "cop", color: "#5b4632", hair: "#2a2228" }], wear: { mustache: { kind: "brush", color: "#2a2228" } }, body: { shape: "barrel", base: "#a98458", layers: [{ t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#2f2620", buckle: "#f2c84b" }, { t: "badge", side: 1 }, celana("#5b4632")] } },
  polisi2: { hats: [{ t: "cop", color: "#5b4632", hair: "#2a2228" }], body: { shape: "slim", base: "#a98458", layers: [{ t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#2f2620", buckle: "#f2c84b" }, { t: "badge", side: 1 }, celana("#5b4632")] } },
  kurir: { hats: [hair("crop"), { t: "visor", color: "#e8452e" }], body: { shape: "bean", base: "#e8452e", layers: [{ t: "band", color: "#ffd9a8", s0: 0.44, s1: 0.56 }, { t: "collar", color: "#a82a1a" }, celana("#3a3a4a")] } },
  wartawan: { hats: [hair("wavy", "#4a2f26")], wear: { glasses: "aviator" }, body: { shape: "slim", base: "#6f7f4a", layers: [{ t: "open", color: "#f1ead8", top: 0.2, s: 0.4 }, { t: "pocket", side: 1, s: 0.55 }, celana("#40465a")] } },
  wartawan2: { hats: [hair("ponytail", "#2a2228")], body: { shape: "bell", base: "#3c5fa8", layers: [{ t: "open", color: "#ffffff", top: 0.16, s: 0.5 }] } },
} satisfies Record<string, DrawnStyle>;
export const KAWAN = ["penangkap", "saksi", "kawan3", "kawan4", "kawan5", "kawan6", "kawan7", "kawan8"] as const;
/** the small pictures of the crowd, by row */
export const CROWD: DrawnStyle[] = [PEOPLE.pakde, PEOPLE.bude, PEOPLE.mas, PEOPLE.mbak, PEOPLE.mbok, PEOPLE.kawan3];
