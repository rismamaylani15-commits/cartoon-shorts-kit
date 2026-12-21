// Toraja · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { TorajaSet } from "./Toraja";
import { FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* stop 3: the set from the stills of layout.ts (props: still = village | cliff | forest | dusk, hour) */}
    <Composition id="TorajaSet" component={TorajaSet} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ still: "village" as const, hour: "afternoon" as const }} />
  </>
);
