// KIT · TOON FILM for Remotion: a film is { init, draw }; this component draws frame N of it through React Three Fiber (<ThreeCanvas>) and puts the captions on top.
// Every frame is a pure function of its number, so Remotion may render the frames in any order.
import React, { useEffect, useLayoutEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

export interface ToonFilmDef {
  /** loads fonts and textures, builds the sets */ init: (gl: THREE.WebGLRenderer, url: (p: string) => string) => Promise<void>;
  /** draws frame f (30 fps) */ draw: (gl: THREE.WebGLRenderer, f: number) => void;
}
export interface Caption {
  t: string;
  f0: number;
  f1: number;
}

/** the captions of the references: Libre Franklin Black, white, thin black outline and a small hard shadow, one or two words, centred at 71 % of the height (in a landscape picture near its foot) */
export const ToonCaptions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const { fps, width, height } = useVideoConfig(),
    f = (useCurrentFrame() * 30) / fps,
    c = captions.find((q) => f >= q.f0 && f < q.f1);
  if (!c) return null;
  const m = Math.min(width, height),
    s = m * 0.0705,
    o = m * 0.0062;
  const ring = Array.from(
    { length: 20 },
    (_, i) => `${(Math.cos((i / 20) * 6.2832) * o).toFixed(2)}px ${(Math.sin((i / 20) * 6.2832) * o).toFixed(2)}px 0 #000`,
  ).join(",");
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: height * (width > height ? 0.9 : 0.716) - s * 0.95,
        textAlign: "center",
        fontFamily: "ToonCaption",
        fontWeight: 900,
        fontSize: s,
        lineHeight: 1.15,
        color: "#fff",
        letterSpacing: "-0.01em",
        textShadow: `${ring},${m * 0.007}px ${m * 0.0095}px 0 #000`,
      }}
    >
      {c.t}
    </div>
  );
};

/** hands React Three Fiber's renderer to the film. */
const Stage: React.FC<{ film: ToonFilmDef; f: number }> = ({ film, f }) => {
  const gl = useThree((s) => s.gl),
    [ready, setReady] = useState(false),
    [hold] = useState(() => delayRender("toon film: sets, textures, fonts", { timeoutInMilliseconds: 110000 }));
  useFrame(() => {}, 1); // the film has its own passes (occlusion, sun, the next place in the opening), so fiber does not draw its empty scene over them
  useEffect(() => {
    let on = true;
    (async () => {
      const font = await new FontFace("ToonCaption", `url(${staticFile("fonts/LibreFranklin.ttf")})`, { weight: "100 900" }).load();
      document.fonts.add(font);
      await film.init(gl, staticFile);
      if (on) setReady(true);
    })().catch(cancelRender);
    return () => void (on = false);
  }, [film, gl]);
  useLayoutEffect(() => {
    if (!ready) return;
    film.draw(gl, f);
    continueRender(hold);
  }, [ready, gl, f, film, hold]);
  return null;
};

export const ToonFilm: React.FC<{ film: ToonFilmDef; captions?: Caption[] }> = ({ film, captions }) => {
  const { width, height, fps } = useVideoConfig(),
    f = (useCurrentFrame() * 30) / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ThreeCanvas
        width={width}
        height={height}
        flat
        shadows
        dpr={window.devicePixelRatio || 1}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <Stage film={film} f={f} />
      </ThreeCanvas>
      {captions ? <ToonCaptions captions={captions} /> : null}
    </AbsoluteFill>
  );
};

/** the words alone on a clear layer, laid over the one render without words by ffmpeg: another language or a new voice is a new layer, not a new render */
export const ToonWords: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const [wait] = useState(() => delayRender("caption font"));
  useEffect(() => {
    new FontFace("ToonCaption", `url(${staticFile("fonts/LibreFranklin.ttf")})`, { weight: "100 900" })
      .load()
      .then((f) => {
        document.fonts.add(f);
        continueRender(wait);
      })
      .catch(cancelRender);
  }, [wait]);
  return <ToonCaptions captions={captions} />;
};
