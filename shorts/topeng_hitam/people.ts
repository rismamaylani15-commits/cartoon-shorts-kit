// Topeng Hitam · THE TWO BROTHERS as data. ADIK: slim, wild dark hair, a pale open jacket over blue-green, a red sash. The elder one: ten years behind the mask have made his long hair white; a black cloak with violet and gold.
import type { DrawnStyle } from "../../kit/drawn/build";
export const PEOPLE = {
  adik: { hats: [{ t: "hair", style: "spiky", color: "#3a2f45" }], body: { shape: "slim", base: "#1f9c93", layers: [{ t: "open", color: "#f4ead6", top: 0.2, s: 0.52 }, { t: "band", color: "#2c3350", s0: -0.1, s1: 0.2 }, { t: "band", color: "#e23a34", s0: 0.22, s1: 0.32 }] } },
  kakak: { hats: [{ t: "hair", style: "long", color: "#e9e6f4" }], body: { shape: "bell", base: "#3a3152", layers: [{ t: "open", color: "#221c33", top: 0.16, s: 0.6 }, { t: "band", color: "#8b46d8", s0: 0.24, s1: 0.33 }, { t: "band", color: "#e8b23c", s0: 0.33, s1: 0.36 }] } },
} satisfies Record<string, DrawnStyle>;
