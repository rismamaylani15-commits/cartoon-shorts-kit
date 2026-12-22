// Toraja · THE SHOTS AND THE SCENES, timed on the voice (the word clock), not on the storyboard's seconds.
// SHOTS: one entry per storyboard row: when it starts (a camera whip, or a white flash for a jump in time or place), the light, the
// camera keys and what the world shows. SCENES: who is on screen. A scene's cast stays the whole scene and moves by walking from
// mark to mark: nobody pops in or out. Scenes change only where the camera has left both casts (checks.ts tests it) or under a flash.
// Everything is a pure function of the frame (30 fps frames). Positions: world metres (x, z); characters in D (÷ D_SCALE).
import { local, type Pose3, type V3 } from "../../kit/character/skeleton";
import { breathing, mix, mix3, ramp, stepWalk, STEP_F, type StepPlan } from "../../kit/character/motion";
import { type ExprKey } from "../../kit/character/expressions";
import { faceRigAt, fromClassic, type FaceActing } from "../../kit/face/acting";
import { NEUTRAL_RIG } from "../../kit/face/rig";
import { bouncyHead } from "../../kit/headball/headball";
import { pathAt, kick, type Station } from "../../kit/camera/moves";
import { wobble } from "../../kit/noise";
import { stance, D2, type Stance } from "./acting";
import { KAMU, NENEK, AYAH, IBU, CUCU, LELUHUR_OLD, LELUHUR_SHIRT, LELUHUR_HAT, PONG, PONG_BARE, STRANGER, STRANGER_WRAPPED, type CastMember } from "./cast";
import { at, FRAMES, RITE, COFFINS, GRAVE, BALCONY, CLIFF, m2D, D_SCALE, type Word } from "./layout";
import type { HourMix } from "./world";

// ---------- arms: keyed poses of the two hands (right, up, front, in the character's frame, D), gliding between keys ----------
type Arms = { R: V3; L: V3 };
export const ARMS = {
  rest: { R: [0.5, 0.3, 0.12], L: [-0.5, 0.3, 0.12] },
  shirt: { R: [0.26, 0.72, 0.55], L: [-0.26, 0.72, 0.55] },     // a folded shirt held in front of the chest
  hips: { R: [0.46, 0.62, -0.08], L: [-0.46, 0.62, -0.08] },
  lift: { R: [0.3, 0.5, 0.85], L: [-0.3, 0.5, 0.85] },          // both hands forward and low: the coffin lid
  liftUp: { R: [0.3, 1.15, 0.9], L: [-0.3, 1.15, 0.9] },
  dress: { R: [0.3, 1.0, 0.75], L: [-0.3, 1.0, 0.75] },         // both hands out at chest height: putting a shirt on someone
  phone: { R: [0.15, 1.45, 0.75], L: [-0.5, 0.3, 0.12] },       // a phone held up at eye height
  spear: { R: [0.45, 0.75, 0.2], L: [-0.5, 0.3, 0.12] },        // the spear upright in the right hand
  down: { R: [0.3, 0.05, 0.75], L: [-0.3, 0.05, 0.75] },        // reaching down to the ground (wrapping, burying)
  fists: { R: [0.42, 2.0, 0.2], L: [-0.42, 2.0, 0.2] },
} satisfies Record<string, Arms>;
const armsAt = (f: number, keys: [number, Arms][]): Arms => {
  let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
  // ease-out-back: the arm lands a little past its key and settles (follow-through), 10 f
  const [f1, b] = keys[i], a = keys[Math.max(0, i - 1)][1], s = Math.min(1, Math.max(0, (f - f1) / 10)) - 1, u = i === 0 ? 1 : 1 + 2.2 * s ** 3 + 1.2 * s * s;
  return { R: mix3(a.R, b.R, u), L: mix3(a.L, b.L, u) };
};
/** 0..1 bump starting on each word (rise 4 f, fall 10 f); longer words hit harder */
export function beat(f: number, words?: Word[]): number {
  let b = 0;
  for (const w of words ?? []) { const t = f - w.f0; if (t >= 0 && t < 14) b = Math.max(b, (t < 4 ? t / 4 : 1 - (t - 4) / 10) * (w.t.length > 5 ? 1 : 0.55)); }
  return b;
}

