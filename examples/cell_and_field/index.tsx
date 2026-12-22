// Cell and field example: `npx remotion studio examples/cell_and_field/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />;
registerRoot(() => (
  <>
    {(["CellAndField", "CellAndFieldNoCaptions"] as const).map((id) => (
      <Composition
        key={id}
        id={id}
        component={Film}
        width={film.WIDTH}
        height={film.HEIGHT}
        fps={film.FPS}
        durationInFrames={film.FRAMES}
        defaultProps={{ captions: id === "CellAndField" }}
      />
    ))}
  </>
));
