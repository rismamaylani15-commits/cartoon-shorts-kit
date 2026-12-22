// KIT · TOON FILM for Remotion: a film is { init, draw }; this component draws frame N of it on a canvas and puts the captions on top.
// Every frame is a pure function of its number, so Remotion may render the frames in any order.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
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

/** the captions of the references: Libre Franklin Black, white, thin black outline and a small hard shadow, one or two words, centred at 71 % of the height */
export const ToonCaptions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const { fps, width, height } = useVideoConfig(),
    f = (useCurrentFrame() * 30) / fps,
    c = captions.find((q) => f >= q.f0 && f < q.f1);
  if (!c) return null;
  const s = width * 0.0705,
    o = width * 0.0062;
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
        top: height * 0.716 - s * 0.95,
        textAlign: "center",
        fontFamily: "ToonCaption",
        fontWeight: 900,
        fontSize: s,
        lineHeight: 1.15,
        color: "#fff",
        letterSpacing: "-0.01em",
        textShadow: `${ring},${width * 0.007}px ${width * 0.0095}px 0 #000`,
      }}
    >
      {c.t}
    </div>
  );
};

export const ToonFilm: React.FC<{ film: ToonFilmDef; captions?: Caption[] }> = ({ film, captions }) => {
  const { width, height, fps } = useVideoConfig(),
    f = (useCurrentFrame() * 30) / fps,
    ref = useRef<HTMLCanvasElement>(null),
    [gl, setGl] = useState<THREE.WebGLRenderer | null>(null),
    [hold] = useState(() => delayRender("toon film: sets, textures, fonts", { timeoutInMilliseconds: 110000 }));
  useEffect(() => {
    let r: THREE.WebGLRenderer | null = null;
    (async () => {
      const font = await new FontFace("ToonCaption", `url(${staticFile("fonts/LibreFranklin.ttf")})`, { weight: "100 900" }).load();
      document.fonts.add(font);
      r = new THREE.WebGLRenderer({ canvas: ref.current!, antialias: true, preserveDrawingBuffer: true });
      r.setPixelRatio(typeof window === "undefined" ? 1 : window.devicePixelRatio || 1);
      r.setSize(width, height, false);
      await film.init(r, staticFile);
      setGl(r);
    })().catch(cancelRender);
    return () => r?.dispose();
  }, [film, width, height]);
  useLayoutEffect(() => {
    if (!gl) return;
    film.draw(gl, f);
    continueRender(hold);
  }, [gl, f, film, hold]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <canvas ref={ref} style={{ width: "100%", height: "100%" }} />
      {captions ? <ToonCaptions captions={captions} /> : null}
    </AbsoluteFill>
  );
};
