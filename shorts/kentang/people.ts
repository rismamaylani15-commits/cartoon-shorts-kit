// Kentang · THE PEOPLE as data: the apothecary, his king, the soldiers who guard a field, the ones who steal from it, the nobles at his table, the people of today at his tomb.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

/** powdered hair with two rolls over each ear: everybody at court about 1785 */
const roll = (color: string): Hat => ({ t: "hair", style: "roll", color });
/** the three-cornered hat of a soldier on his powdered hair */
const guard = (trim: string): Hat[] => [roll("#efe7dc"), { t: "pirate", color: "#2b2a38", trim, cockade: "#fdf8ee" }];
export const PEOPLE = {
  /** the apothecary (Antoine-Augustin Parmentier): powdered hair with a black bow, a green coat open over a cream waistcoat, a white neck cloth. No other hero of the shorts wears this hair */
  apoteker: { hats: [roll("#f6f0e6")], body: { shape: "slim", base: "#3f7f5e", layers: [{ t: "open", color: "#f8e8bf", top: 0.3, s: 0.7 }, { t: "buttons", color: "#d9a02e" }, { t: "bow", color: "#fffdf6" }] } },
  /** the same man as a prisoner: a torn grey shirt, hair without powder, a beard of some weeks */
  tawanan: { hats: [{ t: "hair", style: "side", color: "#8a5a34" }], wear: { beard: "#8a5a34" }, body: { shape: "slim", base: "#cfc7bb", layers: [{ t: "open", color: "#f2ddc6", top: 0.2, s: 0.4 }, { t: "band", color: "#7d6a5c", s0: -0.1, s1: 0.14 }] } },
  /** the king (Louis XVI): stout, powdered hair, a rose coat with gold and the sky blue sash of his order; his crown is a thing of Sculta. No king of the other shorts looks like him */
  raja: { hats: [roll("#fbf6ee")], body: { shape: "barrel", base: "#d9607a", layers: [{ t: "dots", color: "#f7cf6a" }, { t: "open", color: "#fff3d8", top: 0.26, s: 0.56 }, { t: "band", color: "#6fb4e6", s0: 0.22, s1: 0.33 }, { t: "bow", color: "#fffdf6" }] } },
  /** the soldiers of the field: blue coats, white cross belts */
  tentara: { hats: guard("#f6efe0"), wear: { mustache: { kind: "handlebar", color: "#5a3a28" } }, body: { shape: "slim", base: "#2f5597", layers: [{ t: "suspenders", color: "#fbf5e6" }, { t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#fbf5e6", buckle: "#f2c84b", s: 0.14 }] } },
  tentara2: { hats: guard("#f2c84b"), wear: { mustache: { kind: "walrus", color: "#8a4a24" } }, body: { shape: "barrel", base: "#2f5597", layers: [{ t: "suspenders", color: "#fbf5e6" }, { t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#fbf5e6", buckle: "#f2c84b", s: 0.14 }] } },
  tentara3: { hats: guard("#f6efe0"), body: { shape: "bean", base: "#2f5597", layers: [{ t: "suspenders", color: "#fbf5e6" }, { t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#fbf5e6", buckle: "#f2c84b", s: 0.14 }] } },
  /** the nobles at the dinner */
  bangsawan: { hats: [roll("#f3d9de")], body: { shape: "bell", base: "#8f6cc0", layers: [{ t: "band", color: "#efe0ff", s0: -0.1, s1: 0.08 }, { t: "scarf", color: "#fff6ea" }, { t: "bow", color: "#f2a0b4" }] } },
  bangsawan2: { hats: [roll("#e6ddd0")], wear: { glasses: "monocle", mustache: { kind: "thin", color: "#8a7a6a" } }, body: { shape: "barrel", base: "#c98a2e", layers: [{ t: "open", color: "#fff1cf", top: 0.26, s: 0.56 }, { t: "bow", color: "#fffdf6" }] } },
  bangsawan3: { hats: [roll("#dfe6ea")], body: { shape: "bell", base: "#3f9aa8", layers: [{ t: "band", color: "#e2f6f4", s0: -0.1, s1: 0.08 }, { t: "collar", color: "#fffdf6" }] } },
  bangsawan4: { hats: [roll("#f0e2c6")], body: { shape: "bean", base: "#b8433f", layers: [{ t: "open", color: "#ffe9c2", top: 0.26, s: 0.56 }, { t: "bow", color: "#fffdf6" }] } },
  /** the people: a farmer, a woman with a white cap, a red cap, a baker, an old woman */
  petani: { hats: [{ t: "brim", crown: [0.32, 0.26, 0.9], brim: [0.68, 0.12], color: "#d9b45a", band: "#7a4a2e", bandH: 0.07, y: -0.3, straw: true, sideburn: "#7a4a2e" }], body: { shape: "barrel", base: "#a9683c", layers: [{ t: "open", color: "#f6e6c6", top: 0.24, s: 0.4 }, { t: "belt", color: "#4a3024", s: 0.12 }] } },
  ibu: { hats: [{ t: "hair", style: "bob", color: "#a8552c" }, { t: "bandana", color: "#fbf5ea", knot: false }], body: { shape: "bell", base: "#c8603c", layers: [{ t: "band", color: "#fbf1dc", s0: -0.1, s1: 0.2 }, { t: "scarf", color: "#fbf5ea" }] } },
  topi_merah: { hats: [{ t: "knit", color: "#c8323a", tail: "flop" }], wear: { beard: "#3f2c24" }, body: { shape: "bean", base: "#6d8a96", layers: [{ t: "open", color: "#f6ead2", top: 0.24, s: 0.4 }, { t: "belt", color: "#4a3024", s: 0.12 }] } },
  tukang_roti: { hats: [{ t: "hair", style: "crop", color: "#5a3624" }], wear: { mustache: { kind: "walrus", color: "#5a3624" } }, body: { shape: "barrel", base: "#e8d9bc", layers: [{ t: "overalls", color: "#fffaf0" }] } },
  nenek: { hats: [{ t: "hair", style: "bob", color: "#d8d2ca" }, { t: "bandana", color: "#5a7a9c", knot: false }], body: { shape: "bell", base: "#6a5a7c", layers: [{ t: "scarf", color: "#e2d2b4" }] } },
  /** the Prussian jailer */
  sipir: { hats: [roll("#d8cfc2"), { t: "pirate", color: "#26242e", trim: "#c8c2b8", cockade: "#3a3440" }], wear: { mustache: { kind: "handlebar", color: "#3a2a24" } }, body: { shape: "barrel", base: "#3b4356", layers: [{ t: "buttons", color: "#d8dce6" }, { t: "belt", color: "#1f1c22", buckle: "#d8dce6", s: 0.14 }, { t: "collar", color: "#c23a34" }] } },
  /** two historians and a visitor of today */
  sejarawan: { hats: [{ t: "hair", style: "bald", color: "#b8b0a8" }], wear: { glasses: "round", beard: "#b8b0a8" }, body: { shape: "bean", base: "#8a6a4a", layers: [{ t: "check", color: "#a88660" }, { t: "tie", color: "#3f6f5a", collar: "#fffaf0" }] } },
  sejarawan2: { hats: [{ t: "hair", style: "bob", color: "#2f2a34" }], wear: { glasses: "round" }, body: { shape: "bell", base: "#d8a23a", layers: [{ t: "scarf", color: "#3f5a8a" }, { t: "buttons", color: "#fff3d2" }] } },
  turis: { hats: [{ t: "hair", style: "crop", color: "#6a4028" }, { t: "visor", color: "#e8533f" }], body: { shape: "slim", base: "#4aa3c8", layers: [{ t: "stripes", color: "#eaf6fb" }, { t: "suspenders", color: "#e8533f" }] } },
} satisfies Record<string, DrawnStyle>;
/** the small pictures of the crowds */
export const CROWD: DrawnStyle[] = [PEOPLE.petani, PEOPLE.ibu, PEOPLE.topi_merah, PEOPLE.nenek, PEOPLE.bangsawan, PEOPLE.bangsawan2, PEOPLE.bangsawan3, PEOPLE.bangsawan4];
export const RAKYAT = [0, 1, 2, 3], ISTANA = [4, 5, 6, 7];
