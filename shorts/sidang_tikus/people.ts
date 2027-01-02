// Sidang Tikus · THE PEOPLE as data: everybody invented (no likeness, no name).
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const hair = (style: string, color: string) => ({ t: "hair", style, color }) as Hat,
  brim = (crown: [number, number, number], b: [number, number], color: string, band: string, sideburn?: string): Hat => ({ t: "brim", crown, brim: b, color, band, bandH: 0.06, y: -0.28, sideburn }) as Hat;
export const PEOPLE = {
  /** the young lawyer: messy hair, round glasses, a blue coat with a big white collar, a bit too large for him */
  muda: { hats: [hair("tuft", "#7a4a26")], wear: { glasses: "round", freckles: true }, body: { shape: "slim", base: "#2f62b4", layers: [{ t: "scarf", color: "#fffaf0" }, { t: "buttons", color: "#ffd257", n: 3 }, { t: "belt", color: "#4a2f20", buckle: "#ffd257" }, { t: "band", color: "#244c90", s0: -0.1, s1: 0.24 }] } },
  /** the prosecutor: round, a red robe with white fur, a proud moustache */
  jaksa: { hats: [brim([0.34, 0.3, 0.9], [0.5, 0.06], "#8f1f2a", "#f0b93a", "#2e2024")], wear: { mustache: { kind: "walrus", color: "#2e2024" } }, body: { shape: "round", base: "#c42f30", layers: [{ t: "scarf", color: "#fff6ea" }, { t: "chain", color: "#f6c445" }, { t: "belt", color: "#5a1f22", buckle: "#ffd257" }] } },
  /** the old judge: black hat, black robe, a white beard */
  hakim: { hats: [brim([0.36, 0.26, 0.85], [0.56, 0.07], "#33293c", "#f0b93a", "#efe9e2")], wear: { beard: "#efe9e2" }, body: { shape: "barrel", base: "#3c3248", layers: [{ t: "scarf", color: "#fffaf0" }, { t: "chain", color: "#f6c445" }, { t: "band", color: "#2b2336", s0: -0.1, s1: 0.3 }] } },
  /** who sits and laughs */
  w1: { hats: [{ t: "bun", color: "#d9d2cc" }], wear: {}, body: { shape: "barrel", base: "#8d5aa0", layers: [{ t: "scarf", color: "#f2c65a" }, { t: "band", color: "#6d3f82", s0: -0.1, s1: 0.26 }] } },
  w2: { hats: [{ t: "knit", color: "#3f9a6e", tail: "pom" }], wear: { mustache: { kind: "thin", color: "#6b3f28" } }, body: { shape: "round", base: "#f0b43c", layers: [{ t: "stripes", color: "#d8642f" }, { t: "belt", color: "#4a2f20" }] } },
  w3: { hats: [hair("bob", "#e0a03c")], wear: { freckles: true }, body: { shape: "slim", base: "#3f9a8e", layers: [{ t: "collar", color: "#fdf0dc" }, { t: "belt", color: "#5a3a22" }, { t: "band", color: "#2f7a70", s0: -0.1, s1: 0.28 }] } },
  w4: { hats: [hair("bald", "#8a5a34")], wear: { mustache: { kind: "walrus", color: "#8a5a34" } }, body: { shape: "barrel", base: "#7a9a4a", layers: [{ t: "suspenders", color: "#5a3a22" }, { t: "band", color: "#5c6a3a", s0: -0.1, s1: 0.22 }] } },
  /** the farmers */
  tani1: { hats: [brim([0.32, 0.26, 0.9], [0.62, 0.1], "#f0c860", "#a8482e", "#4a2f26")], wear: { beard: "#4a2f26" }, body: { shape: "slim", base: "#f0dfba", layers: [{ t: "suspenders", color: "#7a4a2c" }, { t: "band", color: "#7a5a3c", s0: -0.1, s1: 0.22 }] } },
  tani2: { hats: [{ t: "bandana", color: "#d8432f", knot: true }], wear: {}, body: { shape: "round", base: "#e8865a", layers: [{ t: "overalls", color: "#4d78a8" }, { t: "belt", color: "#4a2f20" }] } },
  tani3: { hats: [brim([0.32, 0.24, 0.9], [0.58, 0.1], "#e2b45a", "#3f6a4a", "#8a5a34")], wear: { mustache: { kind: "walrus", color: "#8a5a34" } }, body: { shape: "barrel", base: "#6a9a5a", layers: [{ t: "collar", color: "#fdf0dc" }, { t: "belt", color: "#4a2f20" }] } },
  /** the criers: one for the church, three for the villages */
  seru: { hats: [{ t: "turban", color: "#2f6fb0", hair: "#5a3422", feather: "#f6c445" }], wear: {}, body: { shape: "slim", base: "#2f6fb0", layers: [{ t: "check", color: "#5a9ad8" }, { t: "belt", color: "#4a2f20" }] } },
  seru1: { hats: [{ t: "turban", color: "#d8432f", hair: "#3a2622", feather: "#ffe08a" }], wear: { mustache: { kind: "thin", color: "#3a2622" } }, body: { shape: "round", base: "#d8432f", layers: [{ t: "check", color: "#f0885a" }, { t: "belt", color: "#4a2f20" }] } },
  seru2: { hats: [{ t: "turban", color: "#3f9a6e", hair: "#c9822e", feather: "#ff9ab0" }], wear: { freckles: true }, body: { shape: "slim", base: "#3f9a6e", layers: [{ t: "check", color: "#7ac49a" }, { t: "belt", color: "#4a2f20" }] } },
  seru3: { hats: [{ t: "turban", color: "#9a5ab0", hair: "#d9d2cc", feather: "#8ad0f0" }], wear: {}, body: { shape: "barrel", base: "#9a5ab0", layers: [{ t: "check", color: "#c892d8" }, { t: "belt", color: "#4a2f20" }] } },
} satisfies Record<string, DrawnStyle>;
/** the rows of the painted crowd */
export const WARGA: DrawnStyle[] = [PEOPLE.w1, PEOPLE.w2, PEOPLE.w3, PEOPLE.w4, PEOPLE.tani1, PEOPLE.tani2, PEOPLE.tani3, { ...PEOPLE.w3, hats: [hair("bob", "#4a2a20")], body: { ...PEOPLE.w3.body, base: "#e2a13c" } }];
