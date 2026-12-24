// Bola kosong · THE PEOPLE as data: the mayor with his two bowls, the emperor, the adviser who mocks, the court, the men with the horses.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const wig = (color: string): Hat => ({ t: "hair", style: "wig", color });
export const PEOPLE = {
  /** the mayor (Otto von Guericke): round and friendly, black hat, a broad white collar, a golden chain of office */
  walikota: { hats: [{ t: "brim", crown: [0.29, 0.27, 0.35], brim: [0.66, 0.085], color: "#2f2c3c", band: "#e8b93e", bandH: 0.06, y: -0.3, sideburn: "#7a4526" }], wear: { mustache: { kind: "handlebar", color: "#6a3a20" }, beard: "#7a4526" }, body: { shape: "barrel", base: "#35405f", layers: [{ t: "buttons", color: "#e8c04a", n: 4 }, { t: "belt", color: "#7a4a2c", buckle: "#f2c84b", s: 0.14 }, { t: "collar", color: "#fffaf0" }, { t: "chain", color: "#f2c84b" }] } },
  /** the emperor (Ferdinand III; the look is ours, picked by the user): bald with grey sides, a thick grey moustache, an orange tunic; the crown and the green mantle are things of Sculta */
  kaisar: { hats: [{ t: "hair", style: "bald", color: "#8d8a92" }], wear: { mustache: { kind: "walrus", color: "#a7a4ac" } }, body: { shape: "bean", base: "#e9842c", layers: [{ t: "buttons", color: "#fff1cf", n: 4 }, { t: "band", color: "#7a2430", s0: 0.18, s1: 0.3 }] } },
  /** the adviser: thin, a tall violet hat, a monocle, a thin moustache */
  penasihat: { hats: [{ t: "brim", crown: [0.24, 0.42, 0.2], brim: [0.5, 0.07], color: "#5e3f86", band: "#f2c84b", bandH: 0.07, y: -0.31, sideburn: "#8d8690" }], wear: { glasses: "monocle", mustache: { kind: "thin", color: "#5a5058" } }, body: { shape: "slim", base: "#7650a6", layers: [{ t: "stripes", color: "#8e69bd", period: 0.16 }, { t: "belt", color: "#3a2a40", buckle: "#f2c84b", s: 0.18 }, { t: "scarf", color: "#fff6ea" }] } },
  /** the guards: a steel hat, stripes in yellow and black */
  pengawal: { hats: [{ t: "brim", crown: [0.31, 0.24, 0.95], brim: [0.55, 0.09], color: "#aab3c4", band: "#c2a24a", bandH: 0.04, y: -0.28, sideburn: "#4a2f26" }], body: { shape: "bean", base: "#f0b83a", layers: [{ t: "stripes", color: "#33303e", period: 0.22, duty: 0.5 }, { t: "belt", color: "#7a2430", buckle: "#f2c84b", s: 0.16 }, { t: "collar", color: "#fffaf0" }] } },
  /** the court */
  tamu: { hats: [wig("#efe6da")], body: { shape: "bean", base: "#2f8a86", layers: [{ t: "open", color: "#f6e2b4", top: 0.26, s: 0.6 }, { t: "bow", color: "#fff6ea" }, { t: "buttons", color: "#f2c84b" }] } },
  tamu2: { hats: [wig("#d99a4a")], body: { shape: "bell", base: "#d8607a", layers: [{ t: "band", color: "#f9dfe0", s0: -0.1, s1: 0.1 }, { t: "scarf", color: "#fff6ea" }] } },
  tamu3: { hats: [{ t: "brim", crown: [0.28, 0.2, 0.6], brim: [0.62, 0.08], color: "#8a3a2c", band: "#f2c84b", bandH: 0.05, y: -0.3, tilt: 0.06, sideburn: "#c98a44" }], wear: { beard: "#c98a44" }, body: { shape: "bean", base: "#4f7a3c", layers: [{ t: "open", color: "#efe3cc", top: 0.24, s: 0.6 }, { t: "collar", color: "#fffaf0" }, { t: "belt", color: "#5a3420", buckle: "#e8c04a", s: 0.16 }] } },
  /** the herald with the long trumpet */
  peniup: { hats: [{ t: "flatcap", color: "#c22f3a" }], body: { shape: "bean", base: "#fbf0d8", layers: [{ t: "check", color: "#d8a838" }, { t: "belt", color: "#7a2430", s: 0.14 }, { t: "collar", color: "#c22f3a" }] } },
  /** the men who lead the horses */
  kusir: { hats: [{ t: "bandana", color: "#d23a34" }], body: { shape: "bean", base: "#f1e6cf", layers: [{ t: "suspenders", color: "#6a4630" }, { t: "belt", color: "#4a3024", s: 0.12 }] } },
  kusir2: { hats: [{ t: "brim", crown: [0.32, 0.26, 1], brim: [0.72, 0.13], color: "#e8c25a", band: "#8a4a2c", bandH: 0.07, y: -0.3, straw: true }], body: { shape: "barrel", base: "#5a86b8", layers: [{ t: "overalls", color: "#6a4a30" }] } },
  warga: { hats: [{ t: "knit", color: "#4f8a5a" }], wear: { mustache: { kind: "walrus", color: "#7a4326" } }, body: { shape: "barrel", base: "#c88a4e", layers: [{ t: "belt", color: "#4a3024", s: 0.12 }] } },
  warga2: { hats: [{ t: "hair", style: "bob", color: "#a8542c" }], body: { shape: "bell", base: "#e0a03a", layers: [{ t: "scarf", color: "#fff6ea" }] } },
} satisfies Record<string, DrawnStyle>;
/** who stands behind the ropes and along the walls */
export const CROWD: DrawnStyle[] = [PEOPLE.tamu, PEOPLE.warga, PEOPLE.tamu3, PEOPLE.tamu2, PEOPLE.kusir2, PEOPLE.warga2];
/** the cloth of the emperor's mantle */
export const MANTLE = "#2f7d56";
