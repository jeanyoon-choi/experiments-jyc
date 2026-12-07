// The ownership peel: every bubble's square drawn twice with depth testing on f, the first pass keeping each
// pixel's bubble, the second the next one (programs/splat.ts).

import { UNIT } from "../units";
import { SPLAT_SAMPLERS } from "./samplers";
import type { Stage } from "./stage";

export function drawOwnership({ gl, uniforms, programs, geometry, targets }: Stage, count: number, groundHalo: number) {
  const location = uniforms.at;
  const { layers, sim, size } = targets;
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LESS);
  gl.useProgram(programs.splat);
  gl.uniform2f(location(programs.splat, "frame"), size.width, size.height);
  gl.uniform1f(location(programs.splat, "groundHalo"), groundHalo);
  uniforms.samplers(programs.splat, SPLAT_SAMPLERS);
  for (let peel = 0; peel < 2; peel += 1) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, layers[peel]!.target);
    gl.viewport(0, 0, sim.width, sim.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (count === 0) continue;
    gl.uniform1i(location(programs.splat, "second"), peel);
    gl.activeTexture(gl.TEXTURE0 + UNIT.first);
    gl.bindTexture(gl.TEXTURE_2D, peel === 1 ? layers[0].texture : null);
    gl.bindVertexArray(geometry.bubbleMesh);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }
  gl.disable(gl.DEPTH_TEST);
}
