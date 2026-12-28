// Air Berkah · THE PEOPLE as data: the grandfather, his neighbours, the village head, the man from the water works. Invented; no names, no likeness of the real people of 2025, no sign of any faith.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";
import { PEOPLE as DESA } from "../babi_ngepet/people";

const hair = (style: string, color = "#2a2228") => ({ t: "hair", style, color }) as Hat, celana = (color: string) => ({ t: "band", color, s0: -0.1, s1: 0.2 }) as const;
export const PEOPLE = {
  /** the hero: white hair, a walrus mustache, a white shirt with a blue stripe, a red checked sarong */
  kakek: { hats: [hair("side", "#dcd8dc")], wear: { mustache: { kind: "walrus", color: "#e4e0e2" } }, body: { shape: "bean", base: "#fbf8ef", layers: [{ t: "stripes", color: "#bfd9ef" }, { t: "band", color: "#c8403c", s0: -0.1, s1: 0.34 }, { t: "band", color: "#ffd9a0", s0: 0.05, s1: 0.09 }, { t: "band", color: "#ffd9a0", s0: 0.2, s1: 0.24 }] } },
  mbok: DESA.mbok, bude: DESA.bude, mas: DESA.mas, mbak: DESA.mbak, pakde: DESA.pakde, joko: DESA.kawan3, budi: DESA.penangkap,
  /** the boy with the hose */
  bocah: { hats: [hair("bowl", "#2a2228")], body: { shape: "slim", base: "#ffcf3a", layers: [{ t: "band", color: "#e8452e", s0: 0.5, s1: 0.64 }, celana("#2f6fb0")] } },
  /** the head of the village: a khaki uniform, a neat mustache, glasses */
  kades: { hats: [hair("sidepart", "#231d28")], wear: { glasses: "round", mustache: { kind: "brush", color: "#231d28" } }, body: { shape: "barrel", base: "#b79a63", layers: [{ t: "buttons", color: "#f2e2b0" }, { t: "collar", color: "#9a7f4c" }, { t: "pocket", side: 1, s: 0.6 }, { t: "belt", color: "#4a3a2a", buckle: "#f2c84b" }, celana("#8a7146")] } },
  /** the man from the water works: a blue overall, an orange cap */
  petugas: { hats: [hair("crop"), { t: "visor", color: "#ff8a1e" }], wear: { stubble: true }, body: { shape: "barrel", base: "#ff8a1e", layers: [{ t: "overalls", color: "#2a62b8" }] } },
} satisfies Record<string, DrawnStyle>;
/** the small pictures of the crowd, by row */
export const CROWD: DrawnStyle[] = [PEOPLE.pakde, PEOPLE.bude, PEOPLE.mas, PEOPLE.mbak, PEOPLE.mbok, PEOPLE.joko];