// ---------- marks: where a character stands, from which frame; between two marks it WALKS (planted feet), never slides or jumps ----------
/** [frame the walk starts, place (m), turn at rest there]; the first mark is where it stands from the scene's start */
export type Mark = [f: number, at: [number, number], turn: number];
const faceTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const STEP_M = 0.5;   // one step (m)
/** the walk between mark k−1 and mark k: a plan, or null when the two are the same place */
const walkOf = (marks: Mark[], k: number): StepPlan | null => {
  const a = marks[k - 1][1], b = marks[k][1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 0.05) return null;
  const steps = Math.max(2, Math.round(d / STEP_M));
  return { f0: marks[k][0], origin: D2(a), heading: faceTo(a, b), L: m2D(d / steps), width: 0.17, steps, height: 1.21, drop: 0.12 };
};
export const walkFrames = (p: StepPlan) => Math.ceil((p.steps + 1) * STEP_F);
/** where a character is at frame f on its marks: walking (a plan) or standing (place, turn) */
const onMarks = (marks: Mark[], f: number): { walk: StepPlan | null; at: [number, number]; turn: number } => {
  let k = 0; while (k + 1 < marks.length && f >= marks[k + 1][0]) k++;
  const w = k > 0 ? walkOf(marks, k) : null;
  if (w && f < w.f0 + walkFrames(w)) return { walk: w, at: marks[k][1], turn: w.heading };
  // after a walk the turn eases from the heading to the mark's own turn (8 f)
  const t0 = w ? w.heading : marks[k][2], u = w ? ramp(f, w.f0 + walkFrames(w), w.f0 + walkFrames(w) + 8) : 1;
  let dt = marks[k][2] - t0; while (dt > Math.PI) dt -= 2 * Math.PI; while (dt < -Math.PI) dt += 2 * Math.PI;
  return { walk: null, at: marks[k][1], turn: t0 + dt * u };
};

// ---------- performances ----------
type Perf = { marks: Mark[]; weight?: 1 | -1; arms: [number, Arms][]; expr: ExprKey[]; talk?: Word[]; lean?: (f: number) => [number, number]; head?: (f: number) => Pose3["head"];
  /** hands at absolute points (world metres), when they hold something shared (a hand, the ancestor's body) */ handRAt?: (f: number) => V3 | null; handLAt?: (f: number) => V3 | null };
let phase = 0, actorSeed = 0;
export type Held = { what: "shirt" | "brush" | "phone" | "spear" | "sheaf"; hand: "R" | "L" };
/** a lying body: the character's feet at `pos` (D), its body along `yaw`, laid down by k (1 = flat, face up; 0 = standing) */
export type Lying = { pos: V3; yaw: number; k: number };
export type Actor = { id: string; m: CastMember; /** the costume can change during the scene (new clothes) */ mAt?: (f: number) => CastMember; pose: (f: number) => Pose3;
  hold?: (f: number) => Held | null; lie?: (f: number) => Lying | null; glasses?: (f: number) => boolean };
const toG = (p: V3): V3 => [m2D(p[0]), m2D(p[1]), m2D(p[2])];
/** the character's size scales it from the feet: a point it must reach in the world is moved so the scaled hand lands on it */
const forSize = (m: CastMember, hips: V3, p: V3): V3 => { const k = m.style.size ?? 1; return [hips[0] + (p[0] - hips[0]) / k, p[1] / k, hips[2] + (p[2] - hips[2]) / k]; };
const perf = (m: CastMember, o: Perf, hold?: Actor["hold"], mAt?: Actor["mAt"]): Actor => {
  const acting: FaceActing = { seed: ++actorSeed, expr: fromClassic(o.expr), words: o.talk, headYaw: o.head ? (g) => o.head!(g)?.turn ?? 0 : undefined };
  const fn = (f: number): Pose3 => {
    const arms = armsAt(f, o.arms), face = { ...m.face, rig: faceRigAt(f, acting) }, here = onMarks(o.marks, f);
    if (here.walk) {   // walking: planted feet, hips drop on each step, arms swing against the legs (unless keyed away from rest)
      const w = stepWalk(here.walk, f), sw = 0.28 * w.forwardR, g = here.walk.heading;
      const handR = arms.R === ARMS.rest.R ? local(w.hips, g, 0.5, 0.3, 0.12 - sw) : local(w.hips, g, ...arms.R), handL = arms.L === ARMS.rest.L ? local(w.hips, g, -0.5, 0.3, 0.12 + sw) : local(w.hips, g, ...arms.L);
      return { hips: w.hips, turn: g, lean: [0.06 * Math.sin(g) * w.env, 0.06 * Math.cos(g) * w.env], footR: w.footR, footL: w.footL, handR, handL, head: o.head?.(f), face };
    }
    const s: Stance = { at: D2(here.at), turn: here.turn, weight: o.weight, handR: arms.R, handL: arms.L, face, lean: o.lean?.(f), head: o.head?.(f) };
    const p = stance(s), hr = o.handRAt?.(f), hl = o.handLAt?.(f);
    if (hr) p.handR = forSize(m, p.hips, toG(hr)); if (hl) p.handL = forSize(m, p.hips, toG(hl));
    return p;
  };
  // a living idle: a slow noise wander of the head and the upper body, a weight shift over planted feet, a beat on every spoken word
  const id = (phase += 23), wh = wobble(id, 0.012), wl = wobble(id + 5, 0.008), ws = wobble(id + 9, 0.006), live = (f: number): Pose3 => { const p = fn(f), l = p.lean ?? [0, 0];
    const walking = !!onMarks(o.marks, f).walk, b = beat(f, o.talk), g = p.turn, fx = Math.sin(g), fz = Math.cos(g), sh = walking ? 0 : 0.05 * ws(f), hand = (v: V3, k: number): V3 => [v[0] + 0.06 * k * b * fx, v[1] + 0.13 * k * b, v[2] + 0.06 * k * b * fz];
    return { ...p, hips: [p.hips[0] + sh * fz, p.hips[1], p.hips[2] - sh * fx], handR: o.handRAt?.(f) ? p.handR : hand(p.handR, 1), handL: o.handLAt?.(f) ? p.handL : hand(p.handL, 0.35),
      lean: [l[0] + 0.018 * wl(f) + 0.05 * b * fx, l[1] + 0.012 * wl(f + 400) + 0.05 * b * fz], head: { ...p.head, tilt: (p.head?.tilt ?? 0) + 0.035 * wh(f), turn: p.head?.turn !== undefined ? p.head.turn + 0.04 * wh(f + 900) : undefined } }; };
  return { id: m.id, m, mAt, pose: bouncyHead(breathing(live, id % 78), FRAMES, o.talk), hold };
};
/** the rigged face with both lids shut (the lid line of kit/face), nothing else moving */
const CLOSED = { ...NEUTRAL_RIG, eyeL_upper: 1, eyeR_upper: 1 };
/** a still body (the ancestor, the stranger): stiff, arms at the sides, eyes closed; no breathing, no bounce. It stands at the origin of its
 *  own parent (Actor.lie places, turns and lays it down). cigarFrom: a cigarette in the mouth from that frame */
