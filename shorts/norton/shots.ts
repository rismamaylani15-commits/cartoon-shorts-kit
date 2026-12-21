// Norton · THE SHOTS: one entry per row of PRODUCTION.md. Each shot: when it starts (a cut, or a white flash for a jump in
// time), the light, the camera keys (glides between them), who is on screen with a pose function, and what the world shows.
// Everything is a pure function of the frame (30 fps frames). Positions: world metres (x, z); characters in D (÷ D_SCALE).
import * as THREE from "three";
import { local, type Pose3, type V3 } from "../../kit/character/skeleton";
import { breathing, mix, mix3, ramp, stepWalk, type StepPlan } from "../../kit/character/motion";
import { type ExprKey } from "../../kit/character/expressions";
import { faceRigAt, fromClassic, type FaceActing } from "../../kit/face/acting";
import { bouncyHead } from "../../kit/headball/headball";
import { pathAt, kick, type Station } from "../../kit/camera/moves";
import { wobble } from "../../kit/noise";
import { stance, D2, type Stance } from "./acting";
import { NORTON_MERCHANT, NORTON_EMPEROR, TOWNSMAN, TOWNSMAN2, SHOPKEEPER, EDITOR, POLICEMAN, CHIEF, type CastMember } from "./cast";
import { at, FRAMES, WORDS_F, STREET_Y as Y, CRATE_AT, RICE_AT, FRONT_Z, SHOPS, m2D, type Word } from "./layout";
import type { HourMix } from "./world";

// ---------- arms: keyed poses of the two hands (right, up, front, in the character's frame), gliding 8 f between keys ----------
type Arms = { R: V3; L: V3 };
export const ARMS = {
  rest: { R: [0.5, 0.3, 0.12], L: [-0.5, 0.3, 0.12] },
  hips: { R: [0.46, 0.62, -0.08], L: [-0.46, 0.62, -0.08] },
  swordUp: { R: [0.32, 2.15, 0.3], L: [-0.5, 0.32, 0.1] },
  point: { R: [0.85, 1.4, 0.75], L: [-0.5, 0.3, 0.12] },
  pockets: { R: [0.8, 0.5, 0.25], L: [-0.8, 0.5, 0.25] },
  fists: { R: [0.42, 2.0, 0.2], L: [-0.42, 2.0, 0.2] },
  salute: { R: [0.3, 1.8, 0.36], L: [-0.5, 0.3, 0.1] },
  write: { R: [0.2, 0.86, 0.62], L: [-0.25, 0.86, 0.55] },
  offer: { R: [0.3, 0.95, 0.8], L: [-0.5, 0.3, 0.12] },
  hold: { R: [0.22, 1.25, 0.55], L: [-0.22, 1.25, 0.55] },   // something held up in front (a letter, a hat)
  slap: { R: [0.15, 1.45, 0.85], L: [-0.5, 0.3, 0.12] },
  shrug: { R: [0.62, 0.95, 0.35], L: [-0.62, 0.95, 0.35] },
  cower: { R: [0.18, 1.55, 0.45], L: [-0.18, 1.55, 0.45] },
} satisfies Record<string, Arms>;
const armsAt = (f: number, keys: [number, Arms][]): Arms => {
  let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
  // ease-out-back: the arm lands a little past its key and settles (follow-through), 10 f
  const [f1, b] = keys[i], a = keys[Math.max(0, i - 1)][1], s = Math.min(1, Math.max(0, (f - f1) / 10)) - 1, u = i === 0 ? 1 : 1 + 2.2 * s ** 3 + 1.2 * s * s;
  return { R: mix3(a.R, b.R, u), L: mix3(a.L, b.L, u) };
};

// ---------- a performance: where, which way, arms and face over time; optional walk; wrapped with breathing and the bouncy head ----------
type Perf = { at: [number, number] | ((f: number) => [number, number]); turn: number | ((f: number) => number); floor?: number; weight?: 1 | -1;
  arms: [number, Arms][]; expr: ExprKey[]; talk?: Word[]; walk?: StepPlan; lean?: (f: number) => [number, number]; hipsY?: (f: number) => number; head?: (f: number) => Pose3["head"]; noHat?: boolean };
