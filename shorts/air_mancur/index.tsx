// Air mancur: `npx remotion studio shorts/air_mancur/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm, ToonWords } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />,
  size = { width: film.WIDTH, height: film.HEIGHT, fps: film.FPS, durationInFrames: film.FRAMES };
registerRoot(() => (
  <>
    <Composition id="AirMancur" component={Film} {...size} defaultProps={{ captions: true }} />
    <Composition id="AirMancurNoCaptions" component={Film} {...size} defaultProps={{ captions: false }} />
    <Composition id="AirMancurWords" component={ToonWords} {...size} defaultProps={{ captions: film.CAPTIONS }} />
  </>
));
