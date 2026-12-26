// THE CANE TOAD (Rhinella marina), made from the frog of procedural-animals: broader and flatter, a dry tan skin full of warts, the two poison glands behind the eyes, short hops.
// The film loads it as species "frog"; only its shape and skin differ, and those are baked.
import frog from "procedural-animals/species/frog";
import { SDFModel } from "../../node_modules/procedural-animals/src/core/sdf/sdf.js";

const HEAD = [0, 0, 0];
/** the point where a ray from inside the body leaves it */
const skinAt = (prims, p, d) => { let a = 0, b = 0.09; for (let i = 0; i < 36; i++) { const t = (a + b) / 2, v = SDFModel.evalList(prims, p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t); if (v < 0) a = t; else b = t; } return p.map((x, i) => x + d[i] * a); };
const lin = (h) => [16, 8, 0].map((s) => { const c = ((h >> s) & 255) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), step = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const BACK = lin(0x7a5630), FLANK = lin(0x9c7442), BELLY = lin(0xe0c891), WART = lin(0x3f2a18), GLAND = lin(0x9a6a38), LEG = lin(0x7d5932);
const glands = [], warts = [];

export default {
  ...frog,
  sculpt: (m, rig, params) => {
    frog.sculpt(m, rig, params);
    glands.length = warts.length = 0;
    const body = m.prims.filter((p) => p.part === "body"), cheek = m.prims.filter((p) => p.tag === "cheek").map((p) => [p.P[0], p.P[1], p.P[2]]);
    HEAD.splice(0, 3, 0, cheek[0][1], cheek[0][2]);
    for (const s of [1, -1]) {
      const c = skinAt(body, [0.008 * s, HEAD[1] - 0.004, HEAD[2] - 0.02], [0.72 * s, 0.69, 0]);
      glands.push(c); m.ell({ tag: "gland", bone: "chest", c, r: [0.0082, 0.0072, 0.0155], axis: [0.24 * s, -0.12, -1], k: 0.003 });
    }
    // a fat round belly that rests on the ground, and a blunt nose
    m.ell({ tag: "paunch", bone: "spine2", c: [0, 0.031, -0.012], r: [0.041, 0.021, 0.036], k: 0.014 });
    // warts in loose rows over the back and the flanks, bigger on top
    let q = 11; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 74; i++) {
      const z = 0.012 - 0.062 * r(), a = -1.25 + 2.5 * r(), c = skinAt(body, [0, 0.036, z], [Math.sin(a), Math.cos(a), 0]), rad = (0.0017 + 0.0016 * r()) * (1 - 0.3 * Math.abs(a));
      if (glands.some((g) => Math.hypot(...g.map((x, k) => x - c[k])) < 0.014) || warts.some((w) => Math.hypot(...w.c.map((x, k) => x - c[k])) < (w.rad + rad) * 1.25)) continue;
      warts.push({ c, rad }); m.sphere({ tag: "wart", bone: z < -0.03 ? "pelvis" : z > 0 ? "chest" : "spine2", c, rad, k: 0.0014 });
    }
  },
  coat: (ctx) => {
    const o = frog.coat(ctx), { pos, nrm, nV } = ctx;
    for (let v = 0; v < nV; v++) {
      const p = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], reg = o.region[v], up = reg === 6 ? Math.max(nrm[v * 3 + 1], 0.9 * nrm[v * 3] * Math.sign(p[0])) : nrm[v * 3 + 1];
      if (reg === 3 || Math.round(o.tint[v * 4 + 3]) !== 7) continue; // tongue and mouth keep theirs
      let c = mix(FLANK, reg === 6 ? LEG : BACK, step(-0.1, 0.55, up)); c = mix(c, BELLY, step(-0.15, -0.6, up));
      const n = Math.sin(p[0] * 410 + 3 * Math.sin(p[2] * 230)) * Math.sin(p[2] * 370 + 2 * Math.sin(p[0] * 190)) * Math.sin(p[1] * 330 + 1); c = mix(c, WART, (reg === 6 ? 0.8 : 0.55) * step(0.12, 0.4, n) * step(-0.3, 0.2, up));
      const g = Math.min(...glands.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1], (p[2] - q[2]) * 0.6))); c = mix(c, GLAND, 1 - step(0.007, 0.0105, g));
      for (const w of warts) { const d = Math.hypot(p[0] - w.c[0], p[1] - w.c[1], p[2] - w.c[2]); if (d < w.rad * 1.5) c = mix(c, WART, 0.75 * (1 - step(w.rad * 0.9, w.rad * 1.5, d))); }
      o.tint.set(c, v * 4); o.pattern[v] = 0.01; o.surf[v * 4] = 0.1; o.surf[v * 4 + 1] = 0.0026; // dry and rough
    }
    return o;
  },
};
