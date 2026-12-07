// The ground round the spheres (programs/shadow.ts): colours add, shade and nearness keep the largest. Read by the
// composite only while the ground reacts (programs/sphere.ts: groundHalo > 0.5), so foam.ts draws it only then
// and it is left as it was otherwise.

import { applyLook, type Look } from "../look";
import type { Stage } from "./stage";

export function drawGroundHalo({ gl, uniforms, programs, geometry, targets }: Stage, count: number, look: Look, groundHalo: number) {
  const location = uniforms.at;
  const { shadow, sim, size } = targets;
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.target);
  gl.viewport(0, 0, sim.width, sim.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  if (count > 0) {
    gl.useProgram(programs.shadow);
    gl.uniform2f(location(programs.shadow, "frame"), size.width, size.height);
    gl.uniform1f(location(programs.shadow, "groundHalo"), groundHalo);
    // keyScreen and the coat (COAT's uniforms: the only ones of a look this program has).
    applyLook(gl, uniforms, programs.shadow, look);
    gl.enable(gl.BLEND);
    gl.blendEquationSeparate(gl.FUNC_ADD, gl.MAX);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(geometry.bubbleMesh);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    gl.disable(gl.BLEND);
  }
}