let phase = 0, actorSeed = 0;
export type Actor = { m: CastMember; pose: (f: number) => Pose3; hold?: (f: number) => Held | null };
export type Held = { what: "sword" | "note" | "letter" | "bread" | "hat" | "decree" | "gold"; hand: "R" | "L"; dir?: V3 };
const perf = (m: CastMember, o: Perf, hold?: Actor["hold"]): Actor => {
  // kit/face: the rigged face (expression track, lip sync, blinks, gaze, the eyes leading head turns), seeded per actor
  const acting: FaceActing = { seed: ++actorSeed, expr: fromClassic(o.expr), words: o.talk, headYaw: o.head ? (g) => o.head!(g)?.turn ?? 0 : undefined };
  const fn = (f: number): Pose3 => {
    const arms = armsAt(f, o.arms), face = { ...m.face, rig: faceRigAt(f, acting) };
    const turn = typeof o.turn === "number" ? o.turn : o.turn(f);
    if (o.walk) {   // walking: planted feet, hips drop on each step, arms swing against the legs (unless the arms are keyed away from rest)
      const w = stepWalk(o.walk, f), sw = 0.28 * w.forwardR, g = o.walk.heading;
      const handR = arms.R === ARMS.rest.R ? local(w.hips, g, 0.5, 0.3, 0.12 - sw) : local(w.hips, g, ...arms.R), handL = arms.L === ARMS.rest.L ? local(w.hips, g, -0.5, 0.3, 0.12 + sw) : local(w.hips, g, ...arms.L);
      const hips: V3 = o.hipsY ? [w.hips[0], Math.min(w.hips[1], o.hipsY(f)), w.hips[2]] : w.hips;   // a walk can end in a collapse (hipsY, lean)
      return { hips, turn: g, lean: o.lean?.(f) ?? [0.06 * Math.sin(g) * w.env, 0.06 * Math.cos(g) * w.env], footR: w.footR, footL: w.footL, handR, handL, head: o.head?.(f), face };
    }
    const pt = typeof o.at === "function" ? o.at(f) : o.at;
    const s: Stance = { at: D2(pt), turn, weight: o.weight, floor: o.floor, handR: arms.R, handL: arms.L, face, lean: o.lean?.(f), hipsY: o.hipsY?.(f), head: o.head?.(f) };
    return stance(s);
  };
  // a living idle: a slow noise wander of the head and the upper body (FastNoiseLite), different for every performance
  // + a weight shift of the hips over planted feet, and a beat on every spoken word: the torso dips forward, the right hand pumps
  const id = (phase += 23), wh = wobble(id, 0.012), wl = wobble(id + 5, 0.008), ws = wobble(id + 9, 0.006), live = (f: number): Pose3 => { const p = fn(f), l = p.lean ?? [0, 0];
    const b = beat(f, o.talk), g = p.turn, fx = Math.sin(g), fz = Math.cos(g), sh = o.walk ? 0 : 0.05 * ws(f), hand = (v: V3, k: number): V3 => [v[0] + 0.06 * k * b * fx, v[1] + 0.13 * k * b, v[2] + 0.06 * k * b * fz];
    return { ...p, hips: [p.hips[0] + sh * fz, p.hips[1], p.hips[2] - sh * fx], handR: hand(p.handR, 1), handL: hand(p.handL, 0.35),
      lean: [l[0] + 0.018 * wl(f) + 0.05 * b * fx, l[1] + 0.012 * wl(f + 400) + 0.05 * b * fz], head: { ...p.head, tilt: (p.head?.tilt ?? 0) + 0.035 * wh(f), turn: p.head?.turn !== undefined ? p.head.turn + 0.04 * wh(f + 900) : undefined } }; };
  return { m: o.noHat ? { ...m, style: { ...m.style, hat: null } } : m, pose: bouncyHead(breathing(live, id % 78), FRAMES, o.talk), hold };
};
/** 0..1 bump starting on each word (rise 4 f, fall 10 f); longer words hit harder */
export function beat(f: number, words?: Word[]): number {
  let b = 0;
  for (const w of words ?? []) { const t = f - w.f0; if (t >= 0 && t < 14) b = Math.max(b, (t < 4 ? t / 4 : 1 - (t - 4) / 10) * (w.t.length > 5 ? 1 : 0.55)); }
  return b;
}
const faceTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);

// ---------- camera keys ----------
/** a camera key: f = where its flight STARTS (the beat); travel = flight frames (default 30); the camera lands at f + travel */
export type CamKey = { f: number; pos: V3; target: V3; fov: number; roll?: number; travel?: number; orbit?: boolean; creep?: number };
/** a framing around a subject point: the camera `dist` m away in direction yaw (0 = towards the bay, +z), `up` m above the subject */
const around = (f: number, s: V3, yaw: number, dist: number, up: number, fov: number, roll = 0): CamKey =>
  ({ f, pos: [s[0] + Math.sin(yaw) * dist, s[1] + up, s[2] + Math.cos(yaw) * dist], target: s, fov, roll });
const head = (x: number, z: number, floor = 0): V3 => [x, Y + floor + 1.5, z];   // face height of a standing character (m)
const body = (x: number, z: number, floor = 0): V3 => [x, Y + floor + 0.95, z];

// ---------- the beats (frames from the word clock) ----------
const B = {
  bangkrut: at("bangkrut"), kaisar: at("kaisar"), kota: at("kota"), san: at("san"), joshua: at("joshua"), beras: at("beras"), lalu2: at("lalu", 2), tiba: at("tiba"),
  harga: at("harga"), anjlok: at("anjlok"), kehilangan: at("kehilangan"), segalanya: at("segalanya"), beberapa: at("beberapa"), surat: at("surat"), mulai: at("mulai"),
  kaisar2: at("kaisar", 2), koran2: at("koran", 2), kota2: at("kota", 2), tertawa: at("tertawa"), tapi: at("tapi"), serius: at("serius"), berkeliling: at("berkeliling"),
  pedang: at("pedang"), mengeluarkan: at("mengeluarkan"), kongres: at("kongres"), melarang: at("melarang"), frisco: at("frisco"), memerintahkan: at("memerintahkan"),
  jembatan: at("jembatan"), teluk: at("teluk"), bahkan: at("bahkan"), uangnya: at("uangnya"), sebagian: at("sebagian"), menerimanya: at("menerimanya"),
  suatu: at("suatu"), menangkapnya: at("menangkapnya"), gila: at("gila"), warga: at("warga"), kepala: at("kepala"), membebaskannya: at("membebaskannya"),
  sejak: at("sejak"), hormat: at("hormat"), tahun2: at("tahun", 2), jatuh: at("jatuh"), meninggal: at("meninggal"), puluhan: at("puluhan"), pemakamannya: at("pemakamannya"),
  jembatan2: at("jembatan", 2), dibangun: at("dibangun", 2),   // "dibangun" #1 is the order (row 16), #2 the ending
};
export const BEATS = B;
const speech = (from: string, to: string, n0 = 1, n1 = 1): Word[] => { const a = at(from, n0), b = at(to, n1); return WORDS_F.filter((w) => w.f0 >= a && w.f0 <= b); };

