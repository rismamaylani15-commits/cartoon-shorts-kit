// Pohon Ténéré · THE PEOPLE as data: merchants of a salt caravan, two well diggers, two drivers, visitors of a museum. All invented (no likeness, no name).
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Layer } from "../../kit/drawn/body";
import type { Hat } from "../../kit/drawn/hats";

const hair = (style: string, color: string) => ({ t: "hair", style, color }) as Hat;
const jubah = (turban: string, base: string, layers: Layer[], feather?: string): DrawnStyle => ({ hats: [{ t: "turban", color: turban, hair: "#2a1c1e", ...(feather ? { feather } : {}) } as Hat], wear: {}, body: { shape: "slim", base, layers } });
export const PEOPLE = {
  /** the head of the caravan: indigo turban, white robe with a blue scarf */
  kepala: jubah("#2b4fa3", "#fdf4e2", [{ t: "scarf", color: "#2b4fa3" }, { t: "band", color: "#e9d8b8", s0: -0.1, s1: 0.34 }, { t: "belt", color: "#a8562e", buckle: "#f2c13f" }], "#f2c13f"),
  pedagang: jubah("#f6efe0", "#c9642f", [{ t: "scarf", color: "#f6efe0" }, { t: "band", color: "#a84d24", s0: -0.1, s1: 0.3 }]),
  muda: jubah("#d8a02c", "#2f8f8a", [{ t: "scarf", color: "#d8a02c" }, { t: "band", color: "#23706e", s0: -0.1, s1: 0.3 }]),
  /** the two who dig */
  penggali: { hats: [hair("crop", "#2a1c1e"), { t: "brim", crown: [0.32, 0.28, 1], brim: [0.66, 0.1], color: "#f0cf7c", band: "#c8402f", bandH: 0.08, y: -0.29 } as Hat], wear: {}, body: { shape: "round", base: "#fdf6ea", layers: [{ t: "suspenders", color: "#a8562e" }, { t: "band", color: "#5a6f9a", s0: -0.1, s1: 0.28 }] } },
  kawan: { hats: [hair("crop", "#2a1c1e"), { t: "flatcap", color: "#b5483a" }], wear: {}, body: { shape: "slim", base: "#e8b23a", layers: [{ t: "collar", color: "#fff3d8" }, { t: "band", color: "#6b4a34", s0: -0.1, s1: 0.28 }] } },
  /** the driver of the green truck */
  sopir: { hats: [hair("crop", "#3a2620"), { t: "flatcap", color: "#d8442f" }], wear: { mustache: { kind: "walrus", color: "#3a2620" } }, body: { shape: "round", base: "#fff4e0", layers: [{ t: "stripes", color: "#3f78b8" }, { t: "suspenders", color: "#7a4a2c" }] } },
  /** the driver of the yellow one */
  sopir2: { hats: [hair("crop", "#2a1c1e"), { t: "flatcap", color: "#3f6fb0" }], wear: {}, body: { shape: "slim", base: "#d8442f", layers: [{ t: "collar", color: "#fff3d8" }, { t: "pocket", side: 1 }] } },
  /** in the museum */
  nona: { hats: [{ t: "bun", color: "#3a2620", flower: "#f2c13f" }], wear: {}, body: { shape: "slim", base: "#c8455a", layers: [{ t: "dots", color: "#ffe9d6" }, { t: "collar", color: "#fff6e6" }, { t: "band", color: "#9c3048", s0: -0.1, s1: 0.28 }] } },
  penjaga: { hats: [hair("crop", "#2a1c1e"), { t: "flatcap", color: "#2f4a7a" }], wear: {}, body: { shape: "round", base: "#3f62a0", layers: [{ t: "collar", color: "#fff6e6" }, { t: "buttons", color: "#f2c13f", n: 4 }, { t: "badge", side: 1 }, { t: "belt", color: "#2a2230", buckle: "#f2c13f" }] } },
  tamu: { hats: [hair("side", "#7a4a2c")], wear: { freckles: true }, body: { shape: "slim", base: "#5d9a6a", layers: [{ t: "open", color: "#3f6f58", top: 0.3, s: 0.6 }, { t: "tie", color: "#d8a02c" }] } },
} satisfies Record<string, DrawnStyle>;
