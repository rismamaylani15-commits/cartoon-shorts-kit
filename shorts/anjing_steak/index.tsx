// Anjing Steak: `npx remotion studio shorts/anjing_steak/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm, ToonWords } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />,
  size = { width: film.WIDTH, height: film.HEIGHT, /* like the last films of this user: 60 pictures a second: the film is a function of time, so half frames of its 30 are pictures too */ fps: 60, durationInFrames: film.FRAMES * 2 };
registerRoot(() => (
  <>
    <Composition id="AnjingSteak" component={Film} {...size} defaultProps={{ captions: true }} />
    <Composition id="AnjingSteakNoCaptions" component={Film} {...size} defaultProps={{ captions: false }} />
    <Composition id="AnjingSteakWords" component={ToonWords} {...size} defaultProps={{ captions: film.CAPTIONS }} />
  </>
));
