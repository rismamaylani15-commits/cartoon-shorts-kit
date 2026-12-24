// Kapal raja · THE PEOPLE as data: the king who wants more guns, his captain, his admiral, the shipbuilder, sailors, townsfolk, the lords of the inquiry, visitors of today.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const brim = (color: string, band: string, hair: string, tilt = 0): Hat => ({ t: "brim", crown: [0.27, 0.25, 0.45], brim: [0.66, 0.08], color, band, bandH: 0.06, y: -0.3, tilt, sideburn: hair });
export const PEOPLE = {
  /** the king (Gustav II Adolf): yellow hair, a pointed yellow beard, a buff leather coat with a blue sash; his crown is a thing of Sculta. No king of the other shorts looks like him */
  raja: { hats: [{ t: "hair", style: "bob", color: "#e2a83a" }], wear: { mustache: { kind: "handlebar", color: "#c98a26" }, beard: "#e2a83a" }, body: { shape: "barrel", base: "#eccf92", layers: [{ t: "band", color: "#2a64a8", s0: 0.22, s1: 0.4 }, { t: "buttons", color: "#a8662a", n: 4 }, { t: "collar", color: "#fffaf0" }] } },
  /** the captain: thin, a black hat, a brown coat */
  kapten: { hats: [brim("#33303e", "#c23a34", "#4a2c20", 0.06)], wear: { mustache: { kind: "thin", color: "#4a2c20" } }, body: { shape: "slim", base: "#8a5a3a", layers: [{ t: "open", color: "#f6ead2", top: 0.24, s: 0.6 }, { t: "belt", color: "#3a2622", buckle: "#f2c84b", s: 0.16 }, { t: "collar", color: "#fffaf0" }] } },
  /** the admiral: round, a red coat, a white walrus moustache, gold everywhere */
  laksamana: { hats: [brim("#8a2430", "#f2c84b", "#efe6da", -0.05)], wear: { mustache: { kind: "walrus", color: "#bdb3ba" } }, body: { shape: "barrel", base: "#c22f3a", layers: [{ t: "open", color: "#fff1cf", top: 0.26, s: 0.55 }, { t: "band", color: "#f2c84b", s0: 0.18, s1: 0.3 }, { t: "badge", side: 1 }] } },
  /** the shipbuilder: grey beard, round glasses, a leather apron */
  tukang: { hats: [{ t: "knit", color: "#3f7d6a", tail: "flop" }], wear: { glasses: "round", beard: "#b9b2b6" }, body: { shape: "bean", base: "#f0e4cc", layers: [{ t: "overalls", color: "#9a5f34" }] } },
  /** sailors */
  pelaut: { hats: [{ t: "knit", color: "#c8323a" }], body: { shape: "bean", base: "#fbf2e0", layers: [{ t: "stripes", color: "#3a6ea8" }, { t: "belt", color: "#4a3024", s: 0.12 }] } },
  pelaut2: { hats: [{ t: "bandana", color: "#2a64a8", knot: true }], wear: { beard: "#8a4a26" }, body: { shape: "slim", base: "#e9b45a", layers: [{ t: "belt", color: "#4a3024", s: 0.12 }] } },
  pelaut3: { hats: [{ t: "bandana", color: "#e8a92e", dots: "#fff6ea" }], body: { shape: "barrel", base: "#5a8a6a", layers: [{ t: "suspenders", color: "#4a3024" }] } },
  pelaut4: { hats: [{ t: "hair", style: "tuft", color: "#c9762e" }], body: { shape: "slim", base: "#f6ead2", layers: [{ t: "band", color: "#c8323a", s0: 0.08, s1: 0.22 }] } },
  /** the town */
  warga: { hats: [brim("#6a5a48", "#3a2a24", "#8a5a30")], wear: { beard: "#8a5a30" }, body: { shape: "bean", base: "#4f7a5c", layers: [{ t: "belt", color: "#3a2622", s: 0.14 }, { t: "collar", color: "#fffaf0" }] } },
  warga2: { hats: [{ t: "hair", style: "bob", color: "#d9983a" }], body: { shape: "bell", base: "#c8506a", layers: [{ t: "scarf", color: "#fff6ea" }, { t: "band", color: "#fbe6d0", s0: -0.1, s1: 0.06 }] } },
  warga3: { hats: [{ t: "knit", color: "#d9a13a", tail: "pom" }], wear: { mustache: { kind: "walrus", color: "#6a3a20" } }, body: { shape: "barrel", base: "#7a5a8a", layers: [{ t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#3a2622", s: 0.14 }] } },
  warga4: { hats: [{ t: "hair", style: "crop", color: "#7a4326" }], body: { shape: "bean", base: "#e58a3a", layers: [{ t: "overalls", color: "#4a6a92" }] } },
  /** the lords of the inquiry */
  hakim: { hats: [{ t: "hair", style: "bald", color: "#e6ddd2" }], wear: { beard: "#cfc6cb", mustache: { kind: "walrus", color: "#bdb3ba" } }, body: { shape: "bean", base: "#2f3048", layers: [{ t: "chain", color: "#f2c84b" }, { t: "collar", color: "#fffaf0" }] } },
  hakim2: { hats: [brim("#26242e", "#8a6a3a", "#b98a4a")], wear: { glasses: "round", beard: "#b98a4a" }, body: { shape: "slim", base: "#4a2f46", layers: [{ t: "chain", color: "#f2c84b" }, { t: "collar", color: "#fffaf0" }] } },
  /** visitors of today */
  turis: { hats: [{ t: "hair", style: "side", color: "#3a2620" }], wear: { glasses: "round" }, body: { shape: "bean", base: "#f2784b", layers: [{ t: "band", color: "#fff2dc", s0: -0.1, s1: 0.16 }] } },
  turis2: { hats: [{ t: "visor", color: "#3f8f8a" }], body: { shape: "bell", base: "#f6d24a", layers: [{ t: "dots", color: "#ffffff" }] } },
  turis3: { hats: [{ t: "flatcap", color: "#5a6a8a" }], wear: { mustache: { kind: "walrus", color: "#8a8088" } }, body: { shape: "barrel", base: "#7fb48a", layers: [{ t: "check", color: "#4f8a6a" }] } },
  anak: { hats: [{ t: "visor", color: "#e0392f" }], body: { shape: "bean", base: "#3f8fd0", layers: [{ t: "stripes", color: "#ffffff" }] } },
  /** a worker of 1961 */
  pekerja: { hats: [{ t: "flatcap", color: "#4a4452" }], body: { shape: "bean", base: "#e0a13a", layers: [{ t: "overalls", color: "#35507a" }] } },
} satisfies Record<string, DrawnStyle>;
/** the small pictures of the crowds, and which rows of them a crowd may use */
export const CROWD: DrawnStyle[] = [PEOPLE.warga, PEOPLE.warga2, PEOPLE.warga3, PEOPLE.warga4, PEOPLE.pelaut, PEOPLE.pelaut2, PEOPLE.pelaut3, PEOPLE.pelaut4, PEOPLE.turis, PEOPLE.turis2, PEOPLE.turis3, PEOPLE.anak];
export const TOWNSFOLK = [0, 1, 2, 3], CREW = [4, 5, 6, 7], VISITORS = [8, 9, 10, 11];