const still = (id: string, m: CastMember | ((f: number) => CastMember), lie: (f: number) => Lying, o: { cigarFrom?: number; glassesFrom?: number } = {}): Actor => {
  const mAt = typeof m === "function" ? m : () => m;
  return { id, m: mAt(0), mAt, lie, glasses: o.glassesFrom === undefined ? undefined : (f) => f >= o.glassesFrom!,
    pose: (f) => { const p = stance({ at: [0, 0], turn: 0, weight: 1, open: -0.12, handR: [0.42, 0.18, 0.02], handL: [-0.42, 0.18, 0.02], face: { ...mAt(f).face, rig: CLOSED } });
      if (o.cigarFrom !== undefined && f >= o.cigarFrom) p.face = { ...p.face, cigar: { t: f, kind: "cigarette", side: 1, smoke: 0.6, ember: 0.8 } };
      return p; } };
};

// ---------- the beats (frames from the word clock) ----------
const B = {
  lalu2: at("lalu", 2), kamu: at("kamu"), bajunya: at("bajunya"), tana: at("tana"), panen: at("panen"), pegunungan: at("pegunungan"), keluarga: at("keluarga-keluarga"),
  tebing: at("tebing"), mereka: at("mereka"), membuka: at("membuka"), leluhur: at("leluhur"), jenazah: at("jenazah"), kaku: at("kaku"), pelan: at("pelan-pelan"),
  kuas: at("kuas"), bajunya2: at("bajunya", 2), diganti: at("diganti"), baju: at("baju", 1), anak: at("anak"), kacamata: at("kacamata"), topi: at("topi"), rokok: at("rokok"), lalu3: at("lalu", 3),
  berfoto: at("berfoto"), ritual: at("ritual"), manene: at("ma'nene"), konon: at("konon"), pong: at("pong"), hutan: at("hutan"), menemukan: at("menemukan"),
  jenazah2: at("jenazah", 2), dia2: at("dia", 2), bajunya3: at("bajunya", 3), menguburkannya: at("menguburkannya"), sejak: at("sejak"), hidupnya: at("hidupnya"),
  beruntung: at("beruntung"), bagi: at("bagi"), kematian: at("kematian"), leluhur2: at("leluhur", 2), jadi: at("jadi"), pulang: at("pulang"), menyambut: at("menyambut"), terbaik: at("terbaik"),
};
export const BEATS = B;
/** the photograph: the white flash and the frozen frame (a still photo) */
export const PHOTO = { f: B.berfoto + 4, hold: 30 };
/** the time the film plays at frame f: stands still while the photo is frozen */
export const filmTime = (f: number) => (f >= PHOTO.f && f < PHOTO.f + PHOTO.hold ? PHOTO.f : f);

// ---------- places ----------
const YARD: [number, number] = [0, 3];
const R: [number, number] = [RITE.x, RITE.z];                    // the rite ground at the cliff foot
const C0: [number, number] = [COFFINS[0][0], COFFINS[0][1]];     // the coffin they open (its long axis runs along z)
const ANC: [number, number] = [R[0] + 0.2, R[1] + 1.6];          // where the ancestor stands once lifted out
const ANC_TURN = faceTo(ANC, [R[0] + 6, R[1] + 2]);
/** a camera key: f = where its flight STARTS; travel = flight frames (default 30) */
export type CamKey = { f: number; pos: V3; target: V3; fov: number; roll?: number; travel?: number; orbit?: boolean; creep?: number };
const around = (f: number, s: V3, yaw: number, dist: number, up: number, fov: number, roll = 0): CamKey =>
  ({ f, pos: [s[0] + Math.sin(yaw) * dist, s[1] + up, s[2] + Math.cos(yaw) * dist], target: s, fov, roll });

