// KIT · TOON LOOK. The light and the materials of the painted cartoon look: every colour is painted, the light only tints it.
// Measured on the reference (references/toon_look.md): one warm key, a cool violet shade on curved things, brown cast shadows, no tone
// mapping. Every look names an HDRI (hdri.ts): soft light and reflections of a real place. Colours are read and written in sRGB as they are: what you paint is the pixel you get.
//   setLook(mixLook(DAY, DUSK, k));                     // every frame: shared by every toon material, sky, sea and rock
//   const m = toon({ map: deckTex() }), g = metal("steel");
import * as THREE from "three";

export type V3 = [number, number, number];
export const rgb = (h: string) => {
  const c = parseInt(h.slice(1), 16);
  return new THREE.Vector3(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255);
};
export const hex = (v: THREE.Vector3) =>
  "#" +
  [v.x, v.y, v.z]
    .map((n) =>
      Math.round(255 * Math.min(1, Math.max(0, n)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
export const mixHex = (a: string, b: string, k: number) => hex(rgb(a).lerp(rgb(b), k));

/** One time of day. lit / shade / cast multiply the painted colour: lit side, side turned away from the sun, and cast shadow. */
export interface Look {
  sun: V3;
  lit: string;
  shade: string;
  cast: string;
  /** the photographed light of a real place (`hdri.ts`): its name in public/hdri; hdriK = how much of it (default 1) */ hdri?: string;
  hdriK?: number;
  /** with an HDRI: how much of the shadow of `sun` shows (default 1). 0 = a place lit by its own fire, candle or lantern: the shadows fall away from that light instead, just as dark */ sunShadow?: number;
  /** extra tint of floors and tops: the colour the sky throws down on them (1 = none; may pass 1) */ up?: V3;
  sky: [number, string][]; // gradient stops: height (0 = horizon, 1 = straight up) and colour
  fog: string;
  fogD: [number, number]; // far things melt into this colour (m)
  sea: { far: string; mid: string; near: string; stroke: string; dark: string };
  cloud: { top: string; low: string };
  ink: string;
  character: { light: string; shade: string; rim?: string; ink: string }; // tint of the skin and clothes, their shaded side, and the glowing rim of a low sun
}
export const DAY: Look = {
  hdri: "kloofendal_43d_clear_puresky",
  sun: [-0.45, 0.8, 0.42],
  lit: "#ffffff",
  shade: "#8c7f9c",
  cast: "#c79e92",
  sky: [
    [0, "#ffe6c3"],
    [0.045, "#fde7ca"],
    [0.1, "#e1e1da"],
    [0.15, "#bdd9f2"],
    [0.21, "#8ac6f8"],
    [0.4, "#5aa5e7"],
    [0.68, "#3f90dc"],
    [1, "#2b79c8"],
  ],
  fog: "#a9d3ee",
  fogD: [30, 420],
  sea: { far: "#8fcbd8", mid: "#29a2c1", near: "#066a92", stroke: "#a8dcea", dark: "#157c9c" },
  cloud: { top: "#fdfcff", low: "#c3bfe2" },
  ink: "#2a1812",
  character: { light: "#ffffff", shade: "#ffffff", ink: "#2b1a20" },
};
export const DUSK: Look = {
  hdri: "belfast_sunset_puresky",
  sun: [0.72, 0.42, 0.5],
  lit: "#dda6aa",
  shade: "#7a5884",
  cast: "#a0a4d4",
  up: [0.7, 0.79, 1.11],
  sky: [
    [0, "#ffac6a"],
    [0.06, "#ff9c78"],
    [0.14, "#e37e84"],
    [0.25, "#a4587c"],
    [0.4, "#713c70"],
    [0.65, "#4c2869"],
    [1, "#341d5c"],
  ],
  fog: "#e08a86",
  fogD: [40, 520],
  sea: { far: "#a85a6a", mid: "#3b2a50", near: "#101540", stroke: "#8f7fae", dark: "#241c46" },
  cloud: { top: "#f0b0a8", low: "#a86a94" },
  ink: "#25101a",
  character: { light: "#dd9888", shade: "#ae746d", rim: "#f58a1c", ink: "#2b1216" },
};
/** below deck: warm lamp light, no sky */
export const CABIN: Look = { ...DAY, hdri: "castle_zavelstein_cellar", sun: [-0.35, 0.85, 0.5], lit: "#fff2e4", shade: "#a8806e", cast: "#b48a84", fog: "#7d4a28", fogD: [9, 30] };
/** in front of an open furnace: orange everywhere */
export const EMBER: Look = {
  ...CABIN,
  hdri: "fireplace",
  lit: "#ffc58a",
  shade: "#a8492c",
  cast: "#a84a28",
  fog: "#5c1c0a",
  fogD: [4, 16],
  character: { light: "#ffd9b8", shade: "#e08a5a", rim: "#ff8a24", ink: "#2b1216" },
};
/** blue night inside: warm lamp light comes from glows, light characters stay readable */
export const NIGHT: Look = {
  ...CABIN,
  hdri: "dikhololo_night",
  hdriK: 0.7,
  sun: [0.4, 0.75, 0.55],
  lit: "#565c90",
  shade: "#17226e",
  cast: "#424a94",
  sky: [
    [0, "#4a4f9c"],
    [0.2, "#2f3690"],
    [0.5, "#1f2674"],
    [1, "#121750"],
  ],
  fog: "#232a78",
  fogD: [8, 60],
  sea: { far: "#3a4694", mid: "#1f2a6e", near: "#0d1440", stroke: "#7f8fd8", dark: "#131a50" },
  cloud: { top: "#7f86c8", low: "#3c438f" },
  ink: "#14122e",
  character: { light: "#dcd8f2", shade: "#7d80c4", ink: "#1b1530" },
};
/** a pale room with hard sun through a window (light the patches with a sun that passes through real openings) */
export const ROOM: Look = {
  ...DAY,
  hdri: "small_empty_room_1",
  hdriK: 0.7,
  sun: [0.62, 0.62, 0.48],
  lit: "#fff4dc",
  shade: "#8f93b4",
  cast: "#8b90b8",
  fog: "#b9c3d6",
  fogD: [10, 60],
  character: { light: "#fffdf6", shade: "#dcd8ec", ink: "#2b1a20" },
};
/** pink and violet sunset over open land */
export const SUNSET: Look = {
  ...DUSK,
  sun: [-0.6, 0.42, 0.55],
  lit: "#ffd9c2",
  shade: "#7a5c94",
  cast: "#8f78a8",
  sky: [
    [0, "#ffa268"],
    [0.03, "#fd8a68"],
    [0.09, "#fb6c71"],
    [0.16, "#d6528c"],
    [0.25, "#983aa7"],
    [0.35, "#5d2c98"],
    [0.46, "#302383"],
    [1, "#20185e"],
  ],
  fog: "#f08a7a",
  character: { light: "#ffe6d6", shade: "#d9a8bc", ink: "#2b1a20" },
};

const ONE: V3 = [1, 1, 1];
export const mixLook = (a: Look, b: Look, k: number): Look => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const n = (x: number, y: number) => x + (y - x) * k,
    c = (x: string, y: string) => mixHex(x, y, k),
    at = (L: Look, h: number) => {
      const s = L.sky;
      let i = 0;
      while (i < s.length - 2 && h > s[i + 1][0]) i++;
      return mixHex(s[i][1], s[i + 1][1], Math.min(1, Math.max(0, (h - s[i][0]) / (s[i + 1][0] - s[i][0]))));
    };
  const hs = [...new Set([...a.sky, ...b.sky].map((s) => s[0]))]
    .sort((x, y) => x - y)
    .filter((_, i, l) => l.length <= 8 || i % Math.ceil(l.length / 8) === 0 || i === l.length - 1)
    .slice(0, 7);
  if (hs[hs.length - 1] !== 1) hs.push(1);
  return {
    sun: [n(a.sun[0], b.sun[0]), n(a.sun[1], b.sun[1]), n(a.sun[2], b.sun[2])],
    lit: c(a.lit, b.lit),
    shade: c(a.shade, b.shade),
    cast: c(a.cast, b.cast),
    up: [0, 1, 2].map((i) => n((a.up ?? ONE)[i], (b.up ?? ONE)[i])) as V3,
    /* one picture fades out before the other fades in */ hdri: k < 0.5 ? a.hdri : b.hdri, hdriK: a.hdri === b.hdri ? n(a.hdriK ?? 1, b.hdriK ?? 1) : k < 0.5 ? (a.hdriK ?? 1) * (1 - 2 * k) : (b.hdriK ?? 1) * (2 * k - 1), sunShadow: n(a.sunShadow ?? 1, b.sunShadow ?? 1),
    sky: hs.map((h) => [h, c(at(a, h), at(b, h))]),
    fog: c(a.fog, b.fog),
    fogD: [n(a.fogD[0], b.fogD[0]), n(a.fogD[1], b.fogD[1])],
    sea: {
      far: c(a.sea.far, b.sea.far),
      mid: c(a.sea.mid, b.sea.mid),
      near: c(a.sea.near, b.sea.near),
      stroke: c(a.sea.stroke, b.sea.stroke),
      dark: c(a.sea.dark, b.sea.dark),
    },
    cloud: { top: c(a.cloud.top, b.cloud.top), low: c(a.cloud.low, b.cloud.low) },
    ink: c(a.ink, b.ink),
    character: {
      light: c(a.character.light, b.character.light),
      shade: c(a.character.shade, b.character.shade),
      rim: b.character.rim && k > 0.6 ? b.character.rim : a.character.rim && k < 0.4 ? a.character.rim : undefined,
      ink: c(a.character.ink, b.character.ink),
    },
  };
};

/** a warm lamp, fire or blast: it adds its colour to the painted colour around it (m) */
export type Glow = { pos: V3; color: string; strength: number; reach: number; /** the first two may throw a shadow: 0-1 (lamps.ts sets it) */ shade?: number };
export const NG = 6;
/** uniforms shared (by reference) by every material of the look */
export const U = {
  uSun: { value: new THREE.Vector3(...DAY.sun).normalize() },
  uLit: { value: rgb(DAY.lit) },
  uShadeC: { value: rgb(DAY.shade) },
  uCast: { value: rgb(DAY.cast) },
  uUp: { value: new THREE.Vector3(1, 1, 1) },
  uFogC: { value: rgb(DAY.fog) },
  uFogD: { value: new THREE.Vector2(...DAY.fogD) },
  uTime: { value: 0 },
  /** 1 = look for holes: whatever the set leaves open is drawn magenta, also the sky seen where there should be ground (`npm run holes`) */
  uHoles: { value: (globalThis as { process?: { env?: Record<string, string> } }).process?.env?.REMOTION_HOLES ? 1 : 0 },
  uSkyC: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) },
  uSkyH: { value: new Array(8).fill(1) as number[] },
  uSeaFar: { value: rgb(DAY.sea.far) },
  uSeaMid: { value: rgb(DAY.sea.mid) },
  uSeaNear: { value: rgb(DAY.sea.near) },
  uSeaStroke: { value: rgb(DAY.sea.stroke) },
  uSeaDark: { value: rgb(DAY.sea.dark) },
  uCloudT: { value: rgb(DAY.cloud.top) },
  uCloudL: { value: rgb(DAY.cloud.low) },
  uAo: { value: null as THREE.Texture | null },
  uAoS: { value: new THREE.Vector2(1, 1) },
  uAoK: { value: 0 }, // written by renderToon (ao.ts)
  uGlowP: { value: Array.from({ length: NG }, () => new THREE.Vector4(0, 0, 0, 1)) },
  uGlowC: { value: Array.from({ length: NG }, () => new THREE.Vector3()) },
  uGlowS: { value: new THREE.Vector2() },
  /** 1 with an HDRI: lamps throw shadows and shine in things, also while one place fades into the next */ uLamp: { value: 0 },
  uSunS: { value: 1 },
  /** 1 while the glow pass draws: light keeps its colour, all the rest is black (lamps.ts) */ uMask: { value: 0 },
  uEnv: { value: null as THREE.Texture | null },
  uEnvK: { value: 0 },
  uEnvR: { value: new THREE.Vector2(1, 0) }, // cosine and sine of its turn round the plumb line
  uEnvSH: { value: Array.from({ length: 9 }, () => new THREE.Vector3()) },
};
/** a baked HDRI: its picture, the soft light from every side (9 spherical harmonics, average 1), where its brightest light stands. hdri.ts hands them over */
export type Env = { map: THREE.Texture; sh: V3[]; key: V3 };
const ENVS = new Map<string, Env>();
export const setEnv = (name: string, e: Env) => void ENVS.set(name, e);
/** how far a picture must turn (radians) until its brightest light stands over the same point of the compass as the look's sun */
export const envTurn = (key: V3, sun: V3) => Math.atan2(key[2], key[0]) - Math.atan2(sun[2], sun[0]);
export let look: Look = DAY;
export const setLook = (l: Look, o: { t?: number; glows?: Glow[] } = {}) => {
  look = l;
  U.uSun.value.set(...l.sun).normalize();
  U.uLit.value.copy(rgb(l.lit));
  U.uShadeC.value.copy(rgb(l.shade));
  U.uCast.value.copy(rgb(l.cast));
  U.uUp.value.set(...(l.up ?? ONE));
  U.uFogC.value.copy(rgb(l.fog));
  U.uFogD.value.set(...l.fogD);
  for (let i = 0; i < 8; i++) {
    const s = l.sky[Math.min(i, l.sky.length - 1)];
    U.uSkyC.value[i].copy(rgb(s[1]));
    U.uSkyH.value[i] = i < l.sky.length ? s[0] : 2 + i;
  }
  U.uSeaFar.value.copy(rgb(l.sea.far));
  U.uSeaMid.value.copy(rgb(l.sea.mid));
  U.uSeaNear.value.copy(rgb(l.sea.near));
  U.uSeaStroke.value.copy(rgb(l.sea.stroke));
  U.uSeaDark.value.copy(rgb(l.sea.dark));
  U.uCloudT.value.copy(rgb(l.cloud.top));
  U.uCloudL.value.copy(rgb(l.cloud.low));
  const env = l.hdri ? ENVS.get(l.hdri) : undefined;
  U.uEnvK.value = env ? (l.hdriK ?? 1) : 0;
  if (env) { const a = envTurn(env.key, l.sun); U.uEnv.value = env.map; U.uEnvR.value.set(Math.cos(a), Math.sin(a)); env.sh.forEach((v, i) => U.uEnvSH.value[i].set(...v)); }
  U.uLamp.value = env ? 1 : 0;
  U.uSunS.value = env ? (l.sunShadow ?? 1) : 1;
  U.uGlowS.value.set(o.glows?.[0]?.shade ?? 0, o.glows?.[1]?.shade ?? 0);
  if (o.t !== undefined) U.uTime.value = o.t;
  for (let i = 0; i < NG; i++) {
    const g = env || i < 4 ? o.glows?.[i] : undefined; // a film without the HDRI keeps its four
    U.uGlowP.value[i].set(...(g?.pos ?? [0, 0, 0]), g?.reach ?? 1);
    U.uGlowC.value[i].copy(g ? rgb(g.color).multiplyScalar(g.strength) : new THREE.Vector3());
  }
};

