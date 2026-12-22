// Cannonballs example: `npx remotion studio examples/cannonballs/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />;
registerRoot(() => (
  <>
    <Composition
      id="Cannonballs"
      component={Film}
      width={film.WIDTH}
      height={film.HEIGHT}
      fps={film.FPS}
      durationInFrames={film.FRAMES}
      defaultProps={{ captions: true }}
    />
    <Composition
      id="CannonballsNoCaptions"
      component={Film}
      width={film.WIDTH}
      height={film.HEIGHT}
      fps={film.FPS}
      durationInFrames={film.FRAMES}
      defaultProps={{ captions: false }}
    />
  </>
));