export type World = { lid?: (f: number) => number; dust?: number; grave?: (f: number) => number; harvest?: (f: number) => number; buffalo?: number[]; pops?: number[] };
export type Shot = { f0: number; flash?: boolean; hour: HourMix; cam: CamKey[]; world?: World };
const day: HourMix = { a: "afternoon" }, mist: HourMix = { a: "mist" }, dusk: HourMix = { a: "sunset" };
const lidOpen = (f: number) => ramp(f, B.membuka, B.membuka + 26);

export const SHOTS: Shot[] = [
  // 1 · "Bayangkan kakekmu…": close on the hands holding a folded new shirt; the camera pulls back slowly
  { f0: 0, hour: day, cam: [{ f: 0, pos: [0.12, 0.95, YARD[1] + 0.95], target: [0, 0.92, YARD[1] + 0.3], fov: 38 }, { f: 12, travel: 80, pos: [0.4, 1.15, YARD[1] + 3.2], target: [0, 1.0, YARD[1]], fov: 44 }] },
  // 2 · "…hari ini, kamu mengganti bajunya": "kamu" looks into the lens with a warm smile, the camera eases in on the face
  { f0: B.lalu2, hour: day, cam: [{ f: B.lalu2, pos: [0.2, 1.3, YARD[1] + 2.3], target: [0, 1.22, YARD[1]], fov: 42 }] },
  // 3 · "Tana Toraja, Sulawesi Selatan…": up and away over the terraces and the mountains, then down onto the tongkonan row
  { f0: B.tana, hour: day, cam: [{ f: B.tana, pos: [14, 34, 70], target: [90, 14, 0], fov: 56 }, { f: B.tana + 6, travel: 70, pos: [70, 46, 40], target: [120, 22, -10], fov: 56 },
    { f: B.panen + 10, travel: 64, pos: [8, 8, 26], target: [0, 5, -14], fov: 54 }] },
  // 4 · "…keluarga-keluarga berjalan ke makam batu di tebing": the family walks the path west; the camera tracks, then tilts up to the tau-tau
  { f0: B.keluarga - 8, hour: day, cam: [{ f: B.keluarga - 8, pos: [-86, 1.4, 9.5], target: [-93, 0.9, 3.5], fov: 48 }, { f: B.keluarga + 22, travel: 34, pos: [-90, 1.6, 9], target: [-97, 1.0, 3.0], fov: 48 },
    { f: B.tebing - 14, travel: 26, pos: [-91, 3.0, 9], target: [CLIFF.x + 2, BALCONY.y + 1.6, BALCONY.z], fov: 40 }] },
  // 5 · "Mereka membuka peti leluhur…": two of them lift the carved lid; thin dust rises; the camera drops to the coffin's rim and looks up at their calm faces
  { f0: B.mereka, hour: day, cam: [around(B.mereka, [C0[0], 0.7, C0[1]], 0.9, 3.4, 0.9, 50), { f: B.leluhur - 8, travel: 22, pos: [C0[0] - 0.9, 0.75, C0[1] + 0.1], target: [C0[0] + 0.9, 1.25, C0[1] + 0.05], fov: 60 }],
    world: { lid: lidOpen, dust: B.membuka + 6 } },
  // 5b · "Jenazah di dalamnya masih utuh, kering, dan kaku": over the open coffin, the ancestor lying calm, eyes closed
  { f0: B.jenazah - 6, hour: day, cam: [{ f: B.jenazah - 6, pos: [C0[0] + 0.1, 2.1, C0[1] + 2.0], target: [C0[0], 0.35, C0[1] - 0.2], fov: 44 }], world: { lid: () => 1 } },   // from the foot end: the face reads upright
  // 6 · "Pelan-pelan, mereka membersihkannya dengan kuas": the ancestor stands propped up; grandmother brushes him gently
  { f0: B.pelan, hour: day, cam: [{ f: B.pelan, pos: [ANC[0] + 3.2, 1.25, ANC[1] + 1.4], target: [ANC[0] + 0.3, 1.0, ANC[1]], fov: 46 }], world: { lid: () => 1 } },
  // 7 · "Bajunya yang lama diganti… kacamata, topi, bahkan sebatang rokok": a quick montage of three framings; each new thing pops in
  { f0: B.bajunya2, hour: day, cam: [{ f: B.bajunya2, pos: [ANC[0] + 2.4, 1.15, ANC[1] - 0.6], target: [ANC[0], 0.95, ANC[1]], fov: 44 }, { f: B.baju - 6, travel: 14, pos: [ANC[0] + 2.2, 1.2, ANC[1] + 1.2], target: [ANC[0], 0.95, ANC[1]], fov: 42 }],
    world: { lid: () => 1, pops: [B.baju] } },
  { f0: B.baju + 10, hour: day, cam: [{ f: B.baju + 10, pos: [ANC[0] + 2.2, 1.2, ANC[1] + 1.2], target: [ANC[0], 0.95, ANC[1]], fov: 42 }, { f: B.kacamata - 6, travel: 12, pos: [ANC[0] + 1.5, 1.3, ANC[1] + 0.3], target: [ANC[0], 1.2, ANC[1]], fov: 38 }],
    world: { lid: () => 1, pops: [B.kacamata] } },
  { f0: B.topi - 4, hour: day, cam: [{ f: B.topi - 4, pos: [ANC[0] + 1.6, 1.35, ANC[1] - 0.2], target: [ANC[0], 1.25, ANC[1]], fov: 38 }], world: { lid: () => 1, pops: [B.topi, B.rokok] } },
  // 8 · "Lalu anak dan cucu berfoto bersama mereka. Ritual ini disebut Ma'nene.": the family poses with the ancestor; a phone flash, a frozen photo; the title
  { f0: B.lalu3, hour: day, cam: [{ f: B.lalu3, pos: [ANC[0] + 4.6, 1.3, ANC[1] + 0.6], target: [ANC[0] + 0.4, 1.0, ANC[1]], fov: 46 }, { f: B.ritual - 4, travel: 30, pos: [ANC[0] + 7.2, 2.0, ANC[1] + 1.6], target: [ANC[0] + 0.3, 1.4, ANC[1]], fov: 48 }],
    world: { lid: () => 1 } },
  // 9 · "Konon… seorang pemburu bernama Pong Rumasek… menemukan jenazah yang terlantar": the misty old forest; the hunter walks in and stops
  { f0: B.konon, flash: true, hour: mist, cam: [{ f: B.konon, pos: [GRAVE[0] + 9, 1.6, GRAVE[1] + 8], target: [GRAVE[0] + 4.5, 1.1, GRAVE[1] + 3], fov: 50 },
    { f: B.pong - 10, travel: 50, pos: [GRAVE[0] + 6.5, 1.3, GRAVE[1] + 4.5], target: [GRAVE[0] + 2.5, 1.0, GRAVE[1] + 1.5], fov: 48 }, { f: B.menemukan, travel: 26, pos: [GRAVE[0] + 4.5, 1.8, GRAVE[1] + 2.6], target: [GRAVE[0], 0.3, GRAVE[1]], fov: 50 }] },
  // 10 · "Dia membungkusnya dengan bajunya sendiri dan menguburkannya dengan layak": shirtless now, he wraps the body; then a grave mound in a shaft of light
  { f0: B.dia2, hour: mist, cam: [{ f: B.dia2, pos: [GRAVE[0] + 3.2, 1.0, GRAVE[1] + 2.0], target: [GRAVE[0] + 0.4, 0.45, GRAVE[1]], fov: 48 },
    { f: B.menguburkannya - 6, travel: 40, pos: [GRAVE[0] + 5.5, 2.6, GRAVE[1] + 4], target: [GRAVE[0] - 0.5, 1.0, GRAVE[1] - 1], fov: 52 }],
    world: { grave: (f) => ramp(f, B.menguburkannya, B.menguburkannya + 24) } },
  // 11 · "Sejak hari itu, hidupnya selalu beruntung": back in the village yard (the same time): a heap of rice sheaves grows, buffalo walk in, a big laugh
  { f0: B.sejak, flash: true, hour: day, cam: [around(B.sejak, [YARD[0], 1.0, YARD[1]], 0.6, 6.5, 1.0, 50), around(B.hidupnya, [YARD[0] - 0.8, 0.9, YARD[1] + 0.8], -0.4, 7.5, 1.6, 54)],
    world: { harvest: (f) => ramp(f, B.sejak + 6, B.hidupnya + 10), buffalo: [B.sejak + 10, B.hidupnya - 4, B.hidupnya + 10] } },
  // 12 · "Bagi orang Toraja, kematian bukan perpisahan…": the cliff at dusk; the child holds grandmother's hand, both look at the ancestor in his new clothes
  { f0: B.bagi, flash: true, hour: dusk, cam: [{ f: B.bagi, pos: [ANC[0] + 1.6, 1.0, ANC[1] + 5.4], target: [ANC[0] + 1.3, 1.0, ANC[1] + 0.6], fov: 50 },
    { f: B.kematian, travel: 70, pos: [ANC[0] + 4.4, 1.4, ANC[1] + 3.6], target: [ANC[0] + 1.1, 1.05, ANC[1] + 0.5], fov: 46 }], world: { lid: () => 1 } },
  // 13 · "Jadi setiap beberapa tahun, mereka pulang…": the camera rises slowly into the dusk sky over the cliff and the houses
  { f0: B.jadi, hour: dusk, cam: [{ f: B.jadi, pos: [ANC[0] + 2.4, 1.8, ANC[1] + 7.5], target: [ANC[0] + 1.2, 1.2, ANC[1] + 0.6], fov: 50 }, { f: B.pulang - 20, travel: 190, pos: [-70, 34, 46], target: [-108, 22, -4], fov: 58 }],
    world: { lid: () => 1 } },
];