// ---------- places ----------
const CR: [number, number] = [CRATE_AT[0], CRATE_AT[2]], CRATE_H = 1.1;   // on the crate: 0.55 m = 1.1 D
const BW = 0.44;   // the boardwalk and the office floor: 0.22 m = 0.44 D
const bul = SHOPS.find((s) => s.kind === "bulletin")!, bak = SHOPS.find((s) => s.kind === "bakery")!, pol = SHOPS.find((s) => s.kind === "police")!;
const PIER_Y = 0;   // the pier is at street level

export type Shot = { f0: number; flash?: boolean; hour: HourMix | ((f: number) => HourMix); cam: CamKey[]; actors: Actor[];
  world?: { price?: (f: number) => number; bridge?: number; ship?: (f: number) => [number, number, number]; paper?: "letter" | "news" | "note" | null; decree?: (f: number) => number; coffin?: boolean; hatOnGround?: (f: number) => [number, number, number] | null } };
const day: HourMix = { a: "afternoon" };

// the Emperor on his crate (the hook): sword up, the crowd below — also the last image (the loop)
const emperorOnCrate = (f0: number, f1: number, extra: ExprKey[] = []) => perf(NORTON_EMPEROR, { at: CR, turn: 0.15, floor: CRATE_H, weight: 1,
  arms: [[0, ARMS.swordUp], [f1, ARMS.swordUp]], expr: [{ f: 0, expr: "smug" }, ...extra] }, () => ({ what: "sword", hand: "R", dir: [0.1, 1, 0.15] }));
const crowd = (cx: number, cz: number, expr: ExprKey[], arms: [number, Arms][], look: [number, number], n = 4, spread = 1.4) =>
  [TOWNSMAN, TOWNSMAN2, SHOPKEEPER, EDITOR, TOWNSMAN, TOWNSMAN2].slice(0, n).map((m, i) => {
    const p: [number, number] = [cx + ((i % 3) - 1) * spread + 0.3 * (i >> 1), cz + (i >> 1) * 1.1 - (i % 2) * 0.4];
    return perf(m, { at: p, turn: faceTo(p, look), weight: i % 2 ? 1 : -1, arms: arms.map(([f, a]) => [f + 2 * i, a] as [number, Arms]), expr: expr.map((k) => ({ ...k, f: k.f + 3 * i })) });
  });

