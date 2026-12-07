// The pass's GL draw calls: the uniform table, the frame's uniforms (begin) and the two instanced draws (finish) —
// first the heights alone, then the material where an object is the nearest surface.

import type { FoamRenderer } from "../../render/foam";
import type { FieldTextures } from "../fields/field-textures";
import type { ObjectParameters } from "../kinds/parameters";
import { styleOf } from "../morph/liquid";
import type { Instances } from "./instances";

/** The texture unit the first pass's winners are read from while shading (8–14 the fields', 19 인쇄물's, 20 the last frame). */
const DEPTH_UNIT = 22;

export type Draws = {
  /** Takes what it draws with and names the samplers, once: the fields' units and the winners'. */
  link(fields: FieldTextures, instances: Instances): void;
  /** The frame's viewport, program and uniforms, and the fields bound. */
  begin(parameters: ObjectParameters, time: number, size: { width: number; pixelWidth: number; pixelHeight: number }): void;
  /** Draws `count` instances: heights, then the material. */
  finish(count: number): void;
  dispose(): void;
};

/**
 * Made before the fields' textures (the stand-in texture below is the first the pass makes); link() then takes the
 * fields and the instances it draws with.
 */
export function createDraws(foam: FoamRenderer, program: WebGLProgram): Draws {
  const gl = foam.gl;
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    size: uniform("size"),
    puff: uniform("puff"),
    time: uniform("time"),
    cssPerPixel: uniform("cssPerPixel"),
    soften: uniform("soften"),
    wobble: uniform("wobble"),
    ripple: uniform("ripple"),
    swell: uniform("swell"),
    mercury: uniform("mercury"),
    residue: uniform("residue"),
    shading: uniform("shading"),
  };
  // Stands in for the winners while they are being written (a texture may not be read where it is drawn to).
  const noDepth = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, noDepth);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

  // The samplers never change: named once here, not every frame (the program in use before is put back).
  let fields!: FieldTextures;
  let instances!: Instances;
  const link: Draws["link"] = (fieldTextures, instanceBuffer) => {
    fields = fieldTextures;
    instances = instanceBuffer;
    const inUse = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram | null;
    gl.useProgram(program);
    fields.link(program);
    gl.uniform1i(uniform("sceneWinner"), DEPTH_UNIT);
    gl.useProgram(inUse);
  };

  const begin = (parameters: ObjectParameters, time: number, size: { width: number; pixelWidth: number; pixelHeight: number }) => {
    gl.viewport(0, 0, size.pixelWidth, size.pixelHeight);
    gl.useProgram(program);
    foam.shade(program);
    gl.uniform1f(at.size, parameters.size);
    gl.uniform1f(at.puff, parameters.puff);
    gl.uniform1f(at.time, time);
    gl.uniform1f(at.cssPerPixel, size.width / Math.max(1, size.pixelWidth));
    gl.uniform1f(at.soften, parameters.soften);
    gl.uniform1f(at.wobble, parameters.wobble);
    gl.uniform1f(at.ripple, parameters.ripple);
    gl.uniform1f(at.swell, parameters.swell);
    gl.uniform1f(at.mercury, parameters.mercury);
    gl.uniform1f(at.residue, styleOf(parameters).residue);
    // Units 8–14 (WebGL2 has at least 32; the raft's own programs use 0–7).
    fields.bind();
  };
  const finish = (count: number) => {
    instances.bind(count);
    const targets = foam.targets();
    gl.activeTexture(gl.TEXTURE0 + DEPTH_UNIT);
    // Heights first, in depth with the spheres just drawn (the portions under way): each passes behind the other
    // where it is lower, and the one left on top of a pixel is written there as its winner.
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.heights);
    gl.bindTexture(gl.TEXTURE_2D, noDepth);
    gl.uniform1f(at.shading, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    gl.disable(gl.DEPTH_TEST);
    // Then the material, of the winner alone.
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.colour);
    gl.bindTexture(gl.TEXTURE_2D, targets.winners);
    gl.uniform1f(at.shading, 1);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindVertexArray(null);
  };

  const dispose = () => {
    gl.deleteTexture(noDepth);
  };

  return { link, begin, finish, dispose };
}
