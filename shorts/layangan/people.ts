// Layangan · THE PEOPLE as data, 1848: a boy with a kite, the engineer, the ferryman who laughs, their neighbours. Invented; no names, no likeness of the real people.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const hair = (style: string, color: string) => ({ t: "hair", style, color }) as Hat, tinggi = (color: string, band: string, sideburn: string): Hat => ({ t: "brim", crown: [0.26, 0.44, 0.1], brim: [0.46, 0.06], color, band, bandH: 0.09, y: -0.3, sideburn });
const insinyur = { hats: [tinggi("#2c3a5e", "#e8b23c", "#5a3a28")], wear: { mustache: { kind: "handlebar", color: "#5a3a28" } } } satisfies Partial<DrawnStyle>;
export const PEOPLE = {
  /** the hero: a flat cap, a long yellow scarf, a coat that has been mended */
  anak: { hats: [hair("tuft", "#b5652c"), { t: "flatcap", color: "#8a4a2c" }], wear: { freckles: true }, body: { shape: "slim", base: "#3f7fae", layers: [{ t: "check", color: "#346c96" }, { t: "band", color: "#4a3a44", s0: -0.1, s1: 0.18 }, { t: "scarf", color: "#ffc93c" }] } },
  /** the engineer: a tall blue hat, a green tail coat; and the same man without his trousers */
  insinyur: { ...insinyur, body: { shape: "slim", base: "#2f8a6b", layers: [{ t: "open", color: "#fdf3dc", top: 0.28, s: 0.62 }, { t: "buttons", color: "#f2c84b" }, { t: "bow", color: "#d8362f" }, { t: "band", color: "#5b4a56", s0: -0.1, s1: 0.14 }] } },
  kolor: { ...insinyur, body: { shape: "slim", base: "#fbf1e2", layers: [{ t: "stripes", color: "#e8776c", period: 0.16, duty: 0.4 }, { t: "buttons", color: "#8a4a3a" }, { t: "bow", color: "#d8362f" }] } },
  /** the ferryman, who lives on carrying people over */
  perahu: { hats: [{ t: "knit", color: "#c8323a", tail: "pom" }], wear: { beard: "#7a4326" }, body: { shape: "round", base: "#f4ead6", layers: [{ t: "stripes", color: "#34588c" }, { t: "suspenders", color: "#6a3f28" }, { t: "band", color: "#4a4658", s0: -0.1, s1: 0.2 }] } },
  // the others who fly kites, and those who pull
  gadis: { hats: [hair("ponytail", "#7a3a24"), { t: "knit", color: "#3f9a8a", tail: "pom" }], body: { shape: "bell", base: "#d85a7c", layers: [{ t: "scarf", color: "#fff1d6" }, { t: "buttons", color: "#fff1d6" }] } },
  topi: { hats: [hair("spiky", "#3a2a2a"), { t: "knit", color: "#f08a2c", tail: "flop" }], body: { shape: "bean", base: "#6a9a4a", layers: [{ t: "open", color: "#f8ecd0", top: 0.24, s: 0.4 }, { t: "belt", color: "#4a3024", s: 0.12 }] } },
  kacamata: { hats: [hair("bowl", "#c99a4a")], wear: { glasses: "round" }, body: { shape: "round", base: "#8a62b4", layers: [{ t: "scarf", color: "#9fdcd0" }, { t: "buttons", color: "#f2c84b" }] } },
  petani: { hats: [{ t: "brim", crown: [0.32, 0.26, 0.9], brim: [0.62, 0.1], color: "#a8784a", band: "#4a2e24", bandH: 0.07, y: -0.3, sideburn: "#3a2a24" }], wear: { mustache: { kind: "walrus", color: "#3a2a24" } }, body: { shape: "barrel", base: "#a94f38", layers: [{ t: "check", color: "#8a3c2a" }, { t: "overalls", color: "#4a5f8a" }] } },
  pandai: { hats: [hair("bald", "#8a5a34")], wear: { beard: "#8a5a34" }, body: { shape: "barrel", base: "#e0a23c", layers: [{ t: "overalls", color: "#6a4632" }] } },
  ibu: { hats: [hair("bob", "#a8552c"), { t: "bandana", color: "#fbf5ea", knot: false }], body: { shape: "bell", base: "#3f8fb0", layers: [{ t: "band", color: "#fbf1dc", s0: -0.1, s1: 0.2 }, { t: "scarf", color: "#e8533f" }] } },
} satisfies Record<string, DrawnStyle>;
/** the small pictures of the crowd, by row */
export const CROWD: DrawnStyle[] = [PEOPLE.petani, PEOPLE.ibu, PEOPLE.topi, PEOPLE.gadis, PEOPLE.pandai, PEOPLE.kacamata];
