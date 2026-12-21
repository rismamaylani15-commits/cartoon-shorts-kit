// Norton · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { NortonSet } from "./Norton";
import { FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* stop 3: the set from the stills of layout.ts (props: still = street | wharf | bulletin | bay, hour, bridge) */}
    <Composition id="NortonSet" component={NortonSet} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ still: "street" as const, hour: "afternoon" as const, bridge: false }} />
  </>
);
