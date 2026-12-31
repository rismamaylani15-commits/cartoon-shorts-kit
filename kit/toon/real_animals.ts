// KIT · REALISTIC ANIMALS, the default of the toon look: procedural-animals drawn by its own renderer (hair by hair, wet nose, real eyes) inside the toon world. npm run animals:real bakes them
// (tools/animals/bake_real.mjs → public/animals/real). The painted and inked ones are kit/toon/animals.ts.
//   await loadReal(url, ["cow"]);  const a = realAnimal("cow");  g.add(a);  a.at("walk", frame);  a.position.x = a.speed("walk") * a.scale.x * frame;
// It looks along its own +X. The light is the sun and the sky of mountSun.
import * as THREE from "three";
import { Animal, loadSpecies, readBake } from "procedural-animals";
import "./pigeon.mjs"; // registers the species the library does not have

type Data = ReturnType<typeof readBake>;
interface Kind { species: string; quality: string; clips: Record<string, { frames: number; speed: number }> }
const herd = new Map<string, { kind: Kind; species: Awaited<ReturnType<typeof loadSpecies>>; data: Data; clips: Record<string, Float32Array> }>();
export const loadReal = async (url: (p: string) => string, only?: string[]) => {
  const get = async (p: string) => { const r = await fetch(url(`animals/real/${p}`)); if (!r.ok) throw new Error(`public/animals/real/${p} is missing: npm run animals:real`); return r; };
  const all = (await (await get("index.json")).json()) as Record<string, Kind>;
  await Promise.all(Object.entries(all).filter(([n]) => !herd.has(n) && (!only || only.includes(n))).map(async ([n, kind]) => {
    const [species, body, ...dq] = await Promise.all([loadSpecies(kind.species), get(`${n}.animal`).then((r) => r.arrayBuffer()), ...Object.keys(kind.clips).map((c) => get(`${n}_${c}.dq`).then((r) => r.arrayBuffer()))] as const);
    const data = readBake(body);
    ownTail(data);
    herd.set(n, { kind, species, data, clips: Object.fromEntries(Object.keys(kind.clips).map((c, i) => [c, new Float32Array(dq[i])])) });
  }));
};

/** the bones of a tail also pull at the rump, which shows once a film draws the tail aside: only what lies along the tail keeps them, the rest goes to the bone the tail hangs on */
const ownTail = (data: Data) => {
  const d = data as unknown as { bones: { name: string; headJ: string; tailJ: string }[]; joints: Record<string, number[]>; pos: Float32Array; skinIndex: Uint16Array; skinWeight: Float32Array; nV: number };
  const tail = d.bones.map((b, i) => ({ b, i })).filter((x) => /^tail/.test(x.b.name));
  if (!tail.length || d.bones.some((b) => /^rec\d/.test(b.name))) return; // a bird: its tail is feathers on bones of their own
  const first = d.joints[tail[0].b.headJ], root = d.bones.findIndex((b) => !/^tail/.test(b.name) && (b.tailJ === tail[0].b.headJ || b.headJ === tail[0].b.headJ)), body = root < 0 ? d.bones.findIndex((b) => /pelvis|hip|sacrum/.test(b.name)) : root;
  if (body < 0) throw new Error("no bone for the tail to hang on: " + d.bones.map((b) => b.name).join(" "));
  for (let v = 0; v < d.nV; v++) {
    const own = [0, 1, 2, 3].reduce((s, c) => s + (tail.some((x) => x.i === d.skinIndex[v * 4 + c]) ? d.skinWeight[v * 4 + c] : 0), 0);
    if (own < 0.001 || (own > 0.95 && !tail.slice(0, 3).some((x) => x.i === d.skinIndex[v * 4]))) continue; // the brush at the end is all tail
    const P = [0, 1, 2].map((c) => d.pos[v * 3 + c]);
    const near = Math.min(...tail.map(({ b }) => { const A = d.joints[b.headJ], B = d.joints[b.tailJ], AB = A.map((x, c) => B[c] - x), u = Math.min(1, Math.max(0, AB.reduce((s, x, c) => s + x * (P[c] - A[c]), 0) / AB.reduce((s, x) => s + x * x, 0))); return Math.hypot(...A.map((x, c) => x + AB[c] * u - P[c])); }));
    if (near < 0.065 && P[1] < first[1] + 0.02) continue;
    for (let c = 0; c < 4; c++) if (tail.some((x) => x.i === d.skinIndex[v * 4 + c])) d.skinIndex[v * 4 + c] = body;
  }
};

