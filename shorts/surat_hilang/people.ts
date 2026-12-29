// Surat Hilang · THE PEOPLE as data: the archivist, three officers, the man with a key and his neighbour, villagers, a pupil who asks. All invented: no likeness of a real person. The two presidents of the story are never drawn: only named by the voice; a chair, a shadow, a hand stand for them.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";
import { PEOPLE as DESA } from "../babi_ngepet/people";

const hair = (style: string, color = "#2a2228") => ({ t: "hair", style, color }) as Hat, celana = (color: string) => ({ t: "band", color, s0: -0.1, s1: 0.22 }) as const;
const seragam = (shape: "barrel" | "slim" | "bean"): DrawnStyle["body"] => ({ shape, base: "#7f8650", layers: [{ t: "buttons", color: "#e9c65a" }, { t: "belt", color: "#3a2f28", buckle: "#e9c65a" }, { t: "pocket", side: 1, s: 0.62 }, { t: "collar", color: "#6a7142" }, celana("#6a7142")] });
export const PEOPLE = {
  /** the heroine: she keeps the drawers. A bob, round glasses, a teal coat with a badge */
  arsip: { hats: [hair("bob", "#33262a")], wear: { glasses: "round" }, body: { shape: "bell", base: "#2f8a86", layers: [{ t: "open", color: "#fff6e2", top: 0.12, s: 0.6 }, { t: "badge", side: 1 }, { t: "collar", color: "#246c69" }] } },
  /** her colleague at the board */
  rekan: { hats: [hair("sidepart", "#2a2228")], wear: { glasses: "round" }, body: { shape: "slim", base: "#2f8a86", layers: [{ t: "open", color: "#fff6e2", top: 0.12, s: 0.6 }, { t: "badge", side: 1 }, { t: "collar", color: "#246c69" }, celana("#4a4660")] } },
  // three officers: the cap low over the eyes
  jenderal1: { hats: [{ t: "cop", color: "#6b7240", hair: "#2a2228" }], body: seragam("barrel") },
  jenderal2: { hats: [{ t: "cop", color: "#6b7240", hair: "#33262a" }], body: seragam("slim") },
  jenderal3: { hats: [{ t: "cop", color: "#6b7240", hair: "#2a2228" }], wear: { mustache: { kind: "brush", color: "#2a2228" } }, body: seragam("bean") },
  /** the man who leaves his key, and the neighbour who takes it */
  tuan: { hats: [hair("sidepart", "#5a3626")], body: { shape: "bean", base: "#ffc93c", layers: [{ t: "collar", color: "#fff4cf" }, { t: "buttons", color: "#fff4cf" }, celana("#3f5a7a")] } },
  jiran: { hats: [hair("curtain", "#2a2228")], wear: { mustache: { kind: "brush", color: "#2a2228" } }, body: { shape: "slim", base: "#e8622a", layers: [{ t: "check", color: "#c94c1a" }, { t: "collar", color: "#a83c10" }, celana("#34405e")] } },
  /** the other one, who has heard it differently */
  lain: DESA.kawan3, pakde: DESA.pakde, bude: DESA.bude, mas: DESA.mas, mbak: DESA.mbak, mbok: DESA.mbok, budi: DESA.penangkap,
  /** the pupil who asks */
  siswa: { hats: [hair("ponytail", "#3a2a26")], body: { shape: "bell", base: "#fbf8ef", layers: [{ t: "collar", color: "#8f97a8" }, { t: "tie", color: "#6d7690" }, celana("#7b8499")] } },
} satisfies Record<string, DrawnStyle>;
/** the people who stand round the candles */
export const CROWD: DrawnStyle[] = [PEOPLE.mbok, PEOPLE.pakde, PEOPLE.bude, PEOPLE.mas, PEOPLE.mbak, PEOPLE.budi];
