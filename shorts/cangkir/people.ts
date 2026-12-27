// Cangkir · THE PEOPLE as data: the boy who boasts that he makes gold, the king who locks him up, the king who loses him, a guard, a scholar, witnesses, potters, workers, dragoons.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const wig = (color: string): Hat => ({ t: "hair", style: "wig", color }), tri = (color: string, trim: string, cockade?: string): Hat => ({ t: "pirate", color, trim, cockade });
export const PEOPLE = {
  /** the boy (Johann Friedrich Böttger, about 19): black hair that stands up, a mustard shirt, a leather apron. No other hero of the shorts looks like him */
  pemuda: { hats: [{ t: "hair", style: "tuft", color: "#2b2530" }], body: { shape: "slim", base: "#eab03a", layers: [{ t: "open", color: "#fff3d6", top: 0.2, s: 0.34 }, { t: "overalls", color: "#8a4f34" }] } },
  /** the king who wins (August the Strong): a barrel of a man in a steel breast plate with gold, a brown wig to the shoulders, a shaven face; his crown and his crimson mantle are things of Sculta. No king of the other shorts wears armour */
  raja: { hats: [wig("#94613a")], body: { shape: "barrel", base: "#8fa1bd", layers: [{ t: "seam" }, { t: "band", color: "#e8b43c", s0: -0.06, s1: 0.05 }, { t: "belt", color: "#7a2230", buckle: "#f2c84b", s: 0.16 }, { t: "bow", color: "#fffaf0" }] } },
  /** the king who loses (Friedrich of Prussia): thin, a white wig, black with orange */
  raja2: { hats: [wig("#f2ece2")], wear: { mustache: { kind: "thin", color: "#6a5a50" } }, body: { shape: "slim", base: "#2d2b3c", layers: [{ t: "open", color: "#f08a2c", top: 0.28, s: 0.6 }, { t: "band", color: "#f08a2c", s0: -0.1, s1: 0.02 }, { t: "bow", color: "#fffaf0" }] } },
  /** the gaoler: a yellow coat with blue, a red walrus mustache */
  penjaga: { hats: [{ t: "hair", style: "crop", color: "#b4522a" }, tri("#2b2a38", "#f2c84b", "#fdf8ee")], wear: { mustache: { kind: "walrus", color: "#b4522a" } }, body: { shape: "barrel", base: "#2f8f86", layers: [{ t: "buttons", color: "#f6cf52" }, { t: "belt", color: "#f7efe0", buckle: "#f2c84b", s: 0.15 }, { t: "collar", color: "#f6cf52" }] } },
  penjaga2: { hats: [{ t: "hair", style: "crop", color: "#3a2a28" }, tri("#2b2a38", "#f2c84b", "#fdf8ee")], wear: { mustache: { kind: "handlebar", color: "#3a2a28" } }, body: { shape: "slim", base: "#2f8f86", layers: [{ t: "buttons", color: "#f6cf52" }, { t: "belt", color: "#f7efe0", buckle: "#f2c84b", s: 0.15 }, { t: "collar", color: "#f6cf52" }] } },
  /** the two guards of his room: crimson coats with gold; their tall mitre caps are things of Sculta */
  pengawal: { hats: [{ t: "hair", style: "crop", color: "#6b4a30" }], wear: { mustache: { kind: "handlebar", color: "#6b4a30" } }, body: { shape: "bean", base: "#b3213c", layers: [{ t: "open", color: "#fdf6e6", top: 0.2, s: 0.4 }, { t: "buttons", color: "#f6cf52" }, { t: "belt", color: "#f2c84b", buckle: "#fff6d8", s: 0.15 }, { t: "collar", color: "#f6cf52" }] } },
  pengawal2: { hats: [{ t: "hair", style: "crop", color: "#d6a24a" }], wear: { mustache: { kind: "walrus", color: "#d6a24a" } }, body: { shape: "bean", base: "#b3213c", layers: [{ t: "open", color: "#fdf6e6", top: 0.2, s: 0.4 }, { t: "buttons", color: "#f6cf52" }, { t: "belt", color: "#f2c84b", buckle: "#fff6d8", s: 0.15 }, { t: "collar", color: "#f6cf52" }] } },
  /** the scholar who works with him in the cellar (Ehrenfried Walther von Tschirnhaus) */
  cendekia: { hats: [wig("#d5cbbb")], wear: { glasses: "round" }, body: { shape: "bean", base: "#7c4d8f", layers: [{ t: "open", color: "#f3e3c2", top: 0.26, s: 0.5 }, { t: "bow", color: "#fffaf0" }] } },
  /** the people of Berlin */
  saksi: { hats: [{ t: "brim", crown: [0.32, 0.3, 0.92], brim: [0.62, 0.08], color: "#4a3a44", band: "#d8a23a", bandH: 0.07, y: -0.3, sideburn: "#7a4a2e" }], wear: { beard: "#7a4a2e" }, body: { shape: "barrel", base: "#4f7fb0", layers: [{ t: "open", color: "#f6e6c6", top: 0.24, s: 0.4 }, { t: "belt", color: "#4a3024", s: 0.12 }] } },
  saksi2: { hats: [{ t: "hair", style: "bob", color: "#d08a3a" }, { t: "bandana", color: "#fbf5ea", knot: false }], body: { shape: "bell", base: "#c2475a", layers: [{ t: "band", color: "#fbf1dc", s0: -0.1, s1: 0.18 }, { t: "scarf", color: "#fbf5ea" }] } },
  saksi3: { hats: [{ t: "knit", color: "#5a9a5a", tail: "flop" }], body: { shape: "bean", base: "#a9683c", layers: [{ t: "stripes", color: "#c98a58" }, { t: "belt", color: "#4a3024", s: 0.12 }] } },
  /** the potters of Europe who do not know how it is made */
  perajin: { hats: [{ t: "hair", style: "bald", color: "#8a8088" }], wear: { beard: "#9a9098" }, body: { shape: "barrel", base: "#b5653f", layers: [{ t: "overalls", color: "#f3e6cc" }] } },
  perajin2: { hats: [{ t: "flatcap", color: "#5a6a4a" }], wear: { mustache: { kind: "walrus", color: "#5a3a28" } }, body: { shape: "slim", base: "#6d8a5a", layers: [{ t: "overalls", color: "#d9c4a0" }] } },
  perajin3: { hats: [{ t: "hair", style: "bob", color: "#5a3428" }, { t: "bandana", color: "#e8a24a", knot: false }], body: { shape: "bell", base: "#4c7f9c", layers: [{ t: "overalls", color: "#f3e6cc" }] } },
  /** the workers of the factory */
  pekerja: { hats: [{ t: "bandana", color: "#d9503c" }], body: { shape: "bean", base: "#e9e0cf", layers: [{ t: "overalls", color: "#4f79a8" }] } },
  pekerja2: { hats: [{ t: "knit", color: "#e0a23a", tail: "flop" }], wear: { mustache: { kind: "handlebar", color: "#5a3a28" } }, body: { shape: "slim", base: "#e9e0cf", layers: [{ t: "overalls", color: "#5f8f5a" }] } },
  /** one of the six hundred */
  dragoon: { hats: [{ t: "hair", style: "crop", color: "#5a3a28" }, tri("#26242e", "#f6efe0", "#d8432f")], wear: { mustache: { kind: "handlebar", color: "#5a3a28" } }, body: { shape: "slim", base: "#cf3f34", layers: [{ t: "suspenders", color: "#fbf5e6" }, { t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#fbf5e6", buckle: "#f2c84b", s: 0.14 }] } },
  dragoon2: { hats: [{ t: "hair", style: "crop", color: "#b06a34" }, tri("#26242e", "#f6efe0", "#d8432f")], body: { shape: "bean", base: "#cf3f34", layers: [{ t: "suspenders", color: "#fbf5e6" }, { t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#fbf5e6", buckle: "#f2c84b", s: 0.14 }] } },
} satisfies Record<string, DrawnStyle>;
/** the small pictures of the crowds, by row */
export const CROWD: DrawnStyle[] = [PEOPLE.saksi, PEOPLE.saksi2, PEOPLE.saksi3, PEOPLE.perajin2, PEOPLE.dragoon, PEOPLE.dragoon2, PEOPLE.pekerja, PEOPLE.pekerja2];
export const WARGA = [0, 1, 2, 3], TENTARA = [4, 5], KERJA = [6, 7];