export const SHOTS: Shot[] = [
  // 1 · hook: close on the Emperor's face, sword up, pushing in
  { f0: 0, hour: day, cam: [{ f: 0, pos: [CR[0] + 0.5, Y + 2.0, CR[1] + 2.6], target: [CR[0], Y + 2.05, CR[1]], fov: 42 }], actors: [emperorOnCrate(0, 60)] },
  // 1b · "bangkrut": the merchant turns out his empty pockets in front of the BANK (flash-forward to his fall)
  { f0: B.bangkrut - 4, hour: day, cam: [around(B.bangkrut - 4, body(-20.6, -1.4), 0.25, 3.4, 0.3, 46)],
    actors: [perf(NORTON_MERCHANT, { at: [-20.6, -1.4], turn: 0.2, arms: [[0, ARMS.rest], [B.bangkrut, ARMS.pockets]], expr: [{ f: 0, expr: "neutral" }, { f: B.bangkrut, expr: "scared" }] })] },
  // 1c-2 · "kaisar": wide low angle, the crowd below; on "kota" they bow and play along
  { f0: B.kaisar - 6, hour: day, cam: [around(B.kaisar - 6, [CR[0], Y + 1.2, CR[1]], 0.3, 5.0, -0.6, 56), around(B.kota - 12, [CR[0] - 0.5, Y + 1.0, CR[1] + 1], -0.35, 4.2, -0.2, 52)],
    actors: [emperorOnCrate(B.kaisar - 6, 200, [{ f: B.kota, expr: "proud" }]),
      ...crowd(CR[0] - 1.5, CR[1] + 0.5, [{ f: 0, expr: "laugh" }, { f: B.kota, expr: "happy" }], [[0, ARMS.rest], [B.kota, ARMS.hips]], CR, 2, 1.1),
      ...crowd(CR[0] + 1.5, CR[1] + 0.4, [{ f: 0, expr: "laugh" }, { f: B.kota, expr: "happy" }], [[0, ARMS.rest], [B.kota, ARMS.hips]], CR, 2, 1.1)] },
  // 3 · "San Francisco, 1850-an": the busy waterfront, the rich merchant walks in (jump back in time: flash)
  { f0: B.san, flash: true, hour: day, cam: [{ f: B.san, pos: [-3, Y + 7, 15], target: [-11, Y + 2, -2], fov: 62 }, { f: B.san + 40, pos: [-5, Y + 4.5, 10], target: [-10, Y + 1.6, -1], fov: 58 }],
    actors: [perf(NORTON_MERCHANT, { at: [0, 0], turn: Math.PI / 2, walk: { f0: B.san, origin: D2([-15, -0.5]), heading: Math.PI / 2, L: 1.05, width: 0.17, steps: 8, height: 1.21, drop: 0.12 },
      arms: [[0, ARMS.rest]], expr: [{ f: 0, expr: "happy" }] }), ...crowd(-6, 1.6, [{ f: 0, expr: "neutral" }], [[0, ARMS.rest]], [-10, -0.5], 3, 2.2)] },
  // 4 · "Joshua Norton… beras": on the pier, he points at the mountain of rice and pays a bag of gold; the seller gapes
  { f0: B.joshua - 6, hour: day, cam: [around(B.joshua - 6, body(-27.2, 9.2), 0.55, 4.2, 0.4, 52), { f: B.joshua + 2, travel: 124, pos: [-24.2, Y + 2.2, 10.4], target: [RICE_AT[0], Y + 1.8, RICE_AT[2]], fov: 54 }],   // long flight: from him to the rice, over the whole line
    actors: [perf(NORTON_MERCHANT, { at: [-27.2, 9.2], turn: faceTo([-27.2, 9.2], [RICE_AT[0], RICE_AT[2]]), arms: [[0, ARMS.rest], [B.joshua + 20, ARMS.point], [B.beras - 30, ARMS.offer]],
      expr: [{ f: 0, expr: "smug" }, { f: B.beras - 30, expr: "happy" }] }, (f) => f >= B.beras - 30 ? { what: "gold", hand: "R" } : null),
    perf(TOWNSMAN2, { at: [-28.6, 9.9], turn: faceTo([-28.6, 9.9], [-27.2, 9.2]), weight: -1, arms: [[0, ARMS.rest], [B.beras - 24, ARMS.offer]], expr: [{ f: 0, expr: "neutral" }, { f: B.beras - 26, expr: "surprised" }] })] },
  // 5 · "kapal-kapal beras lain tiba": whip to the bay over his shoulder: a line of rice ships sails in
  { f0: B.lalu2 - 3, hour: day, cam: [{ f: B.lalu2 - 3, pos: [-25.6, Y + 2.2, 6.4], target: [-36, Y + 1.5, 40], fov: 56 }],
    actors: [perf(NORTON_MERCHANT, { at: [-27.2, 9.0], turn: 0.2, arms: [[0, ARMS.rest], [B.tiba, ARMS.cower]], expr: [{ f: 0, expr: "smug" }, { f: B.tiba, expr: "surprised" }] })],
    world: { ship: (f) => { const u = ramp(f, B.lalu2 - 3, B.tiba + 25); return [mix(-80, -42, u), mix(110, 46, u), 2.8]; } } },
  // 6 · "Harga anjlok": the price board, close: $36 crossed out to $3, a shake
  { f0: B.harga - 2, hour: day, cam: [{ f: B.harga - 2, pos: [RICE_AT[0] + 3.2 + 0.77, Y + 2.1, RICE_AT[2] + 1.2 - 1.45], target: [RICE_AT[0] + 3.2, Y + 1.9, RICE_AT[2] + 1.2], fov: 46 }], actors: [],
    world: { price: (f) => ramp(f, B.anjlok - 2, B.anjlok + 14) } },
  // 7 · "Dia kehilangan segalanya": he sinks onto a sack, hat in his hands, looks at us
  { f0: B.kehilangan - 6, hour: day, cam: [around(B.kehilangan - 6, body(-27.4, 9.4), Math.PI - 0.3, 2.4, 0.2, 46), around(B.segalanya, body(-27.4, 9.4), Math.PI - 0.3, 3.8, 0.6, 52)],
    actors: [perf(NORTON_MERCHANT, { at: [-27.4, 9.4], turn: Math.PI - 0.3, noHat: true, arms: [[0, { R: [0.24, 0.72, 0.55], L: [-0.24, 0.72, 0.55] }]],   // the hat held in his lap hipsY: (f) => mix(1.21, 0.86, ramp(f, B.kehilangan - 6, B.kehilangan + 10)),
      lean: () => [-0.05, -0.18], expr: [{ f: 0, expr: "scared" }, { f: B.segalanya, expr: "sad" }] }, () => ({ what: "hat", hand: "R" }))],
    world: { price: () => 1 } },
  // 8 · "Beberapa tahun kemudian… surat ke koran": years later, in THE BULLETIN: he writes the letter (flash)
  { f0: B.beberapa, flash: true, hour: day, cam: [{ f: B.beberapa, pos: [bul.x - 1.0, Y + 1.75, FRONT_Z - 0.6], target: [bul.x - 1.1, Y + 1.15, FRONT_Z - 1.5], fov: 44 }, { ...around(B.beberapa + 12, head(bul.x - 1.0, FRONT_Z - 2.3, 0.22), 0.25, 2.6, -0.15, 46), travel: 132 }],   // long flight: the pen, then up and round to his face
    actors: [perf(NORTON_EMPEROR, { at: [bul.x - 1.0, FRONT_Z - 2.3], turn: 0, floor: BW, arms: [[0, ARMS.write]], expr: [{ f: 0, expr: "thinking" }, { f: B.surat - 10, expr: "smug" }],
      head: (f) => ({ tilt: 0.12 * Math.sin(f / 7) * (1 - ramp(f, B.surat - 12, B.surat)) }) }),
    perf(EDITOR, { at: [bul.x + 0.8, FRONT_Z - 2.0], turn: -0.7, floor: BW, weight: -1, arms: [[0, ARMS.hips]], expr: [{ f: 0, expr: "confused" }] })],
    world: { paper: "letter" } },
  // 9 · "Mulai hari ini, saya Norton Pertama, Kaisar Amerika Serikat": he reads it out, close on his face on "Kaisar", dutch tilt; the editor's jaw drops
  { f0: B.mulai - 2, hour: day, cam: [around(B.mulai - 2, head(bul.x - 1.0, FRONT_Z - 2.3, 0.22), -0.55, 2.4, -0.3, 46), around(B.mulai + 50, head(bul.x - 1.0, FRONT_Z - 2.3, 0.22), 0.15, 2.0, 0.1, 44), { ...around(B.kaisar2 - 10, head(bul.x - 1.0, FRONT_Z - 2.3, 0.22), 0.1, 1.5, 0.05, 40), roll: 4 }],
    actors: [perf(NORTON_EMPEROR, { at: [bul.x - 1.0, FRONT_Z - 2.3], turn: 0, floor: BW, arms: [[0, ARMS.hold], [B.kaisar2, ARMS.swordUp]], talk: speech("mulai", "serikat"),
      expr: [{ f: 0, expr: "proud" }, { f: B.kaisar2, expr: "smug" }] }, (f) => f < B.kaisar2 ? { what: "letter", hand: "R" } : { what: "sword", hand: "R", dir: [0.1, 1, 0.15] }),
    perf(EDITOR, { at: [bul.x + 0.8, FRONT_Z - 2.0], turn: -0.7, floor: BW, weight: -1, arms: [[0, ARMS.hips], [B.kaisar2 + 3, ARMS.cower]], expr: [{ f: 0, expr: "confused" }, { f: B.kaisar2 + 3, expr: "surprised" }] })] },
  // 10 · "Koran itu memuatnya": the paper off the press, EMPEROR NORTON I
  { f0: B.koran2 - 2, hour: day, cam: [{ f: B.koran2 - 2, pos: [bul.x + 1.5, Y + 2.2, FRONT_Z - 1.6], target: [bul.x + 1.5, Y + 1.4, FRONT_Z - 2.45], fov: 40 }], actors: [], world: { paper: "news" } },
  // 11 · "Kota tertawa": the whole street laughs and points
  { f0: B.kota2 - 2, hour: day, cam: [around(B.kota2 - 2, [0.6, Y + 1.0, 0], -0.25, 5.4, 0.2, 58)],
    actors: crowd(0.6, -0.2, [{ f: 0, expr: "laugh" }], [[0, ARMS.point]], [-6, -1], 6, 1.2) },
  // 12 · "Tapi Norton serius": close, he does not smile
  { f0: B.tapi - 1, hour: day, cam: [around(B.tapi - 1, head(-6, -1.0), 0.6, 2.4, 0, 46), around(B.serius - 6, head(-6, -1.0), 0.6, 1.4, 0, 38)],
    actors: [perf(NORTON_EMPEROR, { at: [-6, -1.0], turn: 0.55, arms: [[0, ARMS.hips]], expr: [{ f: 0, expr: "smug" }, { f: B.serius - 4, expr: "angry" }] })] },
  // 13 · "berkeliling… pedang": he marches along the road in the uniform and draws his sword
  { f0: B.berkeliling - 6, hour: day, cam: [{ f: B.berkeliling - 6, pos: [-9, Y + 1.4, 4.4], target: [-11, Y + 1.2, 0.8], fov: 52 }, { f: B.pedang - 24, pos: [-3.5, Y + 1.2, 3.8], target: [-5.4, Y + 1.4, 0.8], fov: 48 }],
    actors: [perf(NORTON_EMPEROR, { at: [0, 0], turn: Math.PI / 2, walk: { f0: B.berkeliling - 6, origin: D2([-13, 0.8]), heading: Math.PI / 2, L: 1.0, width: 0.17, steps: 8, height: 1.21, drop: 0.12 },
      arms: [[0, ARMS.rest], [B.pedang - 2, ARMS.swordUp]], expr: [{ f: 0, expr: "proud" }] }, (f) => f >= B.pedang - 2 ? { what: "sword", hand: "R", dir: [0.1, 1, 0.15] } : null),
    ...crowd(-6, 2.6, [{ f: 0, expr: "surprised" }], [[0, ARMS.rest]], [-8, 0.8], 2, 2.6)] },
  // 14 · "mengeluarkan perintah, membubarkan Kongres": he slaps a decree on a lamp post
  { f0: B.mengeluarkan - 6, hour: day, cam: [around(B.mengeluarkan - 6, body(-5.6, -2.2), 0.5, 3.4, 0.4, 50), { f: B.kongres - 8, pos: [-5.3, Y + 1.6, -2.1], target: [-5.5, Y + 1.55, -3.05], fov: 42 }],
    actors: [perf(NORTON_EMPEROR, { at: [-5.6, -2.2], turn: Math.PI - 0.15, arms: [[0, ARMS.rest], [B.mengeluarkan + 8, ARMS.slap], [B.kongres + 6, ARMS.hips]], expr: [{ f: 0, expr: "angry" }, { f: B.kongres, expr: "proud" }] }, (f) => f < B.mengeluarkan + 14 ? { what: "decree", hand: "R" } : null)],
    world: { decree: (f) => ramp(f, B.mengeluarkan + 12, B.mengeluarkan + 14) } },
  // 15 · "Frisco": a man says it; the sword points at him; he panics
  { f0: B.melarang - 3, hour: day, cam: [around(B.melarang - 3, body(-4.4, -0.3), 0.1, 3.8, 0.3, 52), around(B.frisco + 4, head(-5.2, -0.8), 0.7, 2.0, 0, 44)],
    actors: [perf(NORTON_EMPEROR, { at: [-5.2, -0.8], turn: faceTo([-5.2, -0.8], [-3.6, 0.2]), arms: [[0, ARMS.hips], [B.frisco + 2, ARMS.point]], expr: [{ f: 0, expr: "neutral" }, { f: B.frisco + 2, expr: "angry" }] }, (f) => f >= B.frisco + 2 ? { what: "sword", hand: "R", dir: [1, 0.15, 0.3] } : null),
    perf(TOWNSMAN2, { at: [-3.6, 0.2], turn: faceTo([-3.6, 0.2], [-5.2, -0.8]), weight: -1, arms: [[0, ARMS.rest], [B.frisco + 6, ARMS.cower]], expr: [{ f: 0, expr: "smug" }, { f: B.frisco + 6, expr: "scared" }],
      lean: (f) => [0.25 * ramp(f, B.frisco + 6, B.frisco + 14), 0.1 * ramp(f, B.frisco + 6, B.frisco + 14)] })] },
  // 16 · "Memerintahkan jembatan… teluk": at the quay edge he points across the bay; a ghostly bridge appears over the water
  { f0: B.memerintahkan - 3, hour: day, cam: [{ f: B.memerintahkan - 3, pos: [-12.6, Y + 1.7, 1.6], target: [-11.5, Y + 1.6, 4], fov: 50 }, { f: B.jembatan + 4, pos: [-10.6, Y + 1.6, 1.6], target: [-40, 12, 380], fov: 60 }],   // beside his shoulder: his face and arm, the ghost bridge beyond
    actors: [perf(NORTON_EMPEROR, { at: [-12, 3.4], turn: 0.1, arms: [[0, ARMS.rest], [B.jembatan - 4, ARMS.point]], expr: [{ f: 0, expr: "thinking" }, { f: B.jembatan, expr: "proud" }] }, (f) => f >= B.jembatan - 4 ? { what: "sword", hand: "R", dir: [0.15, 0.35, 1] } : null)],
    world: { bridge: 0.35 } },
  // 17 · "mencetak uangnya sendiri": the press stamps a bank note with his face
  { f0: B.bahkan - 6, hour: day, cam: [around(B.bahkan - 6, head(bul.x + 0.4, FRONT_Z - 3.0, 0.22), 0.2, 2.6, -0.2, 48), { f: B.uangnya - 8, pos: [bul.x + 1.5, Y + 2.1, FRONT_Z - 1.8], target: [bul.x + 1.5, Y + 1.4, FRONT_Z - 2.45], fov: 38 }],
    actors: [perf(NORTON_EMPEROR, { at: [bul.x + 0.4, FRONT_Z - 3.0], turn: 0.3, floor: BW, arms: [[0, ARMS.hips]], expr: [{ f: 0, expr: "smug" }] })], world: { paper: "note" } },
  // 18 · "sebagian toko mau menerimanya": the baker takes the note and hands over bread, shrugging
  { f0: B.sebagian - 6, hour: day, cam: [around(B.sebagian - 6, body(bak.x - 0.2, -3.4), 0.55, 3.6, 0.4, 50)],
    actors: [perf(NORTON_EMPEROR, { at: [bak.x - 0.3, -2.6], turn: Math.PI - 0.2, arms: [[0, ARMS.rest], [B.sebagian, ARMS.offer], [B.menerimanya + 10, ARMS.rest]], expr: [{ f: 0, expr: "smug" }] }, (f) => f < B.menerimanya ? { what: "note", hand: "R" } : { what: "bread", hand: "R" }),
    perf(SHOPKEEPER, { at: [bak.x - 0.1, -4.4], turn: 0.1, floor: BW, weight: -1, arms: [[0, ARMS.rest], [B.sebagian + 6, ARMS.offer], [B.menerimanya + 4, ARMS.shrug]], expr: [{ f: 0, expr: "confused" }, { f: B.menerimanya, expr: "happy" }] },
      (f) => f >= B.sebagian + 10 && f < B.menerimanya ? { what: "bread", hand: "R" } : f >= B.menerimanya ? { what: "note", hand: "R" } : null)] },
  // 19 · "seorang polisi menangkapnya karena dianggap gila": the policeman grabs his arm; he panics
  { f0: B.suatu, hour: day, cam: [around(B.suatu, body(pol.x + 0.6, -1.4), 0.35, 4.0, 0.3, 52), around(B.gila - 8, head(pol.x + 0.2, -1.6), 0.5, 2.2, 0, 44)],
    actors: [perf(NORTON_EMPEROR, { at: [pol.x + 0.2, -1.6], turn: 0.4, arms: [[0, ARMS.rest], [B.menangkapnya, ARMS.cower]], expr: [{ f: 0, expr: "proud" }, { f: B.menangkapnya, expr: "scared" }], lean: (f) => [0.15 * ramp(f, B.menangkapnya, B.menangkapnya + 10), 0] }),
    perf(POLICEMAN, { at: [pol.x - 0.6, -1.2], turn: 1.2, arms: [[0, ARMS.rest], [B.menangkapnya - 4, ARMS.offer]], expr: [{ f: 0, expr: "angry" }] })] },
  // 20 · "Warga marah": the crowd shakes their fists
  { f0: B.warga - 2, hour: day, cam: [around(B.warga - 2, [pol.x + 1, Y + 1.6, 0.8], 0.0, 4.4, -0.9, 60)],
    actors: crowd(pol.x + 1, 0.6, [{ f: 0, expr: "angry" }], [[0, ARMS.fists]], [pol.x, -4], 5, 1.1) },
  // 21 · "Kepala polisi membebaskannya": the chief opens the door, sheepish; Norton steps out proud
  { f0: B.kepala - 2, hour: day, cam: [around(B.kepala - 2, body(pol.x, -4.0, 0.22), 0.3, 3.4, 0.3, 50)],
    actors: [perf(CHIEF, { at: [pol.x - 0.8, -4.6], turn: 0.5, floor: BW, arms: [[0, ARMS.rest], [B.membebaskannya, ARMS.offer]], expr: [{ f: 0, expr: "scared" }, { f: B.membebaskannya, expr: "sad" }] }),
    perf(NORTON_EMPEROR, { at: [pol.x + 0.4, -4.2], turn: 0.2, floor: BW, arms: [[0, ARMS.hips]], expr: [{ f: 0, expr: "proud" }] })] },
  // 22 · "polisi memberi hormat saat dia lewat": he walks past two saluting policemen, nods smugly
  { f0: B.sejak - 6, hour: day, cam: [{ f: B.sejak - 6, pos: [-15, Y + 1.3, 4.2], target: [-16, Y + 1.2, 0.4], fov: 54 }, { f: B.hormat - 20, pos: [-11.5, Y + 1.3, 4.0], target: [-13, Y + 1.3, 0.4], fov: 50 }],
    actors: [perf(NORTON_EMPEROR, { at: [0, 0], turn: Math.PI / 2, walk: { f0: B.sejak - 6, origin: D2([-19, 0.8]), heading: Math.PI / 2, L: 1.0, width: 0.17, steps: 8, height: 1.21, drop: 0.12 }, arms: [[0, ARMS.rest]],
      expr: [{ f: 0, expr: "proud" }, { f: B.hormat, expr: "smug" }], head: (f) => ({ tilt: 0.12 * Math.sin(Math.PI * ramp(f, B.hormat, B.hormat + 14)) }) }),
    perf(POLICEMAN, { at: [-15.5, -1.0], turn: 0.9, arms: [[0, ARMS.rest], [B.hormat - 6, ARMS.salute]], expr: [{ f: 0, expr: "neutral" }, { f: B.hormat, expr: "proud" }] }),
    perf(POLICEMAN, { at: [-13.6, -1.2], turn: 0.6, weight: -1, arms: [[0, ARMS.rest], [B.hormat - 2, ARMS.salute]], expr: [{ f: 0, expr: "neutral" }, { f: B.hormat + 3, expr: "proud" }] })] },
  // 23 · "Tahun 1880, Norton jatuh di jalan dan meninggal": dusk; he walks, falls; then his hat in the mud (flash)
  { f0: B.tahun2, flash: true, hour: (f) => ({ a: "afternoon", b: "night", k: 0.45 + 0.25 * ramp(f, B.tahun2, B.meninggal) }),
    cam: [{ f: B.tahun2, pos: [-2.0, Y + 1.3, 4.6], target: [-4.4, Y + 1.0, 0.8], fov: 54 }, { f: B.jatuh - 6, pos: [0.6, Y + 1.0, 2.6], target: [-2.6, Y + 0.6, 0.8], fov: 52 }, { f: B.meninggal - 14, pos: [-2.0, Y + 0.6, 2.2], target: [-2.6, Y + 0.05, 1.2], fov: 42 }],
    actors: [perf(NORTON_EMPEROR, { at: [0, 0], turn: Math.PI / 2, walk: { f0: B.tahun2, origin: D2([-6.6, 0.8]), heading: Math.PI / 2, L: 0.75, width: 0.17, steps: 5, height: 1.21, drop: 0.12 },
      arms: [[0, ARMS.rest], [B.jatuh, ARMS.cower]], expr: [{ f: 0, expr: "neutral" }, { f: B.jatuh - 4, expr: "scared" }], noHat: true,
      hipsY: (f) => mix(1.3, 0.55, ramp(f, B.jatuh, B.jatuh + 10)), lean: (f) => [0.85 * ramp(f, B.jatuh, B.jatuh + 12), 0.1 * ramp(f, B.jatuh, B.jatuh + 12)] })],
    world: { hatOnGround: (f) => f < B.jatuh ? null : [-3.0 + 0.5 * ramp(f, B.jatuh, B.jatuh + 20), 0.0, 1.4] } },
  // 24 · "Puluhan ribu orang datang ke pemakamannya": dusk, the street full of people, the coffin; crane up
  { f0: B.puluhan - 2, hour: { a: "afternoon", b: "night", k: 0.7 }, cam: [{ f: B.puluhan - 2, pos: [-2, Y + 1.5, 4.2], target: [-2, Y + 1.0, 0], fov: 60 }, { f: B.pemakamannya - 10, pos: [-1.5, Y + 5.5, 7], target: [-2.5, Y + 0.6, -0.5], fov: 64 }],
    actors: [...crowd(-6, -1.6, [{ f: 0, expr: "sad" }], [[0, ARMS.rest]], [-2, 0.4], 6, 1.2), ...crowd(1.6, -1.4, [{ f: 0, expr: "sad" }], [[0, ARMS.rest]], [-2, 0.4], 6, 1.2),
      ...crowd(-2.6, 2.4, [{ f: 0, expr: "sad" }], [[0, ARMS.rest]], [-2, 0.4], 4, 1.3)], world: { coffin: true } },
  // 25 · "Dan jembatan… benar-benar dibangun": sunset, the bridge across the bay; the Emperor's ghost on his crate turns to us: smug (loops to f0)
  { f0: B.jembatan2 - 3, flash: true, hour: { a: "sunset" }, cam: [{ f: B.jembatan2 - 3, pos: [-10, Y + 3.5, 3.6], target: [50, 58, 380], fov: 52 }, { f: B.jembatan2 + 30, pos: [-14, Y + 6, 4], target: [60, 50, 380], fov: 56 }],
    actors: [], world: { bridge: 1 } },
  // 25b · the Emperor's ghost on his crate at the quay turns to us, smug, sword up: the same close-up as f0 (the loop)
  { f0: B.dibangun - 45, hour: { a: "sunset" }, cam: [{ f: B.dibangun - 45, pos: [CR[0] + 2.0, Y + 1.6, 6.2], target: [CR[0] + 2.0, Y + 1.8, 2.6], fov: 50 },
      { f: B.dibangun, pos: [CR[0] + 2.5, Y + 2.0, 3.0 + 2.6], target: [CR[0] + 2.0, Y + 2.05, 3.0], fov: 42 }],
    actors: [perf(NORTON_EMPEROR, { at: [CR[0] + 2.0, 3.0], turn: (f) => mix(0.6, 0.15, ramp(f, B.dibangun - 20, B.dibangun - 6)), floor: CRATE_H, arms: [[0, ARMS.point], [B.dibangun - 10, ARMS.swordUp]],
      expr: [{ f: 0, expr: "proud" }, { f: B.dibangun - 12, expr: "smug" }] }, () => ({ what: "sword", hand: "R", dir: [0.1, 1, 0.15] }))],
    world: { bridge: 1, crateAt: [CR[0] + 2.0, 3.0] } as Shot["world"] & { crateAt: [number, number] } },
];

