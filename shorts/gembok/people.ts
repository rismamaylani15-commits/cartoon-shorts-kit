// Gembok · THE PEOPLE as data: the lock maker, the heir who laughs, the locksmith from America who does not, three judges, the ones who tried, the street of London.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

/** a top hat: every gentleman of 1851 wears one */
const topper = (color: string, band: string, hair: string, tilt = 0): Hat => ({ t: "brim", crown: [0.25, 0.4, 0.12], brim: [0.46, 0.06], color, band, bandH: 0.08, y: -0.3, tilt, sideburn: hair });
export const PEOPLE = {
  /** the lock maker (Joseph Bramah), about 1790 to 1814: bald, white side whiskers, round glasses, a long apron over a mustard coat */
  pembuat: { hats: [{ t: "hair", style: "bald", color: "#f1ebe2" }], wear: { glasses: "round" }, body: { shape: "barrel", base: "#d99a2e", layers: [{ t: "overalls", color: "#3c5a52" }, { t: "collar", color: "#fffaf0" }] } },
  /** the heir of the shop: a dandy with ginger hair, a handlebar moustache, a wine red checked waistcoat and a bow tie */
  penerus: { hats: [{ t: "hair", style: "side", color: "#c9622a" }], wear: { mustache: { kind: "handlebar", color: "#a84c1e" } }, body: { shape: "bean", base: "#8a2f3c", layers: [{ t: "check", color: "#b85a52" }, { t: "chain", color: "#f2c84b" }, { t: "bow", color: "#f0b83a" }] } },
  /** the locksmith from America (Alfred Hobbs): serious; a pale felt hat with a wide brim, a dark chin beard and no moustache, grey-blue shirt, braces */
  hobbs: { hats: [{ t: "brim", crown: [0.27, 0.27, 0.35], brim: [0.6, 0.07], color: "#d8b98a", band: "#7a3a2a", bandH: 0.08, y: -0.3, sideburn: "#3a2620" }], wear: { beard: "#3a2620" }, body: { shape: "slim", base: "#7f9fb8", layers: [{ t: "suspenders", color: "#5a3424" }, { t: "belt", color: "#3a2622", buckle: "#f2c84b", s: 0.12 }] } },
  /** the three judges */
  juri: { hats: [topper("#2c2a36", "#6a6478", "#e6ddd2")], wear: { beard: "#e6ddd2", mustache: { kind: "walrus", color: "#cfc4bc" } }, body: { shape: "barrel", base: "#343a56", layers: [{ t: "open", color: "#f6ead2", top: 0.24, s: 0.5 }, { t: "collar", color: "#fffaf0" }] } },
  juri2: { hats: [topper("#6a5a50", "#3a2a24", "#5a3a26")], wear: { glasses: "round" }, body: { shape: "slim", base: "#5a7a5e", layers: [{ t: "tie", color: "#c9543a", collar: "#fffaf0" }] } },
  juri3: { hats: [{ t: "hair", style: "bald", color: "#5a4638" }], wear: { mustache: { kind: "walrus", color: "#4a382c" } }, body: { shape: "bean", base: "#a8663a", layers: [{ t: "buttons", color: "#f2c84b" }, { t: "scarf", color: "#f3e2bc" }] } },
  /** the ones who tried through the years: a burglar, a sailor, a lady with a hairpin, a smith, a soldier */
  pencoba: { hats: [{ t: "knit", color: "#3a3848" }], wear: { beard: "#6a5446" }, body: { shape: "slim", base: "#f2ead8", layers: [{ t: "stripes", color: "#3a3848" }] } },
  pencoba2: { hats: [{ t: "bandana", color: "#c8323a", dots: "#fff6ea" }], body: { shape: "bean", base: "#3f6f9a", layers: [{ t: "belt", color: "#4a3024", s: 0.12 }] } },
  pencoba3: { hats: [{ t: "hair", style: "bob", color: "#7a3f22" }], body: { shape: "bell", base: "#4f9a8a", layers: [{ t: "scarf", color: "#fff3da" }, { t: "buttons", color: "#f2c84b" }] } },
  pencoba4: { hats: [{ t: "hair", style: "crop", color: "#2f2622" }], wear: { mustache: { kind: "walrus", color: "#2f2622" } }, body: { shape: "barrel", base: "#f0dcb4", layers: [{ t: "overalls", color: "#7a4a2e" }] } },
  pencoba5: { hats: [{ t: "kepi", color: "#c23a34" }], body: { shape: "slim", base: "#c23a34", layers: [{ t: "band", color: "#fff1d6", s0: 0.16, s1: 0.24 }, { t: "buttons", color: "#f2c84b" }] } },
  /** the street */
  warga: { hats: [topper("#3a3444", "#8a3a34", "#8a5a30")], wear: { mustache: { kind: "thin", color: "#8a5a30" } }, body: { shape: "bean", base: "#6a7f9a", layers: [{ t: "open", color: "#f6ead2", top: 0.24, s: 0.5 }] } },
  warga2: { hats: [{ t: "hair", style: "bob", color: "#d9983a" }], body: { shape: "bell", base: "#d8604a", layers: [{ t: "collar", color: "#fffaf0" }, { t: "band", color: "#fbe6d0", s0: -0.1, s1: 0.04 }] } },
  warga3: { hats: [{ t: "flatcap", color: "#8a6a4a" }], body: { shape: "barrel", base: "#e0b050", layers: [{ t: "suspenders", color: "#4a3024" }] } },
  warga4: { hats: [{ t: "hair", style: "bob", color: "#3a2620" }], body: { shape: "bell", base: "#5a8fae", layers: [{ t: "scarf", color: "#f6e2ba" }] } },
} satisfies Record<string, DrawnStyle>;
/** the small pictures of the crowds, and which rows of them a crowd may use */
export const CROWD: DrawnStyle[] = [PEOPLE.warga, PEOPLE.warga2, PEOPLE.warga3, PEOPLE.warga4, PEOPLE.pencoba4, PEOPLE.pencoba5];
export const STREET = [0, 1, 2, 3, 5];
