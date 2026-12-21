// Norton · THE VIDEO: 1080x1920. For now (stop 3) it shows the set from one of the stills in layout.ts SET_STILLS;
// the characters, the shot list, captions and sound come with steps 4-8.
//   npx remotion still shorts/norton/index.ts NortonSet out/norton_street.png --props='{"still":"street"}' --scale=0.5
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountWorld } from "./world";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { LINEUP } from "./acting";
import { SHOTS, shotAt, camAt, toD, type Held } from "./shots";
import { paperMesh, coffin } from "./props.norton";
import { sword, goldRing } from "../../kit/character/props3";
import { makeHat } from "../../kit/character/hats";
import { NORTON_EMPEROR } from "./cast";
import { WORDS_F, FRAMES, SHIPS_AT, CRATE_AT, STREET_Y, FRONT_Z, SHOPS, m2D } from "./layout";
import KEYWORDS from "./keywords.json";
import { SET_STILLS, FPS, WIDTH, HEIGHT } from "./layout";
import type { Hour } from "./lights";

/** the performance is written in 30 fps frames (FPS); a 60 fps composition plays it at half-frame steps */
export const useActingFrame = () => (useCurrentFrame() * FPS) / useVideoConfig().fps;
export type NortonSetProps = { still: keyof typeof SET_STILLS; hour?: Hour; bridge?: boolean; /** step 4 check: the cast line-up on the road */ lineup?: boolean };

const SetInner: React.FC<Required<NortonSetProps>> = ({ still, hour, bridge, lineup }) => {
  const F = useActingFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  const s = SET_STILLS[still];
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.target); cam.fov = s.fov; cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  W.bridge.visible = bridge;
  const e = W.update(F, cam, { a: hour });
  // the characters: camera and key light in the group's space (D), one build per frame (pure function of the frame)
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

export const NortonSet: React.FC<NortonSetProps> = ({ still, hour = "afternoon", bridge = false, lineup = false }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 3000 }}>
      <SetInner still={still} hour={hour} bridge={bridge} lineup={lineup} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- THE FILM ----------------------------------------------------------------
const bul = SHOPS.find((q) => q.kind === "bulletin")!;
/** a held prop at a hand (characters' group, D) */
const heldObject = (h: Held, hand: [number, number, number], light: [number, number, number], toCam: THREE.Vector3): THREE.Object3D => {
  const p = new THREE.Vector3(...hand);
  if (h.what === "sword") { const o = sword("#dfe4ea", "#E2B44A", light), d = new THREE.Vector3(...(h.dir ?? [0, 1, 0])).normalize(); o.scale.setScalar(1.3);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); o.position.copy(p).addScaledVector(d, 0.39); return o; }
  if (h.what === "hat") { const o = makeHat({ t: "tophat", color: "#1E1A1E", band: "#3A2A24" }, light); o.scale.setScalar(0.6); o.position.copy(p).add(new THREE.Vector3(0, -0.15, 0)); o.rotation.x = -1.1; return o; }
  if (h.what === "gold") { const o = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12).scale(1, 0.85, 1), new THREE.MeshStandardMaterial({ color: "#b8924a", roughness: 0.8 })); o.position.copy(p).add(new THREE.Vector3(0, -0.08, 0));
    const r = goldRing(light); r.position.set(0, 0.12, 0); o.add(r); return o; }
  if (h.what === "bread") { const o = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10).scale(2.6, 1, 1), new THREE.MeshStandardMaterial({ color: "#c98a46", roughness: 0.85 })); o.position.copy(p); return o; }
  const kind = h.what === "letter" ? "letter" : h.what === "decree" ? "decree" : "note", m = kind === "note" ? paperMesh("note", 0.6, 0.28) : paperMesh(kind, 0.5, 0.68);
  m.position.copy(p).addScaledVector(toCam, 0.12); m.lookAt(p.clone().addScaledVector(toCam, 5)); return m;
};
const KW = new Map<string, string>([...KEYWORDS.yellow.map((k) => [k, "#FFD23A"] as const), ...KEYWORDS.red.map((k) => [k, "#FF5A4A"] as const)]);
const kwColor = (t: string) => KW.get(t.toLowerCase().replace(/[^a-z-]/g, "")) ?? "#ffffff";