/** the shot at frame f */
export const shotAt = (f: number): { s: Shot; i: number } => { let i = 0; while (i + 1 < SHOTS.length && f >= SHOTS[i + 1].f0) i++; return { s: SHOTS[i], i }; };

// ---------------------------------------------------------------- THE SCENES (the casts) ----------------------------------------------------------------
// the ancestor: lying in the coffin (feet at the foot end, head along −z), lifted upright onto his feet at ANC between "kaku" and "pelan-pelan"
const FOOT: [number, number] = [C0[0], C0[1] + 0.9];
const rise = (f: number) => ramp(f, B.kaku + 6, B.pelan - 2);
const ancestorLie = (f: number): Lying => { const u = rise(f); return { pos: toG([mix(FOOT[0], ANC[0], u), 0.34 * (1 - u), mix(FOOT[1], ANC[1], u)]), yaw: mix(0, ANC_TURN, u), k: 1 - u }; };
const ancestorCostume = (f: number) => (f < B.baju ? LELUHUR_OLD : f < B.topi ? LELUHUR_SHIRT : LELUHUR_HAT);
const ancestor = (cigar = true) => still("leluhur", ancestorCostume, ancestorLie, { glassesFrom: B.kacamata, cigarFrom: cigar ? B.rokok : undefined });
// a point on the ancestor's chest during the lift (world m), on his left (−1) or right (+1)
const bodyPoint = (f: number, side: number): V3 => { const L = ancestorLie(f), up = 1 - L.k, yaw = L.yaw, h = 0.62;
  return [L.pos[0] * D_SCALE + Math.cos(yaw) * 0.18 * side - Math.sin(yaw) * h * L.k, 0.34 * L.k + 0.35 + h * up * 0.9, L.pos[2] * D_SCALE - Math.sin(yaw) * 0.18 * side - Math.cos(yaw) * h * L.k]; };
