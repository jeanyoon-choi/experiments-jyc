// Rank as a raft of coated spheres (or of any material in render/materials). Every page is a bubble whose area is its
// displayed rank; the bubbles float together and press into one another.
//
// Shape follows planar soap-bubble geometry (Plateau's laws as in
// LittleBadger/bubbles): bubble i owns the points where
//   f_i(p) = |p − c_i|² / r_i − r_i
// is the smallest and negative. A free face is then a circle of radius r_i,
// and the wall between two bubbles is a circular arc whose curvature follows
// their pressure difference, bowing into the larger one; at the contact
// distance √(r₁² + r₂² − r₁r₂) walls meet three at a time at 120°. The
// layout (this route's copy) keeps touching bubbles at that distance.
//
// On the GPU, at a share of the CSS resolution, every bubble draws a square
// around itself (and, when the ground reacts, its halo there) twice with
// depth testing on f: the first pass keeps each pixel's bubble, the second
// the next one. The composite, at full resolution, recomputes both exactly
// and shades each bubble as a sphere. No meshes: the sphere's normal comes
// from its disc, and reflected rays are traced analytically against the
// neighbouring spheres.
//
// The parameters are those of a physically based material and its
// surroundings (three.js MeshPhysicalMaterial and an environment map have
// the same ones), so a look carries over if the spheres become 3D objects:
// the coat's colour, metalness, roughness and clear coat; a photographed
// room (CC0 HDRI) and a key light, turned together; the ground the spheres
// rest on, of the background's colour, reflected below the horizon; and the
// camera's tilt, from straight above (the horizon runs round every rim: the
// spheres float in a tank) to the side (the horizon crosses them).
// Nothing persists between frames but the frame itself: the raft is drawn into a texture with its heights as depth
// (what is drawn after it, objects/, shades only its nearest surface from them), shown by present(), and kept at
// half size for the next frame's surfaces to see their neighbours in (materials/surface.ts lastScene).
//
// This file is the composition: the resources, the passes in order, and what is shown. What is drawn into and its
// sizes are in resources/ (the compiled programs, the squares, the bubbles' data textures, the targets), each pass
// in passes/, the programs' GLSL in programs/, the units and encodings they share in units.ts, the plumbing in
// gl.ts, the neighbour lists in neighbours.ts, the rooms, stills and sheets in assets.ts, a look's uniforms in look.ts.

import { createAssets } from "./assets";
import { compileLater, createUniforms, type Pending } from "./gl";
import { LOOK_DEFAULTS, type Look } from "./look";
import { clearToGround, clearWinners } from "./passes/clear";
import { drawSpheres } from "./passes/composite";
import { drawGroundHalo } from "./passes/ground-halo";
import { createMirrors, keepFrame } from "./passes/keep";
import { drawOwnership } from "./passes/ownership";
import { showFrame } from "./passes/present";
import { bindScene } from "./passes/scene";
import { shadeProgram } from "./passes/shade";
import type { Stage } from "./passes/stage";
import { createBubbleData } from "./resources/bubble-data";
import { createGeometry } from "./resources/geometry";
import { createPrograms } from "./resources/programs";
import { createTargets } from "./resources/targets";
import { BUBBLE_FLOATS, MAX_BUBBLES } from "./units";

export { LOOK_DEFAULTS, type Colour, type Look } from "./look";
export { BUBBLE_FLOATS, MAX_BUBBLES } from "./units";

export type FoamRenderer = {
  /** Per bubble: x y radius seed (CSS px; seed in [0, 1)). */
  readonly bubbles: Float32Array;
  resize(width: number, height: number, ratio: number): void;
  /** Draws the bubbles `from` … `bubbleCount` (by default all from the first). */
  render(bubbleCount: number, look?: Look, from?: number): void;
  /** For passes drawn over the raft in its material (objects/): the context, a program from shaders that include SHADING, */
  readonly gl: WebGL2RenderingContext;
  program(vertex: string, fragment: string): Pending;
  /**
   * Such a program once it can be drawn with, else null (the pass then draws nothing this frame). Only the opening
   * is waited for this way, the page left free meanwhile: once a whole frame has been drawn, a program not yet
   * compiled holds the frame until it is, so no frame is ever drawn with a part of it missing.
   */
  take(pending: Pending): WebGLProgram | null;
  /** the last frame's look set on such a program (in use), and the field in CSS px and the canvas in device pixels. */
  shade(program: WebGLProgram): void;
  /** That look's material (0: the coat), for what a pass need not work out under another. */
  material(): number;
  size(): { width: number; height: number; pixelWidth: number; pixelHeight: number };
  /**
   * Where what is drawn after the raft goes: `heights` the frame's heights as depth with `winners` as its colour
   * (cleared each frame: what a pass writes there is which of its instances won each pixel), then `colour`, the
   * frame alone, to shade into while reading `winners`.
   */
  targets(): { heights: WebGLFramebuffer; colour: WebGLFramebuffer; winners: WebGLTexture };
  /** Shows the frame on the canvas and keeps it for the next (after everything is drawn; `look` for 맞닿은 틈). */
  present(look?: Look): void;
  /** 2D 이미지: what each bubble shows now (loop/media.ts), before the frame is drawn. */
  mediaData(bytes: Uint8Array, layers?: number): void;
  /** Whether every room, still and sheet asked for is in (loop/replay.ts `?replay`). */
  loaded(): boolean;
  /** The materials' clock, in seconds, in place of the page's (loop/replay.ts `?replay`). */
  setClock(clock: () => number): void;
  /** Waits for the GPU to finish the last frame (measurement only). */
  sync(): void;
  dispose(): void;
};

