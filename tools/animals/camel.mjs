// THE DROMEDARY, made from the deer of procedural-animals: one hump, a longer neck, a heavy hanging upper lip, small ears, thicker legs with pads on the knees, a sandy coat with a dark tuft.
// The film loads it as species "deer"; only its shape and skin differ, and those are baked.
import deer from "../../node_modules/procedural-animals/src/species/deer/index.js";
import { hl } from "../../node_modules/procedural-animals/src/species/deer/rig.js";

const lin = (h) => [16, 8, 0].map((s) => { const c = ((h >> s) & 255) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), step = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const SAND = lin(0xd3a066), BACK = lin(0xb27a45), BELLY = lin(0xe6c08a), TUFT = lin(0x7d5230), LIP = lin(0xe2bd92), PAD = lin(0x8a6646);

export default {
  ...deer,
  variation(R, o) {
    const p = deer.variation(R, { ...o, sex: "female", age: "adult", variant: "summer" });
    return { ...p, antlers: null, neck: 0.55, coatShade: 0, coatLightness: 0, warps: [
      { type: "legs", k: 1.1, top: 0.5 },
      { type: "length", k: 0.93, z0: -0.5, z1: 0.35 },
      { type: "girth", k: 1.12, cy: 0.68, z0: -0.5, z1: 0.38 },
      { type: "shift", a: [0, 0.8, 0.4], b: [0, 1.1, 0.46], d: [0, 0.17, 0.2] },
    ] };
  },
  sculpt: (m, rig, params) => {
    deer.sculpt(m, rig, params);
    for (const p of m.prims) if (p.tag === "ear" || p.tag === "eartip" || p.tag === "earinner") { const J = rig.J["earBase" + p.bone.slice(-1)]; for (let c = 0; c < 3; c++) p.P[c] = J[c] + 0.42 * (p.P[c] - J[c]); for (const c of [12, 13]) p.P[c] *= 0.5; }
      else if (p.P.length === 12 && /cannon|tendon|shin|forearm$/.test(p.tag)) { p.P[10] *= 1.28; p.P[11] *= 1.3; p.P[7] = p.P[10] - p.P[11]; p.P[8] = p.P[6] - p.P[7] * p.P[7]; }
    const H = { bone: "head" };
    // the hump: high and a little back, on the ribs
    m.ell({ tag: "hump", bone: "spine3", c: [0, 0.9, -0.1], r: [0.12, 0.13, 0.25], k: 0.1 });
    m.ell({ tag: "hump", bone: "spine3", c: [0, 0.97, -0.12], r: [0.07, 0.09, 0.13], k: 0.09 });
    // the low bow of the neck
    m.ell({ tag: "neckbow", bone: "neck1", c: [0, 0.74, 0.42], r: [0.05, 0.075, 0.09], k: 0.06 });
    // a long blunt muzzle with a hanging lip
    m.ell({ ...H, tag: "upperlip", c: hl([0, -0.026, 0.178]), r: [0.034, 0.03, 0.034], k: 0.02 });
    for (const s of [1, -1]) { m.ell({ ...H, tag: "upperlip", c: hl([0.016 * s, -0.036, 0.188]), r: [0.02, 0.026, 0.024], k: 0.01 }); m.ell({ ...H, tag: "brow", c: hl([0.047 * s, 0.026, -0.002]), r: [0.009, 0.008, 0.024], k: 0.012 }); }
    m.ell({ tag: "chin", bone: "jaw", group: "jaw", part: "jaw", c: hl([0, -0.064, 0.165]), r: [0.026, 0.02, 0.034], k: 0.012 });
    for (const S of ["L", "R"]) for (const [j, b, r] of [["wrist", "metacarpus", 0.033], ["knee", "tibia", 0.05]]) m.sphere({ tag: "pad", bone: b + S, group: (j === "wrist" ? "F" : "H") + S, c: rig.J[j + S].map((x, i) => x + (i === 2 ? 0.006 : 0)), rad: r, k: 0.02 });
  },
  coat: (ctx) => {
    const o = deer.coat(ctx), { pos, nrm, nV } = ctx;
    for (let v = 0; v < nV; v++) {
      const p = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], reg = o.region[v], up = nrm[v * 3 + 1]; o.pattern[v] = 0.02;
      const mat = Math.round(o.tint[v * 4 + 3]);
      if (reg === 2 || reg === 6) { const z = p[2] - hl([0, 0, 0.12])[2]; if (z > 0 && mat !== 0) { if (o.tint[v * 4] < 0.05 && o.furLen[v] === 0 && o.surf[v * 4] > 0.6) { o.tint.set([...mix(LIP, PAD, 0.3), 4], v * 4); o.surf[v * 4] = 0.2; } continue; } }
      if (mat !== 0) continue;
      let c = mix(SAND, BACK, 0.75 * step(0.3, 0.95, up)); c = mix(c, BELLY, 0.8 * step(-0.1, -0.7, up));
      if (reg === 0) c = mix(c, TUFT, 0.7 * step(0.93, 1.04, p[1])); // the tuft on the hump
      if (reg === 1) c = mix(c, TUFT, 0.45 * step(0.1, -0.7, nrm[v * 3 + 2]) * step(0.03, 0.0, Math.abs(p[0])));
      if (reg === 2 || reg === 6) c = mix(c, LIP, 0.7 * step(hl([0, 0, 0.06])[2], hl([0, 0, 0.16])[2], p[2]));
      if (reg === 4) { c = mix(SAND, TUFT, step(0.72, 0.6, p[1])); o.furLen[v] = 0.012; }
      if (reg === 5) { c = mix(SAND, BACK, 0.4); o.furLen[v] = 0.004; }
      if (reg === 0 && p[1] > 0.95) o.furLen[v] = 0.022;
      o.tint.set(c, v * 4);
    }
    return o;
  },
};