const lifting = (side: number) => (f: number): V3 | null => (f >= B.kaku && f < B.pelan + 4 ? bodyPoint(f, side) : null);

const at2 = (dx: number, dz: number, base: [number, number] = ANC): [number, number] => [base[0] + dx, base[1] + dz];
/** the family in a line on the last stretch of the path (k = 0 at the front), walking west towards the coffins from the scene's start */
const ON_PATH = (k: number): [number, number] => [-95.2 + 1.3 * k, 2.6 + (k % 2 ? 0.5 : -0.3)];
const WALK_IN = B.keluarga - 6;
// the photo spots round the ancestor (all facing the camera side, +x)
const SPOT = { nenek: at2(0.2, -0.85), ayah: at2(0.1, 0.85), ibu: at2(-0.4, 1.65), cucu: at2(0.85, -0.25), kamu: at2(2.4, 0.3) };

// the forest: the stranger lies along the mound (its long axis turned 0.4 rad), feet at its east end; the hunter beside him
const STRANGER_YAW = -Math.PI / 2 + 0.4, headDir: [number, number] = [-Math.sin(STRANGER_YAW), -Math.cos(STRANGER_YAW)];
const strangerFeet: [number, number] = [GRAVE[0] - 0.8 * headDir[0], GRAVE[1] - 0.8 * headDir[1]];
const sink = (f: number) => ramp(f, B.menguburkannya + 2, B.menguburkannya + 22);
const strangerLie = (f: number): Lying => ({ pos: toG([strangerFeet[0], 0.12 - 0.5 * sink(f), strangerFeet[1]]), yaw: STRANGER_YAW, k: 1 });
const PONG_AT: [number, number] = [GRAVE[0] + 1.3, GRAVE[1] + 1.1];