const W = 20, q = new THREE.Quaternion(), r = new THREE.Quaternion(), t = new THREE.Vector3(), p = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), ONE = new THREE.Vector3(1, 1, 1);
const read = (d: Float32Array, o: number) => {
  q.set(d[o], d[o + 1], d[o + 2], d[o + 3]).normalize();
  const [a, b, c, w] = [d[o + 4], d[o + 5], d[o + 6], d[o + 7]]; // shift = 2 · dual · conjugate(rotation)
  t.set(2 * (-w * q.x + a * q.w - b * q.z + c * q.y), 2 * (-w * q.y + a * q.z + b * q.w - c * q.x), 2 * (-w * q.z - a * q.y + b * q.x + c * q.w));
};
const write = (d: Float32Array, o: number) => {
  d[o] = q.x; d[o + 1] = q.y; d[o + 2] = q.z; d[o + 3] = q.w;
  d[o + 4] = 0.5 * (q.w * t.x + t.y * q.z - t.z * q.y); d[o + 5] = 0.5 * (q.w * t.y + t.z * q.x - t.x * q.z); d[o + 6] = 0.5 * (q.w * t.z + t.x * q.y - t.y * q.x); d[o + 7] = -0.5 * (t.x * q.x + t.y * q.y + t.z * q.z);
};
/** pupil = how wide, 0..1 of what is natural; over 1 = more of the iris than that, 2 = all of it
 *  tail = rad, drawn to its left (+) or right; look = [across, up] of its eyes, rad; pupil 0..1; eye = its size against nature */
export interface Mood { tail?: number; look?: [number, number]; pupil?: number; lid?: number; eye?: number; /** on its way from another clip: [clip, frame, how far it still is, 1..0] */ from?: [string, number, number] }
/** size: metres for one of its metres; shells: layers of hair (fewer = faster); paint: GLSL `vec4 paint(vec3 p)` in sRGB, p = [forward, up, right] at rest: dyes the coat, never the tail;
 *  shape: GLSL `vec3 shape(vec3 p)`, same p: moves the skin at rest, before the bones (a belly that grows, with a uniform of `uniforms`) */
