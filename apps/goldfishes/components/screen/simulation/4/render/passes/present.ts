// The frame onto the canvas (programs/present.ts), with 맞닿은 틈 drawn where bodies join. After bindScene.

import type { Look } from "../look";
import { SCENE_SAMPLERS } from "./samplers";
import type { Stage } from "./stage";

export function showFrame({ gl, uniforms, programs, targets }: Stage, look: Look) {
  const location = uniforms.at;
  const { size } = targets;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, size.pixelWidth, size.pixelHeight);
  gl.useProgram(programs.present);
  uniforms.samplers(programs.present, SCENE_SAMPLERS);
  const cssPerPixel = size.width / size.pixelWidth;
  gl.uniform1f(location(programs.present, "cssPerPixel"), cssPerPixel);
  // 맞닿은 틈 0: no join; otherwise 0.6–2 CSS px either side of it.
  gl.uniform1f(location(programs.present, "reach"), look.crease > 0 ? (0.6 + 1.4 * look.crease) / cssPerPixel : 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
