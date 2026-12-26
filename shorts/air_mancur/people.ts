// Air mancur · THE PEOPLE as data: the man with the whistle, the king, his guests, the men at the valves.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const wig = (color: string): Hat => ({ t: "hair", style: "wig", color });
export const PEOPLE = {
  /** the fountain man: a broad felt hat, a blue coat with a white collar, a belt */
  dia: { hats: [{ t: "brim", crown: [0.3, 0.2, 0.55], brim: [0.68, 0.1], color: "#8a5a34", band: "#e8c04a", bandH: 0.05, y: -0.3, tilt: 0.05, sideburn: "#5a3420" }], body: { shape: "bean", base: "#3f74b8", layers: [{ t: "open", color: "#f7efe0", top: 0.2, s: 0.62 }, { t: "belt", color: "#5a3420", buckle: "#e8c04a", s: 0.16 }, { t: "collar", color: "#fbf6ea" }] } },
  /** the Sun King: a mountain of curls, royal blue with golden dots, a golden waistcoat, a lace bow */
  raja: { hats: [wig("#3a221c")], wear: { mustache: { kind: "handlebar", color: "#2c1814" } }, body: { shape: "barrel", base: "#2c4aa6", layers: [{ t: "dots", color: "#f6cf52" }, { t: "open", color: "#efbf3e", top: 0.3, s: 0.62 }, { t: "band", color: "#c22f3a", s0: 0.2, s1: 0.32 }, { t: "bow", color: "#fffaf0" }] } },
  /** his guests */
  tamu: { hats: [wig("#efe6da")], body: { shape: "bean", base: "#c8405a", layers: [{ t: "open", color: "#f6e2b4", top: 0.26, s: 0.6 }, { t: "bow", color: "#fff6ea" }, { t: "buttons", color: "#f2c84b" }] } },
  tamu2: { hats: [wig("#d99a4a")], body: { shape: "bell", base: "#3f9a76", layers: [{ t: "band", color: "#f6e6bc", s0: -0.1, s1: 0.1 }, { t: "collar", color: "#fff6ea" }, { t: "bow", color: "#f2c84b" }] } },
  duta: { hats: [{ t: "turban", color: "#f4ede0", hair: "#3a2620", feather: "#d8443a" }], wear: { beard: "#3a2620" }, body: { shape: "slim", base: "#e08a2c", layers: [{ t: "open", color: "#7a2f6a", top: 0.3, s: 0.6 }, { t: "belt", color: "#c22f3a", buckle: "#f2c84b", s: 0.2 }] } },
  /** the valve men, sleeves up */
  keran: { hats: [{ t: "bandana", color: "#d23a34" }], body: { shape: "bean", base: "#f1e6cf", layers: [{ t: "suspenders", color: "#6a4630" }, { t: "belt", color: "#4a3024", s: 0.12 }] } },
  keran2: { hats: [{ t: "knit", color: "#4f8a5a" }], wear: { mustache: { kind: "walrus", color: "#7a4326" } }, body: { shape: "barrel", base: "#8a96a8", layers: [{ t: "overalls", color: "#54422f" }] } },
  /** the engineer of the machine and of the canal: round glasses, a tall black hat, rolls of paper */
  insinyur: { hats: [{ t: "brim", crown: [0.27, 0.34, 0.25], brim: [0.56, 0.07], color: "#33303e", band: "#c9a648", bandH: 0.06, y: -0.3, sideburn: "#b8a89a" }], wear: { glasses: "round" }, body: { shape: "slim", base: "#6c4a78", layers: [{ t: "open", color: "#efe3cc", top: 0.22, s: 0.6 }, { t: "bow", color: "#fbf6ea" }] } },
  /** a soldier and a digger */
  prajurit: { hats: [{ t: "brim", crown: [0.29, 0.2, 0.4], brim: [0.6, 0.14], color: "#39405e", band: "#f2c84b", bandH: 0.06, y: -0.3, tilt: -0.08, sideburn: "#4a2f26" }], body: { shape: "bean", base: "#e9e2d6", layers: [{ t: "open", color: "#c23a38", top: 0.24, s: 0.6 }, { t: "belt", color: "#5a3420", buckle: "#e8c04a", s: 0.16 }] } },
  penggali: { hats: [{ t: "bandana", color: "#4a78b0" }], body: { shape: "barrel", base: "#c89a5e", layers: [{ t: "belt", color: "#4a3024", s: 0.12 }] } },
  /** today: the man who still turns the valves by hand, and one who takes his picture */
  penjaga: { hats: [{ t: "flatcap", color: "#3f7d4a" }], body: { shape: "bean", base: "#f3efe4", layers: [{ t: "overalls", color: "#3f7d4a" }] } },
  turis: { hats: [{ t: "visor", color: "#f2c23c" }], wear: { glasses: "shades" }, body: { shape: "bean", base: "#e8604c", layers: [{ t: "pocket", side: 1 }] } },
} satisfies Record<string, DrawnStyle>;
