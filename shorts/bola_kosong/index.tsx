// Bola Kosong: `npx remotion studio shorts/bola_kosong/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm, ToonWords } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />,
  size = { width: film.WIDTH, height: film.HEIGHT, fps: film.FPS, durationInFrames: film.FRAMES };
registerRoot(() => (
  <>
    <Composition id="BolaKosong" component={Film} {...size} defaultProps={{ captions: true }} />
    <Composition id="BolaKosongNoCaptions" component={Film} {...size} defaultProps={{ captions: false }} />
    <Composition id="BolaKosongWords" component={ToonWords} {...size} defaultProps={{ captions: film.CAPTIONS }} />
  </>
));
