// Batu Petir: `npx remotion studio shorts/batu_petir/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm, ToonWords } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />,
  size = { width: film.WIDTH, height: film.HEIGHT, /* the user asked for 60 pictures a second here (a new short: `film.FPS`, `film.FRAMES`; 60 takes twice as long to render): the film is a function of time, so half frames of its 30 are pictures too */ fps: 60, durationInFrames: film.FRAMES * 2 };
registerRoot(() => (
  <>
    <Composition id="BatuPetir" component={Film} {...size} defaultProps={{ captions: true }} />
    <Composition id="BatuPetirNoCaptions" component={Film} {...size} defaultProps={{ captions: false }} />
    <Composition id="BatuPetirWords" component={ToonWords} {...size} defaultProps={{ captions: film.CAPTIONS }} />
  </>
));
