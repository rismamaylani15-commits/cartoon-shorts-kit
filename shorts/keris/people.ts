// Keris · THE PEOPLE as data: the smith who makes a keris out of a stone from the sky, the king, his guards and his court, a neighbour who mocks, farmers, a sailor who sells iron, a trader in nickel, a visitor of today.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const kain = (base: string, color: string, motif: "parang" | "kawung" = "parang") => ({ t: "batik", base, color, motif, s0: -0.1, s1: 0.26 }) as const, blangkon = (color: string, motif?: string): Hat => ({ t: "blangkon", color, motif });
export const PEOPLE = {
  /** the smith (empu): small and stout, a brown batik head cloth, a grey walrus mustache, an indigo jacket with narrow stripes, a sash, a brown batik cloth. No other hero of the shorts looks like him */
  empu: { hats: [blangkon("#6b3a22", "#f3cf8a")], wear: { mustache: { kind: "walrus", color: "#a9a3ae" } }, body: { shape: "bean", base: "#2f4a86", layers: [{ t: "lurik", color: "#8fb0e0" }, kain("#7a4526", "#f0d3a0"), { t: "band", color: "#d9482f", s0: 0.26, s1: 0.34 }] } },
  /** the king of Java, tall and calm: a black cap with golden ribs, a slender mustache, a jacket of midnight blue velvet with gold, a green sash, the great parang cloth only a king may wear */
  raja: { hats: [{ t: "hair", style: "side", color: "#241c22" }, { t: "kuluk", color: "#231f30", trim: "#f2c24a", jewel: "#d8263c" }], wear: { mustache: { kind: "thin", color: "#241c22" } }, body: { shape: "slim", base: "#232c66", layers: [{ t: "open", color: "#fdf4e2", top: 0.14, s: 0.62 }, { t: "buttons", color: "#f2c24a", n: 4 }, { t: "chain", color: "#f2c24a" }, kain("#4a2a1c", "#f3dcae"), { t: "band", color: "#1f8a62", s0: 0.26, s1: 0.33 }, { t: "band", color: "#f2c24a", s0: 0.33, s1: 0.355 }] } },
  /** his guards, left and right of him: red jackets, black head cloths */
  pengawal: { hats: [blangkon("#26222e", "#d8433a")], wear: { mustache: { kind: "handlebar", color: "#2b2226" } }, body: { shape: "bean", base: "#c23a34", layers: [{ t: "open", color: "#fdf4e2", top: 0.16, s: 0.5 }, { t: "buttons", color: "#f2c24a" }, kain("#2b3350", "#e9e0c8", "kawung"), { t: "band", color: "#f2c24a", s0: 0.26, s1: 0.31 }] } },
  pengawal2: { hats: [blangkon("#26222e", "#d8433a")], wear: { mustache: { kind: "walrus", color: "#2b2226" } }, body: { shape: "barrel", base: "#c23a34", layers: [{ t: "open", color: "#fdf4e2", top: 0.16, s: 0.5 }, { t: "buttons", color: "#f2c24a" }, kain("#2b3350", "#e9e0c8", "kawung"), { t: "band", color: "#f2c24a", s0: 0.26, s1: 0.31 }] } },
  /** men and women of the court */
  abdi: { hats: [blangkon("#33407a", "#e8dcc0")], body: { shape: "bean", base: "#2f3a5e", layers: [{ t: "lurik", color: "#5a6a9a" }, kain("#8a5a34", "#f3dcae", "kawung")] } },
  abdi2: { hats: [{ t: "bun", color: "#241c22", flower: "#fff6e2" }], body: { shape: "bell", base: "#1f8a7a", layers: [{ t: "open", color: "#fdf0d8", top: 0.12, s: 0.6 }, kain("#6e3b22", "#f0d3a0"), { t: "band", color: "#f2c24a", s0: 0.26, s1: 0.3 }] } },
  /** the neighbour who mocks him: fat, a green head cloth, a checked cloth over the shoulder */
  tetangga: { hats: [blangkon("#2f6b4a", "#f4e6b8")], wear: { mustache: { kind: "walrus", color: "#33262a" } }, body: { shape: "round", base: "#e8a33a", layers: [{ t: "open", color: "#fdf4e2", top: 0.2, s: 0.42 }, kain("#365a86", "#f3ead2", "kawung"), { t: "band", color: "#7a2f4a", s0: 0.26, s1: 0.33 }] } },
  /** the people of the villages */
  petani: { hats: [{ t: "hair", style: "crop", color: "#241c22" }, { t: "caping" }], body: { shape: "slim", base: "#4c8a5a", layers: [{ t: "lurik", color: "#2f6440" }, { t: "band", color: "#2b2a38", s0: -0.1, s1: 0.18 }] } },
  petani2: { hats: [{ t: "bun", color: "#241c22", flower: "#f7c3d0" }], body: { shape: "bell", base: "#d8566a", layers: [{ t: "open", color: "#fdf0d8", top: 0.12, s: 0.6 }, kain("#3a4a7a", "#f3ead2", "kawung")] } },
  petani3: { hats: [blangkon("#8a4a2a", "#f7e2b0")], wear: { beard: "#3a2a2a" }, body: { shape: "barrel", base: "#8a5ab0", layers: [{ t: "lurik", color: "#6a3f90" }, kain("#5a3420", "#f0d3a0")] } },
  petani4: { hats: [{ t: "hair", style: "crop", color: "#241c22" }, { t: "caping", color: "#d8a85a" }], wear: { mustache: { kind: "thin", color: "#241c22" } }, body: { shape: "bean", base: "#e0dccf", layers: [{ t: "band", color: "#3f5f96", s0: -0.1, s1: 0.2 }] } },
  /** the sailor who sells iron from his ship */
  pelaut: { hats: [{ t: "hair", style: "side", color: "#d98a3a" }, { t: "pirate", color: "#2b3a5a", trim: "#f6efe0", cockade: "#d8432f" }], wear: { beard: "#d98a3a" }, body: { shape: "barrel", base: "#3f6aa8", layers: [{ t: "open", color: "#fdf4e2", top: 0.26, s: 0.4 }, { t: "buttons", color: "#f2c24a" }, { t: "belt", color: "#5a3424", buckle: "#f2c24a", s: 0.14 }] } },
  /** the trader who comes with factory nickel, a hundred years later */
  pedagang: { hats: [{ t: "hair", style: "side", color: "#4a3428" }, { t: "brim", crown: [0.35, 0.28, 1], brim: [0.46, 0.05], color: "#c9ccd6", band: "#4a4f62", bandH: 0.05, y: -0.27 }], wear: { mustache: { kind: "handlebar", color: "#4a3428" } }, body: { shape: "bean", base: "#a9b2c4", layers: [{ t: "open", color: "#fdf9f0", top: 0.24, s: 0.44 }, { t: "tie", color: "#d8432f" }, { t: "buttons", color: "#5a6072" }] } },
  /** a visitor of today, with a rucksack over his shoulder */
  tamu: { hats: [{ t: "hair", style: "tuft", color: "#3a2a28" }], wear: { glasses: "round" }, body: { shape: "slim", base: "#f0c23c", layers: [{ t: "suspenders", color: "#3f7fb0" }, { t: "band", color: "#3f5f96", s0: -0.1, s1: 0.16 }] } },
} satisfies Record<string, DrawnStyle>;
/** the small pictures of the crowds, by row */
export const CROWD: DrawnStyle[] = [PEOPLE.petani, PEOPLE.petani2, PEOPLE.petani3, PEOPLE.petani4, PEOPLE.abdi, PEOPLE.abdi2, PEOPLE.tetangga, PEOPLE.pengawal];
export const WARGA = [0, 1, 2, 3], ISTANA = [4, 5];
