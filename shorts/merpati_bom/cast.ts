// Merpati bom · THE PEOPLE and the light of the places.
import { DAY, type Look } from "../../kit/toon/look";
import type { DrawnStyle } from "../../kit/drawn/build";

/** the man of the pigeons: brown side hair, round glasses, a cream coat, a red bow */
export const PELATIH: DrawnStyle = { hats: [{ t: "hair", style: "side", color: "#6a4428" }], wear: { glasses: "round" }, body: { shape: "slim", base: "#f4ecd8", layers: [{ t: "open", color: "#5f93cf" }, { t: "bow", color: "#d8473a" }, { t: "pocket", side: 1 }] } };
/** the general who laughs: olive, gold buttons, a big white moustache */
export const JENDERAL: DrawnStyle = { hats: [{ t: "cop", color: "#5c7040", hair: "#e9e4e0" }], wear: { mustache: { kind: "walrus", color: "#f1ece4" } }, body: { shape: "barrel", base: "#6f8748", layers: [{ t: "buttons", color: "#ffd257", n: 4 }, { t: "belt", color: "#5a3a24", buckle: "#ffd257" }, { t: "collar", color: "#c8402e" }] } };
/** two officers at his table */
export const PERWIRA: DrawnStyle[] = [
  { hats: [{ t: "kepi", color: "#8a7a48" }], wear: { mustache: { kind: "thin", color: "#3a2a26" } }, body: { shape: "slim", base: "#a08c54", layers: [{ t: "buttons", color: "#f3d47e", n: 3 }, { t: "tie", color: "#5a4a2a" }] } },
  { hats: [{ t: "flatcap", color: "#3f5f8a" }], wear: { glasses: "monocle" }, body: { shape: "round", base: "#4a6a98", layers: [{ t: "buttons", color: "#f3d47e", n: 3 }, { t: "badge", side: 1 }] } },
];
/** the captain of the ship */
export const KAPTEN: DrawnStyle = { hats: [{ t: "cop", color: "#f6f3ec", hair: "#b8562a" }], wear: { beard: "#c9622e" }, body: { shape: "barrel", base: "#2f4a86", layers: [{ t: "buttons", color: "#ffd257", n: 4 }, { t: "collar", color: "#f6f3ec" }] } };

export const HALAMAN: Look = { ...DAY, sun: [0.42, 0.72, 0.56], character: { light: "#fffaf0", shade: "#d3bcc0", ink: "#2b1a20" } },
  GUGUR: Look = { ...HALAMAN, lit: "#ffdcae", shade: "#a8755e", cast: "#c48a6a", sky: [[0, "#ffd9a0"], [0.1, "#ffcf98"], [0.25, "#f4c9a4"], [0.5, "#c7b6c4"], [1, "#7f94c4"]], cloud: { top: "#fff0dc", low: "#dba894" } },
  SALJU: Look = { ...HALAMAN, lit: "#dbe8ff", shade: "#7f93cc", cast: "#a0b4e8", fog: "#cfdcf5", fogD: [12, 120], sky: [[0, "#e6eefb"], [0.2, "#d3e0f6"], [0.5, "#aec6ec"], [1, "#7fa3dc"]], cloud: { top: "#f6f9ff", low: "#b9c8ea" } },
  LAUT: Look = { ...DAY, sun: [0.38, 0.7, 0.6] },
  /** the lamp-lit room */ RUANG: Look = { ...DAY, sun: [0.42, 0.78, 0.55], lit: "#fff3dc", shade: "#a18d9c", cast: "#c0a294", fogD: [40, 200], character: { light: "#fff6ea", shade: "#d9b9b0", ink: "#2b1a20" } },
  LANGIT: Look = { ...DAY, sun: [0.3, 0.7, 0.65], character: { light: "#fffaf0", shade: "#cdbcc8", ink: "#2b1a20" } };
