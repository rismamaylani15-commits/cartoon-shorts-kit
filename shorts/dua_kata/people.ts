// Dua Kata · THE PEOPLE as data: the man who keeps the shop, the same man when he is old, his granddaughter, his neighbour, people who queue, children of a class. All invented: no name, no likeness of a real person. The man is drawn like
// everybody else; what he is, only the voice says.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";
import { PEOPLE as DESA } from "../babi_ngepet/people";

const hair = (style: string, color = "#2a2228") => ({ t: "hair", style, color }) as Hat, celana = (color: string) => ({ t: "band", color, s0: -0.1, s1: 0.2 }) as const;
const toko: DrawnStyle["body"] = { shape: "bean", base: "#f3ead2", layers: [{ t: "collar", color: "#d9cba6" }, { t: "buttons", color: "#8a6a44" }, { t: "pocket", side: 1, s: 0.6 }, celana("#3f5a7a")] };
export const PEOPLE = {
  /** the hero: a neat parting, round glasses, a cream shirt with a pocket */
  pemilik: { hats: [hair("sidepart", "#2a2228")], wear: { glasses: "round" }, body: toko },
  /** many years later: grey, the same shirt */
  tua: { hats: [hair("sidepart", "#c9c4c8")], wear: { glasses: "round", mustache: { kind: "brush", color: "#c9c4c8" } }, body: toko },
  cucu: { hats: [hair("ponytail", "#2a2228")], body: { shape: "bell", base: "#ffc93c", layers: [{ t: "dots", color: "#fff4cf" }] } },
  tetangga: { hats: [{ t: "bun", color: "#5a4a48" }], body: { shape: "bell", base: "#3f8a8a", layers: [{ t: "open", color: "#f3e6cc", top: 0.12, s: 0.6 }, { t: "batik", base: "#6a3a22", color: "#f4dcaa", motif: "parang", s0: -0.1, s1: 0.28 }] } },
  ibu: DESA.bude, bapak: DESA.kawan3, pemuda: DESA.penangkap, nenek: DESA.mbok, pria: DESA.saksi,
  mahasiswa: { hats: [hair("curtain")], body: { shape: "slim", base: "#22356e", layers: [{ t: "collar", color: "#f2c84b" }, { t: "badge", side: 1 }, celana("#33363f")] } },
  mahasiswi: { hats: [hair("bob", "#33262a")], body: { shape: "bell", base: "#22356e", layers: [{ t: "collar", color: "#f2c84b" }, { t: "badge", side: 1 }, celana("#33363f")] } },
  murid1: { hats: [hair("bowl")], body: { shape: "bean", base: "#fbf8ef", layers: [{ t: "tie", color: "#c23a34" }, celana("#c23a34")] } },
  murid2: { hats: [hair("ponytail", "#3a2a26")], body: { shape: "bell", base: "#fbf8ef", layers: [{ t: "tie", color: "#c23a34" }, celana("#c23a34")] } },
  murid3: { hats: [hair("spiky")], body: { shape: "slim", base: "#fbf8ef", layers: [{ t: "tie", color: "#c23a34" }, celana("#c23a34")] } },
  murid4: { hats: [hair("curly", "#33262a")], body: { shape: "round", base: "#fbf8ef", layers: [{ t: "tie", color: "#c23a34" }, celana("#c23a34")] } },
  murid5: { hats: [hair("bob", "#33262a")], body: { shape: "bell", base: "#fbf8ef", layers: [{ t: "tie", color: "#c23a34" }, celana("#c23a34")] } },
} satisfies Record<string, DrawnStyle>;
export const CROWD: DrawnStyle[] = [DESA.pakde, DESA.bude, DESA.mas, DESA.mbak, DESA.mbok, DESA.kawan3];