/** the shot at frame f and the frames since its cut */
export const shotAt = (f: number): { s: Shot; i: number } => { let i = 0; while (i + 1 < SHOTS.length && f >= SHOTS[i + 1].f0) i++; return { s: SHOTS[i], i }; };

// ---------- the camera (kit/camera): each shot is a take of stations. Cut in, rest with a slow creep, FLY (S-curve) and land on the beat.
// A one-key shot gets a short push in (it lands closer on what the voice names); keys round the same subject fly in an orbit.
// Long flights (≥ 3 s, `travel`) carry the set-up and the big acting stretches. Shakes are short decaying kicks on the hits.
const SHAKES = [{ f: B.kaisar, px: 10 }, { f: B.anjlok, px: 12 }, { f: B.serius, px: 6 }, { f: B.pedang, px: 8 }, { f: B.frisco + 2, px: 8 }, { f: B.menangkapnya, px: 8 }, { f: B.jatuh, px: 10 }];
const CREEP = 0.05;   // the rest is never frozen: a creep in just above what the eye reads as still
const near = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1.2;
// ONE TAKE: the camera leaves a shot's last station HS[i] f before the switch and lands on the next shot's first HS[i] f after;
// a longer way between the two places gets a longer whip (8-24 f each side), so no frame jumps
const HS = SHOTS.map((s, i) => { const a = SHOTS[i - 1]?.cam.at(-1)?.pos ?? s.cam[0].pos, b = s.cam[0].pos;
  return Math.round(Math.min(24, Math.max(8, 0.8 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])))); });
