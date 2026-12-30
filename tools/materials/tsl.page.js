// The materials of the kit as TSL node graphs (tsl-textures, MIT, github.com/boytchev/tsl-textures). tsl.mjs draws them in a browser and packs them.
// Each gives: tone 0-1 (0 = joint, crack, darkest grain; tsl.mjs lays the colours of tsl.json on it), height in metres, and, if it has one, a normal of its own and a mask (rust).
import * as THREE from "three/webgpu";
import { Fn, abs, cos, float, floor, fract, max, min, mix, mod, sin, smoothstep, uv, vec2, vec3, vec4 } from "three/tsl";
import { bricks, caustics, concrete, crumpledFabric, karstRock, noise, photosphere, processedWood, romanPaving, roughClay, rust, tigerFur, turbulentSmoke, wood } from "tsl-textures";

const W = new THREE.Color(1, 1, 1), K = new THREE.Color(0, 0, 0), G = (v) => new THREE.Color(v, v, v), sat = (x) => x.clamp(0, 1);
/** noise 0-1 at q (metres), f per metre; octaves */
const n1 = (q, f, s = 0) => noise(vec3(q.mul(f), s + 0.37), 0.9, 0.5), fbm = (q, f, s = 0, o = 4) => { let v = float(0), a = 0.5, t = 0; for (let i = 0; i < o; i++) { v = v.add(n1(q, typeof f === "number" ? f * 2.1 ** i : f.mul(2.1 ** i), s + i * 3.1).mul(a)); t += a; a *= 0.55; } return v.div(t); };
/** no seam: near its right and upper edge a patch turns into what lies before its left and lower one */
const seamless = (f, m = 0.16) => (q, size) => { const u = q.div(size), k = smoothstep(1 - m, 1, u), [w, h] = [size.x, size.y], at = (dx, dy) => f(vec2(q.x.sub(w.mul(dx)), q.y.sub(h.mul(dy)))); return mix(mix(at(0, 0), at(1, 0), k.x), mix(at(0, 1), at(1, 1), k.x), k.y); };
const karst = (q, f, s) => karstRock({ position: vec3(q.mul(f), 0.5 + s), scale: 0, color: W, background: K, seed: s }).x, stones = (q, f, depth, s) => romanPaving({ position: vec3(q.mul(f), 0.31 + s), scale: 0, depth, seed: s }).x;

