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
  sunShadow: 0,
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
/** toy = the world lit like a painted model (toy.ts), set by toonFilm(…, { look: "toy" }) before anything is built */
export const STYLE = { toy: false };
/** the depth of the world at half size, kept by ao.ts for the smear of a fast camera */ export const D_ = { target: null as THREE.WebGLRenderTarget | null };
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
  uToy: { value: 0 },
  /** toy look: how high the waves of the sea roll (m). 0.08 = a harbour, 0.5 = rough water with foam on every crest */ uWave: { value: 0.08 },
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

export const VERT = /* glsl */ `varying vec2 vUv; varying vec3 vWp; varying vec3 vWn; varying vec3 vCol;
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
const FRAG = /* glsl */ `uniform float uCobble, uOld, uTile, uLeaf; uniform vec3 uBoard; uniform vec3 uColor; uniform sampler2D uMap; uniform float uCoatK, uCoatFar, uUseMap, uFlat, uMetal, uSpec, uFogK, uGlow, uOpacity; uniform vec3 uHi, uMidC, uLow, uTint, uDark, uUp; uniform vec2 uRep, uAoS; uniform float uUseDark, uAoK, uRelief; uniform sampler2D uAo, uNor, uVein; uniform vec2 uGlowS; uniform float uMask, uLamp, uSunS, uToy, uPolish;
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
#if defined(USE_SHADOWMAP) && NUM_POINT_LIGHT_SHADOWS > 1
  // lamps throw their own shadows: the sun is asked alone, each lamp only takes away its own light
  float sunShade(){ return receiveShadow ? getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]) : 1.0; }
  #define LAMP(i) (receiveShadow ? getPointShadow(pointShadowMap[i], pointLightShadows[i].shadowMapSize, 1.0, pointLightShadows[i].shadowBias, pointLightShadows[i].shadowRadius, vPointShadowCoord[i], pointLightShadows[i].shadowCameraNear, pointLightShadows[i].shadowCameraFar) : 1.0)
  vec2 lampShade(){ return mix(vec2(1.0), vec2(uGlowS.x > 0.01 ? LAMP(0) : 1.0, uGlowS.y > 0.01 ? LAMP(1) : 1.0), uGlowS); }
#else
  float sunShade(){ return getShadowMask(); }
  vec2 lampShade(){ return vec2(1.0); }
#endif
float hc(vec2 p);
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hc(i), hc(i + vec2(1.0, 0.0)), f.x), mix(hc(i + vec2(0.0, 1.0)), hc(i + 1.0), f.x), f.y); }
/** wood seen from near: q = metres, x along the grain; w = the width of a board. Gives its colour (rgb, times) and its height in metres (a). k 0-1 = how near */
vec4 timber(vec2 q, float w, float k){
  float r = floor(q.y / w), v = fract(q.y / w), id = hc(vec2(r, 5.0)); q.x += 7.0 * id; float cx = floor(q.x / 0.9), on = step(0.45, hc(vec2(cx, r + 0.3)));
  vec2 kn = vec2((cx + 0.2 + 0.6 * hc(vec2(cx, r + 2.0))) * 0.9, (r + 0.3 + 0.4 * hc(vec2(cx, r + 4.0))) * w), e = (q - kn) * vec2(0.5, 1.0); float d = length(e) / 0.02, eye = on * exp(-d * d * 0.35);
  float y = q.y + 0.006 * sin(q.x * 3.1 + 9.0 * id) + 0.004 * sin(q.x * 8.3 + r) + on * 0.028 * e.y / (0.02 + abs(e.y)) * exp(-abs(q.x - kn.x) * 9.0);   // the grain runs round the knots
  float g1 = vn(vec2(q.x * 2.2, y * 95.0)), g2 = vn(vec2(q.x * 5.0, y * 260.0)), g3 = vn(vec2(q.x * 0.9, y * 26.0));
  float crack = smoothstep(0.035, 0.0, abs(vn(vec2(q.x * 1.3 + 3.0, y * 34.0)) - 0.5)) * smoothstep(0.66, 0.78, vn(vec2(q.x * 1.6, y * 9.0 + 4.0)));
  float edge = min(v, 1.0 - v) * w, gap = 1.0 - smoothstep(0.003, 0.0075, edge), worn = smoothstep(0.022, 0.008, edge) * (1.0 - gap) * vn(q * vec2(7.0, 3.0));
  float nx = (fract(q.x / 0.62) - 0.5) * 0.62, ny = min(abs(v - 0.2), abs(v - 0.8)) * w, nd_ = length(vec2(nx, ny)), nail = step(0.09, w) * (1.0 - smoothstep(0.006, 0.0085, nd_)), rust = step(0.09, w) * smoothstep(0.012, 0.0, ny) * smoothstep(0.12, 0.0, abs(nx)) * 0.35;
  vec3 c = vec3(0.86 + 0.24 * id) * mix(0.54, 1.2, smoothstep(0.18, 0.82, 0.5 * g1 + 0.2 * g2 + 0.3 * g3)); c *= mix(vec3(1.0), vec3(1.06, 0.97, 0.86), g3);
  c = mix(c, c * vec3(0.42, 0.33, 0.27), max(eye, 0.85 * crack)); c *= 1.0 + 0.32 * worn - 0.5 * rust * vec3(0.5, 0.8, 1.0); c = mix(c, vec3(0.26, 0.22, 0.22), nail); c = mix(c, vec3(0.2, 0.14, 0.12), 0.9 * gap);
  return vec4(mix(vec3(1.0), c, k), k * (0.0017 * g1 + 0.001 * g2 - 0.0045 * crack - 0.003 * eye - 0.008 * gap + 0.003 * nail - 0.0055 * smoothstep(0.024, 0.0, edge)));
}
/** a plastered wall as the reference paints it: q = metres, y = height over the ground. Smooth lime wash, clouded soft and warm, a little darker at the foot; old > 0: here and there it fell off in big round flakes,
 *  its edge stands out over the wall of large tan blocks laid in brown mortar */