const VERT = /* glsl */ `varying vec2 vUv; varying vec3 vWp; varying vec3 vWn; varying vec3 vCol;
#if COAT > 0
  uniform sampler2D uMap; varying vec3 vCp, vCn, vEven;
#endif
#include <common>
#include <shadowmap_pars_vertex>
void main(){
  vUv = uv; vCol = vec3(1.0);
  #ifdef USE_INSTANCING_COLOR
    vCol = instanceColor.rgb;
  #endif
  #ifdef USE_COLOR
    vCol *= color.rgb;
  #endif
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  vec4 wp = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    wp = instanceMatrix * wp;
  #endif
  #if COAT > 0   // it sticks to the thing: its own axes, in metres whatever its scale; every instance gets another piece of it
    mat4 M = modelMatrix;
    #ifdef USE_INSTANCING
      M = M * instanceMatrix;
    #endif
    vec3 size = vec3(length(M[0].xyz), length(M[1].xyz), length(M[2].xyz)); vCp = position * size; vCn = objectNormal / size;
    #ifdef USE_INSTANCING
      vCp += 0.37 * vec3(gl_InstanceID % 61, gl_InstanceID % 47, gl_InstanceID % 53);
    #endif
    vEven = textureLod(uMap, vec2(0.5), 20.0).rgb; if (vEven.g < 0.01) vEven = vec3(0.0);   // its smallest mip = its average (0 = not loaded)
  #endif
  vWp = (modelMatrix * wp).xyz; vWn = normalize((vec4(transformedNormal, 0.0) * viewMatrix).xyz);
}`;
export const LOOK_GLSL = /* glsl */ `uniform vec3 uSun, uLit, uShadeC, uCast, uFogC; uniform vec2 uFogD; uniform vec4 uGlowP[${NG}]; uniform vec3 uGlowC[${NG}];
vec3 fogged(vec3 c, vec3 wp, float k){ float d = distance(cameraPosition, wp); return mix(c, uFogC, k * 0.92 * smoothstep(uFogD.x, uFogD.y, d)); }
vec3 glows(vec3 base, vec3 wp, vec3 N, vec2 s){ vec3 o = vec3(0.0); for (int i = 0; i < ${NG}; i++) { vec3 d = uGlowP[i].xyz - wp; float r = length(d), a = 1.0 - smoothstep(0.0, uGlowP[i].w, r); o += (base * 0.75 + 0.12) * uGlowC[i] * (i == 0 ? s.x : i == 1 ? s.y : 1.0) * a * a * smoothstep(-0.35, 0.6, dot(N, d / max(r, 1e-3))); } return o; }
vec3 glows(vec3 base, vec3 wp, vec3 N){ return glows(base, wp, N, vec2(1.0)); }`;
export const ENV_GLSL = /* glsl */ `uniform sampler2D uEnv; uniform float uEnvK; uniform vec2 uEnvR; uniform vec3 uEnvSH[9];
vec3 envTo(vec3 d){ return vec3(d.x * uEnvR.x - d.z * uEnvR.y, d.y, d.x * uEnvR.y + d.z * uEnvR.x); }   // from the world into the picture
vec3 envSoft(vec3 n){ n = envTo(n); return uEnvSH[0] * 0.282095 + 0.488603 * (uEnvSH[1] * n.y + uEnvSH[2] * n.z + uEnvSH[3] * n.x) + 1.092548 * (uEnvSH[4] * n.x * n.y + uEnvSH[5] * n.y * n.z + uEnvSH[7] * n.x * n.z) + uEnvSH[6] * 0.315392 * (3.0 * n.z * n.z - 1.0) + uEnvSH[8] * 0.546274 * (n.x * n.x - n.y * n.y); }
/* the picture is stored squeezed: back to real light, a lamp or a window up to 4 times the white of the paint */ vec3 envLight(vec3 d, float blur){ d = envTo(d); vec3 q = min(pow(textureLod(uEnv, vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.1415927 + 0.5), blur).rgb, vec3(2.2)) / 1.25, vec3(0.8)); return q / (1.0 - q); }`;
const FRAG = /* glsl */ `uniform vec3 uColor; uniform sampler2D uMap; uniform float uCoatK, uCoatFar, uUseMap, uFlat, uMetal, uSpec, uFogK, uGlow, uOpacity; uniform vec3 uHi, uMidC, uLow, uTint, uDark, uUp; uniform vec2 uRep, uAoS; uniform float uUseDark, uAoK, uRelief; uniform sampler2D uAo, uNor; uniform vec2 uGlowS; uniform float uMask, uLamp, uSunS;
varying vec2 vUv; varying vec3 vWp; varying vec3 vWn; varying vec3 vCol;
#if COAT > 0
  varying vec3 vCp, vCn, vEven;
#endif
#include <common>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${LOOK_GLSL}
${ENV_GLSL}
#if defined(USE_SHADOWMAP) && NUM_SPOT_LIGHT_SHADOWS > 1
  // lamps throw their own shadows: the sun is asked alone, each lamp only takes away its own light
  float sunShade(){ return receiveShadow ? getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]) : 1.0; }
  #define LAMP(i) (receiveShadow && vSpotLightCoord[i].w > 0.0 ? getShadow(spotShadowMap[i], spotLightShadows[i].shadowMapSize, 1.0, spotLightShadows[i].shadowBias, spotLightShadows[i].shadowRadius, vSpotLightCoord[i]) : 1.0)
  vec2 lampShade(){ return mix(vec2(1.0), vec2(uGlowS.x > 0.01 ? LAMP(0) : 1.0, uGlowS.y > 0.01 ? LAMP(1) : 1.0), uGlowS); }
#else
  float sunShade(){ return getShadowMask(); }
  vec2 lampShade(){ return vec2(1.0); }
#endif
void main(){
  vec4 tx = vec4(1.0);
#if COAT == 3   // a coat laid from three sides, the grain up
  vec3 cw = pow(abs(normalize(vCn)), vec3(6.0)); cw /= cw.x + cw.y + cw.z; vec2 qx = vCp.yz * uRep, qy = vCp.xz * uRep, qz = vCp.yx * uRep;
  tx.rgb = texture2D(uMap, qx).rgb * cw.x + texture2D(uMap, qy).rgb * cw.y + texture2D(uMap, qz).rgb * cw.z;
#else
  if (uUseMap > 0.5) tx = texture2D(uMap, vUv * uRep);
#endif
#if COAT > 0
  tx = vec4(vEven.g > 0.0 ? pow(tx.rgb / vEven, vec3(uCoatK * mix(1.0, uCoatFar, smoothstep(6.0, 40.0, distance(vWp, cameraPosition))))) : vec3(1.0), 1.0);   // the thing keeps its own colour
#endif
  if (tx.a < 0.5) discard;
  vec3 base = uColor * tx.rgb * vCol, N = normalize(vWn);
  if (uMask > 0.5) { gl_FragColor = vec4(base * smoothstep(0.6, 0.95, uGlow), 1.0); return; }
#ifndef USE_COLOR
  if (!gl_FrontFacing) N = -N;   // painted crowns (vertex colours) keep the normal of the whole crown on both sides of a leaf
#endif
  vec3 V = normalize(cameraPosition - vWp);
  if (uRelief > 0.0) {   // the normal map of the paint: seams, cracks and grain catch the light like real wood, brick and rock
    vec3 r1 = cross(dFdy(vWp), N), r2 = cross(N, dFdx(vWp)); float deep = uRelief * mix(0.35 * uCoatFar, 1.0, smoothstep(26.0, 6.0, distance(vWp, cameraPosition)));
#if COAT == 3
    vec3 a = dFdx(vCp), b = dFdy(vCp), X = r1 * a.x + r2 * b.x, Y = r1 * a.y + r2 * b.y, Z = r1 * a.z + r2 * b.z; float k = max(dot(X, X), max(dot(Y, Y), dot(Z, Z)));
      vec2 nx = texture2D(uNor, qx).xy * 2.0 - 1.0, ny = texture2D(uNor, qy).xy * 2.0 - 1.0, nz = texture2D(uNor, qz).xy * 2.0 - 1.0;
      if (k > 0.0) N = normalize(((Y * nx.x + Z * nx.y) * cw.x + (X * ny.x + Z * ny.y) * cw.y + (Y * nz.x + X * nz.y) * cw.z) * deep * inversesqrt(k) + N);
#else
    vec2 q = vUv * uRep, a = dFdx(q), b = dFdy(q); vec3 T = r1 * a.x + r2 * b.x, B = r1 * a.y + r2 * b.y;
      float k = max(dot(T, T), dot(B, B)); vec3 n = texture2D(uNor, q).xyz * 2.0 - 1.0; n.xy *= deep;
      if (k > 0.0) N = normalize((T * n.x + B * n.y) * inversesqrt(k) + N * n.z);
#endif
  }
  float nl = dot(N, uSun), sh = sunShade(); vec2 ls = lampShade();
  if (uSunS < 1.0) {   // a place lit by its own lamps: the dark side of the sun's shadow falls away from them instead, each as much as it lights this point
    vec3 d0 = uGlowP[0].xyz - vWp, d1 = uGlowP[1].xyz - vWp; vec2 r = vec2(length(d0), length(d1)), w = uGlowS * vec2(dot(uGlowC[0], vec3(1.0)), dot(uGlowC[1], vec3(1.0))) / (0.6 + r * r); float all = w.x + w.y;
    vec2 raw = mix(vec2(1.0), (ls - 1.0) / max(uGlowS, vec2(0.01)) + 1.0, step(0.01, uGlowS) * smoothstep(0.02, 0.35, vec2(dot(N, d0), dot(N, d1)) / max(r, vec2(1e-3)))); sh = mix(all > 1e-4 ? dot(raw, w) / all : 1.0, sh, uSunS);
  }
  vec3 c;
  if (uMetal > 0.5) {
    // gun metal: a cream band on top, blue-grey in the middle, navy underneath, and a faint bounce at the very bottom
    float t = 0.5 + 0.5 * nl; c = mix(uLow, uMidC, smoothstep(0.12, 0.52, t)); c = mix(c, mix(uMidC, uHi, 0.4), smoothstep(0.6, 0.86, t)); c = mix(c, uHi, smoothstep(0.86, 0.985, t)); c = mix(c, uMidC * 0.95, 0.35 * smoothstep(0.14, 0.0, t));
    c *= mix(vec3(0.4, 0.38, 0.46), vec3(1.0), smoothstep(0.05, 0.86, dot(N, V)));   // the sides turn away into the dark, as on a painted barrel
    float sx = dot(N, normalize(cross(V, vec3(0.0, 1.0, 0.0))));   // polished metal: a pale streak along one side, as painters put it
    c = mix(c, uHi, uSpec * 0.8 * smoothstep(0.17, 0.04, abs(sx - 0.3)) * smoothstep(0.1, 0.5, dot(N, V)));
    c *= tx.rgb * uTint * uLit; sh = mix(1.0, sh, 0.55);
  } else {
    float lit = mix(smoothstep(-0.75, 0.45, nl), smoothstep(-0.25, 0.3, nl) * 0.55 + 0.45 * smoothstep(-0.2, 0.9, nl), uFlat);
    c = uUseDark > 0.5 ? mix(uDark * tx.rgb * vCol * mix(vec3(1.0), uLit, 0.85), base * uLit, lit) : base * mix(uShadeC, uLit, lit); sh = mix(1.0, sh, mix(1.0, smoothstep(-0.05, 0.12, nl), uSunS));
  }
  c *= mix(uCast, vec3(1.0), sh); if (uMetal < 0.5) c *= mix(vec3(1.0), uUp, smoothstep(0.5, 0.95, N.y));
  if (uAoK > 0.0) { float ao = texture2D(uAo, gl_FragCoord.xy * uAoS).x; c *= mix(vec3(0.42, 0.27, 0.32), vec3(1.0), mix(1.0, ao, uAoK)); }
  if (uSpec > 0.0) { float h = max(dot(N, normalize(normalize(uSun) + V)), 0.0); c += uSpec * (0.32 * smoothstep(0.86, 0.985, h) + 0.6 * smoothstep(0.985, 0.992, h)) * uLit; }
  float shiny = uMetal > 0.5 ? 0.8 : min(uSpec, 1.0); vec3 R = reflect(-V, N);
  if (uEnvK > 0.0) {   // the photographed place: soft light, more of it where the sun does not reach; and what shines mirrors it, its lamps and windows as hot points
    vec3 soft = envSoft(N); soft = clamp(mix(vec3(dot(soft, vec3(0.3333))), soft, 0.65), 0.25, 1.6); c *= mix(vec3(1.0), soft, uEnvK * (uMetal > 0.5 ? 0.3 : mix(0.85, 0.3, sh * smoothstep(-0.2, 0.5, nl))));
    float edge = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    if (uMetal > 0.5) { vec3 e = 0.3 + 0.85 * min(envLight(R, 1.6), 2.6), tone = mix(uHi, uMidC, 0.45) * uTint * tx.rgb; c = mix(c, c * 0.4 + e * tone * mix(vec3(1.0), uLit, 0.7) * 0.8, 0.74 * uEnvK) + 0.22 * uEnvK * uHi * smoothstep(1.6, 3.2, e); }
    else if (uSpec > 0.0) { vec3 e = envLight(R, 1.2); c += uEnvK * shiny * ((0.05 + 0.5 * edge) * min(e, 1.4) + 0.4 * smoothstep(1.3, 3.4, e)) * mix(vec3(1.0), uLit, 0.7); }
  }
  if (uLamp > 0.5) {   // every lamp and fire shows as a glint in what shines
    if (shiny > 0.0) for (int i = 0; i < ${NG}; i++) { vec3 d = uGlowP[i].xyz - vWp; float r = length(d), a = 1.0 - smoothstep(0.0, uGlowP[i].w * 1.3, r), h = max(dot(R, d / max(r, 1e-3)), 0.0); c += shiny * uGlowC[i] * a * (0.75 * pow(h, 90.0) + 0.16 * pow(h, 9.0)) * (i == 0 ? ls.x : i == 1 ? ls.y : 1.0); }
    // where a thing keeps a lamp's light away, its shadow
    for (int i = 0; i < 2; i++) { vec3 d = uGlowP[i].xyz - vWp; float r = length(d), a = 1.0 - smoothstep(0.0, uGlowP[i].w * 1.15, r), k = (1.0 - (i == 0 ? ls.x : ls.y)) * a * min(1.0, dot(uGlowC[i], vec3(0.6))) * smoothstep(-0.1, 0.5, dot(N, d / max(r, 1e-3))) * mix(0.35, 1.0, uSunS); c *= mix(vec3(1.0), vec3(0.56, 0.46, 0.56), k); }
  }
  c += glows(base, vWp, N, ls) * (1.0 + 0.3 * uEnvK);
  c = mix(c, base, uGlow);
  gl_FragColor = vec4(fogged(c, vWp, uFogK), uOpacity);
}`;

