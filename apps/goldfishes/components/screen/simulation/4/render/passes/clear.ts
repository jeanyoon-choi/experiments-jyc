// The frame's clears: the whole frame when there are no spheres, and the winners before what is drawn next.

import type { Look } from "../look";
import type { Stage } from "./stage";

/**
 * No spheres: the composite would find open ground at every pixel (programs/sphere.ts: the ground's colour, no
 * body, no height), so the frame is cleared to exactly that, and what only the composite reads (the ownership
 * layers, the ground's halo, the bubbles' data) is neither drawn nor sent. What the look shows is still asked for
 * and bound, as shadeProgram does for the composite.
 */
export function clearToGround({ gl, assets, targets }: Stage, look: Look) {
  assets.use(look);
  gl.bindFramebuffer(gl.FRAMEBUFFER, targets.scene.full);
  gl.clearColor(look.background[0], look.background[1], look.background[2], 0);
  gl.clearDepth(1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}

/** No winners yet (FoamRenderer.targets): whatever is drawn next writes its own. */
export function clearWinners({ gl, targets }: Stage) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, targets.scene.heights);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
}
