// Tong Niagara: `npx remotion studio shorts/tong_niagara/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm, ToonWords } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />,
  size = { width: film.WIDTH, height: film.HEIGHT, fps: film.FPS, durationInFrames: film.FRAMES };
registerRoot(() => (
  <>
    <Composition id="TongNiagara" component={Film} {...size} defaultProps={{ captions: true }} />
    <Composition id="TongNiagaraNoCaptions" component={Film} {...size} defaultProps={{ captions: false }} />
    <Composition id="TongNiagaraWords" component={ToonWords} {...size} defaultProps={{ captions: film.CAPTIONS }} />
  </>
));
