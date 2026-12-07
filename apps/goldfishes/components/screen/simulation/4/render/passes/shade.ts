// A look on a program that includes SHADING (the spheres' and, through FoamRenderer.shade, the objects').

import { applyLook, type Look } from "../look";
import { UNIT } from "../units";
import { SHADING_SAMPLERS } from "./samplers";
import type { Stage } from "./stage";

/**
 * The look's uniforms and the rooms it reflects, on a program in use that includes SHADING. The look itself is
 * sent only when it changes (look.ts applyLook) and the samplers' units once; the field's size, the clock (`now`,
 * in seconds), the portrait's shape and every binding are set each frame.
 */
export function shadeProgram({ gl, uniforms, assets, targets }: Stage, program: WebGLProgram, look: Look, now: () => number) {
  const location = uniforms.at;
  gl.uniform2f(location(program, "frame"), targets.size.width, targets.size.height);
  gl.uniform1f(location(program, "time"), now());
  applyLook(gl, uniforms, program, look);
  assets.use(look);
  uniforms.samplers(program, SHADING_SAMPLERS);
  gl.uniform1f(location(program, "faceAspect"), assets.faceAspect());
  gl.uniform1f(location(program, "liveAspect"), assets.liveAspect());
  gl.activeTexture(gl.TEXTURE0 + UNIT.lastScene);
  gl.bindTexture(gl.TEXTURE_2D, targets.last.texture);
}