export type Scene = { from: number; name: string; actors: Actor[] };
export const SCENES: Scene[] = [
  // the yard (rows 1-3): "kamu" with the new shirt; the family around the yard
  { from: 0, name: "yard", actors: [
    perf(KAMU, { marks: [[0, YARD, 0], [B.panen + 6, [-12, 2.6], -Math.PI / 2]], arms: [[0, ARMS.shirt]], expr: [{ f: 0, expr: "neutral" }, { f: B.kamu, expr: "happy" }] }, () => ({ what: "shirt", hand: "R" })),
    perf(IBU, { marks: [[0, [-3, -1], 0.3], [B.panen, [-14, 0.4], -Math.PI / 2]], arms: [[0, ARMS.rest]], expr: [{ f: 0, expr: "happy" }] }),
    perf(AYAH, { marks: [[0, [-6, 4], 0.4], [B.panen - 6, [-16, 3.6], -Math.PI / 2]], arms: [[0, ARMS.rest]], expr: [{ f: 0, expr: "neutral" }] }),
    perf(NENEK, { marks: [[0, [3.6, -1.4], -0.3], [B.panen + 2, [-8, -0.2], -Math.PI / 2]], arms: [[0, ARMS.rest]], expr: [{ f: 0, expr: "happy" }] }),
    perf(CUCU, { marks: [[0, [4.5, -0.5], -0.4], [B.panen + 4, [-7, 1.6], -Math.PI / 2]], arms: [[0, ARMS.rest]], expr: [{ f: 0, expr: "happy" }] })] },
  // the cliff foot (rows 4-8): they come up the last stretch of the path, walk to the coffins, open one, and stay for the whole rite
  { from: B.keluarga - 8, name: "rite", actors: [
    ancestor(),
    perf(AYAH, { marks: [[0, ON_PATH(0), -1.7], [WALK_IN, [C0[0] + 0.85, C0[1] - 0.55], -Math.PI / 2], [B.pelan + 6, at2(1.9, -1.4), faceTo(at2(1.9, -1.4), ANC)], [B.lalu3 - 6, SPOT.ayah, 1.6]],
      arms: [[0, ARMS.rest], [B.membuka - 8, ARMS.lift], [B.membuka + 8, ARMS.liftUp], [B.membuka + 34, ARMS.rest], [B.berfoto - 6, ARMS.hips]], expr: [{ f: 0, expr: "neutral" }, { f: B.lalu3, expr: "happy" }],
      handRAt: lifting(-1) }),
    perf(KAMU, { marks: [[0, ON_PATH(1), -1.7], [WALK_IN + 4, [C0[0] + 0.85, C0[1] + 0.6], -Math.PI / 2], [B.pelan + 10, at2(2.2, 2.0), faceTo(at2(2.2, 2.0), ANC)], [B.lalu3 - 2, SPOT.kamu, faceTo(SPOT.kamu, ANC)]], weight: -1,
      arms: [[0, ARMS.rest], [B.membuka - 6, ARMS.lift], [B.membuka + 10, ARMS.liftUp], [B.membuka + 36, ARMS.rest], [B.anak, ARMS.phone]], expr: [{ f: 0, expr: "neutral" }, { f: B.jenazah, expr: "sad" }, { f: B.bajunya2, expr: "happy" }],
      handLAt: lifting(1) }, (f) => (f >= B.anak ? { what: "phone", hand: "R" } : null)),
    perf(NENEK, { marks: [[0, ON_PATH(2), -1.7], [WALK_IN + 8, [C0[0] + 1.6, C0[1] + 1.6], faceTo([C0[0] + 1.6, C0[1] + 1.6], C0)], [B.kaku - 10, at2(0.75, 0.55), faceTo(at2(0.75, 0.55), ANC)], [B.lalu3, SPOT.nenek, 1.4]],
      arms: [[0, ARMS.rest], [B.pelan + 10, ARMS.dress], [B.bajunya2 - 6, ARMS.rest]], expr: [{ f: 0, expr: "sad" }, { f: B.pelan, expr: "happy" }],
      handRAt: (f) => (f >= B.pelan + 14 && f < B.bajunya2 - 6 ? [ANC[0] + 0.24, 0.72 + 0.18 * Math.sin((f - B.pelan) * 0.32), ANC[1] + 0.2] : null) },
      (f) => (f >= B.pelan + 10 && f < B.bajunya2 - 6 ? { what: "brush", hand: "R" } : null)),
    perf(IBU, { marks: [[0, ON_PATH(3), -1.7], [WALK_IN + 12, [C0[0] + 2.6, C0[1] - 1.7], faceTo([C0[0] + 2.6, C0[1] - 1.7], C0)], [B.pelan + 30, at2(0.7, -0.5), faceTo(at2(0.7, -0.5), ANC)], [B.lalu3 + 4, SPOT.ibu, 1.6]],
      arms: [[0, ARMS.shirt], [B.diganti, ARMS.dress], [B.baju + 20, ARMS.rest]], expr: [{ f: 0, expr: "neutral" }, { f: B.pelan, expr: "happy" }, { f: B.rokok, expr: "laugh" }] },
      (f) => (f < B.diganti + 6 ? { what: "shirt", hand: "R" } : null)),   // she carries the new shirt all the way, and puts it on him
    perf(CUCU, { marks: [[0, ON_PATH(4), -1.7], [WALK_IN + 16, [C0[0] + 2.4, C0[1] + 2.6], faceTo([C0[0] + 2.4, C0[1] + 2.6], C0)], [B.lalu3 - 4, SPOT.cucu, 1.5]],
      arms: [[0, ARMS.rest], [B.berfoto - 8, ARMS.fists]], expr: [{ f: 0, expr: "thinking" }, { f: B.lalu3, expr: "laugh" }] })] },
  // the old forest (rows 9-10): the hunter and the forgotten body
  { from: B.konon, name: "forest", actors: [
    perf(PONG, { marks: [[0, [GRAVE[0] + 5.5, GRAVE[1] + 4.6], faceTo([GRAVE[0] + 5.5, GRAVE[1] + 4.6], GRAVE)], [B.konon + 20, PONG_AT, faceTo(PONG_AT, GRAVE)]],
      arms: [[0, ARMS.spear], [B.dia2 - 4, ARMS.fists], [B.bajunya3 + 2, ARMS.down], [B.menguburkannya + 26, ARMS.rest]],   // shirt off over the head, then down to the body and the earth
      handRAt: (f) => (f >= B.menguburkannya - 20 && f < B.menguburkannya + 18 ? [PONG_AT[0] - 0.55, 0.12 + 0.22 * Math.abs(Math.sin((f - B.menguburkannya) * 0.33)), PONG_AT[1] - 0.45] : null),
      lean: (f) => { const k = 0.32 * ramp(f, B.bajunya3, B.bajunya3 + 10) * (1 - ramp(f, B.menguburkannya + 20, B.menguburkannya + 40)); return [-0.6 * k, -0.8 * k]; },
      expr: [{ f: 0, expr: "neutral" }, { f: B.menemukan, expr: "surprised" }, { f: B.jenazah2 + 10, expr: "sad" }, { f: B.menguburkannya + 30, expr: "proud" }] },
      (f) => (f < B.dia2 ? { what: "spear", hand: "R" } : null), (f) => (f < B.dia2 + 6 ? PONG : PONG_BARE)),
    still("stranger", (f) => (f < B.bajunya3 + 10 ? STRANGER : STRANGER_WRAPPED), strangerLie)] },
  // the village yard in the old days (row 11): the hunter, lucky
  { from: B.sejak, name: "luck", actors: [
    perf(PONG, { marks: [[0, YARD, 0.2]], arms: [[0, ARMS.rest], [B.hidupnya, ARMS.hips], [B.beruntung, ARMS.fists]], expr: [{ f: 0, expr: "happy" }, { f: B.beruntung, expr: "laugh" }] })] },
  // the cliff at dusk (rows 12-13): the ancestor in his new clothes, the family around him
  { from: B.bagi, name: "dusk", actors: [
    { ...ancestor(false), lie: () => ({ pos: toG([ANC[0], 0, ANC[1]]), yaw: ANC_TURN, k: 0 }), mAt: () => LELUHUR_HAT, m: LELUHUR_HAT },
    perf(NENEK, { marks: [[0, at2(2.6, 0.55), faceTo(at2(2.6, 0.55), ANC)]], arms: [[0, ARMS.rest]], expr: [{ f: 0, expr: "happy" }, { f: B.kematian, expr: "proud" }], handLAt: () => [ANC[0] + 2.62, 0.42, ANC[1] + 1.0] }),
    perf(CUCU, { marks: [[0, at2(2.75, 1.35), faceTo(at2(2.75, 1.35), ANC)]], weight: -1, arms: [[0, ARMS.rest]], expr: [{ f: 0, expr: "thinking" }, { f: B.leluhur2, expr: "happy" }], handRAt: () => [ANC[0] + 2.62, 0.42, ANC[1] + 1.0] }),
    perf(AYAH, { marks: [[0, at2(3.6, -0.9), faceTo(at2(3.6, -0.9), ANC)]], arms: [[0, ARMS.rest]], expr: [{ f: 0, expr: "happy" }] }),
    perf(IBU, { marks: [[0, at2(3.9, 2.4), faceTo(at2(3.9, 2.4), ANC)]], arms: [[0, ARMS.rest]], expr: [{ f: 0, expr: "happy" }] })] },
];
export const sceneAt = (f: number): Scene => { let i = 0; while (i + 1 < SCENES.length && f >= SCENES[i + 1].from) i++; return SCENES[i]; };