/** boards along x, each cut from its own trunk. row = the height of one; joint = butt joints with a pair of nails; o.rough 0-1 */
const boards = (row, o = {}) => (q, size) => {
  const r = floor(q.y.div(row)), v = fract(q.y.div(row)), id = noise(vec3(r.mul(7.31), 2.7, 0.4), 0.9, 0.5), x = mod(q.x.add(r.mul(size.x).mul(0.381)), size.x), y = v.mul(row), rough = o.rough ?? 0.4;
  const fibre = (x) => { const p = vec3(x, y.add(r.mul(3.3)), r.mul(5.17).add(0.3)), a = wood({ position: p, scale: 2.7, rings: 5.5, lengths: 3.5, fibers: 0.4, fibersDensity: 18, color: W, background: K, seed: 3 }).x, b = processedWood({ position: vec3(p.y.mul(0.9), p.x.mul(0.5), p.z), scale: 2.3, lengths: 8, strength: 0.35, color: K, background: W, seed: 5 }).x, fine = n1(vec2(p.x.mul(5), p.y.mul(240)), 1, 9), knot = o.knots === false ? float(1) : smoothstep(0.03, 0.15, noise(vec3(p.x.mul(6), p.y.mul(24), p.z.add(4)), 0.9, 0.5)); return vec2(a.mul(0.42).add(b.mul(0.38)).add(fine.mul(0.2)), knot); };
  const gk = (o.joint ? fibre(x) : mix(fibre(x), fibre(x.sub(size.x)), smoothstep(0.8, 1, x.div(size.x)))).toVar(), grain = gk.x, knot = gk.y;   // without butt joints the grain runs on over the seam
  const e = min(v, v.oneMinus()).mul(row), jx = min(x, size.x.sub(x)), gap = o.joint ? min(e, jx) : e, open = smoothstep(0.0022, 0.0065, gap), round = smoothstep(0, 0.03, gap);
  const nails = o.joint ? smoothstep(0.0055, 0.0085, max(float(0), vec2(jx.sub(0.035), min(abs(v.sub(0.22)), abs(v.sub(0.78))).mul(row)).length())) : float(1), rusty = o.joint ? smoothstep(0, 0.05, abs(jx.sub(0.035)).add(min(abs(v.sub(0.22)), abs(v.sub(0.78))).mul(row * 5))).mul(0.25).add(0.75) : float(1);
  const tone = sat(id.mul(0.3).add(grain.mul(0.75 + 0.25 * rough)).add(0.02)).mul(mix(0.45, 1, knot)).mul(rusty).mul(round.mul(0.2).add(0.8));
  return vec4(tone.mul(open).mul(nails), grain.mul(0.0012 + 0.0016 * rough).add(open.mul(0.004)).add(round.mul(0.004)).add(nails.mul(-0.001)).add(knot.mul(0.001)).add(id.mul(0.001)), 0, 1);
};
/** laid stones and bricks: nx × ny of them on the patch (ny even); joint, jitter as in tsl-textures' bricks */
const laid = (nx, ny, o = {}) => (q, size) => {
  const h = size.y.div(ny), w = size.x.div(nx).div(h), y = q.y.div(h), r = floor(y), off = o.straight ? float(0) : r.mul(0.5), u = mod(q.x.div(h).div(w).add(off), nx), pos = vec3(u.sub(off).mul(w), y, 0.5), B = { position: pos, scale: 0, brickSize: vec3(w, 1, 2), brickShift: o.straight ? 1e6 : 2, jointSize: o.joint ?? 0.05, jointSpan: o.span ?? 0.6, jointJitter: o.jitter ?? 0.5, jointBlur: o.blur ?? 0.06 };
  const body = bricks({ ...B, jointBlur: 0.02, noiseSize: 0.35, noiseStrength: 0.25, colorShade: o.shade ?? 0.5, color: W, additional: G(o.other ?? 0.55), background: K }).x, dome = bricks({ ...B, jointBlur: o.dome ?? 0.12, noiseStrength: 0, colorShade: 0, color: W, additional: W, background: K }).x, id = vec2(floor(u), r);
  const s = q.add(id.mul(1.73)), k = karst(s, o.grain ?? 9, 2), pit = smoothstep(0.2, 0.34, n1(s, (o.grain ?? 9) * 4, 6)), m = fbm(s, (o.grain ?? 9) * 0.5, 4);
  const lip = o.tiles ? fract(y).mul(0.55).add(0.45) : float(1);
  return vec4(sat(body.mul(m.mul(0.5).add(0.62)).mul(pit.mul(0.3).add(0.7)).mul(o.edge ? mix(1.15, 1, dome) : 1)).mul(lip), dome.mul(o.high ?? 0.012).add(k.mul(0.0012).add(m.mul(0.003)).add(pit.mul(0.0015)).mul(dome)).add(o.tiles ? fract(y).mul(-0.02) : 0), 0, 1);
};
/** open ground: karst rock and clouds of noise for the tone, small stones, grains */
const ground = (o) => seamless((q) => {
  const f = o.f, c = fbm(q, f, o.s, 5), k = karst(q, f * 2.2, o.s), sand = n1(q, o.sand ?? 90, 8), w = q.add(vec2(n1(q, f * 3, 1), n1(q, f * 3, 5)).sub(0.5).mul(0.25 / f));
  const st = o.stones ? stones(w, o.stones, 0.85, o.s) : float(0), on = o.stones ? smoothstep(0.62, 0.74, n1(w, o.stones * 0.55, 21)).mul(o.many ?? 1) : float(0), peb = st.mul(on), crack = o.cracks ? mix(1, smoothstep(0.02, 0.12, stones(w, o.cracks, 0.9, 4)), smoothstep(0.55, 0.7, n1(q, f * 0.9, 33))) : float(1);
  return vec4(sat(c.mul(1.5).sub(0.25).mul(0.62).add(k.mul(0.04)).add(sand.sub(0.5).mul(o.grit ?? 0.2)).add(0.1)).mul(crack.mul(0.6).add(0.4)).mul(peb.greaterThan(0.02).select(peb.mul(0.4).add(0.95), 1)), c.mul(0.012).add(k.mul(0.0006)).add(sand.mul(0.0016)).add(peb.mul(o.high ?? 0.008)).add(crack.mul(0.005)), 0, 1);
});
/** a skin of cells with cracks between them: rock, ballast, embers */
const cells = (o) => seamless((q0) => {
  const q = o.stretch ? q0.mul(vec2(1, o.stretch)) : q0, w = q.add(vec2(fbm(q, o.f * 1.4, 1), fbm(q, o.f * 1.4, 7)).sub(0.5).mul((o.warp ?? 0.5) / o.f)), s = stones(w, o.f, o.depth ?? 0.62, o.s ?? 1), k = karst(q, o.f * 2.5, 3), c = fbm(q, o.f * 0.6, 5), fine = n1(q, o.f * 22, 2), open = smoothstep(0.03, o.wide ?? 0.2, s), t = sat(c.mul(o.cloud ?? 0.6).add(k.mul(0.05)).add(fine.mul(0.25)).add(s.mul(0.25)).add(0.02));
  return vec4(o.glow ? mix(sat(open.oneMinus().mul(0.75).add(0.4)), t.mul(0.35), open) : t.mul(open.mul(1 - (o.line ?? 0)).add(o.line ?? 0)), s.sqrt().mul(o.high ?? 0.02).add(k.mul(0.0010)).add(c.mul(0.012)).add(fine.mul(0.0012)), 0, 1);
});
/** rock that broke: every function of these takes u = 0-1 over the patch and whole numbers of cells, so it repeats without a seam */
const hash = (c, s) => fract(sin(c.x.mul(127.1).add(c.y.mul(311.7)).add(s * 74.7)).mul(43758.5453));
const pn = (u, nx, ny, s) => { const p = u.mul(vec2(nx, ny)), i = floor(p), f = fract(p), w = f.mul(f).mul(f.mul(-2).add(3)), at = (x, y) => hash(mod(i.add(vec2(x, y)), vec2(nx, ny)), s); return mix(mix(at(0, 0), at(1, 0), w.x), mix(at(0, 1), at(1, 1), w.x), w.y); };
const pfbm = (u, nx, ny, s, o = 4) => { let v = float(0), a = 0.5, t = 0; for (let i = 0; i < o; i++) { v = v.add(pn(u, nx * 2 ** i, ny * 2 ** i, s + i * 5).mul(a)); t += a; a *= 0.55; } return v.div(t); };
/** flat faces that meet in creases, as a hammer leaves them: x = height, y = the shade of the face, z = 1 on a face and 0 in a crease */
const faces = (u, nx, ny, s, tilt = 1.6, sharp = 13) => {
  const p = u.mul(vec2(nx, ny)), i = floor(p), f = fract(p); let W = float(0), h = float(0), c = float(0), top = float(0);
  for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) { const o = vec2(x, y), id = mod(i.add(o), vec2(nx, ny)), d = f.sub(o).sub(vec2(hash(id, s), hash(id, s + 1))), w = d.dot(d).mul(-sharp).exp(), g = vec2(hash(id, s + 2), hash(id, s + 3)).sub(0.5).mul(tilt), v = hash(id, s + 4); W = W.add(w); h = h.add(w.mul(v.sub(0.5).add(d.dot(g)))); c = c.add(w.mul(v)); top = max(top, w); }
  return vec3(h.div(W), c.div(W), smoothstep(0.5, 0.8, top.div(W)));
};
/** a broken stone: big faces, smaller chips on them, a rough grain */
const hewn = (q, size) => {
  const u0 = q.div(size), u = u0.add(vec2(pfbm(u0, 5, 5, 41), pfbm(u0, 5, 5, 57)).sub(0.5).mul(0.07)), a = faces(u, 4, 4, 3, 2, 15).toVar(), b = faces(u, 9, 9, 19, 2, 14).toVar(), c = faces(u, 25, 25, 29, 2, 10).toVar(), cloud = pfbm(u0, 4, 4, 7, 5), fine = pfbm(u, 38, 38, 13, 5);
  const h = a.x.mul(0.6).add(b.x.mul(0.2)).add(c.x.mul(0.05)).add(cloud.sub(0.5).mul(0.25));
  return vec4(sat(h.mul(0.45).add(0.52).add(a.y.sub(0.5).mul(0.2)).add(b.y.sub(0.5).mul(0.16)).add(cloud.sub(0.5).mul(0.35)).add(fine.sub(0.5).mul(0.45)).add(a.z.oneMinus().mul(0.06))), h.mul(0.12).add(fine.mul(0.011)).add(0.02), 0, 1);
};
/** a cliff: beds of uneven thickness lying on one another, each broken upright into blocks that stand out or fall back, faces on the blocks */
const strata = (n, m) => (q, size) => {
  const u = q.div(size), wave = pfbm(u, 2, 3, 5, 5).sub(0.5), y = u.y.mul(n).add(wave.mul(1.5)), k = floor(y), cut = (j) => j.add(hash(vec2(0, mod(j, n)), 9).mul(0.75)), up = y.greaterThan(cut(k)), j = up.select(k, k.sub(1)), lo = cut(j), hi = cut(j.add(1)), row = mod(j, n), v = y.sub(lo).div(hi.sub(lo));
  const x = u.x.mul(m).add(hash(vec2(3, row), 2).mul(m)).add(pfbm(u, 6, 14, 33, 3).sub(0.5).mul(0.55)).add(v.sub(0.5).mul(hash(vec2(5, row), 6).sub(0.5)).mul(0.5)), i = floor(x), jt = (e) => e.add(hash(vec2(mod(e, m), row), 12).mul(0.7)), right = x.greaterThan(jt(i)), e = right.select(i, i.sub(1)), l = jt(e), r = jt(e.add(1)), id = vec2(mod(e, m), row), w = x.sub(l).div(r.sub(l));
  const out = hash(id, 21), shade = hash(id, 27), bed = hash(vec2(7, row), 31), thick = size.y.div(n), dy = min(v, v.oneMinus()).mul(hi.sub(lo)).mul(thick), dx = min(w, w.oneMinus()).mul(r.sub(l)).mul(size.x.div(m)), rim = min(dy, dx.mul(1.3)), gap = smoothstep(0.0, 0.07, rim), round = smoothstep(0, 0.32, rim);
  const g = faces(u, 3, 4, 39, 1.4, 16).toVar(), a = faces(u, 9, 26, 43).toVar(), b = faces(u, 26, 70, 51).toVar(), layer = pn(u.add(vec2(0, wave.mul(0.04))), 5, 150, 61), fine = pn(u, 260, 520, 63), cloud = pfbm(u, 3, 6, 71, 4);
  const h = g.x.mul(0.55).add(out.mul(0.45)).add(bed.mul(0.3)).add(w.sub(0.5).mul(shade.sub(0.5)).mul(0.5)).add(v.mul(-0.16)).add(a.x.mul(0.3)).add(b.x.mul(0.1)).mul(round.mul(0.5).add(0.5));
  return vec4(sat(float(0.52).add(shade.sub(0.5).mul(0.34)).add(bed.sub(0.5).mul(0.24)).add(g.y.sub(0.5).mul(0.2)).add(a.y.sub(0.5).mul(0.2)).add(b.y.sub(0.5).mul(0.1)).add(layer.sub(0.5).mul(0.22)).add(cloud.sub(0.5).mul(0.5)).add(fine.sub(0.5).mul(0.12)).add(v.sub(0.5).mul(0.16))).mul(gap.mul(0.62).add(0.38)), h.mul(0.22).add(gap.mul(0.03)).add(layer.mul(0.008)).add(fine.mul(0.003)), 0, 1);
};
/** the wall of a Javanese temple: andesite blocks cut to fit without mortar, course on course, n of them up and m along; pores, worn corners, rain streaks, pale lichen. A coat: up is x on the patch */
const fitted = (n, m) => (q, size) => {
  const u = q.div(size).yx, y = u.y.mul(n), row = floor(y), v = fract(y), x = u.x.mul(m).add(hash(vec2(3, row), 2).mul(m)).add(pn(u, 40, 30, 5).sub(0.5).mul(0.03)), i = floor(x), jt = (e) => e.add(hash(vec2(mod(e, m), row), 12).mul(0.42)), e = x.greaterThan(jt(i)).select(i, i.sub(1)), l = jt(e), r = jt(e.add(1)), id = vec2(mod(e, m), row), w = x.sub(l).div(r.sub(l));
  const out = hash(id, 21), shade = hash(id, 27), wear = pfbm(u, 22, 26, 33, 4), dy = min(v, v.oneMinus()).mul(size.x.div(n)), dx = min(w, w.oneMinus()).mul(r.sub(l)).mul(size.y.div(m)), rim = min(dy, dx).add(wear.sub(0.5).mul(0.022)), gap = smoothstep(0.003, 0.014, rim), round = smoothstep(0, 0.05, rim);
  const pore = smoothstep(0.62, 0.78, pfbm(u, 95, 95, 41, 2)), fine = pfbm(u, 120, 120, 43, 3), rain = pfbm(u, 34, 3, 51, 4), moss = smoothstep(0.55, 0.72, pfbm(u, 7, 9, 57, 5)), a = faces(u, 21, 31, 61, 1.4, 10).toVar();
  const h = out.mul(0.022).add(w.sub(0.5).mul(shade.sub(0.5)).mul(0.03)).add(v.sub(0.5).mul(out.sub(0.5)).mul(0.03)).add(round.mul(0.02)).add(a.x.mul(0.008)).sub(pore.mul(0.007)).add(fine.mul(0.005));
  return vec4(sat(float(0.5).add(shade.sub(0.5).mul(0.34)).add(rain.sub(0.5).mul(0.42)).add(a.y.sub(0.5).mul(0.1)).add(fine.sub(0.5).mul(0.3)).add(moss.mul(0.16)).sub(pore.mul(0.16))).mul(gap.mul(0.68).add(0.32)), h, 0, 1);
};
/** polished marble: soft clouds, long dark veins that branch, thin pale ones across them */
const veined = (q, size) => {
  const u = q.div(size), bend = vec2(pfbm(u, 3, 3, 5, 5), pfbm(u, 3, 3, 17, 5)).sub(0.5), w = u.add(bend.mul(0.42)), line = (nx, ny, s, thin) => smoothstep(0, thin, abs(pfbm(w, nx, ny, s, 4).sub(0.5))).oneMinus();
  const big = line(2, 3, 23, 0.02), soft = line(2, 3, 23, 0.1), side = line(5, 4, 37, 0.02).mul(smoothstep(0.45, 0.62, pn(u, 4, 4, 43))), pale = line(4, 6, 53, 0.022), cloud = pfbm(w, 3, 3, 61, 5);
  return vec4(sat(float(0.74).add(cloud.sub(0.5).mul(0.42)).add(pale.mul(0.16)).sub(soft.mul(0.16)).sub(big.mul(0.3)).sub(side.mul(0.2))), cloud.mul(0.004), 0, 1);
};
/** poured and plastered: broad clouds, fine pores */
const cast = (o = {}) => seamless((q0) => { const q = q0.mul(o.k ?? 1); const c = fbm(q, 0.9, 2, 5), m = fbm(q, 5, 9, 3), pore = smoothstep(0.17, 0.27, n1(q, o.pore ?? 26, 4)), k = karst(q, 2.4, 6); return vec4(sat(c.mul(1.3).add(m.mul(0.4)).add(k.mul(0.1)).sub(0.4)).mul(pore.mul(o.hole ?? 0.3).add(1 - (o.hole ?? 0.3))), c.mul(0.01).add(m.mul(0.003)).add(pore.mul(0.0015)), 0, 1); });
const bark = (o) => seamless((q0) => { const q = q0.yx.mul(vec2(0.42, 1)), w = q.add(vec2(0, fbm(q, 3, 2).sub(0.5).mul(0.16))), a = wood({ position: vec3(w, 0.2), scale: 3, rings: 1.6, lengths: 2, fibers: 0.5, fibersDensity: 12, color: W, background: K, seed: 2 }).x, s = stones(w.mul(vec2(1, 2.2)), o.f, 0.6, 3), f = n1(w.mul(vec2(12, 160)), 1, 3); return vec4(sat(a.mul(0.45).add(f.mul(0.3)).add(0.2)).mul(smoothstep(0.02, 0.3, s).mul(0.8).add(0.2)), s.sqrt().mul(0.02).add(a.mul(0.003)).add(f.mul(0.002)), 0, 1); });
const weave = (n) => (q, size) => { const a = q.div(size).mul(n * Math.PI * 2), over = sin(a.x.mul(0.5)).mul(sin(a.y.mul(0.5))).sign().mul(0.5).add(0.5), t = mix(abs(cos(a.x.mul(0.5))).oneMinus(), abs(cos(a.y.mul(0.5))).oneMinus(), over), c = seamless((p) => vec4(crumpledFabric({ position: vec3(p.mul(5), 0.4), scale: 1, color: W, subcolor: G(0.5), background: K }).x, 0, 0, 1))(q, size).x; return vec4(sat(t.mul(0.65).add(c.mul(0.14)).add(0.1)), t.mul(0.002).add(c.mul(0.001)), 0, 1); };
/** worked metal: fine strokes, scratches, darker clouds, specks of rust */
const brushed = seamless((q) => { const c = fbm(q, 2.4, 3, 4), st = n1(q.mul(vec2(9, 260)), 1, 2), s1 = smoothstep(0.02, 0.0, abs(noise(vec3(q.x.mul(2.2).add(q.y.mul(1.4)), q.y.mul(13).sub(q.x.mul(5)), 3)))), s2 = smoothstep(0.012, 0.0, abs(noise(vec3(q.x.mul(9).sub(q.y.mul(6)), q.y.mul(3), 8)))), cut = max(s1, s2).mul(smoothstep(0.5, 0.65, n1(q, 3.3, 17))), sp = smoothstep(0.76, 0.86, n1(q, 85, 11)); return vec4(sat(c.mul(0.9).add(st.mul(0.18)).sub(0.02).add(cut.mul(0.35))).mul(sp.mul(-0.35).add(1)), c.mul(0.004).add(st.mul(0.0004)).sub(cut.mul(0.0015)).sub(sp.mul(0.001)), 0, 1); });
/** blown glass and lamp shades: a slow ripple, wiping streaks, dust; the light that gathers in it (caustics) */
const blown = seamless((q) => { const w = vec2(q.x.add(q.y), q.y.sub(q.x)).mul(0.7), c = fbm(q, 1.8, 2, 3), st = n1(w.mul(vec2(2.5, 55)), 1, 4), dust = smoothstep(0.8, 0.9, n1(q, 70, 6)), li = caustics({ position: vec3(q.mul(2.2), 0.4), scale: 0, speed: 0, time: 0, color: W }).x; return vec4(sat(c.mul(0.6).add(st.mul(0.2)).add(li.mul(0.35))).mul(dust.mul(-0.3).add(1)), fbm(q, 3, 9, 2).mul(0.01).add(li.mul(0.0015)).add(st.mul(0.0002)), 0, 1); });
/** water: the net of light on it (caustics) as tone, crossing ripples as slope */
const ripples = seamless((q) => { const w = q.add(vec2(n1(q, 1.1, 1), n1(q, 1.1, 5)).sub(0.5).mul(0.5)), li = caustics({ position: vec3(w.mul(1.9), 0.2), scale: 1, speed: 0, time: 0, color: G(0.5) }).x, a = fbm(w.mul(vec2(1, 1.7)), 0.8, 2, 3); return vec4(sat(smoothstep(0.35, 0.85, li).mul(0.75).add(a.mul(0.35)).sub(0.05)), a.mul(0.06).add(li.mul(0.01)), 0, 1); });
/** smoke: curls (turbulent-smoke) in soft clouds */
const curls = seamless((q) => { const k = turbulentSmoke({ position: vec3(q.mul(2.2), 0.4), scale: 1, speed: 0, details: 5, time: 0 }).x, c = fbm(q, 2.5, 3, 4); return vec4(sat(k.mul(0.55).add(c.mul(0.6)).sub(0.05)), sat(k).mul(0.05).add(c.mul(0.05)), 0, 1); });
/** fire: glowing plasma (photosphere) drawn out upwards */
const plasma = seamless((q) => { const w = q.mul(vec2(1.5, 0.6)).add(vec2(n1(q, 2.2, 1), 0).sub(0.5).mul(0.25)), k = photosphere({ position: vec3(w, 0.35), scale: -0.4, color: W, background: K }).x, c = fbm(q.mul(vec2(2.2, 0.8)), 2.4, 3, 4); return vec4(sat(k.mul(0.5).add(c.mul(0.9)).sub(0.2)), c.mul(0.02), 0, 1); });
/** one blade of grass, x across and y along it: fibres (tiger-fur), a pale rib in the middle, darker edges */
const reed = (q) => { const x = abs(q.x.sub(0.5)), f = tigerFur({ position: vec3(q.x.mul(1.3), q.y.mul(0.8).add(2), 0.3), scale: 0, lengths: 4, blur: 0.9, strength: 0.5, hairs: 0.7, color: W, bottomColor: W }).x; return vec4(sat(f.mul(0.45).add(0.25).add(smoothstep(0.05, 0.01, x).mul(0.2)).mul(smoothstep(0.5, 0.34, x).mul(0.35).add(0.65))), f.mul(0.002).sub(smoothstep(0.08, 0, x).mul(0.004)), 0, 1); };
/** iron plates: ribs across x every w metres, a row of rivets beside them, paint that rust eats */
const plates = (nx, o = {}) => (q, size) => { const w = size.x.div(nx), u = fract(q.x.div(w)), e = min(u, u.oneMinus()).mul(w), y = min(fract(q.y.mul(o.riv ?? 10).div(1)), 1), riv = smoothstep(0.02, 0.013, vec2(e.sub(0.045), abs(y.sub(0.5)).div(o.riv ?? 10)).length()), c = cast({})(q, size), rs = seamless((p) => vec4(smoothstep(0.5, 0.72, fbm(p, 1.6, 12, 5)), rust({ position: vec3(p.mul(2), 0.2), scale: 1, color: W, background: K }).x, 0, 1))(q, size), seam = smoothstep(0.004, 0.014, e), rib = o.rib ? smoothstep(0.08, 0.05, e) : float(0); return vec4(c.x.mul(seam.mul(0.75).add(0.25)).mul(o.rib ? rib.mul(-0.5).add(1) : 1), c.y.mul(0.3).add(seam.mul(0.004)).add(riv.mul(0.01)).add(rib.mul(0.02)).sub(rs.x.mul(0.002)).add(rs.x.mul(rs.y).mul(0.002)), rs.x.mul(rs.y.mul(0.4).add(0.6)), 1); };
const fieldsOf = (q, size) => { const a = laid(9, 10, { joint: 0.04, jitter: 0.15, shade: 0.9, other: 0.25, grain: 0.12, high: 1 })(q, size); return vec4(a.x, a.y, 0, 1); };

