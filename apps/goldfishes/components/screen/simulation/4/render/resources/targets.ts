// What the raft is drawn into, and its sizes: the two ownership layers and the ground's halo at a share of the
// CSS resolution, the frame at full resolution (colour, heights as depth, winners), and the last frame kept at
// half size. `resize` (re)allocates them all.

import { sampling } from "../gl";

/** The ownership passes run at this share of the CSS resolution. */
const SCALE = 0.75;

export type Targets = ReturnType<typeof createTargets>;

/** `floatLinear`: whether a float texture can be filtered (the kept frame's blur is its mips, which it has only then). */
export function createTargets(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement, floatLinear: boolean) {
  type Layer = { texture: WebGLTexture; target: WebGLFramebuffer };
  const depth = gl.createRenderbuffer();
  const layers = [
    { texture: gl.createTexture(), target: gl.createFramebuffer() },
    { texture: gl.createTexture(), target: gl.createFramebuffer() },
  ] as const satisfies readonly Layer[];
  const shadow = { field: gl.createTexture(), tint: gl.createTexture(), target: gl.createFramebuffer() };
  // The frame (colour, the body's id in its alpha; heights as depth) and the last one, kept at half size.
  const scene = { colour: gl.createTexture(), depth: gl.createTexture(), winners: gl.createTexture(), full: gl.createFramebuffer(), shaded: gl.createFramebuffer(), heights: gl.createFramebuffer() };
  const last = { texture: gl.createTexture(), target: gl.createFramebuffer(), width: 1, height: 1 };
  // The field in CSS px and the canvas in device pixels (size()), and the ownership passes' grid; changed in place by resize.
  const size = { width: 1, height: 1, pixelWidth: 1, pixelHeight: 1 };
  const sim = { width: 1, height: 1 };

  const resize = (width: number, height: number, ratio: number) => {
    size.width = Math.max(1, width);
    size.height = Math.max(1, height);
    size.pixelWidth = Math.max(1, Math.round(width * ratio));
    size.pixelHeight = Math.max(1, Math.round(height * ratio));
    sim.width = Math.max(1, Math.round(width * SCALE));
    sim.height = Math.max(1, Math.round(height * SCALE));
    canvas.width = size.pixelWidth;
    canvas.height = size.pixelHeight;
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, sim.width, sim.height);
    for (const layer of layers) {
      gl.bindTexture(gl.TEXTURE_2D, layer.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, sim.width, sim.height, 0, gl.RGBA, gl.FLOAT, null);
      sampling(gl, gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, layer.target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, layer.texture, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.target);
    for (const [at, texture] of [shadow.field, shadow.tint].entries()) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, sim.width, sim.height, 0, gl.RGBA, gl.HALF_FLOAT, null);
      sampling(gl, gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + at, gl.TEXTURE_2D, texture, 0);
    }
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    const plain = (texture: WebGLTexture, filter: number) => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      sampling(gl, gl.TEXTURE_2D, filter, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE);
    };
    plain(scene.colour, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size.pixelWidth, size.pixelHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    plain(scene.depth, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size.pixelWidth, size.pixelHeight, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.full);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene.colour, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, scene.depth, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.shaded);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene.colour, 0);
    plain(scene.winners, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size.pixelWidth, size.pixelHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.heights);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene.winners, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, scene.depth, 0);
    last.width = Math.max(1, Math.ceil(size.pixelWidth / 2));
    last.height = Math.max(1, Math.ceil(size.pixelHeight / 2));
    plain(last.texture, floatLinear ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
    // Empty until the first frame is kept: no height anywhere, so nothing is met.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, last.width, last.height, 0, gl.RGBA, gl.FLOAT, null);
    if (floatLinear) gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, last.target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, last.texture, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  const dispose = () => {
    for (const layer of layers) {
      gl.deleteTexture(layer.texture);
      gl.deleteFramebuffer(layer.target);
    }
    gl.deleteTexture(shadow.field);
    gl.deleteTexture(shadow.tint);
    gl.deleteFramebuffer(shadow.target);
    for (const texture of [scene.colour, scene.depth, scene.winners, last.texture]) gl.deleteTexture(texture);
    for (const target of [scene.full, scene.shaded, scene.heights, last.target]) gl.deleteFramebuffer(target);
    gl.deleteRenderbuffer(depth);
  };

  return { layers, shadow, scene, last, size, sim, floatLinear, resize, dispose };
}
