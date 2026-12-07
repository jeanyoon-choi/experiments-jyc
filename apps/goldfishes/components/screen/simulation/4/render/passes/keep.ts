// The frame kept at half size for the next frame's surfaces to see their neighbours in (programs/keep.ts), its
// blur in its mips. After bindScene.

import type { Look } from "../look";
import { materialOf } from "../materials";
import { UNIT } from "../units";
import { SCENE_SAMPLERS } from "./samplers";
import type { Stage } from "./stage";

/** Whether a material mirrors its neighbours (surface.ts mirrorOf): asked of its GLSL once per material. */
export function createMirrors() {
  const mirroring = new Map<number, boolean>();
  return (material: number) => {
    let known = mirroring.get(material);
    if (known === undefined) mirroring.set(material, (known = materialOf(material)?.glsl.includes("mirrorOf(") ?? false));
    return known;
  };
}

export function keepFrame({ gl, uniforms, programs, targets }: Stage, look: Look, mirrors: (material: number) => boolean) {
  const { last, floatLinear } = targets;
  gl.bindFramebuffer(gl.FRAMEBUFFER, last.target);
  gl.viewport(0, 0, last.width, last.height);
  gl.useProgram(programs.keep);
  uniforms.samplers(programs.keep, SCENE_SAMPLERS);
  // Its colours are read only by a material that mirrors its neighbours (surface.ts mirrorOf), and where a float
  // texture is filtered only through its mips (levels 3 and up), made below from this frame's colours while 이웃
  // 반사 is up: otherwise no frame's colours are ever read, and they are kept unaveraged. Unfiltered, the next
  // frame's material may read them as they are, so they are always averaged.
  const mirrored = look.neighbourReflection > 0 && mirrors(look.material);
  gl.uniform1f(uniforms.at(programs.keep, "averaged"), !floatLinear || mirrored ? 1 : 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  // Its mips are read only by a material that mirrors its neighbours (surface.ts mirrorOf), while 이웃 반사 is up.
  if (floatLinear && mirrored) {
    gl.activeTexture(gl.TEXTURE0 + UNIT.lastScene);
    gl.bindTexture(gl.TEXTURE_2D, last.texture);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
}
