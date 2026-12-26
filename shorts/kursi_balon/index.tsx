// Kursi balon: `npx remotion studio shorts/kursi_balon/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm, ToonWords } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />;
registerRoot(() => (
  <>
    {(["KursiBalon", "KursiBalonNoCaptions"] as const).map((id) => (
      <Composition
        key={id}
        id={id}
        component={Film}
        width={film.WIDTH}
        height={film.HEIGHT}
        fps={film.FPS}
        durationInFrames={film.FRAMES}
        defaultProps={{ captions: id === "KursiBalon" }}
      />
    ))}
    <Composition
      id="KursiBalonWords"
      component={ToonWords}
      width={film.WIDTH}
      height={film.HEIGHT}
      fps={film.FPS}
      durationInFrames={film.FRAMES}
      defaultProps={{ captions: film.CAPTIONS }}
    />
  </>
));
