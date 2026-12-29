// Kaca Tegang · THE PEOPLE as data: the glass maker who shows it all, the woman who measures, the man in the bathroom, a factory hand; Prince Rupert, King Charles II and three learned men (their clothes, no likeness); the crowd in the narrow door.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const hair = (style: string, color = "#2a2228") => ({ t: "hair", style, color }) as Hat, celana = (color: string) => ({ t: "band", color, s0: -0.1, s1: 0.2 }) as const, WIG = "#f4eee6";
export const PEOPLE = {
  /** the hero: messy copper hair, round glasses, a sun-yellow shirt under teal overalls */
  tokoh: { hats: [hair("messy", "#b5522a")], wear: { glasses: "round" }, body: { shape: "bean", base: "#f7b72e", layers: [{ t: "overalls", color: "#1f7f8c" }] } },
  /** the woman who measures: black bob, white coat over a coral blouse */
  peneliti: { hats: [hair("bob", "#2a2230")], body: { shape: "bell", base: "#fbf8f2", layers: [{ t: "open", color: "#f0634e", top: 0.12, s: 0.55 }, { t: "pocket", side: 1, s: 0.45 }] } },
  /** at home: striped pyjamas, hair on end */
  warga: { hats: [hair("spiky", "#33262a")], wear: { mustache: { kind: "brush", color: "#33262a" } }, body: { shape: "barrel", base: "#8fc7ee", layers: [{ t: "stripes", color: "#4f8fcb" }, { t: "buttons", color: "#ffffff" }] } },
  /** at the factory: a yellow cap, a blue overall, gloves are not needed */
  pabrik: { hats: [{ t: "visor", color: "#f2b51f" }], wear: { stubble: true }, body: { shape: "barrel", base: "#e9e4d8", layers: [{ t: "overalls", color: "#2f62b8" }] } },
  // the seventeenth century
  rupert: { hats: [hair("wavy", "#3a2622")], body: { shape: "slim", base: "#6a2f8f", layers: [{ t: "scarf", color: "#fdf6ea" }, { t: "band", color: "#ef8f2a", s0: 0.36, s1: 0.46 }, { t: "buttons", color: "#ffd257", n: 4 }, celana("#3a2a4a")] } },
  raja: { hats: [hair("curly", "#231a20")], wear: { mustache: { kind: "thin", color: "#231a20" } }, body: { shape: "barrel", base: "#c8322e", layers: [{ t: "scarf", color: "#fdf6ea" }, { t: "belt", color: "#ffd257", buckle: "#fff0b0" }, { t: "buttons", color: "#ffd257", n: 3 }] } },
  ilmuwan1: { hats: [{ t: "hair", style: "wig", color: WIG }], wear: { glasses: "monocle" }, body: { shape: "round", base: "#2f7fb8", layers: [{ t: "scarf", color: "#fffaf2" }, { t: "buttons", color: "#ffd257", n: 4 }] } },
  ilmuwan2: { hats: [{ t: "hair", style: "bob", color: "#c9b9a8" }], wear: { glasses: "round" }, body: { shape: "slim", base: "#3f8f58", layers: [{ t: "bow", color: "#fffaf2" }, { t: "buttons", color: "#ffd257", n: 4 }] } },
  ilmuwan3: { hats: [{ t: "hair", style: "wig", color: "#e2d6c6" }], wear: { mustache: { kind: "handlebar", color: "#a89684" } }, body: { shape: "barrel", base: "#8a4a2a", layers: [{ t: "scarf", color: "#fffaf2" }, { t: "belt", color: "#3a2a26", buckle: "#ffd257" }] } },
  // the crowd in the door
  desak1: { hats: [hair("crop")], body: { shape: "barrel", base: "#ef5b3c", layers: [{ t: "stripes", color: "#c8402a" }, celana("#34405e")] } },
  desak2: { hats: [{ t: "bun", color: "#2a2228", flower: "#ffd257" }], body: { shape: "bell", base: "#c94f9c", layers: [{ t: "dots", color: "#ffc7e4" }] } },
  desak3: { hats: [{ t: "flatcap", color: "#5a6a3a" }], wear: { mustache: { kind: "walrus", color: "#6a5a50" } }, body: { shape: "round", base: "#58a84e", layers: [{ t: "suspenders", color: "#3a3040" }, celana("#5a4636")] } },
  desak4: { hats: [hair("ponytail", "#6a3422")], body: { shape: "slim", base: "#3aa6c8", layers: [{ t: "hoodie", cord: "#ffffff" }, celana("#40405a")] } },
  desak5: { hats: [hair("bald")], wear: { glasses: "shades" }, body: { shape: "barrel", base: "#7a5ad0", layers: [{ t: "tie", color: "#ffd257" }, celana("#33303f")] } },
  desak6: { hats: [{ t: "knit", color: "#e8a02a", tail: "pom" }], body: { shape: "bean", base: "#e9dcc4", layers: [{ t: "check", color: "#c8a878" }, celana("#4a5a78")] } },
} satisfies Record<string, DrawnStyle>;
export const DESAK = ["desak1", "desak2", "desak3", "desak4", "desak5", "desak6"] as const;
