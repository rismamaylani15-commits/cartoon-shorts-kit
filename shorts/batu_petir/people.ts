// Batu Petir · THE PEOPLE as data: a boy of the third class, the two men who hold his hand, the neighbours, a warden, a woman who asks, his classmates. Invented; no names, no likeness of the real people of 2009, no sign of any faith.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";
import { PEOPLE as DESA } from "../babi_ngepet/people";
import { PEOPLE as AIR } from "../air_berkah/people";

const hair = (style: string, color = "#2a2228") => ({ t: "hair", style, color }) as Hat, celana = (color: string) => ({ t: "band", color, s0: -0.1, s1: 0.24 }) as const;
export const PEOPLE = {
  /** the hero: a schoolboy all day long: a white shirt with a red collar, red shorts, hair cut with a bowl */
  bocah: { hats: [hair("bowl", "#2a2026")], body: { shape: "slim", base: "#fbf8ef", layers: [{ t: "collar", color: "#d8362f" }, { t: "pocket", side: 1, s: 0.62 }, celana("#d8362f")] } },
  /** the two who hold his hand */
  ayah: { hats: [hair("crop", "#2a2228")], wear: { mustache: { kind: "brush", color: "#2a2228" } }, body: { shape: "barrel", base: "#2f8f86", layers: [{ t: "batik", base: "#2f8f86", color: "#bfe8c9", motif: "kawung", s0: 0.3, s1: 1 }, { t: "collar", color: "#1f6a64" }, celana("#4a4048")] } },
  paman: { hats: [hair("sidepart", "#33262a")], wear: { glasses: "round" }, body: { shape: "slim", base: "#f08a2c", layers: [{ t: "check", color: "#d06a14" }, { t: "collar", color: "#b5560c" }, celana("#34405e")] } },
  mbok: DESA.mbok, bude: DESA.bude, mas: DESA.mas, mbak: DESA.mbak, pakde: DESA.pakde, joko: DESA.kawan3, budi: DESA.penangkap, kakek: AIR.kakek,
  /** the warden who shuts the gate */
  hansip: { hats: [{ t: "visor", color: "#3f7a4a" }, hair("crop")], wear: { mustache: { kind: "walrus", color: "#2a2228" } }, body: { shape: "barrel", base: "#5f9a5c", layers: [{ t: "buttons", color: "#f2e2b0" }, { t: "belt", color: "#33302a", buckle: "#f2c84b" }, { t: "pocket", side: 1, s: 0.62 }, celana("#48784a")] } },
  /** the woman who asks */
  kakak: { hats: [hair("ponytail", "#3a2620")], wear: { glasses: "round" }, body: { shape: "bell", base: "#4a86d8", layers: [{ t: "open", color: "#fff6e2", top: 0.12, s: 0.6 }, { t: "buttons", color: "#fff6e2" }] } },
  // the class
  teman: { hats: [hair("bob", "#33262a")], body: { shape: "bell", base: "#fbf8ef", layers: [{ t: "collar", color: "#d8362f" }, { t: "tie", color: "#d8362f" }, celana("#d8362f")] } },
  murid2: { hats: [hair("spiky")], body: { shape: "bean", base: "#fbf8ef", layers: [{ t: "collar", color: "#d8362f" }, { t: "tie", color: "#d8362f" }, celana("#d8362f")] } },
  murid3: { hats: [hair("ponytail", "#3a2a26")], body: { shape: "bell", base: "#fbf8ef", layers: [{ t: "collar", color: "#d8362f" }, { t: "tie", color: "#d8362f" }, celana("#d8362f")] } },
  murid4: { hats: [hair("curly", "#33262a")], body: { shape: "round", base: "#fbf8ef", layers: [{ t: "collar", color: "#d8362f" }, { t: "tie", color: "#d8362f" }, celana("#d8362f")] } },
} satisfies Record<string, DrawnStyle>;
/** the small pictures of the crowd, by row */
export const CROWD: DrawnStyle[] = [PEOPLE.pakde, PEOPLE.bude, PEOPLE.mas, PEOPLE.mbak, PEOPLE.mbok, PEOPLE.joko];