const DECK = { joint: true }, clayN = (s, b) => seamless((q) => roughClay({ position: vec3(q, 0.3), scale: s, bump: b })), pores = (s, d, b) => seamless((q) => concrete({ position: vec3(q, 0.3), scale: s, density: d, bump: b }));
export const MATS = {
  deck: [boards(0.19, DECK)], hull_red: [boards(0.24, DECK)], hull_dark: [boards(0.24, DECK)], cabin_wall: [boards(0.21, DECK)], cabin_floor: [boards(0.2, DECK)], beam: [boards(0.4, { rough: 0.7 })], crate: [boards(0.2, { rough: 0.8 })], mast: [boards(0.16, { knots: false })], staves: [boards(0.14)], wood: [boards(0.2, { rough: 0.6 })], old_wood: [boards(0.15, { rough: 1.6 })],
  castle: [laid(7, 12, { joint: 0.05, jitter: 0.35, blur: 0.08, dome: 0.16, shade: 1, other: 0.2, grain: 9, high: 0.05, edge: true }), pores(3, 0.6, 0.6)], brick: [laid(5, 14, { grain: 14 })], brick_hot: [laid(4, 10, { grain: 14 })], flagstone: [laid(4, 6, { joint: 0.035, dome: 0.16, grain: 5, high: 0.03, edge: true })], block: [laid(4, 8, { joint: 0.02, jitter: 0.25, blur: 0.03, dome: 0.06, shade: 0.35, other: 0.85, grain: 5, high: 0.008 })], roof_tiles: [laid(8, 10, { joint: 0.03, jitter: 0.3, tiles: true, grain: 10 })], concrete: [laid(3, 4, { joint: 0.01, jitter: 0.1, blur: 0.012, dome: 0.03, straight: true, shade: 0.3, other: 0.85, grain: 4, high: 0.01 }), pores(2, 0.5, 0.5)],
  sand: [ground({ f: 0.7, s: 1, sand: 120, grit: 0.3 }), clayN(1.4, 0.3)], desert: [ground({ f: 0.5, s: 2, sand: 90, cracks: 2.2, stones: 7, many: 0.6 }), clayN(1, 0.4)], soil: [ground({ f: 1.1, s: 3, sand: 70, grit: 0.45, stones: 16 }), clayN(3, 0.8)], earth: [ground({ f: 3.2, s: 4, sand: 130, grit: 0.35, stones: 34, high: 0.004 }), clayN(4, 0.7)], dirt_road: [ground({ f: 0.9, s: 5, sand: 80, grit: 0.3, stones: 13 }), clayN(2.4, 0.5)], asphalt: [ground({ f: 0.8, s: 6, sand: 140, grit: 0.6, cracks: 0.9 }), pores(5, 0.9, 0.9)], granite: [ground({ f: 9, s: 7, sand: 260, grit: 0.8 }), pores(5, 0.8, 0.6)],
  stone: [hewn], andesite: [fitted(12, 7)], marble: [veined], cliff: [strata(15, 3)], ballast: [cells({ f: 11, warp: 0.2, high: 0.03, wide: 0.6, cloud: 0.35 })], coal: [cells({ f: 6, glow: true, high: 0.05, wide: 0.4 })],
  cement: [cast(), pores(3, 0.7, 0.5)], wall: [cast({ hole: 0.12 }), pores(2, 0.6, 0.35)], plaster: [cast({ hole: 0.15 }), clayN(2, 0.25)], painted_floor: [cast({ hole: 0.2 })],
  bark: [bark({ f: 7 })], palm_bark: [bark({ f: 5 })], burlap: [weave(26)], cloth: [weave(56)], glass: [blown], water: [ripples], smoke: [curls], flame: [plasma], blade: [reed], leaf: [cells({ f: 26, glow: true, high: 0.003, wide: 0.35, warp: 0.3 })],  /* the net of veins */ paint: [cast({ k: 2.6, hole: 0.1, pore: 30 }), clayN(3.4, 0.25)], metal: [brushed, pores(4.4, 0.8, 0.4)], fields: [fieldsOf], train_paint: [plates(4)], train_steel: [plates(5, { rib: true, riv: 6 })],
};
export const names = Object.keys(MATS);

