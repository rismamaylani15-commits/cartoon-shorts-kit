// Kaca Tegang: `npx remotion studio shorts/kaca_tegang/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm, ToonWords } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />,
  size = { width: film.WIDTH, height: film.HEIGHT, fps: film.FPS, durationInFrames: film.FRAMES };
registerRoot(() => (
  <>
    <Composition id="KacaTegang" component={Film} {...size} defaultProps={{ captions: true }} />
    <Composition id="KacaTegangNoCaptions" component={Film} {...size} defaultProps={{ captions: false }} />
    <Composition id="KacaTegangWords" component={ToonWords} {...size} defaultProps={{ captions: film.CAPTIONS }} />
  </>
));
