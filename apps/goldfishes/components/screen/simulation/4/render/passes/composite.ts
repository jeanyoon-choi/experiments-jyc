// The composite, at full resolution (programs/sphere.ts): recomputes both owners exactly and shades each bubble
// as a sphere into the frame, its height into the frame's depth.

import type { Look } from "../look";
import { UNIT } from "../units";
import { SPHERE_SAMPLERS } from "./samplers";
import { shadeProgram } from "./shade";
import type { Stage } from "./stage";

/** `sphere`: the spheres' program for the look's material (resources/programs.ts), ready. */
export function drawSpheres(stage: Stage, sphere: WebGLProgram, look: Look, groundHalo: number, now: () => number) {
  const { gl, uniforms, geometry, data, targets } = stage;
  const location = uniforms.at;
  const { layers, shadow, scene, size } = targets;
  gl.bindFramebuffer(gl.FRAMEBUFFER, scene.full);
  gl.viewport(0, 0, size.pixelWidth, size.pixelHeight);
  // The spheres' heights go to the frame's depth (ALWAYS: every pixel is written once).
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.ALWAYS);
  gl.clearDepth(1);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(sphere);
  gl.activeTexture(gl.TEXTURE0 + UNIT.first);
  gl.bindTexture(gl.TEXTURE_2D, layers[0].texture);
  gl.activeTexture(gl.TEXTURE0 + UNIT.second);
  gl.bindTexture(gl.TEXTURE_2D, layers[1].texture);
  uniforms.samplers(sphere, SPHERE_SAMPLERS);
  gl.uniform1f(location(sphere, "cssPerPixel"), size.width / size.pixelWidth);
  gl.uniform1f(location(sphere, "groundHalo"), groundHalo);
  shadeProgram(stage, sphere, look, now);
  gl.activeTexture(gl.TEXTURE0 + UNIT.bubbleData);
  gl.bindTexture(gl.TEXTURE_2D, data.bubbles);
  gl.activeTexture(gl.TEXTURE0 + UNIT.neighbours);
  gl.bindTexture(gl.TEXTURE_2D, data.neighbours);
  gl.activeTexture(gl.TEXTURE0 + UNIT.shadowField);
  gl.bindTexture(gl.TEXTURE_2D, shadow.field);
  gl.activeTexture(gl.TEXTURE0 + UNIT.shadowTint);
  gl.bindTexture(gl.TEXTURE_2D, shadow.tint);
  gl.bindVertexArray(geometry.screen);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.disable(gl.DEPTH_TEST);
}
