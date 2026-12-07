// The raft's five compiled programs (their GLSL: programs/).

import { compile } from "../gl";
import { KEEP_FRAGMENT, PRESENT_FRAGMENT, SCREEN_VERTEX, SHADOW_FRAGMENT, SHADOW_VERTEX, SPHERE_FRAGMENT, SPLAT_FRAGMENT, SPLAT_VERTEX } from "../programs";

export type Programs = ReturnType<typeof createPrograms>;

export function createPrograms(gl: WebGL2RenderingContext) {
  const splat = compile(gl, SPLAT_VERTEX, SPLAT_FRAGMENT);
  const shadow = compile(gl, SHADOW_VERTEX, SHADOW_FRAGMENT);
  const sphere = compile(gl, SCREEN_VERTEX, SPHERE_FRAGMENT);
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
      gl.deleteProgram(sphere);
      gl.deleteProgram(keep);
      gl.deleteProgram(present);
    },
  };
}
