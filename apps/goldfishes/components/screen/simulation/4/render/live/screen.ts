// 라이브 화면 (source.ts) on its layer of the stills: its source is opened when a look first asks for it and closed
// when none does; each new frame is drawn to the layer's size, mirrored (the screen reads as a mirror), and
// replaces the layer.

import { LIVE_LAYER, PLATE_SIZE } from "../textures/plates";
import { LIVE_SOURCES, type LiveSource } from "./source";

export function createLiveScreen(gl: WebGL2RenderingContext, plates: WebGLTexture) {
  let live: LiveSource | null = null;
  let liveWanted = 0;
  let liveCanvas: CanvasRenderingContext2D | null = null;
  const want = (wanted: number) => {
    if (wanted !== liveWanted) {
      live?.close();
      live = LIVE_SOURCES[wanted]?.open() ?? null;
      liveWanted = wanted;
      if (!live) {
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, plates);
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, LIVE_LAYER, PLATE_SIZE, PLATE_SIZE, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(PLATE_SIZE * PLATE_SIZE * 4));
        gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      }
    }
    const frame = live?.take();
    if (!frame) return;
    if (!liveCanvas) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = PLATE_SIZE;
      liveCanvas = canvas.getContext("2d")!;
      liveCanvas.setTransform(-1, 0, 0, 1, PLATE_SIZE, 0);
    }
    liveCanvas.drawImage(frame, 0, 0, PLATE_SIZE, PLATE_SIZE);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, plates);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, LIVE_LAYER, PLATE_SIZE, PLATE_SIZE, 1, gl.RGBA, gl.UNSIGNED_BYTE, liveCanvas.canvas);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  };
  return {
    want,
    /** The picture's width over its height (1 until its first frame). */
    aspect: () => live?.aspect() ?? 1,
    close: () => live?.close(),
  };
}
