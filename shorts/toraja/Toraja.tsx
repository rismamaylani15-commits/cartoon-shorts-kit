// Toraja · THE VIDEO: 1080x1920. For now (stop 3) it shows the set from one of the stills in layout.ts SET_STILLS.
//   npx remotion still shorts/toraja/index.ts TorajaSet out/toraja_village.png --props='{"still":"village"}' --scale=0.5
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountWorld } from "./world";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { LINEUP } from "./acting";
import { SET_STILLS, FPS, WIDTH, HEIGHT, WORDS_F, COFFINS, RITE } from "./layout";
import { shotAt, sceneAt, camAt, filmTime, PHOTO, BEATS } from "./shots";
import { heldObject, glasses, sheafPile, pop, dust } from "./props";
import KEYWORDS from "./keywords.json";
import { createAnimal } from "procedural-animals";
import type { Hour } from "./lights";

/** the performance is written in 30 fps frames (FPS); a 60 fps composition plays it at half-frame steps */
export const useActingFrame = () => (useCurrentFrame() * FPS) / useVideoConfig().fps;
export type TorajaSetProps = { still: keyof typeof SET_STILLS; hour?: Hour; /** step 4 check: the cast line-up on the yard */ lineup?: boolean };

const SetInner: React.FC<Required<TorajaSetProps>> = ({ still, hour, lineup }) => {
  const F = useActingFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies, textures and trees"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  const s = SET_STILLS[still];
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.target); cam.fov = s.fov; cam.near = 0.05; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam, { a: hour });
  const camD = W.chars.worldToLocal(cam.position.clone()), qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [keyD.x, keyD.y, keyD.z], shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
  useLayoutEffect(() => {
    const gs = lineup ? LINEUP.map((c) => buildCharacter(c.pose, c.m.style, env)) : [];
    gs.forEach((g) => W.chars.add(g)); W.siteLight(W.chars, e); invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};

export const TorajaSet: React.FC<TorajaSetProps> = ({ still, hour = "afternoon", lineup = false }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 4000 }}>
      <SetInner still={still} hour={hour} lineup={lineup} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- THE FILM ----------------------------------------------------------------
const FilmInner: React.FC = () => {
  const F = filmTime(useActingFrame());   // the photo freezes the picture for a moment
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies, textures and trees"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  const { s } = shotAt(F), c = camAt(F), wd = s.world ?? {};
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.target); cam.rotateZ((c.roll * Math.PI) / 180); cam.fov = c.fov; cam.near = 0.05; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // the world as this shot wants it: the coffin lid, the grave mound
  { const k = wd.lid ? wd.lid(F) : 0, lid = W.coffins[0].lid; lid.position.set(0, 0.56 + 0.5 * Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * (1 - Math.max(0, k - 0.7) / 0.3 * 0.9), 0.95 * smooth(k));
    lid.rotation.x = 0.5 * smooth(k); }
  { const k = wd.grave ? wd.grave(F) : 0; W.forest.mound.visible = k > 0.01; W.forest.mound.scale.set(1, Math.max(0.01, k), 1); }
  const e = W.update(F, cam, s.hour);
  useLayoutEffect(() => {
    const qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert(), keyW = new THREE.Vector3(...e.character.key.dir);
    const made: { parent: THREE.Object3D; g: THREE.Group }[] = [];
    for (const a of sceneAt(F).actors) {
      const m = a.mAt?.(F) ?? a.m, p = a.pose(F), lie = a.lie?.(F);
      // a body that is laid down hangs from its own parent (feet at lie.pos, turned by lie.yaw, tipped back by lie.k: face up); the rest stand in the group
      const parent = new THREE.Group();
      if (lie) { parent.position.set(...lie.pos); parent.rotation.set(0, lie.yaw, 0); parent.rotateX((-Math.PI / 2) * lie.k); }
      W.chars.add(parent); parent.updateMatrixWorld(true);
      const camL = parent.worldToLocal(cam.position.clone()), keyL = keyW.clone().applyQuaternion(qInv).applyQuaternion(parent.quaternion.clone().invert());
      const env: Env = { cam: [camL.x, camL.y, camL.z], light: [keyL.x, keyL.y, keyL.z], shadow: e.character.shadow, shadowStrength: lie && lie.k > 0.5 ? 0 : e.character.shadowStrength, shadowLength: e.character.shadowLength };
      const g = buildCharacter(p, m.style, env), h = a.hold?.(F), toCam = (q: [number, number, number]) => new THREE.Vector3(...env.cam).sub(new THREE.Vector3(...q)).normalize();
      if (h) { const hand = h.hand === "R" ? p.handR : p.handL; g.add(heldObject(h, new THREE.Vector3(...hand), toCam(hand), p.turn)); }
      if (a.glasses?.(F)) { const jt = g.userData.joints as { head: THREE.Vector3; headAxis: THREE.Vector3 }; g.add(glasses(jt.head, toCam([jt.head.x, jt.head.y, jt.head.z]), jt.headAxis, 1.2)); }
      parent.add(g); made.push({ parent, g });
    }
    W.siteLight(W.chars, e);
    // props of the shot (metres): the harvest heap and the buffalo of the luck montage, the pops, the coffin dust
    const P = W.props; P.clear();
    if (wd.harvest) { const n = Math.round(4 + 20 * wd.harvest(F)), pile = sheafPile(n); pile.position.set(-2.3, 0, 4.6); P.add(pile); }
    for (const f0 of wd.pops ?? []) if (F >= f0 && F - f0 < 10) P.add(pop(new THREE.Vector3(ANC_POP[0], 1.15, ANC_POP[1]), F - f0, 0.8));
    if (wd.dust !== undefined && F >= wd.dust && F - wd.dust < 70) P.add(dust(new THREE.Vector3(COFFINS[0][0], 0.3, COFFINS[0][1]), F - wd.dust));
    invalidate();
    return () => { made.forEach(({ parent, g }) => { W.chars.remove(parent); disposeCharacter(g); }); P.clear(); };
  });
  return null;
};
/** the water buffalo of the luck montage: procedural-animals cows (baked kerbau-N.animal, tools/animals/bake.mjs). Every frame each
 *  animal is made afresh from its bake and walked from the scene's start with a fixed step (1/30 s) and a seeded Math.random, so a
 *  frame always looks the same whichever tab renders it. They walk in from far off screen to their places and stand there. */
