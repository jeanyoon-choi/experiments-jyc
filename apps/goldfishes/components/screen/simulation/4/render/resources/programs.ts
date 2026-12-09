// The raft's compiled programs (their GLSL: programs/). The spheres' is one a material (materials/specialise.ts),
// each compiled the first time a frame draws spheres in it.

import { compile, compileLater, type Pending } from "../gl";
import { specialise } from "../materials/specialise";
import { SPHERE_BRANCHES } from "../programs/sphere";
import { KEEP_FRAGMENT, PRESENT_FRAGMENT, SCREEN_VERTEX, SHADOW_FRAGMENT, SHADOW_VERTEX, SPHERE_FRAGMENT, SPLAT_FRAGMENT, SPLAT_VERTEX } from "../programs";

export type Programs = ReturnType<typeof createPrograms>;

export function createPrograms(gl: WebGL2RenderingContext) {
  const splat = compile(gl, SPLAT_VERTEX, SPLAT_FRAGMENT);
  const shadow = compile(gl, SHADOW_VERTEX, SHADOW_FRAGMENT);
  const spheres = new Map<number, Pending>();
  /** The spheres' program for a look's material, compiling from the first time it is asked for (foam.ts `take` says when it can be drawn with). */
  const sphere = (material: number) => {
    const id = Math.round(material);
    let pending = spheres.get(id);
    if (!pending) spheres.set(id, (pending = compileLater(gl, SCREEN_VERTEX, specialise(SPHERE_FRAGMENT, id, SPHERE_BRANCHES))));
    return pending;
  };
  const keep = compile(gl, SCREEN_VERTEX, KEEP_FRAGMENT);
  const present = compile(gl, SCREEN_VERTEX, PRESENT_FRAGMENT);
  return {
    splat,
    shadow,
    sphere,
    keep,
    present,
    dispose() {
      gl.deleteProgram(splat);
      gl.deleteProgram(shadow);
      for (const pending of spheres.values()) gl.deleteProgram(pending.program);
      gl.deleteProgram(keep);
      gl.deleteProgram(present);
    },
  };
}