let gl;
/** two pictures of px × px as raw RGBA bytes, the first row at the bottom: [tone, height hi, height lo, mask] and the normal of its own (or null) */
window.draw = async (name, size, px) => {
  gl ??= await (async () => { const g = new THREE.WebGPURenderer({ forceWebGL: true, antialias: false }); g.outputColorSpace = THREE.LinearSRGBColorSpace; g.toneMapping = THREE.NoToneMapping; await g.init(); return g; })();
  const [f, own] = MATS[name], geo = new THREE.PlaneGeometry(2, 2), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2), sc = new THREE.Scene(), S = vec2(size[0], size[1]); cam.position.z = 1; geo.computeTangents();
  const rt = new THREE.RenderTarget(px, px, { type: THREE.UnsignedByteType, colorSpace: THREE.NoColorSpace, depthBuffer: false }), shoot = async (node) => { const m = new THREE.MeshBasicNodeMaterial(); m.fragmentNode = node; const q = new THREE.Mesh(geo, m); sc.clear(); sc.add(q); gl.setRenderTarget(rt); await gl.renderAsync(sc, cam); const b = await gl.readRenderTargetPixelsAsync(rt, 0, 0, px, px); m.dispose(); let s = ""; const u = new Uint8Array(b.buffer, b.byteOffset, b.byteLength); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const main = Fn(() => { const r = f(uv().mul(S), S).toVar(), h = sat(r.y.mul(2).add(0.25)).mul(65535).floor().toVar(), hi = h.div(256).floor(); return vec4(sat(r.x), hi.div(255), h.sub(hi.mul(256)).div(255), sat(r.z)); })();
  const a = await shoot(main); let b = null; if (own) b = await shoot(vec4(own(uv().mul(S), S).mul(0.5).add(0.5), 1)); geo.dispose(); rt.dispose(); return [a, b];
};
window.ready = names;