const STATIONS: Station[][] = SHOTS.map((s, i) => {
  const nx = SHOTS[i + 1], end = (nx?.f0 ?? FRAMES) - (nx && !nx.flash ? HS[i + 1] : 4), K = s.cam;   // a flash is a hidden cut under the white
  const st: Station[] = [{ ...K[0], f: s.f0 + (i && !s.flash ? HS[i] : 0), travel: 0, creep: K[0].creep ?? CREEP }];
  // landings: each key's flight starts on its beat and lands `travel` later; packed back from the next cut so every landing keeps
  // ≥ 15 f after the one before it (a late key starts its flight earlier instead of jumping)
  const lands = K.map((k) => k.f + (k.travel ?? 30));
  lands[K.length - 1] = Math.min(lands[K.length - 1], end);
  for (let k = K.length - 2; k >= 1; k--) lands[k] = Math.min(lands[k], lands[k + 1] - 15);
  for (let k = 1; k < K.length; k++) {
    const t = K[k].travel ?? 30, land = Math.max(lands[k], st[st.length - 1].f + 10);
    st.push({ ...K[k], f: land, travel: Math.min(t, land - st[st.length - 1].f), creep: K[k].creep ?? CREEP, orbit: K[k].orbit ?? near(K[k].target, K[k - 1].target) });
  }
  if (K.length === 1) {   // push in to land (one key): 25 % closer over most of the shot, landing just before the next cut
    const land = end, k0 = K[0];
    st.push({ ...k0, f: land, travel: Math.max(8, land - s.f0 - 8), pos: mix3(k0.pos, k0.target, 0.42), fov: k0.fov * 0.9, creep: CREEP });
  }
  return st;
});
// the take runs unbroken from flash to flash (the time jumps): one path per stretch, a hidden cut under each white flash
export const FLASH_CUTS = SHOTS.filter((s) => s.flash).map((s) => s.f0);
const TAKES = [0, ...FLASH_CUTS].map((f0, k, a) => STATIONS.filter((_, i) => SHOTS[i].f0 >= f0 && SHOTS[i].f0 < (a[k + 1] ?? Infinity)).flat());
export const camAt = (f: number): { pos: V3; target: V3; fov: number; roll: number } =>
  kick(pathAt(TAKES[FLASH_CUTS.filter((c) => f >= c).length], f), f, SHAKES);
/** world → characters' group (D, around the street) */
export const toD = (p: V3): V3 => [m2D(p[0]), m2D(p[1] - Y), m2D(p[2])];
export { THREE };
