// Jam laut · THE PEOPLE and the light of the places.
import { DAY, NIGHT, ROOM, type Look } from "../../kit/toon/look";
import type { DrawnStyle } from "../../kit/drawn/build";
import { CAST } from "../../kit/drawn/cast";
import { CLEARING, STORM } from "../minyak_laut/sets";
export { STORM };

/** the carpenter nobody believes */
export const TUKANG: DrawnStyle = { hats: [{ t: "flatcap", color: "#2f8a80" }], body: { shape: "bean", base: "#f6e6c4", layers: [{ t: "overalls", color: "#b5622e" }] } };
export const KAPTEN: DrawnStyle = { hats: [{ t: "pirate", color: "#22386b", trim: "#ffd257" }], wear: { beard: "#f1eeea" }, body: { shape: "barrel", base: "#2b4f9a", layers: [{ t: "open", color: "#f6efe2" }, { t: "buttons", color: "#f0c23c", n: 4 }, { t: "belt", color: "#4a2c22", buckle: "#ffd257" }] } };
const WIG = "#f7f2ec";
/** the committee: white wigs, fine coats */
export const AHLI: DrawnStyle[] = [
  { hats: [{ t: "hair", style: "bob", color: WIG }], wear: { glasses: "monocle" }, body: { shape: "barrel", base: "#7b3fa0", layers: [{ t: "scarf", color: "#fffaf2" }, { t: "buttons", color: "#ffd257", n: 4 }] } },
  { hats: [{ t: "hair", style: "bob", color: WIG }], wear: { glasses: "round" }, body: { shape: "slim", base: "#c93a3a", layers: [{ t: "bow", color: "#fffaf2" }, { t: "buttons", color: "#ffd257", n: 4 }] } },
  { hats: [{ t: "hair", style: "bob", color: WIG }], wear: { mustache: { kind: "thin", color: "#8a7a70" } }, body: { shape: "round", base: "#2f7fb8", layers: [{ t: "scarf", color: "#fffaf2" }, { t: "belt", color: "#3a2a26", buckle: "#ffd257" }] } },
];
/** the king; his crown is a thing of Sculta */
export const RAJA: DrawnStyle = { hats: [{ t: "hair", style: "bob", color: WIG }], body: { shape: "barrel", base: "#c2342c", layers: [{ t: "scarf", color: "#f6efe4" }, { t: "belt", color: "#ffd257", buckle: "#fff0b0" }, { t: "buttons", color: "#ffd257", n: 3 }] } };
export const PELAUT: DrawnStyle[] = [CAST.greenSailor, CAST.navySailor];

const man = { light: "#fffaf0", shade: "#d3bcc0", ink: "#2b1a20" };
/** a fair morning at sea; the sun that burns; the cold; a grey still sea; the hour after */
export const PAGI: Look = { ...DAY, sun: [0.46, 0.74, 0.55], character: man },
  PANAS: Look = { ...DAY, sun: [0.3, 0.9, 0.42], lit: "#fff0b8", shade: "#b0745a", cast: "#c98a5c", sky: [[0, "#fff0b0"], [0.08, "#ffdf90"], [0.2, "#ffc46a"], [0.4, "#ffae55"], [0.7, "#f79a4a"], [1, "#ee8640"]], fog: "#ffe0a0", sea: { far: "#ffd58a", mid: "#e0a552", near: "#a86a3a", stroke: "#fff0b8", dark: "#8a5230" }, cloud: { top: "#fff3cf", low: "#f2b070" }, character: { light: "#fff0d8", shade: "#e0a888", ink: "#2b1a20" } },
  DINGIN: Look = { ...DAY, sun: [-0.4, 0.8, 0.45], lit: "#e2f0ff", shade: "#7d92c0", cast: "#93a8d0", sky: [[0, "#e4f2fb"], [0.1, "#c4def2"], [0.3, "#9cc2e4"], [0.6, "#7ba6d4"], [1, "#6590c4"]], fog: "#cfe4f4", fogD: [14, 120], sea: { far: "#b4d8ea", mid: "#5f9ec0", near: "#2f6a94", stroke: "#eaf8ff", dark: "#28587c" }, cloud: { top: "#f4fbff", low: "#a9c2dc" }, character: { light: "#eef6ff", shade: "#b6c2e0", ink: "#22203a" } },
  KABUT: Look = { ...CLEARING, sun: [0.42, 0.78, 0.5], lit: "#f4f3ee", shade: "#8b90aa", cast: "#a3a9bf", sky: [[0, "#eef0ea"], [0.1, "#dfe5e4"], [0.25, "#c4d2d8"], [0.5, "#a6bccb"], [1, "#86a4bd"]], fog: "#e3e8e6", fogD: [18, 110], cloud: { top: "#fbfaf5", low: "#b3c0cc" }, character: man };
/** the committee by candle light at night, and by day */
export const MALAM: Look = { ...ROOM, sun: [0.3, 0.8, 0.52], lit: "#ffe6bc", shade: "#9a7a86", cast: "#a88478", sky: NIGHT.sky, fog: "#c9a27a", fogD: [14, 70], character: { light: "#fff2de", shade: "#dcb8a6", ink: "#2b1a20" } },
  SIANG: Look = { ...ROOM, sun: [-0.35, 0.8, 0.5], lit: "#fff8ea", shade: "#a59ab4", cast: "#b3a6bc", sky: DAY.sky, fogD: [14, 80], character: man };
/** inside the watch: warm brass out of the dark */
export const DALAM: Look = { ...DAY, sun: [0.25, 0.78, 0.6], lit: "#fff6e2", shade: "#8f7aa0", cast: "#a88f9c", sky: [[0, "#6a3f5e"], [0.12, "#5c3a66"], [0.3, "#4a336c"], [0.6, "#372a62"], [1, "#2a2254"]], fog: "#5a3a66", fogD: [16, 46], cloud: { top: "#ffffff", low: "#d8c6ea" }, character: { light: "#fff8ee", shade: "#d6bcc8", ink: "#2b1a20" } };
export const ISTANA: Look = { ...ROOM, sun: [-0.5, 0.75, 0.5], lit: "#fff6e0", shade: "#a496b8", cast: "#b0a0bc", sky: DAY.sky, fogD: [18, 90], character: man };
export const BENGKEL: Look = { ...ROOM, sun: [-0.45, 0.72, 0.55], lit: "#ffeccb", shade: "#a58a8c", cast: "#b8968a", sky: DAY.sky, fogD: [14, 80], character: { light: "#fff6e6", shade: "#dcbcae", ink: "#2b1a20" } };
