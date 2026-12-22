// Tetes kaca: `npx remotion studio shorts/tetes_kaca/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />;
registerRoot(() => (
  <>
    <Composition
      id="TetesKaca"
      component={Film}
      width={film.WIDTH}
      height={film.HEIGHT}
      fps={film.FPS}
      durationInFrames={film.FRAMES}
      defaultProps={{ captions: true }}
    />
    <Composition
      id="TetesKacaNoCaptions"
      component={Film}
      width={film.WIDTH}
      height={film.HEIGHT}
      fps={film.FPS}
      durationInFrames={film.FRAMES}
      defaultProps={{ captions: false }}
    />
  </>
));