/** The coats: Material Maker paints in near-white (tools/materials) that take the colour of what they cover. Material Maker covers ONLY ground, sand, walls,
 * concrete, roads, stone and wood (and the burlap of sandbags); metal, cloth, food, leaves and painted things are plain toon colour. */
export const COATS = ["wood", "earth", "stone", "cement", "wall", "burlap"] as const;
export type Coat = (typeof COATS)[number];
type CoatU = { map: { value: THREE.Texture | null }; nor: { value: THREE.Texture | null }; rep: { value: THREE.Vector2 } };
const coats = Object.fromEntries(
  COATS.map((n) => [n, { map: { value: null }, nor: { value: null }, rep: { value: new THREE.Vector2(1, 1) } }]),
) as unknown as Record<Coat, CoatU>;
/** loadPaints hands them over. The materials share these by reference: one made earlier gets its coat too */
export const setCoat = (n: Coat, map: THREE.Texture, size: [number, number]) => {
  coats[n].map.value = map;
  coats[n].nor.value = map.userData.nor;
  coats[n].rep.value.set(1 / size[0], 1 / size[1]);
};

export interface ToonOpts {
  color?: string;
  map?: THREE.Texture;
  repeat?: [number, number];
  /** wood, earth (soil, sand), stone, cement (concrete), wall (plaster) or burlap (sandbags), when it has no map: its Material Maker coat, laid in metres without UVs, the grain along the
   * thing's own Y. With `repeat` it lies by the UVs. Left out = plain colour. Light (glow over 0.6) and see-through things have none */ coat?: Coat;
  /** how plainly the coat shows (1 = as painted, 1.5 = default; the Sculta models wear theirs at 1.9) */ coatK?: number;
  /** how much of the coat is left 40 m away (1 = all): a wide open ground wants about 0.1, or one sees its tile come back again and again */ coatFar?: number;
  /** the colour of its shaded side, when it is not just a darker base (rock: peach and lavender) */ shade?: string;
  /** boxes and planks: each face one even tone */ flat?: boolean;
  /** depth of the painted seams and grain (1 = real; 0 = flat paint). Default 1; needs the map's normal map (tex.ts paint) */ relief?: number;
  /** a round highlight (iron balls, pots) */ spec?: number;
  /** 0-1: ignores the light (embers, windows, signs) */ glow?: number;
  fog?: number;
  side?: THREE.Side;
  opacity?: number;
  vertexColors?: boolean;
}
const make = (o: ToonOpts, m?: { hi: string; mid: string; low: string; tint?: string }) => {
  const c = o.map || !o.coat || (o.glow ?? 0) > 0.6 || (o.opacity ?? 1) < 1 ? null : coats[o.coat],
    coat = c ? (o.repeat ? 2 : 3) : 0, // 2 = laid by the UVs, 3 = from three sides
    nor = c ? c.nor : { value: o.map?.userData.nor ?? null };
  const mat = new THREE.ShaderMaterial({
    defines: { COAT: coat },
    vertexShader: VERT,
    fragmentShader: FRAG,
    lights: true,
    side: o.side ?? THREE.FrontSide,
    transparent: (o.opacity ?? 1) < 1,
    vertexColors: o.vertexColors ?? false,
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
      uColor: { value: rgb(o.color ?? "#ffffff") },
      uCoatK: { value: o.coatK ?? 1.5 },
      uCoatFar: { value: o.coatFar ?? 1 },
      uMap: c ? c.map : { value: o.map ?? null },
      uUseMap: { value: o.map || c ? 1 : 0 },
      uRep: coat === 3 ? c!.rep : { value: new THREE.Vector2(...(o.repeat ?? [1, 1])) },
      uFlat: { value: o.flat ? 1 : 0 },
      uMetal: { value: m ? 1 : 0 },
      uSpec: { value: o.spec ?? 0 },
      uFogK: { value: o.fog ?? 1 },
      uGlow: { value: o.glow ?? 0 },
      uOpacity: { value: o.opacity ?? 1 },
      uHi: { value: rgb(m?.hi ?? "#ffffff") },
      uMidC: { value: rgb(m?.mid ?? "#888888") },
      uLow: { value: rgb(m?.low ?? "#222222") },
      uTint: { value: rgb(m?.tint ?? "#ffffff") },
      uDark: { value: rgb(o.shade ?? "#000000") },
      uUseDark: { value: o.shade ? 1 : 0 },
      uNor: nor,
      uRelief: { value: (c || nor.value) && (o.glow ?? 0) <= 0.6 ? (o.relief ?? 1) : 0 },
    },
  });
  Object.assign(mat.uniforms, U);
  mat.userData.toon = true;
  return mat;
};
export const toon = (o: ToonOpts) => make(o);
const METALS = {
  steel: { hi: "#efe6de", mid: "#737a91", low: "#343a4e" }, // ship cannons
  iron: { hi: "#6f7686", mid: "#454b5b", low: "#1f222e" }, // coast guns, funnels, carriages
  brass: { hi: "#fff0ae", mid: "#dba62e", low: "#7a4d10" }, // tankards, name plates, spyglass
  hoop: { hi: "#7f7f94", mid: "#5d5e74", low: "#35354a" }, // barrel hoops, chest bands
};
export const metal = (kind: keyof typeof METALS, o: ToonOpts = {}) => make(o, METALS[kind]);