const FilmInner: React.FC = () => {
  const F = useActingFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  const { s } = shotAt(F), c = camAt(F), wd = (s.world ?? {}) as NonNullable<typeof s.world> & { crateAt?: [number, number] };
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.target); cam.rotateZ((c.roll * Math.PI) / 180); cam.fov = c.fov; cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // the world as this shot wants it
  W.setBridge(wd.bridge ?? 0);
  const sh = wd.ship?.(F) ?? [SHIPS_AT[2].x, SHIPS_AT[2].z, SHIPS_AT[2].ry]; W.setShip(2, sh[0], sh[1], sh[2]);
  W.wharf.setPrice(wd.price ? wd.price(F) : F > SHOTS[6].f0 ? 1 : 0);
  const ca = wd.crateAt ?? [CRATE_AT[0], CRATE_AT[2]]; W.street.crate.position.set(ca[0], STREET_Y, ca[1]);
  const e = W.update(F, cam, typeof s.hour === "function" ? s.hour(F) : s.hour);
  const camD = W.chars.worldToLocal(cam.position.clone()), qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [keyD.x, keyD.y, keyD.z], shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
  useLayoutEffect(() => {
    const gs = s.actors.map((a) => { const p = a.pose(F), g = buildCharacter(p, a.m.style, env), h = a.hold?.(F);
      if (h) { const hand = h.hand === "R" ? p.handR : p.handL, toCam = new THREE.Vector3(...env.cam).sub(new THREE.Vector3(...hand)).normalize(); g.add(heldObject(h, hand, env.light, toCam)); }
      return g; });
    gs.forEach((g) => W.chars.add(g)); W.siteLight(W.chars, e);
    // props of the shot, in world metres
    const P = W.props; P.clear();
    const sheet = new THREE.Vector3(bul.x + 1.5, STREET_Y + 0.22 + 1.27, FRONT_Z - 2.42);
    if (wd.paper === "letter") { const L0 = W.street.bulletin.letter, m = paperMesh("letter", 0.6, 0.8); m.position.copy(L0.position).add(new THREE.Vector3(0, 0.003, 0)); m.rotation.copy(L0.rotation); P.add(m); }   // the written letter on the desk (the macro of row 8)
    if (wd.paper === "news" || wd.paper === "note") { const m = wd.paper === "news" ? paperMesh("news", 0.62, 0.8) : paperMesh("note", 0.7, 0.33); m.position.copy(sheet); m.rotation.x = -1.2; P.add(m); }
    if (wd.decree) { const k = wd.decree(F); if (k > 0) { const m = paperMesh("decree", 0.5, 0.68); m.position.set(-5.5, STREET_Y + 1.55, -3.0); (m.material as THREE.MeshStandardMaterial).transparent = true; (m.material as THREE.MeshStandardMaterial).opacity = k; P.add(m); } }
    if (wd.coffin) { const k = coffin(); k.position.set(-2, STREET_Y, 0.4); k.rotation.y = 0.3; P.add(k); }
    const hg = wd.hatOnGround?.(F); if (hg) { const hat = makeHat({ t: "tophat", color: "#1E1A1E", band: "#E2B44A", feather: "#2A8A7A" }, env.light); hat.scale.setScalar(0.5);
      hat.position.set(hg[0], STREET_Y + 0.12, hg[2]); hat.rotation.set(Math.PI / 2 - 0.2, 0, hg[0] * 3); P.add(hat); }
    invalidate();
    return () => { gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); }); P.clear(); };
  });
  return null;
};

/** captions: one or two words at a time, keywords in colour (yellow: power, money, city; red: loss, danger), white elsewhere */
type Chunk = { t: string; f0: number; f1: number };
const CHUNKS: Chunk[] = (() => { const out: Chunk[] = [];
  for (let i = 0; i < WORDS_F.length; i++) { const w = WORDS_F[i], n = WORDS_F[i + 1];
    if (n && w.t.replace(/[^A-Za-z]/g, "").length <= 3 && !/[,.!?;:"]$/.test(w.t) && kwColor(w.t) === "#ffffff") { out.push({ t: `${w.t} ${n.t}`, f0: w.f0, f1: n.f1 }); i++; } else out.push({ ...w }); }
  return out; })();
const FONT = "fonts/Montserrat.ttf";
const Captions: React.FC = () => {
  const [handle] = useState(() => delayRender("caption font"));
  useEffect(() => { const font = new FontFace("Montserrat", `url(${staticFile(FONT)})`, { weight: "100 900" });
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
/** a white flash on the jumps in time (4 frames) */
const Flash: React.FC = () => { const F = useActingFrame(), { s } = shotAt(F), d = F - s.f0, k = s.flash && d < 4 ? [1, 0.75, 0.4, 0.15][Math.floor(d)] : 0;
  return k ? <AbsoluteFill style={{ backgroundColor: "#fffdf4", opacity: k }} /> : null; };

export const NortonFilm: React.FC<{ captions?: boolean; sound?: boolean }> = ({ captions = true, sound = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    {/* voice + effects + score: python -I shorts/norton/sound_norton.py writes it */}
    {sound && <Audio src={staticFile("norton/mix.wav")} />}
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 3000 }}>
      <FilmInner />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.25) 100%)", pointerEvents: "none" }} />
    <Flash />
    {captions && <Captions />}
  </AbsoluteFill>
);
export { FRAMES, NORTON_EMPEROR, m2D, toD };