export const realAnimal = (name: string, o: { size?: number; shells?: number; paint?: string; shape?: string; uniforms?: Record<string, THREE.IUniform>; tint?: [number, number, number] } = {}) => {
  const k = herd.get(name);
  if (!k) throw new Error(herd.size ? `no animal "${name}" in public/animals/real, it has: ${[...herd.keys()].join(", ")}` : "loadReal() has not run");
  const a = new (Animal as unknown as new (...x: unknown[]) => object)(k.species, k.data, { quality: k.kind.quality }), R = (a as { render: any }).render, D: Float32Array = R.dqs.data, bones: { name: string }[] = R.skeleton.defs;
  const g = new THREE.Group(), size = o.size ?? 1, tails = bones.map((b, i) => (/^tail/.test(b.name) ? i : -1)).filter((i) => i >= 0), m4 = new THREE.Matrix4();
  g.add(R.group); g.scale.setScalar(size);
  R.uniforms.uFurScale.value *= size;
  if (name === "toad") R.eyeRig.u.uLidColor.value.setRGB(0.3, 0.18, 0.075); // skin, not the green of the bullfrog it is made from
  if (o.shells && k.kind.quality !== "crowd") { R.quality = { ...R.quality, shells: o.shells, fins: true }; R.setCoverings(true); }
  // what the camera does not see is not drawn, and what it sees small gets fewer layers of hair (they fade, so nothing jumps)
  const full = R.quality.shells as number, ball = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 2.1), far = new THREE.Vector3();
  for (const m of [R.base, R.shells, R.fins] as THREE.Mesh[]) {
    m.geometry.boundingSphere = ball; m.frustumCulled = true;
    if (full) m.onBeforeRender = (_gl, _s, cam) => {
      const c = cam as THREE.PerspectiveCamera; if (!c.isPerspectiveCamera) return;
      const d = Math.max(0.2, far.setFromMatrixPosition(R.group.matrixWorld).distanceTo(c.position) - size), tall = (1.4 * size) / (2 * d * Math.tan((c.fov * Math.PI) / 360)); // of the height of the picture;
      const n = Math.min(full, Math.max(4, tall * 24));
      R.uniforms.uShells.value = n; R.shells.geometry.instanceCount = Math.ceil(n - 1e-3); R.uniforms.uFinFade.value = Math.min(1, Math.max(0, tall * 4 - 0.8)); if (m === R.fins) R.fins.geometry.instanceCount = tall > 0.2 ? k.data.nV : 0;
    };
  }
  const own = Object.entries(o.uniforms ?? {}).map(([n, u]) => (typeof u.value === "number" ? `uniform float ${n};\n` : "")).join(""), SHAPE = `${own}${o.shape}\nvec3 shaped(vec3 r) { vec3 p = shape(vec3(r.z, r.y, -r.x)); return vec3(-p.z, p.y, p.x); }\n`;
  if (o.shape) for (const m of new Set([R.base.customDepthMaterial, R.base.customDistanceMaterial].filter(Boolean)) as Set<THREE.Material>) { // its shadow grows with it
    const skin = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, gl) => { skin(sh, gl); Object.assign(sh.uniforms, o.uniforms); sh.vertexShader = sh.vertexShader.replace("void main() {", SHAPE + "void main() {").replace("#include <begin_vertex>", "#include <begin_vertex>\n  transformed = shaped(transformed);"); };
    m.customProgramCacheKey = () => key + o.shape;
  }
  const extra = { ...o.uniforms, uTint: { value: new THREE.Vector3(...(o.tint ?? [1, 1, 1])) }, uTailB: { value: new THREE.Vector2(tails[0] ?? -9, tails.at(-1) ?? -9) } };
  for (const m of [R.materials.base, R.materials.shells, R.materials.fins] as THREE.ShaderMaterial[]) {
    const put = (s: string, at: string, to: string) => { if (!s.includes(at)) throw new Error(`procedural-animals changed: no "${at}"`); return s.replace(at, to); }, fin = m === R.materials.fins, [I, S] = fin ? ["iSkinIndex", "iSkinWeight"] : ["skinIndex", "skinWeight"];
    Object.assign(m.uniforms, extra);
    if (o.shape) m.vertexShader = put(put(m.vertexShader, "void main() {", SHAPE + "void main() {"), fin ? "vec3 sP = iPos" : "vec3 sP = position", fin ? "vec3 sP = shaped(iPos)" : "vec3 sP = shaped(position)");
    m.vertexShader = put(put(m.vertexShader, "void main() {", "uniform vec2 uTailB; varying float vTail;\nvoid main() {"), "  vRestC = ", `  vTail = dot(${S}, step(uTailB.x - 0.5, ${I}) * step(${I}, vec4(uTailB.y + 0.5)));\n  vRestC = `);
    m.fragmentShader = put(put(m.fragmentShader, "void main() {", `uniform vec3 uTint; varying float vTail;\n${o.paint ?? "vec4 paint(vec3 p){ return vec4(0.0); }"}\nvoid main() {`), "alb = mix(alb, uMarkColor, mark);", "alb = mix(alb, uMarkColor, mark) * (mat < 0.5 ? uTint : vec3(1.0));\n  if (!(vTail > 0.5 && abs(vRest.x) < 0.09)) { vec4 pt = paint(vec3(vRest.z, vRest.y, -vRest.x)); alb = mix(alb, pow(pt.rgb, vec3(2.2)), pt.a); }");
    m.fragmentShader = put(m.fragmentShader, "if (bristle) alb =", "if (bristle && paint(vec3(vRest.z, vRest.y, -vRest.x)).a < 0.5) alb =");
  }
  /** a frame of a clip into the bones, `w` of it over what is there */
  const sample = (clip: string, f: number, w: number) => {
    const c = k.clips[clip], n = D.length, F = k.kind.clips[clip]?.frames;
    if (!c) throw new Error(`${name} has no clip "${clip}": ${Object.keys(k.clips).join(", ")}`);
    const s = ((f % F) + F) % F, i = Math.min(F - 1, Math.floor(s)), u = s - i, A = i * n, B = ((i + 1) % F) * n;
    for (let b = 0; b < n; b += W) {
      const sign = c[A + b] * c[B + b] + c[A + b + 1] * c[B + b + 1] + c[A + b + 2] * c[B + b + 2] + c[A + b + 3] * c[B + b + 3] < 0 ? -1 : 1;
      const side = w < 1 && c[A + b] * D[b] + c[A + b + 1] * D[b + 1] + c[A + b + 2] * D[b + 2] + c[A + b + 3] * D[b + 3] < 0 ? -1 : 1;
      for (let j = 0; j < W; j++) D[b + j] = D[b + j] * (1 - w) + (c[A + b + j] * (1 - u) + c[B + b + j] * u * (j < 8 ? sign : 1)) * w * (j < 8 ? side : 1);
    }
  };
  const at = (clip: string, f: number, mood: Mood = {}) => {
    sample(clip, f, 1);
    if (mood.from && mood.from[2] > 0) sample(mood.from[0], mood.from[1], Math.min(1, mood.from[2]));
    if (mood.tail) {
      const turn = new THREE.Matrix4(), one = new THREE.Matrix4(), T = new THREE.Vector3();
      tails.forEach((b, j) => {
        read(D, b * W); p.setFromMatrixPosition(R.skeleton.bind[b]).applyQuaternion(q).add(t).applyMatrix4(turn); // its own joint, where the ones before it have carried it
        r.setFromAxisAngle(X, -mood.tail! * ([0.45, 0.35, 0.2][j] ?? 0));
        T.copy(p).applyQuaternion(r).negate().add(p); turn.premultiply(one.compose(T, r, ONE));
        turn.decompose(T, r, p); q.premultiply(r); t.applyQuaternion(r).add(T); write(D, b * W);
      });
    }
    R.dqs.tex.needsUpdate = true;
    // the eyes ride on the bones: give them the same pose
    for (const b of new Set((R.eyes as THREE.Mesh[]).map((e) => R.skeleton.index[e.userData.bone] as number))) { read(D, b * W); R.skeleton.bones[b].matrixWorld.multiplyMatrices(m4.compose(t, q, ONE), R.skeleton.bind[b]); }
    R.eyes.forEach((e: THREE.Mesh) => { const d = e.userData as { scale: number; nature?: number }; d.nature ??= d.scale; d.scale = d.nature * (mood.eye ?? 1); });
    // a bird, a frog or a toad shuts its lower lid; `blink` alone draws a grey film over their eye
    R.eyeRig.lidState = R.eyeRig.look.lids === "bird" ? (mood.lid ?? 0) : 0;
    Object.assign(R.eyeRig.override, { blink: R.eyeRig.lidState > 0 ? 0 : (mood.lid ?? 0), dilation: Math.min(1, mood.pupil ?? 0.3), pupil: (mood.pupil ?? 0) > 1 ? 0.55 + 0.45 * (mood.pupil! - 1) : null, gaze: mood.look ?? [0, 0], eyelid: R.eyeRig.lidState });
    R.eyeRig.update(0);
    R.group.updateWorldMatrix(true, false);
    for (const e of R.eyes as THREE.Mesh[]) { const own = (e.userData as { own: { uSocketInv: { value: THREE.Matrix4 } } }).own.uSocketInv.value; own.multiply(m4.copy(R.group.matrixWorld).invert()); } // it thinks its own place is the world
  };
  /** one more of it for a crowd: the same pose at the same time, for the price of a drawing */
  const twin = () => {
    const c = new THREE.Group();
    for (const m of [R.base, R.shells, R.fins] as THREE.Mesh[]) if (m.visible) { const n = new THREE.Mesh(m.geometry, m.material); n.frustumCulled = false; n.castShadow = m.castShadow; n.receiveShadow = m.receiveShadow; n.renderOrder = m.renderOrder; n.customDepthMaterial = m.customDepthMaterial; c.add(n); }
    c.scale.setScalar(size);
    return c;
  };
  at(Object.keys(k.clips)[0], 0);
  /** how a bone has carried the skin away from the rest pose (rest: nose to +Z, y up), in the space of the animal: what an animal wears is its child, with matrix = bone("head") · its place at rest. After at() */
  const bone = (name: string) => { const b = bones.findIndex((x) => x.name === name); if (b < 0) throw new Error(`no bone "${name}": ${bones.map((x) => x.name).join(" ")}`); read(D, b * W); return new THREE.Matrix4().compose(t, q, ONE); };
  /** put it where it stands first: its eyes need its place */
  return Object.assign(g, { at, twin, bone, speed: (c: string) => k.kind.clips[c].speed * size, eyes: R.eyes as THREE.Mesh[], render: R });
};
