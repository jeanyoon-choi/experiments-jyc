// What every pass of the raft works with: the context and the renderer's resources (foam.ts makes them).

import type { Assets } from "../assets";
import type { Uniforms } from "../gl";
import type { BubbleData } from "../resources/bubble-data";
import type { Geometry } from "../resources/geometry";
import type { Programs } from "../resources/programs";
import type { Targets } from "../resources/targets";

export type Stage = {
  gl: WebGL2RenderingContext;
  uniforms: Uniforms;
  programs: Programs;
  geometry: Geometry;
  data: BubbleData;
  assets: Assets;
  targets: Targets;
};
