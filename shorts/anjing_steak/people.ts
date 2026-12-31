// Anjing Steak · THE PEOPLE as data: everybody at the river, all invented (no likeness, no name). The children are drawn at 0.72 of a grown-up.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Layer } from "../../kit/drawn/body";
import type { Hat } from "../../kit/drawn/hats";

const hair = (style: string, color: string) => ({ t: "hair", style, color }) as Hat, KECIL = 0.72;
const anak = (hats: Hat[], base: string, layers: Layer[], wear: DrawnStyle["wear"] = {}): DrawnStyle => ({ hats, wear, size: KECIL, body: { shape: "slim", base, layers } });
export const PEOPLE = {
  /** the father: bowler, walrus moustache, waistcoat with a watch chain */
  ayah: { hats: [{ t: "brim", crown: [0.35, 0.28, 1], brim: [0.46, 0.05], color: "#4a3a52", band: "#2c2228", bandH: 0.045, y: -0.27, tilt: 0.1, sideburn: "#5a3624" } as Hat], wear: { mustache: { kind: "walrus", color: "#6b3f28" } }, body: { shape: "round", base: "#fdf4e2", layers: [{ t: "open", color: "#5d6f9e", top: 0.3, s: 0.6 }, { t: "bow", color: "#c23b34" }, { t: "chain", color: "#f0b93a" }, { t: "band", color: "#40405e", s0: -0.1, s1: 0.18 }] } },
  /** the butcher: striped shirt, white apron, red face of a man who is short of steaks */
  jagal: { hats: [hair("side", "#2e2024"), { t: "brim", crown: [0.33, 0.2, 0.8], brim: [0.52, 0.06], color: "#f6e7c0", band: "#c8362f", bandH: 0.07, y: -0.28 } as Hat], wear: { mustache: { kind: "walrus", color: "#2e2024" } }, body: { shape: "round", base: "#fff6e8", layers: [{ t: "stripes", color: "#c8403a" }, { t: "overalls", color: "#fffaf0" }, { t: "belt", color: "#8a5a3a" }] } },
  /** a lady with a flowered hat */
  nyonya: { hats: [{ t: "bun", color: "#8a4a2a" }, { t: "brim", crown: [0.3, 0.2, 0.9], brim: [0.68, 0.09], color: "#7a4a8c", band: "#f2b23a", bandH: 0.08, y: -0.3 } as Hat], wear: {  }, body: { shape: "slim", base: "#8d5aa0", layers: [{ t: "collar", color: "#fdf0dc" }, { t: "buttons", color: "#f2c13f", n: 4 }, { t: "band", color: "#6d3f82", s0: -0.1, s1: 0.3 }] } },
  /** a mother in green */
  ibu: { hats: [{ t: "bun", color: "#3a2620", flower: "#f26a4a" }], wear: {  }, body: { shape: "slim", base: "#3f8f74", layers: [{ t: "dots", color: "#e9f2d0" }, { t: "scarf", color: "#fdf0dc" }, { t: "band", color: "#2f6f5c", s0: -0.1, s1: 0.28 }] } },
  k1: anak([hair("tuft", "#b5652c")], "#fdf6ea", [{ t: "stripes", color: "#2f6fb0" }, { t: "scarf", color: "#d8362f" }, { t: "band", color: "#34507e", s0: -0.1, s1: 0.2 }], { freckles: true }),
  k2: anak([hair("bob", "#f0b440")], "#e2543c", [{ t: "dots", color: "#fff0d0" }, { t: "collar", color: "#fff6e6" }, { t: "band", color: "#b83a2c", s0: -0.1, s1: 0.24 }]),
  k3: anak([hair("crop", "#5a3422"), { t: "flatcap", color: "#5f8a4a" }], "#f2c13f", [{ t: "check", color: "#dca030" }, { t: "suspenders", color: "#7a4a2c" }, { t: "band", color: "#7a5a3c", s0: -0.1, s1: 0.2 }]),
  k4: anak([hair("bob", "#4a2a20"), { t: "knit", color: "#e88ab0", tail: "pom" }], "#f3a6c0", [{ t: "bow", color: "#fff6f0" }, { t: "band", color: "#d0708e", s0: -0.1, s1: 0.26 }], { freckles: true }),
  /** the last one: a red cap, green stripes, a plan */
  k5: anak([hair("tuft", "#3a2620"), { t: "flatcap", color: "#d8362f" }], "#fdf6ea", [{ t: "stripes", color: "#2f9a6a" }, { t: "suspenders", color: "#d8362f" }, { t: "band", color: "#4a4660", s0: -0.1, s1: 0.2 }], { freckles: true }),
} satisfies Record<string, DrawnStyle>;
/** out of the water: the same child in a big towel */
export const handuk = (s: DrawnStyle, color = "#fffaf0"): DrawnStyle => ({ ...s, body: { ...s.body, layers: [...s.body.layers, { t: "band", color, s0: -0.12, s1: 0.74 }, { t: "band", color: "#e2543c", s0: 0.02, s1: 0.09 }, { t: "band", color: "#e2543c", s0: 0.13, s1: 0.16 }] } });
