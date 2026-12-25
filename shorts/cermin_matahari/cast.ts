// Cermin matahari · THE PEOPLE and the light of the places.
import { DAY, type Look } from "../../kit/toon/look";
import type { DrawnStyle } from "../../kit/drawn/build";

/** the man of the mirrors: yellow pom cap, orange parka, blue scarf */
export const TUKANG: DrawnStyle = { hats: [{ t: "knit", color: "#ffc928", tail: "pom" }], wear: { mustache: { kind: "walrus", color: "#6a3a22" } }, body: { shape: "bean", base: "#ef6a2a", layers: [{ t: "seam" }, { t: "pocket", side: 1 }, { t: "pocket", side: -1 }, { t: "scarf", color: "#2f6fc4" }] } };
const coat: DrawnStyle["body"] = { shape: "barrel", base: "#2f8a6a", layers: [{ t: "buttons", color: "#f3d47e", n: 3 }, { t: "scarf", color: "#f2e6d0" }] };
/** his friend, who bets his brown hat; with it, without it, with dark glasses */
export const TEMAN: DrawnStyle = { hats: [{ t: "brim", crown: [0.34, 0.33, 1], brim: [0.56, 0.06], color: "#8a5231", band: "#d83d2e", bandH: 0.07, y: -0.27 }], body: coat }, GUNDUL: DrawnStyle = { hats: [{ t: "hair", style: "side", color: "#5a3a2c" }], body: coat }, SANTAI: DrawnStyle = { ...GUNDUL, wear: { glasses: "shades" } };
/** the people of the town */
export const WARGA: DrawnStyle[] = [
  { hats: [{ t: "flatcap", color: "#7a6a8a" }], wear: { beard: "#e9e4e0" }, body: { shape: "round", base: "#5a4a8a", layers: [{ t: "buttons", color: "#f3d47e", n: 3 }, { t: "scarf", color: "#d8473a" }] } },
  { hats: [{ t: "knit", color: "#e2557a", tail: "pom" }], body: { shape: "bell", base: "#f2b43a", layers: [{ t: "check", color: "#d8862a" }, { t: "scarf", color: "#e2557a" }] } },
  { hats: [{ t: "knit", color: "#3aa39a", tail: "flop" }], body: { shape: "slim", base: "#c9423a", layers: [{ t: "band", color: "#f6ead6", s0: 0.42, s1: 0.54 }, { t: "scarf", color: "#3aa39a" }] } },
  { hats: [{ t: "bandana", color: "#d8473a", dots: "#fff3e0" }], body: { shape: "bell", base: "#3f78b8", layers: [{ t: "dots", color: "#cfe2ff" }, { t: "scarf", color: "#f6ead6" }] } },
  { hats: [{ t: "hair", style: "tuft", color: "#c9762e" }], wear: { glasses: "round" }, body: { shape: "bean", base: "#6a9a3a", layers: [{ t: "stripes", color: "#e9e4c0" }, { t: "scarf", color: "#7a4a9a" }] } },
];
export const SILAU: DrawnStyle[] = WARGA.map((w) => ({ ...w, wear: { ...w.wear, glasses: "shades" } }));
export const MURID: DrawnStyle = { hats: [{ t: "hair", style: "crop", color: "#3a2a26" }], body: { shape: "slim", base: "#f6f2ea", layers: [{ t: "tie", color: "#d8473a" }] } }, MURID_B: DrawnStyle = { hats: [{ t: "hair", style: "bob", color: "#8a4a2a" }], body: { shape: "bell", base: "#f6f2ea", layers: [{ t: "tie", color: "#d8473a" }] } }, GURU: DrawnStyle = { hats: [{ t: "hair", style: "bald", color: "#8a8494" }], wear: { glasses: "round", mustache: { kind: "thin", color: "#6a6474" } }, body: { shape: "round", base: "#7a5a9a", layers: [{ t: "open", color: "#f6f2ea" }, { t: "bow", color: "#d8473a" }] } };

/** the floor of the valley in winter: a bright sky, no sunshine; the light comes from above */
export const TEDUH: Look = { ...DAY, sun: [0.28, 0.9, 0.42], lit: "#b9cbf4", shade: "#6b7ec2", cast: "#90a4e0", fog: "#b4c6ee", fogD: [34, 330], sky: [[0, "#ffe3b4"], [0.07, "#ffe9c8"], [0.16, "#e2ebf2"], [0.3, "#abd2f5"], [0.55, "#6fb0ea"], [1, "#3f86d2"]], cloud: { top: "#fff6e8", low: "#cdbfe0" }, character: { light: "#dbe5ff", shade: "#a3b3e4", ink: "#251d33" } },
  /** the lamp-lit workshop */ RUANG: Look = { ...DAY, sun: [0.42, 0.78, 0.55], lit: "#fff1da", shade: "#a98f9c", cast: "#c9a48c", fogD: [40, 200], sky: TEDUH.sky, character: { light: "#fff6ea", shade: "#d9b9b0", ink: "#2b1a20" } },
  /** the classroom, sunshine at the window */ SEKOLAH: Look = { ...RUANG, sun: [-0.5, 0.7, 0.5], lit: "#fffaee", shade: "#9aa3b8", cast: "#a9b4b8" };
/** the three in the cable car */
export const PENUMPANG: DrawnStyle[] = [
  { hats: [{ t: "knit", color: "#7a4a9a", tail: "pom" }], wear: { mustache: { kind: "thin", color: "#4a3024" } }, body: { shape: "barrel", base: "#d8862a", layers: [{ t: "scarf", color: "#7a4a9a" }] } },
  { hats: [{ t: "hair", style: "bob", color: "#e0b04a" }], body: { shape: "bell", base: "#3aa39a", layers: [{ t: "scarf", color: "#f6ead6" }] } },
  { hats: [{ t: "flatcap", color: "#3f5f8a" }], wear: { glasses: "round" }, body: { shape: "round", base: "#b5475a", layers: [{ t: "check", color: "#8a2f42" }, { t: "scarf", color: "#3f5f8a" }] } },
];