vec4 plaster(vec2 q, float old, float k, out vec4 own){ own = vec4(0.0);
  float m = vn(q * 0.55) * 0.5 + vn(q * 1.6 + 4.0) * 0.35 + vn(q * 5.0) * 0.15, fine = vn(q * vec2(38.0, 30.0)) * 0.6 + vn(q * 90.0) * 0.4, tr = vn(vec2(q.x * 2.0 + q.y, q.y * 5.0));
  float damp = 1.0 - smoothstep(0.0, 0.35 + 0.6 * vn(vec2(q.x * 1.3, 2.0)), q.y + 0.06 * fine), spot = smoothstep(0.8, 0.86, vn(q * 3.1 + 60.0)) * smoothstep(0.55, 0.75, vn(q * 0.5 + 9.0));
  vec3 c = mix(vec3(0.9, 0.86, 0.8), vec3(1.05, 1.04, 1.02), smoothstep(0.25, 0.72, m)) * (0.985 + 0.03 * tr); c *= mix(vec3(1.0), vec3(0.8, 0.73, 0.62), 0.6 * damp); c *= 1.0 - 0.05 * spot; float h = 0.0008 * fine + 0.0022 * tr + 0.003 * m;
  float f = vn(q * 0.75 + 31.0) * 0.8 + vn(q * 2.2 + 3.0) * 0.2 + 0.05 * damp, off = old * smoothstep(0.735, 0.739, f), rim = old * smoothstep(0.715, 0.737, f) * (1.0 - off), under = old * smoothstep(0.765, 0.739, f) * off;
  if (off > 0.0) { const vec2 B = vec2(0.5, 0.24); float r = floor(q.y / B.y), w = B.x * (0.85 + 0.3 * hc(vec2(r, 4.0))), x = q.x + 0.5 * w * mod(r, 2.0) + 0.1 * hc(vec2(r, 7.0)), i = floor(x / w); vec2 e = vec2(fract(x / w) * w, fract(q.y / B.y) * B.y), z = abs(e - 0.5 * vec2(w, B.y)) - 0.5 * vec2(w, B.y) + 0.045; float d = length(max(z, 0.0)) + min(max(z.x, z.y), 0.0) - 0.032, in_ = smoothstep(0.004, -0.006, d + 0.006 * (vn(q * 14.0) - 0.5)), id = hc(vec2(i, r));
    vec3 bk = mix(vec3(0.42, 0.27, 0.16), mix(vec3(0.66, 0.5, 0.31), vec3(0.84, 0.67, 0.45), id) * (0.92 + 0.16 * vn(q * 6.0 + id * 9.0)) * (1.0 + 0.12 * smoothstep(-0.03, -0.004, d)), in_); own = vec4(bk * (1.0 - 0.45 * under), off); h = mix(h, -0.03 + 0.012 * in_ + 0.002 * fine, off); }
  c *= 1.0 + 0.1 * rim; h += 0.006 * rim; return vec4(mix(vec3(1.0), c, k), h * k);
}
float hc(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
/** height 0-1 of a paving of round stones at p (m), id = its own number */
float cobbles(vec2 p, out float id){ p += 0.05 * uCobble * vec2(sin(p.y * 4.1 / uCobble) + sin(p.x * 1.3 / uCobble), sin(p.x * 2.7 / uCobble) + sin(p.y * 0.9)); float h = uCobble * 0.5, r = floor(p.y / h), w = uCobble * (0.8 + 0.6 * hc(vec2(r, 9.0))), x = p.x + uCobble * hc(vec2(r, 3.0)), c = floor(x / w); id = hc(vec2(c, r) + 0.5);
  vec2 q = abs(vec2(x - (c + 0.5) * w, p.y - (r + 0.5) * h)) - vec2(w, h) * (0.485 - 0.03 * id) + 0.13 * uCobble; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.13 * uCobble; float k = clamp(-d / (0.13 * uCobble), 0.0, 1.0); return sqrt(1.0 - (1.0 - k) * (1.0 - k)); }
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
  if (uToy > 0.5 && uLeaf > 0.5) tx.rgb = mix(tx.rgb, vec3(0.86, 0.9, 0.8), 0.8) * texture2D(uVein, vUv * 3.0).rgb * 1.18;   // no ink on the leaves, but their veins
  if (uToy > 0.5 && uOld >= 0.0) tx.rgb = mix(vec3(dot(tx.rgb, vec3(0.333))), tx.rgb, 1.0) * 0.25 + 0.75;   // the plaster below brings its own marks
  vec3 base = uColor * tx.rgb * vCol, N = normalize(vWn);
  if (uMask > 0.5) { gl_FragColor = vec4(base * smoothstep(0.6, 0.95, uGlow), 1.0); return; }
#ifndef USE_COLOR
  if (!gl_FrontFacing) N = -N;   // painted crowns (vertex colours) keep the normal of the whole crown on both sides of a leaf
#endif
  vec3 V = normalize(cameraPosition - vWp), Ng = N;
  if (uRelief > 0.0) {   // the normal map of the paint: seams, cracks and grain catch the light like real wood, brick and rock
    vec3 r1 = cross(dFdy(vWp), N), r2 = cross(N, dFdx(vWp)); float deep = uRelief * (1.0 + 1.5 * uToy) * (uCobble > 0.0 ? 0.08 : uToy * uOld >= 0.0 && uToy > 0.5 ? 0.07 : 1.0) * mix(0.35 * uCoatFar, 1.0, smoothstep(26.0, 6.0, distance(vWp, cameraPosition)));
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
  if (uToy * uCobble > 0.0) {   // a paved ground of round stones in rows, each with its own tone; the coat stays on as their grain
    vec2 p = vWp.xz; float fade = 1.0 - smoothstep(0.12, 0.5, max(fwidth(p.x), fwidth(p.y)) / uCobble), id, o; float h0 = cobbles(p, id), hx = cobbles(p + vec2(0.012, 0.0), o), hz = cobbles(p + vec2(0.0, 0.012), o);
    N = normalize(N + vec3(h0 - hx, 0.0, h0 - hz) * (uCobble * 0.24 / 0.012) * fade); float in_ = smoothstep(0.02, 0.4, h0), fw = max(fwidth(p.x), fwidth(p.y)), k1 = 1.0 - smoothstep(0.3, 1.0, fw * 40.0), k2 = 1.0 - smoothstep(0.3, 1.0, fw * 110.0), mot = vn(p * 9.0 + id * 31.0) * 0.5 + mix(0.5, vn(p * 34.0 + id * 7.0), k1) * 0.3 + mix(0.5, vn(p * 110.0), k2) * 0.2, pit = k1 * smoothstep(0.7, 0.8, vn(p * 46.0 + id * 13.0)); vec2 g = vec2(vn(p * 60.0 + vec2(0.3, 0.0)) - vn(p * 60.0 - vec2(0.3, 0.0)), vn(p * 60.0 + vec2(0.0, 0.3)) - vn(p * 60.0 - vec2(0.0, 0.3))); N = normalize(N - vec3(g.x, 0.0, g.y) * 0.3 * in_ * k1);
    base *= mix(vec3(0.86, 0.82, 0.78), mix(vec3(0.2, 0.16, 0.14), mix(vec3(0.56, 0.5, 0.45), mix(vec3(0.94, 0.86, 0.77), vec3(0.78, 0.83, 0.92), step(0.78, fract(id * 7.3))), id) * (0.74 + 0.52 * mot) * (1.0 - 0.35 * pit) * (0.88 + 0.2 * smoothstep(0.6, 1.0, h0)), in_), fade);
  }
  if (uToy > 0.5 && (uBoard.z > 0.0 || uOld >= 0.0)) {
    vec2 q; float px = length(fwidth(vWp)), far = 1.0 - smoothstep(0.006, 0.03, px); vec4 t = vec4(1.0, 1.0, 1.0, 0.0), own = vec4(0.0);
#if COAT == 3
    q = (cw.x > cw.y && cw.x > cw.z ? qx : cw.y > cw.z ? qy : qz) * uBoard.xy;
#else
    q = vUv * uRep * uBoard.xy;
#endif
    if (uBoard.z > 0.0) { px = max(px, length(fwidth(q))); far = 1.0 - smoothstep(0.006, 0.03, px); /* a small copy of a big thing: its boards are as fine as they look */ float l = clamp(log2(px * 26.0 / uBoard.z), 0.0, 3.0), w0 = uBoard.z * exp2(floor(l)), kf = fract(l); t = timber(q, uBoard.z, far); vec3 c2 = vec3(0.0); for (int i = 0; i < 2; i++) { float w = w0 * (i == 0 ? 1.0 : 2.0), r = floor(q.y / w), v = fract(q.y / w), e = min(v, 1.0 - v) * w; vec2 bt = vec2(q.x / (w * 14.0) + hc(vec2(r, 1.0)), r); float id = hc(vec2(floor(bt.x), r)), jt = min(fract(bt.x), 1.0 - fract(bt.x)) * w * 14.0, s = 1.0 - smoothstep(0.5 * px, 1.4 * px + 0.004, min(e, jt)); c2 += (i == 0 ? 1.0 - kf : kf) * (0.86 + 0.22 * id) * mix(vec3(0.94 + 0.12 * vn(vec2(q.x * 0.8 / w, q.y * 9.0 / w))), vec3(0.42, 0.34, 0.3), 0.8 * s); } t.rgb *= mix(c2, vec3(1.0), far); }
    else if (abs(N.y) < 0.6) { vec3 n = abs(vWn); t = plaster(vec2(n.x > n.z ? vWp.z : vWp.x, vWp.y), uOld, 1.0 - 0.3 * smoothstep(0.02, 0.1, px), own); }
    if (uOld >= 0.0) base = mix(base, vec3(0.98, 0.89, 0.72) * dot(base, vec3(0.333)), 0.5 + 0.35 * smoothstep(-0.02, 0.12, base.b - base.r));   // no cold walls: lime wash, buff and cream
    base = mix(base * t.rgb, own.rgb, own.a);
    vec3 r1 = cross(dFdy(vWp), N), r2 = cross(N, dFdx(vWp)); float det = dot(dFdx(vWp), r1); vec3 sg = sign(det) * (dFdx(t.a) * r1 + dFdy(t.a) * r2); N = normalize(abs(det) * N - sg * min(1.0, 0.9 * abs(det) / max(length(sg), 1e-9)) * (uBoard.z > 0.0 ? 1.0 - smoothstep(0.0025, 0.009, px) : far));   // a seam thinner than a dot has no slope: it would sparkle
  }
  if (uToy * uTile > 0.0 && Ng.y > 0.2 && Ng.y < 0.97) {   // a bare roof gets rows of tiles: x along the eaves, y up the slope
    vec2 e = normalize(vec2(Ng.z, -Ng.x)), q = vec2(dot(vWp.xz, e), vWp.y / sqrt(1.0 - Ng.y * Ng.y)) / uTile; float r = floor(q.y), v = fract(q.y), x = q.x * 1.25 + 0.5 * mod(r, 2.0), u = fract(x), id = hc(vec2(floor(x), r)), k = 1.0 - smoothstep(0.15, 0.6, length(fwidth(q)));
    float low = 0.16 * (1.0 - sqrt(max(0.0, 1.0 - pow(2.0 * u - 1.0, 2.0)))), lip = smoothstep(low, low + 0.1, v), joint = smoothstep(0.0, 0.06, min(u, 1.0 - u));
    base *= mix(vec3(0.9), vec3(0.74 + 0.4 * id) * mix(0.42, 1.0, lip * joint), k); vec3 up = normalize(vec3(0.0, 1.0, 0.0) - Ng * Ng.y), al_ = vec3(e.x, 0.0, e.y); N = normalize(N + k * (0.55 * (u - 0.5) * al_ - 0.3 * up * (1.0 - smoothstep(0.0, 0.3, v - low))));
  }
  vec3 Ld = uSun; float sh = sunShade(); vec2 ls = lampShade();
  if (uSunS < 1.0) {   // a place lit by its own lamps: the dark side of the sun's shadow falls away from them instead, each as much as it lights this point
    vec3 d0 = uGlowP[0].xyz - vWp, d1 = uGlowP[1].xyz - vWp; vec2 r = vec2(length(d0), length(d1)), w = uGlowS * vec2(dot(uGlowC[0], vec3(1.0)), dot(uGlowC[1], vec3(1.0))) / (0.6 + r * r); float all = w.x + w.y;
    vec2 raw = mix(vec2(1.0), (ls - 1.0) / max(uGlowS, vec2(0.01)) + 1.0, step(0.01, uGlowS) * smoothstep(0.02, 0.35, vec2(dot(N, d0), dot(N, d1)) / max(r, vec2(1e-3)))); sh = mix(all > 1e-4 ? dot(raw, w) / all : 1.0, sh, uSunS);
    if (all > 1e-4) Ld = normalize(mix((d0 / max(r.x, 1e-3) * w.x + d1 / max(r.y, 1e-3) * w.y) / all, uSun, uSunS) + 1e-4);   // and the light side of every thing is the side of the lamp
    { float at = smoothstep(0.42, 0.2, min(uGlowS.x > 0.01 ? r.x : 9.0, uGlowS.y > 0.01 ? r.y : 9.0)) * (1.0 - uSunS); Ld = normalize(mix(Ld, N, at)); sh = mix(sh, 1.0, at); }   // the lamp itself, its glass and its holder, are bright all round
  }
  float nl = dot(N, Ld);
  vec3 c; float shiny = uMetal > 0.5 ? 0.8 : min(uSpec, 1.0); vec3 R = reflect(-V, N);
  if (uToy > 0.5) {   // real light on the paint: a hard warm sun, blue from the sky, brown thrown back by the ground (toy.ts)
    float ao = uAoK > 0.0 ? mix(1.0, texture2D(uAo, gl_FragCoord.xy * uAoS).x, uAoK) : 1.0, metal = step(0.5, uMetal), rough = mix(metal > 0.5 ? 0.34 : mix(0.62, 0.26, shiny), 0.13, uPolish);
    vec3 al = pow(clamp(metal > 0.5 ? mix(uHi, uMidC, 0.5 + 0.45 * uPolish) * uTint * tx.rgb : uUseDark > 0.5 ? mix(base, uDark * tx.rgb * vCol, 0.18) : base, 0.0, 1.0), vec3(2.2)), key = pow(uLit, vec3(2.2)) * vec3(2.95, 2.45, 1.72), dim = pow(uCast * uLit, vec3(2.2)) * vec3(1.75, 2.7, 3.3);
    float la = dot(al, vec3(0.3, 0.59, 0.11)); al = max(mix(vec3(la), al, 1.15), 0.0); al *= mix(vec3(1.0), vec3(0.8, 0.68, 0.52), (1.0 - metal) * smoothstep(0.12, 0.6, la) * (1.0 - smoothstep(0.25, 0.75, (max(al.r, max(al.g, al.b)) - min(al.r, min(al.g, al.b))) / max(max(al.r, max(al.g, al.b)), 1e-3))));   // whites and pale stone: cream
    { float wm = clamp((al.r - al.b) / max(al.r, 1e-3), 0.0, 1.0) * smoothstep(0.12, 0.5, al.r) * (1.0 - smoothstep(0.5, 0.75, al.g / max(al.r, 1e-3))); al = mix(al, mix(vec3(la), al, 0.8) * vec3(0.7, 0.78, 0.9), (1.0 - metal) * wm); }   // red and orange paint: brick, ochre and brown, never neon
    al *= mix(vec3(1.0), vec3(1.5, 0.84, 0.75), clamp((al.g - max(al.r, al.b)) / max(al.g, 1e-3) * 1.4, 0.0, 1.0));   // leaves and grass: olive, not neon
    float d = max(nl, 0.0) * sh * mix(1.0, ao, 0.6);
    #ifdef USE_COLOR
      d = max(d, 0.45 * smoothstep(-0.6, 0.6, nl) * sh);   // leaves let the light through
    #endif
    vec3 soft = uEnvK > 0.0 ? mix(vec3(1.0), clamp(envSoft(N), 0.3, 1.7), 0.7 * uEnvK) : vec3(1.0), amb = mix(vec3(0.36, 0.25, 0.17), vec3(0.3, 0.35, 0.46), 0.5 + 0.5 * N.y) * dim * 0.88 * soft * mix(vec3(0.5, 0.36, 0.34), vec3(1.0), ao) * ao * mix(vec3(0.62, 0.64, 0.72), vec3(1.0), min(sh, smoothstep(-0.1, 0.35, nl)));
    vec3 H = normalize(V + Ld); float nh = max(dot(N, H), 0.0), nv = max(dot(N, V), 0.02), a2 = pow(rough, 4.0), q = nh * nh * (a2 - 1.0) + 1.0, fr = pow(1.0 - max(nv, dot(Ng, V)), 5.0); /* the rim light of the thing itself: a seam that turns away would shine white */ vec3 F0 = mix(vec3(0.045 + 0.035 * uPolish), al, metal), F = F0 + (mix((1.0 - rough) * (1.0 - rough), 1.0, metal) - F0) * pow(1.0 - max(dot(H, V), 0.0), 5.0), spec = F * a2 / (3.1416 * q * q) * d / (4.0 * mix(nv, 1.0, rough) * mix(max(nl, 0.0), 1.0, rough) + 0.05) * 3.1416;
    vec3 mir = uEnvK > 0.0 ? envLight(R, mix(metal > 0.5 ? 1.8 : 2.6, 0.7, uPolish)) * mix(vec3(1.0), pow(uLit, vec3(2.2)), 0.8) : mix(vec3(0.16, 0.1, 0.07), vec3(0.5, 0.72, 1.05), smoothstep(mix(-0.25, -0.06, uPolish), mix(0.5, 0.12, uPolish), R.y)) * dim * 1.6;
    mir = mix(mir, vec3(dot(mir, vec3(0.3, 0.55, 0.15))), 0.7 * metal * uPolish);   // a blue sky does not turn gold green
    c = al * (1.0 - 0.75 * metal) * (key * d * 0.62 + amb * 1.35) + min(spec * key * 0.5, vec3(1.6)) + mir * (F0 + (1.0 - F0) * fr * mix(0.35, 0.9, uPolish) * (1.0 - rough) * mix(0.25, 1.0, sh * smoothstep(-0.3, 0.3, nl))) * mix(0.55, 1.0, metal) * ao;
    if (uPolish > 0.0) {   // polished: a clean bright patch where it mirrors the light, a pale one across from it, and metal is dark where it mirrors the ground
      vec3 px = normalize(cross(Ld, vec3(0.0, 1.0, 0.001))), py = cross(px, Ld); vec2 q = abs(vec2(dot(R, px), dot(R, py))); float front = step(0.0, dot(R, Ld)), spot = front * smoothstep(0.3, 0.24, q.x) * smoothstep(0.36, 0.3, q.y), pale = smoothstep(0.86, 0.93, dot(R, normalize(vec3(-Ld.x * 1.6, 0.25, Ld.z))));
      vec3 sd = normalize(cross(vec3(0.0, 1.0, 0.0), V)); sd *= dot(sd, Ld) < 0.0 ? -1.0 : 1.0; float sx = dot(Ng, sd), streak = (smoothstep(0.09, 0.05, abs(sx - 0.56)) + 0.6 * smoothstep(0.03, 0.012, abs(sx - 0.7))) * smoothstep(0.62, 0.35, abs(Ng.y)) * step(0.0, dot(Ng, V));   // and an upright streak on its walls, as painters put it
      c = mix(c, c * mix(0.42, 1.15, smoothstep(-0.7, 0.2, R.y)), metal * uPolish);
      c += uPolish * (0.9 * spot * mix(0.25, 1.0, sh) + 0.22 * pale + mix(0.5, 0.3, metal) * streak * mix(0.35, 1.0, sh)) * mix(vec3(1.0), 0.45 + al, metal) * (0.25 + 0.75 * pow(uLit, vec3(2.2)));
    }
    c = mix(c, 1.0 - 0.45 * exp(-(c - 0.55) / 0.45), step(0.55, c)); c = pow(max(c, 0.0), vec3(0.4545));
  } else {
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
  if (uEnvK > 0.0) {   // the photographed place: soft light, more of it where the sun does not reach; and what shines mirrors it, its lamps and windows as hot points
    vec3 soft = envSoft(N); soft = clamp(mix(vec3(dot(soft, vec3(0.3333))), soft, 0.65), 0.25, 1.6); c *= mix(vec3(1.0), soft, uEnvK * (uMetal > 0.5 ? 0.3 : mix(0.85, 0.3, sh * smoothstep(-0.2, 0.5, nl))));
    float edge = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    if (uMetal > 0.5) { vec3 e = 0.3 + 0.85 * min(envLight(R, 1.6), 2.6), tone = mix(uHi, uMidC, 0.45) * uTint * tx.rgb; c = mix(c, c * 0.4 + e * tone * mix(vec3(1.0), uLit, 0.7) * 0.8, 0.74 * uEnvK) + 0.22 * uEnvK * uHi * smoothstep(1.6, 3.2, e); }
    else if (uSpec > 0.0) { vec3 e = envLight(R, 1.2); c += uEnvK * shiny * ((0.05 + 0.5 * edge) * min(e, 1.4) + 0.4 * smoothstep(1.3, 3.4, e)) * mix(vec3(1.0), uLit, 0.7); }
  }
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

/** The coats: tsl-textures paints in near-white (tools/materials) that take the colour of what they cover. They cover ground, sand, walls, concrete, roads,
 * stone and wood, and every thing made in Sculta: its metal, its cloth, and a thin "paint" on all the rest (models.ts coatOf). In the toy look every plain toon() thing wears the thin "paint" by itself and leaves have veins. Water, smoke, flames and blades of grass have their own shaders and take their paint with skin(). */
export const COATS = ["wood", "earth", "stone", "andesite", "marble", "cement", "wall", "burlap", "metal", "cloth", "paint", "glass", "leaf", "water", "smoke", "flame", "blade"] as const;
export type Coat = (typeof COATS)[number];
type CoatU = { map: { value: THREE.Texture | null }; nor: { value: THREE.Texture | null }; rep: { value: THREE.Vector2 }; board: { value: THREE.Vector3 } };
const coats = Object.fromEntries(
  COATS.map((n) => [n, { map: { value: null }, nor: { value: null }, rep: { value: new THREE.Vector2(1, 1) }, board: { value: new THREE.Vector3() } }]),
) as unknown as Record<Coat, CoatU>;
/** the paint and the slopes of a coat, for a shader of its own (sea, smoke, fire, grass) */
export const skin = (n: Coat) => coats[n];
/** loadPaints hands them over. The materials share these by reference: one made earlier gets its coat too */
export const setCoat = (n: Coat, map: THREE.Texture, size: [number, number], row = 0) => {
  coats[n].board.value.set(...size, row);
  coats[n].map.value = map;
  coats[n].nor.value = map.userData.nor;
  coats[n].rep.value.set(1 / size[0], 1 / size[1]);
};

export interface ToonOpts {
  color?: string;
  map?: THREE.Texture;
  repeat?: [number, number];
  /** wood, earth (soil, sand), stone, andesite (the fitted blocks of a temple), marble, cement (concrete), wall (plaster) or burlap (sandbags), when it has no map: its tsl-textures coat, laid in metres without UVs, the grain along the
   * thing's own Y. With `repeat` it lies by the UVs. Left out = plain colour. Light (glow over 0.6) and see-through things have none but "glass", "water" and "flame" */ coat?: Coat;
  /** how plainly the coat shows (1 = as painted, 1.5 = default; the Sculta models wear theirs at 1.9) */ coatK?: number;
  /** how much of the coat is left 40 m away (1 = all): a wide open ground wants about 0.1, or one sees its tile come back again and again */ coatFar?: number;
  /** the colour of its shaded side, when it is not just a darker base (rock: peach and lavender) */ shade?: string;
  /** toy look: leaves, painted without their dark rim */ leaf?: boolean;
  /** toy look: a bare roof wears rows of tiles this high (m) */ tiles?: number;
  /** toy look, coat "wall": 0-1, cracked, and bricks look out where the plaster fell off */ old?: number;
  /** toy look: a ground paved with round stones this wide (m); the coat stays on them as grain */ cobble?: number;
  /** toy look: no coat at all (spray, smoke) */ bare?: boolean;
  /** boxes and planks: each face one even tone */ flat?: boolean;
  /** depth of the painted seams and grain (1 = real; 0 = flat paint). Default 1; needs the map's normal map (tex.ts paint) */ relief?: number;
  /** a round highlight (iron balls, pots) */ spec?: number;
  /** 0-1: polished like gold, silver and glazed china: it mirrors the place sharply and has small hot lights (toy look) */ polish?: number;
  /** 0-1: ignores the light (embers, windows, signs) */ glow?: number;
  fog?: number;
  side?: THREE.Side;
  opacity?: number;
  vertexColors?: boolean;
}
const make = (o: ToonOpts, m?: { hi: string; mid: string; low: string; tint?: string }) => {
  if (STYLE.toy && !o.coat && !o.map && !o.leaf && !o.bare && o.relief !== 0 && !(o.vertexColors && o.side === THREE.DoubleSide)) o = { ...o, coat: m ? "metal" : "paint" }; // nothing solid is left without a surface
  const c = o.map || !o.coat || (!/^(glass|water|flame)$/.test(o.coat) && ((o.glow ?? 0) > 0.6 || (o.opacity ?? 1) < 1)) ? null : coats[o.coat],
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
      uRep: coat === 3 && !o.repeat ? c!.rep : { value: new THREE.Vector2(...(o.repeat ?? [1, 1])) },
      uFlat: { value: o.flat ? 1 : 0 },
      uMetal: { value: m ? 1 : 0 },
      uSpec: { value: o.spec ?? 0 },
      uPolish: { value: o.polish ?? 0 },
      uFogK: { value: o.fog ?? 1 },
      uGlow: { value: o.glow ?? 0 },
      uOpacity: { value: o.opacity ?? 1 },
      uHi: { value: rgb(m?.hi ?? "#ffffff") },
      uMidC: { value: rgb(m?.mid ?? "#888888") },
      uLow: { value: rgb(m?.low ?? "#222222") },
      uTint: { value: rgb(m?.tint ?? "#ffffff") },
      uDark: { value: rgb(o.shade ?? "#000000") },
      uUseDark: { value: o.shade ? 1 : 0 },
      uCobble: { value: o.cobble ?? 0 },
      uTile: { value: o.tiles ?? 0 },
      uLeaf: { value: o.leaf ? 1 : 0 },
      uOld: { value: o.coat === "wall" ? (o.old ?? 0) : -1 },
      uBoard: (o.glow ?? 0) > 0.6 ? { value: new THREE.Vector3() } : c ? c.board : { value: (o.map?.userData.board as THREE.Vector3 | undefined) ?? new THREE.Vector3() },
      uNor: nor,
      uVein: coats.leaf.map,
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
  gold: { hi: "#fff3b4", mid: "#f0a51c", low: "#8a4a10" }, // crowns, thrones, cups
  silver: { hi: "#ffffff", mid: "#c6cddb", low: "#565e74" }, // coins, bells, table ware
  bronze: { hi: "#eabd86", mid: "#a8683a", low: "#4e2c1a" }, // cannons, bells, statues
  hoop: { hi: "#7f7f94", mid: "#5d5e74", low: "#35354a" }, // barrel hoops, chest bands
};
/** a metal of any colour: its light and dark side follow from it */
export const metalOf = (color: string, o: ToonOpts = {}) => { const c = new THREE.Color(color), h = (q: THREE.Color) => "#" + q.getHexString(); return make(o, { hi: h(c.clone().lerp(new THREE.Color("#ffffff"), 0.6)), mid: h(c), low: h(c.clone().multiplyScalar(0.3)) }); };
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
  sun.shadow.radius = STYLE.toy ? 1.0 : 3.5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = STYLE.toy ? 0.015 : 0.025;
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