const BUFFALO = [{ from: [-6.6, 2.8], to: [-3.4, 2.2] }, { from: [-1.4, 1.9], to: [1.9, 1.4] }, { from: [-7.8, 5.6], to: [-4.6, 4.9] }];   // ~3 m each: they arrive at their walking pace (≈ 1 m/s)
const bakes = Promise.all([1, 2, 3].map((n) => fetch(staticFile(`toraja/kerbau-${n}.animal`)).then((r) => r.arrayBuffer())));
const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const Buffalo: React.FC = () => {
  const F = filmTime(useActingFrame()), { s } = shotAt(F), starts = s.world?.buffalo ?? [], { scene, invalidate } = useThree();
  const key = starts.length ? Math.floor(F) : -1;
  // every frame with buffalo holds the render until they are built and walked to this frame
  const [first] = useState(() => delayRender("buffalo"));
  useEffect(() => {
    const handle = key >= 0 ? delayRender(`buffalo f${key}`) : null;
    let alive = true; const made: { object: THREE.Object3D; dispose: () => void }[] = [];
    (async () => {
      try {
        if (key >= 0) { const bufs = await bakes;
          for (let i = 0; i < starts.length; i++) { const b = BUFFALO[i], f0 = starts[i];
            const a = await createAnimal("cow", { baked: bufs[i].slice(0), position: new THREE.Vector3(b.from[0], 0, b.from[1]), heading: Math.atan2(b.to[0] - b.from[0], b.to[1] - b.from[1]) });
            const rnd = Math.random; Math.random = seeded(1000 + i);
            try { const n = Math.max(0, Math.round(F - f0)); if (n > 0) a.moveTo(new THREE.Vector3(b.to[0], 0, b.to[1]), { speed: a.gears.walk });
              for (let k = 0; k < Math.max(1, n); k++) a.update(1 / FPS); } finally { Math.random = rnd; }
            if (!alive) { a.dispose(); return; } scene.add(a.object); made.push(a); } }
      } catch (e) { console.error("buffalo", e); }
      invalidate(); if (handle !== null) continueRender(handle); continueRender(first);
    })();
    return () => { alive = false; made.forEach((a) => { scene.remove(a.object); a.dispose(); }); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
};
const smooth = (k: number) => { const t = Math.min(1, Math.max(0, k)); return t * t * (3 - 2 * t); };
const ANC_POP: [number, number] = [RITE.x + 0.45, RITE.z + 1.75];

/** captions: one or two words at a time, keywords in colour (yellow: the rite and the family, red: death), white elsewhere */
const KW = new Map<string, string>([...KEYWORDS.yellow.map((k) => [k, "#FFD23A"] as const), ...KEYWORDS.red.map((k) => [k, "#FF5A4A"] as const)]);
const kwColor = (t: string) => KW.get(t.toLowerCase().replace(/[^a-z'-]/g, "")) ?? "#ffffff";
type Chunk = { t: string; f0: number; f1: number };
const CHUNKS: Chunk[] = (() => { const out: Chunk[] = [];
  for (let i = 0; i < WORDS_F.length; i++) { const w = WORDS_F[i], n = WORDS_F[i + 1];
    if (n && w.t.replace(/[^A-Za-z]/g, "").length <= 3 && !/[,.!?;:"]$/.test(w.t) && kwColor(w.t) === "#ffffff") { out.push({ t: `${w.t} ${n.t}`, f0: w.f0, f1: n.f1 }); i++; } else out.push({ ...w }); }
  return out; })();
const Captions: React.FC = () => {
  const [handle] = useState(() => delayRender("caption font"));
  useEffect(() => { const font = new FontFace("Montserrat", `url(${staticFile("fonts/Montserrat.ttf")})`, { weight: "100 900" });
    font.load().then((f) => { document.fonts.add(f); continueRender(handle); }, () => { console.warn("public/fonts/Montserrat.ttf missing (npm run fetch-assets)"); continueRender(handle); }); }, [handle]);
  const F = useActingFrame(), c = CHUNKS.find((k, i) => F >= k.f0 && F < Math.min(k.f1 + 6, CHUNKS[i + 1]?.f0 ?? Infinity));
  if (!c) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 526, pointerEvents: "none" }}>
      <div style={{ fontFamily: '"Montserrat", Arial, sans-serif', fontWeight: 800, fontSize: 92, lineHeight: 1.1, textAlign: "center", WebkitTextStroke: "7px #141010", paintOrder: "stroke", textShadow: "0 6px 10px rgba(0,0,0,0.55)", letterSpacing: -1 }}>
        {c.t.split(" ").map((w, i) => <span key={i} style={{ color: kwColor(w) }}>{i ? " " : ""}{w}</span>)}
      </div>
    </AbsoluteFill>
  );
};
/** the white flashes: the jumps in time and place (4 frames), and the phone's photo flash */
const Flash: React.FC = () => { const F = useActingFrame(), { s } = shotAt(F), d = F - s.f0, p = F - PHOTO.f;
  const k = Math.max(s.flash && d >= 0 && d < 4 ? [1, 0.75, 0.4, 0.15][Math.floor(d)] : 0, p >= 0 && p < 5 ? [1, 0.9, 0.6, 0.3, 0.1][Math.floor(p)] : 0);
  return k ? <AbsoluteFill style={{ backgroundColor: "#fffdf4", opacity: k }} /> : null; };
/** the frozen photo: a white print border while the picture stands still */
const PhotoFrame: React.FC = () => { const F = useActingFrame(), p = F - PHOTO.f; if (p < 0 || p >= PHOTO.hold) return null;
  return <AbsoluteFill style={{ border: "38px solid #fbf8f0", boxShadow: "inset 0 0 0 4px rgba(0,0,0,0.25)", transform: `rotate(${-1.2 * Math.min(1, p / 4)}deg) scale(${1 - 0.04 * Math.min(1, p / 4)})` }} />; };
/** the title the storyboard asks for, big over the frozen family: MA'NENE */
const Title: React.FC = () => { const F = useActingFrame(), t = F - BEATS.manene; if (t < -2 || F >= BEATS.konon) return null; const k = Math.min(1, (t + 2) / 6);
  return (<AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 300, pointerEvents: "none" }}>
    <div style={{ fontFamily: '"Montserrat", Arial, sans-serif', fontWeight: 900, fontSize: 190, color: "#FFD23A", WebkitTextStroke: "10px #141010", paintOrder: "stroke", letterSpacing: 2,
      textShadow: "0 10px 16px rgba(0,0,0,0.5)", transform: `scale(${0.6 + 0.4 * k + 0.08 * Math.sin(Math.min(1, k) * Math.PI)})`, opacity: k }}>MA'NENE</div></AbsoluteFill>); };

export const TorajaFilm: React.FC<{ captions?: boolean; sound?: boolean }> = ({ captions = true, sound = false }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    {/* voice + effects + score: python -I shorts/toraja/sound_toraja.py writes it */}
    {sound && <Audio src={staticFile("toraja/mix.wav")} />}
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 4000 }}>
      <FilmInner />
      <Buffalo />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.25) 100%)", pointerEvents: "none" }} />
    <PhotoFrame />
    <Flash />
    <Title />
    {captions && <Captions />}
  </AbsoluteFill>
);