// ---------- the camera (kit/camera): ONE TAKE through every shot's stations; the only cuts hide under the white flashes ----------
const SHAKES = [{ f: B.membuka + 8, px: 6 }, { f: B.berfoto + 4, px: 5 }, { f: B.beruntung, px: 6 }];
const CREEP = 0.05;
const near = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1.2;
const HS = SHOTS.map((s, i) => { const a = SHOTS[i - 1]?.cam.at(-1)?.pos ?? s.cam[0].pos, b = s.cam[0].pos;
  return Math.round(Math.min(24, Math.max(8, 0.8 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])))); });
const STATIONS: Station[][] = SHOTS.map((s, i) => {
  const nx = SHOTS[i + 1], end = (nx?.f0 ?? FRAMES) - (nx && !nx.flash ? HS[i + 1] : 4), K = s.cam;
  const st: Station[] = [{ ...K[0], f: s.f0 + (i && !s.flash ? HS[i] : 0), travel: 0, creep: K[0].creep ?? CREEP }];
  const lands = K.map((k) => k.f + (k.travel ?? 30));
  lands[K.length - 1] = Math.min(lands[K.length - 1], end);
  for (let k = K.length - 2; k >= 1; k--) lands[k] = Math.min(lands[k], lands[k + 1] - 15);
  for (let k = 1; k < K.length; k++) {
    const t = K[k].travel ?? 30, land = Math.max(lands[k], st[st.length - 1].f + 10);
    st.push({ ...K[k], f: land, travel: Math.min(t, land - st[st.length - 1].f), creep: K[k].creep ?? CREEP, orbit: K[k].orbit ?? near(K[k].target, K[k - 1].target) });
  }
  if (K.length === 1) { const land = end, k0 = K[0]; st.push({ ...k0, f: land, travel: Math.max(8, land - s.f0 - 8), pos: mix3(k0.pos, k0.target, 0.3), fov: k0.fov * 0.92, creep: CREEP }); }
  return st;
});
export const FLASH_CUTS = SHOTS.filter((s) => s.flash).map((s) => s.f0);
const TAKES = [0, ...FLASH_CUTS].map((f0, k, a) => STATIONS.filter((_, i) => SHOTS[i].f0 >= f0 && SHOTS[i].f0 < (a[k + 1] ?? Infinity)).flat());
export const camAt = (f: number): { pos: V3; target: V3; fov: number; roll: number } =>
  kick(pathAt(TAKES[FLASH_CUTS.filter((c) => f >= c).length], f), f, SHAKES);
export { mix };