export function createFoamRenderer(canvas: HTMLCanvasElement): FoamRenderer | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl || gl.getExtension("EXT_color_buffer_float") === null) return null;

  const programs = createPrograms(gl);
  // The kept frame's blur is its mips, which a float texture has only where it can be filtered.
  const floatLinear = gl.getExtension("OES_texture_float_linear") !== null;
  const uniforms = createUniforms(gl);
  const geometry = createGeometry(gl);
  const data = createBubbleData(gl);
  const assets = createAssets(gl);
  const targets = createTargets(gl, canvas, floatLinear);
  const stage: Stage = { gl, uniforms, programs, geometry, data, assets, targets };
  const { scene, size } = targets;
  const drawnAfter = { heights: scene.heights, colour: scene.shaded, winners: scene.winners };

  let lastLook = LOOK_DEFAULTS;
  let clock: (() => number) | null = null;
  // What moves on its own in a material (surface.ts time) runs on the page's clock, kept small for float precision.
  const now = () => (clock ? clock() : (performance.now() / 1000) % 3600);
  const mirrors = createMirrors();
  // The opening: until one whole frame has been drawn, a program still compiling is not waited for (`take`).
  let opened = false;
  let missing = false;
  const take: FoamRenderer["take"] = (pending) => {
    if (pending.ready(opened)) return pending.program;
    missing = true;
    return null;
  };

  const render: FoamRenderer["render"] = (bubbleCount, look = LOOK_DEFAULTS, from = 0) => {
    lastLook = look;
    // Only these bubbles, as if they were all there were.
    const bubbles = geometry.all.subarray(Math.min(from, bubbleCount) * BUBBLE_FLOATS);
    bubbleCount -= Math.min(from, bubbleCount);
    // The ground reacts (shade, colour) only when asked to; otherwise no halos are drawn.
    const groundHalo = look.edgeShadow > 0 || look.colourBleed > 0 ? 1 : 0;
    const count = Math.min(bubbleCount, MAX_BUBBLES);
    // The spheres' program compiles from the first frame on, drawn or not, so that it is there when a sphere first is.
    const pending = programs.sphere(look.material);
    const sphere = count > 0 ? take(pending) : null;
    if (!sphere) {
      clearToGround(stage, look);
      clearWinners(stage);
      return;
    }
    geometry.upload(bubbles, count);
    data.upload(bubbles, count);
    drawOwnership(stage, count, groundHalo);
    if (groundHalo > 0) drawGroundHalo(stage, count, look, groundHalo);
    drawSpheres(stage, sphere, look, groundHalo, now);
    clearWinners(stage);
  };

  const present: FoamRenderer["present"] = (look = lastLook) => {
    bindScene(stage);
    keepFrame(stage, look, mirrors);
    showFrame(stage, look);
    if (!missing) opened = true;
    missing = false;
    gl.bindVertexArray(null);
  };

  const pixel = new Uint8Array(4);
  const sync: FoamRenderer["sync"] = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  };

  const dispose = () => {
    assets.dispose();
    data.dispose();
    targets.dispose();
    geometry.dispose();
    programs.dispose();
  };

  return {
    bubbles: geometry.all,
    resize: targets.resize,
    render,
    gl,
    program: (vertex, fragment) => compileLater(gl, vertex, fragment),
    take,
    shade: (program) => shadeProgram(stage, program, lastLook, now),
    material: () => lastLook.material,
    size: () => size,
    targets: () => drawnAfter,
    present,
    mediaData: assets.mediaData,
    loaded: assets.loaded,
    setClock: (next) => {
      clock = next;
      // Stepped by hand (`?replay`): nothing comes in its own time, the programs neither.
      opened = true;
    },
    sync,
    dispose,
  };
}
