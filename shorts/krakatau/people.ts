// Suara Krakatau · THE PEOPLE as data. Nobody here is a portrait: the commander, the officer and the policeman are invented faces for what the sources tell.
import type { DrawnStyle } from "../../kit/drawn/build";

export const PEOPLE = {
  /** the commander at Makassar: a navy cap, a dark blue coat with golden buttons */
  komandan: { hats: [{ t: "kepi", color: "#26356e" }], wear: { mustache: { kind: "walrus", color: "#7a4326" } }, body: { shape: "barrel", base: "#2c4488", layers: [{ t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#f7f0e0", buckle: "#f2c84b", s: 0.16 }, { t: "collar", color: "#fbf6ea" }] } },
  /** his men */
  pelaut: { hats: [{ t: "brim", crown: [0.31, 0.24, 0.85], brim: [0.52, 0.06], color: "#f4ead6", band: "#26356e", bandH: 0.06, sideburn: "#4a2f26" }], body: { shape: "bean", base: "#f4efe2", layers: [{ t: "scarf", color: "#26356e", collar: "#3f6ab4" }, { t: "belt", color: "#4a3024", s: 0.12 }] } },
  pelaut2: { hats: [{ t: "knit", color: "#c8323a", tail: "pom" }], body: { shape: "bean", base: "#f4efe2", layers: [{ t: "stripes", color: "#3f6ab4" }] } },
  kuli: { hats: [{ t: "bandana", color: "#d98a2c", knot: true }], body: { shape: "slim", base: "#4f8a7a", layers: [{ t: "band", color: "#7a3a4a", s0: -0.2, s1: 0.14 }] } },
  /** the officer in the fort of Aceh and his men */
  kapten: { hats: [{ t: "brim", crown: [0.31, 0.3, 0.95], brim: [0.52, 0.09], color: "#f1e6cc", band: "#c9a648", bandH: 0.05, y: -0.3, sideburn: "#b0552a" }], wear: { mustache: { kind: "handlebar", color: "#b0552a" } }, body: { shape: "barrel", base: "#e9dcbc", layers: [{ t: "buttons", color: "#c9a648" }, { t: "belt", color: "#5a3420", buckle: "#e8c04a", s: 0.16 }] } },
  prajurit: { hats: [{ t: "kepi", color: "#33508c" }], body: { shape: "bean", base: "#3f5f9e", layers: [{ t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#f4efe2", s: 0.14 }] } },
  prajurit2: { hats: [{ t: "kepi", color: "#33508c" }], wear: { beard: "#4a2f26" }, body: { shape: "slim", base: "#3f5f9e", layers: [{ t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#f4efe2", s: 0.14 }] } },
  /** the policeman of Rodrigues */
  polisi: { hats: [{ t: "cop", color: "#2b3a6a", hair: "#3a2620" }], wear: { mustache: { kind: "walrus", color: "#3a2620" } }, body: { shape: "barrel", base: "#35488a", layers: [{ t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#2a2430", buckle: "#f2c84b", s: 0.16 }, { t: "badge", side: 1 }] } },
  /** fishermen of the same island */
  nelayan: { hats: [{ t: "brim", crown: [0.33, 0.3, 0.6], brim: [0.68, 0.1], color: "#e6c27a", band: "#a5673a", bandH: 0.05, sideburn: "#2a2024" }], body: { shape: "slim", base: "#d9694a", layers: [{ t: "band", color: "#f4e6c4", s0: -0.2, s1: 0.1 }] } },
  nelayan2: { hats: [{ t: "bandana", color: "#3f8f8a", knot: true }], wear: { beard: "#2a2024" }, body: { shape: "bean", base: "#f0dcae", layers: [{ t: "stripes", color: "#3f7d9a" }] } },
  /** the guests of May: a gentleman, a lady, the photographer, the ship's captain */
  tuan: { hats: [{ t: "brim", crown: [0.33, 0.24, 0.8], brim: [0.56, 0.07], color: "#f3e2b4", band: "#c8323a", bandH: 0.06, sideburn: "#8a4a26" }], wear: { mustache: { kind: "handlebar", color: "#8a4a26" } }, body: { shape: "barrel", base: "#f3ecdc", layers: [{ t: "open", color: "#7fb4cc", top: 0.24, s: 0.6 }, { t: "bow", color: "#c8323a" }] } },
  nyonya: { hats: [{ t: "hair", style: "bob", color: "#7a4326" }], body: { shape: "bell", base: "#e58aa8", layers: [{ t: "band", color: "#fbf0e4", s0: -0.1, s1: 0.08 }, { t: "collar", color: "#fff6ea" }, { t: "bow", color: "#8a3a6a" }] } },
  juru: { hats: [{ t: "flatcap", color: "#8a6a3a" }], wear: { glasses: "round" }, body: { shape: "slim", base: "#8a7a4a", layers: [{ t: "open", color: "#f4e6c4", top: 0.22, s: 0.6 }, { t: "tie", color: "#3f6a5a" }] } },
  nakhoda: { hats: [{ t: "kepi", color: "#2f3a52" }], wear: { beard: "#e6ddd2" }, body: { shape: "bean", base: "#36507a", layers: [{ t: "buttons", color: "#f2c84b" }, { t: "collar", color: "#fbf6ea" }] } },
  tamu: { hats: [{ t: "hair", style: "side", color: "#3a2620" }], body: { shape: "bean", base: "#f0b65c", layers: [{ t: "stripes", color: "#fbf0dc" }, { t: "tie", color: "#7a3a4a" }] } },
  /** the boy at the pond */
  anak: { hats: [{ t: "hair", style: "crop", color: "#2a2024" }], body: { shape: "bean", base: "#f2c23c", layers: [{ t: "band", color: "#3f7d9a", s0: -0.3, s1: 0.12 }] } },
  /** the shopkeeper of Batavia */
  juragan: { hats: [{ t: "hair", style: "bald", color: "#4a3a3a" }], wear: { glasses: "round" }, body: { shape: "barrel", base: "#f4efe2", layers: [{ t: "overalls", color: "#3f7d6a" }] } },
  ibu: { hats: [{ t: "hair", style: "bob", color: "#2a2024" }], body: { shape: "bell", base: "#7a4a8a", layers: [{ t: "dots", color: "#f2c84b" }, { t: "band", color: "#e08a4a", s0: 0.16, s1: 0.3 }] } },
  /** a visitor of today */
  turis: { hats: [{ t: "hair", style: "bob", color: "#3a2620" }], body: { shape: "bean", base: "#f2784b", layers: [{ t: "band", color: "#fff2dc", s0: -0.1, s1: 0.16 }] } },
  /** the clerk of the observatory in Paris */
  juruUkur: { hats: [{ t: "hair", style: "side", color: "#5a3420" }], wear: { glasses: "round", mustache: { kind: "handlebar", color: "#5a3420" } }, body: { shape: "slim", base: "#4a4460", layers: [{ t: "open", color: "#efe3cc", top: 0.22, s: 0.6 }, { t: "bow", color: "#c8323a" }] } },
} satisfies Record<string, DrawnStyle>;