/** the sun that casts the shadows (it only casts: the colours come from the look). Call fit() every frame with the point the shot looks at. */
export const mountSun = (scene: THREE.Scene, gl: THREE.WebGLRenderer, map = 2048) => {
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.toneMapping = THREE.NoToneMapping;
  scene.environment = null;
  gl.setClearColor(U.uHoles.value ? "#ff00ff" : "#2b1a20", 1); // a crack a set leaves open is a dark ink line, never a bright hole; `npm run holes` draws it magenta

  const sun = new THREE.DirectionalLight("#fff1da", 3.4), sky = new THREE.HemisphereLight("#cfe2ff", "#e0b088", 2.1); // the toon look only takes the shadow; the light itself is for the realistic animals
  sun.castShadow = true;
  sun.shadow.mapSize.set(map, map);
  sun.shadow.radius = 3.5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.025;
  scene.add(sun, sun.target, sky);
  return {
    sun,
    fit: (focus: THREE.Vector3, r = 7) => {
      const c = sun.shadow.camera,
        t = (2 * r) / map,
        d = U.uSun.value;
      const ex = new THREE.Vector3(0, 1, 0).cross(d).normalize(),
        ey = d.clone().cross(ex),
        x = Math.round(focus.dot(ex) / t) * t,
        y = Math.round(focus.dot(ey) / t) * t; // snapped to a texel: the edge does not shimmer
      const f = ex.multiplyScalar(x).addScaledVector(ey, y).addScaledVector(d, focus.dot(d));
      sun.target.position.copy(f);
      sun.position.copy(f).addScaledVector(d, 40);
      c.left = -r;
      c.right = r;
      c.top = r;
      c.bottom = -r;
      c.near = 1;
      c.far = 90;
      c.updateProjectionMatrix();
      sun.updateMatrixWorld();
      sun.target.updateMatrixWorld();
    },
  };
};
