// Batu rel: `npx remotion studio shorts/batu_rel/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm, ToonWords } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />;
registerRoot(() => (
  <>
    {(["BatuRel", "BatuRelNoCaptions"] as const).map((id) => (
      <Composition
        key={id}
        id={id}
        component={Film}
        width={film.WIDTH}
        height={film.HEIGHT}
        fps={film.FPS}
        durationInFrames={film.FRAMES}
        defaultProps={{ captions: id === "BatuRel" }}
      />
    ))}
    <Composition
      id="BatuRelWords"
      component={ToonWords}
      width={film.WIDTH}
      height={film.HEIGHT}
      fps={film.FPS}
      durationInFrames={film.FRAMES}
      defaultProps={{ captions: film.CAPTIONS }}
    />
  </>
));
