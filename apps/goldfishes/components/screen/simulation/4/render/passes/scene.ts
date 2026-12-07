// What keep and present both start from: no depth test or blending, the screen's square, the frame's colour and
// depth on their units.

import { UNIT } from "../units";
import type { Stage } from "./stage";

export function bindScene({ gl, geometry, targets }: Stage) {
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.colorMask(true, true, true, true);
  gl.bindVertexArray(geometry.screen);
  gl.activeTexture(gl.TEXTURE0 + UNIT.sceneColour);
  gl.bindTexture(gl.TEXTURE_2D, targets.scene.colour);
  gl.activeTexture(gl.TEXTURE0 + UNIT.sceneDepth);
  gl.bindTexture(gl.TEXTURE_2D, targets.scene.depth);
}
