// Pesawat Motor · THE PEOPLE as data: the man who builds the plane, his neighbour, an officer, two people of a university. No name, no likeness of the real people of 2020.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";
import { PEOPLE as DESA } from "../babi_ngepet/people";

const hair = (style: string, color = "#2a2228") => ({ t: "hair", style, color }) as Hat, celana = (color: string) => ({ t: "band", color, s0: -0.1, s1: 0.2 }) as const;
export const PEOPLE = {
  /** the hero: a red head cloth, a teal shirt under blue overalls */
  montir: { hats: [{ t: "bandana", color: "#e23b2e", dots: "#ffd9c0", knot: true }], body: { shape: "slim", base: "#22b3b0", layers: [{ t: "stripes", color: "#178f94" }, { t: "overalls", color: "#2f4f8c" }] } },
  /** the neighbour: bald, a walrus moustache, a white vest over his belly, a violet sarong */
  tetangga: { hats: [hair("bald")], wear: { mustache: { kind: "walrus", color: "#4a3a36" } }, body: { shape: "barrel", base: "#fbf8ef", layers: [{ t: "band", color: "#7a3fa0", s0: -0.1, s1: 0.32 }, { t: "band", color: "#f3c24a", s0: 0.05, s1: 0.09 }, { t: "band", color: "#f3c24a", s0: 0.2, s1: 0.24 }] } },
  /** the officer of the air force: a dark blue cap, a light blue shirt */
  perwira: { hats: [{ t: "cop", color: "#27407c", hair: "#2a2228" }], wear: { mustache: { kind: "brush", color: "#2a2228" } }, body: { shape: "barrel", base: "#8fbdf0", layers: [{ t: "buttons", color: "#f2c84b" }, { t: "belt", color: "#1c2747", buckle: "#f2c84b" }, { t: "badge", side: 1 }, celana("#27407c")] } },
  dosen: { hats: [hair("sidepart", "#8f8a94")], wear: { glasses: "round" }, body: { shape: "bean", base: "#c8323a", layers: [{ t: "open", color: "#fdf6e8", top: 0.18, s: 0.5 }, { t: "tie", color: "#2f4f8c" }, celana("#3a3a4a")] } },
  mahasiswi: { hats: [hair("ponytail", "#2a2228")], body: { shape: "bell", base: "#c8323a", layers: [{ t: "open", color: "#fdf6e8", top: 0.16, s: 0.5 }] } },
} satisfies Record<string, DrawnStyle>;
/** the small pictures of the crowd, by row */
export const CROWD: DrawnStyle[] = [DESA.pakde, DESA.bude, DESA.mas, DESA.mbak, DESA.mbok, DESA.kawan3];
